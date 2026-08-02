import { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../../../../context/AuthContext';
import { mantenimientoService, pisosEdificioService } from '../../../../api/services';
import { useToast } from '../../../../context/ToastContext';
import { logError } from '../../../../utils/errorLog';

const EMPTY_FORM = {
  puesto: '',
  reg: '',
  pisoId: '',
  pisoTexto: '',
  nombre: '',
  situacion: 'ACTUAL',
  ruc: '',
  dni: '',
  representanteLegal: '',
  telefono: '',
  celular: '',
  fax: '',
  direccion: '',
  metraje: '',
  fechaInicio: '',
  fechaFin: '',
  numeroMeses: '',
  moneda: 'SOLES',
  activo: '',
  libre: '',
  cancelaAlquiler: '',
  cancelaMantenimiento: '',
  upe: '',
  observaciones: '',
};

export const useClientes = () => {
  const authContext = useContext(AuthContext);
  let selectedGaleria = authContext?.selectedGaleria;
  if (!selectedGaleria) {
    try {
      const raw = localStorage.getItem('selectedGaleria');
      if (raw) selectedGaleria = JSON.parse(raw);
    } catch (_) {}
  }

  const { notify } = useToast();

  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(false);

  const [pisos, setPisos] = useState([]);

  const [busqueda, setBusqueda] = useState('');
  const [filtroSituacion, setFiltroSituacion] = useState('');
  const [filtroActivo, setFiltroActivo] = useState('activos');

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [page, setPage] = useState(1);
  const pageSize = 50;

  const loadClientes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await mantenimientoService.getPadron();
      setClientes(data || []);
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'No se pudieron cargar los clientes.';
      notify(msg, 'danger');
      logError({ module: 'Clientes', message: msg, error: e });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedGaleria?.id) {
      loadClientes();
      pisosEdificioService.getPisosByGaleria(selectedGaleria.id)
        .then((data) => setPisos((data || []).sort((a, b) => a.numero - b.numero)))
        .catch(() => {});
    }
  }, [selectedGaleria?.id]);

  const filteredClientes = clientes.filter((c) => {
    const nombre = (c.nombre || '').toLowerCase();
    const puesto = (c.puesto || '').toLowerCase();
    const ruc = (c.ruc || '').toLowerCase();
    const term = busqueda.toLowerCase();

    if (term && !nombre.includes(term) && !puesto.includes(term) && !ruc.includes(term)) return false;
    if (filtroSituacion && c.situacion !== filtroSituacion) return false;
    if (filtroActivo === 'activos' && String(c.activo).toUpperCase() === 'N') return false;
    if (filtroActivo === 'inactivos' && String(c.activo).toUpperCase() !== 'N') return false;
    if ((c.nombre || '').toUpperCase() === 'LIBRE') return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredClientes.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedClientes = filteredClientes.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => { setPage(1); }, [busqueda, filtroSituacion, filtroActivo]);

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm({
      puesto: 'C-TEST-01',
      reg: '1',
      pisoId: pisos[0]?.pisoId ?? pisos[0]?.id ?? '',
      pisoTexto: 'Piso 1',
      nombre: 'Cliente de Prueba S.A.C.',
      situacion: 'ACTUAL',
      ruc: '20987654321',
      dni: '87654321',
      representanteLegal: 'María García Torres',
      telefono: '014556677',
      celular: '999888777',
      fax: '',
      direccion: 'Jr. Los Olivos 456, Lima',
      metraje: '30',
      fechaInicio: '2026-01-01',
      fechaFin: '2026-12-31',
      numeroMeses: '12',
      moneda: 'SOLES',
      activo: 'S',
      libre: 'N',
      cancelaAlquiler: 'S',
      cancelaMantenimiento: 'S',
      upe: '',
      observaciones: 'Cliente de prueba para testing',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (c) => {
    setEditingId(c.id);
    setForm({
      puesto: c.puesto || '',
      reg: c.reg ?? '',
      pisoId: c.pisoId ?? '',
      pisoTexto: c.pisoTexto || '',
      nombre: c.nombre || '',
      situacion: c.situacion || 'ACTUAL',
      ruc: c.ruc || '',
      dni: c.dni || '',
      representanteLegal: c.representanteLegal || '',
      telefono: c.telefono || '',
      celular: c.celular || '',
      fax: c.fax || '',
      direccion: c.direccion || '',
      metraje: c.metraje ?? '',
      fechaInicio: c.fechaInicio ? c.fechaInicio.substring(0, 10) : '',
      fechaFin: c.fechaFin ? c.fechaFin.substring(0, 10) : '',
      numeroMeses: c.numeroMeses ?? '',
      moneda: c.moneda || 'SOLES',
      activo: c.activo != null ? String(c.activo) : '',
      libre: c.libre || '',
      cancelaAlquiler: c.cancelaAlquiler || '',
      cancelaMantenimiento: c.cancelaMantenimiento || '',
      upe: c.upe || '',
      observaciones: c.observaciones || '',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const buildPayload = () => ({
    puesto: form.puesto.trim(),
    reg: form.reg !== '' ? Number(form.reg) : null,
    pisoId: form.pisoId !== '' ? Number(form.pisoId) : null,
    pisoTexto: form.pisoTexto.trim() || null,
    nombre: form.nombre.trim(),
    situacion: form.situacion || null,
    ruc: form.ruc.trim() || null,
    dni: form.dni.trim() || null,
    representanteLegal: form.representanteLegal.trim() || null,
    telefono: form.telefono.trim() || null,
    celular: form.celular.trim() || null,
    fax: form.fax.trim() || null,
    direccion: form.direccion.trim() || null,
    metraje: form.metraje !== '' ? Number(form.metraje) : null,
    fechaInicio: form.fechaInicio || null,
    fechaFin: form.fechaFin || null,
    numeroMeses: form.numeroMeses !== '' ? Number(form.numeroMeses) : null,
    moneda: form.moneda || null,
    activo: form.activo || null,
    libre: form.libre || null,
    cancelaAlquiler: form.cancelaAlquiler || null,
    cancelaMantenimiento: form.cancelaMantenimiento || null,
    upe: form.upe.trim() || null,
    observaciones: form.observaciones.trim() || null,
  });

  const handleSave = async () => {
    if (!form.nombre.trim()) {
      setFormError('El nombre del cliente es obligatorio.');
      return;
    }
    if (!form.puesto.trim()) {
      setFormError('El código de tienda (puesto) es obligatorio.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = buildPayload();
      if (editingId) {
        await mantenimientoService.updatePadron(editingId, payload);
        notify('Cliente actualizado correctamente.', 'success');
      } else {
        await mantenimientoService.createPadron(payload);
        notify('Cliente creado correctamente.', 'success');
      }
      setShowModal(false);
      await loadClientes();
    } catch (err) {
      const msg = err?.response?.data?.message ?? err?.message ?? 'Error al guardar el cliente.';
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (c) => {
    setDeleteTarget(c);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await mantenimientoService.deletePadron(deleteTarget.id);
      setShowDeleteModal(false);
      setDeleteTarget(null);
      notify('Cliente eliminado.', 'success');
      await loadClientes();
    } catch (e) {
      setShowDeleteModal(false);
      const msg = e?.response?.data?.message ?? e?.message ?? 'No se pudo eliminar el cliente.';
      notify(msg, 'danger');
      logError({ module: 'Clientes', message: msg, error: e });
    }
  };

  return {
    selectedGaleria,
    clientes,
    loading,
    pisos,
    busqueda,
    setBusqueda,
    filtroSituacion,
    setFiltroSituacion,
    filtroActivo,
    setFiltroActivo,
    showModal,
    setShowModal,
    editingId,
    form,
    formError,
    saving,
    showDeleteModal,
    setShowDeleteModal,
    deleteTarget,
    page,
    setPage,
    pageSize,
    filteredClientes,
    totalPages,
    currentPage,
    pagedClientes,
    handleOpenCreate,
    handleOpenEdit,
    handleChange,
    handleSave,
    handleDeleteClick,
    handleDeleteConfirm,
  };
};
