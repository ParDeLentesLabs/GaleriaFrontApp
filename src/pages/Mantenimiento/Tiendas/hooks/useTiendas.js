import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../../../context/AuthContext';
import { pisosEdificioService, localesService } from '../../../../api/services';

export const MONEDAS = ['SOLES', 'DOLARES'];
export const SITUACIONES = ['ACTUAL', 'VENCIDO'];

export const EMPTY_FORM = {
  codigo: '',
  reg: '',
  pisoId: '',
  pisoTexto: '',
  nombre: '',
  ruc: '',
  dni: '',
  representanteLegal: '',
  telefono: '',
  celular: '',
  direccion: '',
  metraje: '',
  fechaInicio: '',
  fechaFin: '',
  pagoMensual: '',
  moneda: 'SOLES',
  situacion: 'ACTUAL',
  activo: 'S',
  orden: '',
};

export const useTiendas = () => {
  const authContext = useContext(AuthContext);
  let selectedGaleria = authContext?.selectedGaleria;
  if (!selectedGaleria) {
    try {
      const raw = localStorage.getItem('selectedGaleria');
      if (raw) selectedGaleria = JSON.parse(raw);
    } catch (_) {}
  }

  const [pisos, setPisos] = useState([]);
  const [selectedPisoId, setSelectedPisoId] = useState('');
  const [locales, setLocales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (selectedGaleria?.id) {
      cargarPisos();
    }
  }, [selectedGaleria?.id]);

  useEffect(() => {
    if (selectedPisoId) {
      cargarLocales(selectedPisoId);
    } else if (selectedGaleria?.id) {
      cargarTodosLosLocales();
    }
  }, [selectedPisoId]);

  const cargarPisos = async () => {
    try {
      const data = await pisosEdificioService.getPisosByGaleria(selectedGaleria.id);
      const sorted = (data || []).sort((a, b) => a.numero - b.numero);
      setPisos(sorted);
    } catch {
      setError('No se pudieron cargar los pisos.');
    }
  };

  const cargarTodosLosLocales = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await localesService.getLocales();
      setLocales(data || []);
    } catch {
      setError('No se pudieron cargar los locales.');
    } finally {
      setLoading(false);
    }
  };

  const cargarLocales = async (pisoId) => {
    setLoading(true);
    setError('');
    try {
      const data = await localesService.getLocalesByPiso(pisoId);
      setLocales(data || []);
    } catch {
      setError('No se pudieron cargar los locales del piso seleccionado.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm({
      codigo: 'T-TEST-01',
      reg: '1',
      pisoId: selectedPisoId || (pisos[0]?.pisoId ?? pisos[0]?.id ?? ''),
      pisoTexto: 'Piso 1',
      nombre: 'Tienda de Prueba',
      ruc: '20123456789',
      dni: '12345678',
      representanteLegal: 'Juan Pérez López',
      telefono: '014445566',
      celular: '987654321',
      direccion: 'Av. Principal 123, Lima',
      metraje: '25.5',
      fechaInicio: '2026-01-01',
      fechaFin: '2026-12-31',
      pagoMensual: '1500',
      moneda: 'SOLES',
      situacion: 'ACTUAL',
      activo: 'S',
      orden: '1',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (local) => {
    setEditingId(local.tiendaId);
    setForm({
      codigo: local.codigo || '',
      reg: local.reg ?? '',
      pisoId: local.pisoId ?? '',
      pisoTexto: local.pisoTexto || '',
      nombre: local.nombre || '',
      ruc: local.ruc || '',
      dni: local.dni || '',
      representanteLegal: local.representanteLegal || '',
      telefono: local.telefono || '',
      celular: local.celular || '',
      direccion: local.direccion || '',
      metraje: local.metraje ?? '',
      fechaInicio: local.fechaInicio ? local.fechaInicio.substring(0, 10) : '',
      fechaFin: local.fechaFin ? local.fechaFin.substring(0, 10) : '',
      pagoMensual: local.pagoMensual ?? '',
      moneda: local.moneda || 'SOLES',
      situacion: local.situacion || 'ACTUAL',
      activo: local.activo || 'S',
      orden: local.orden ?? '',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const buildPayload = () => ({
    codigo: form.codigo.trim(),
    reg: form.reg !== '' ? Number(form.reg) : null,
    pisoId: form.pisoId !== '' ? Number(form.pisoId) : null,
    pisoTexto: form.pisoTexto.trim() || null,
    nombre: form.nombre.trim() || null,
    ruc: form.ruc.trim() || null,
    dni: form.dni.trim() || null,
    representanteLegal: form.representanteLegal.trim() || null,
    telefono: form.telefono.trim() || null,
    celular: form.celular.trim() || null,
    direccion: form.direccion.trim() || null,
    metraje: form.metraje !== '' ? Number(form.metraje) : null,
    fechaInicio: form.fechaInicio || null,
    fechaFin: form.fechaFin || null,
    pagoMensual: form.pagoMensual !== '' ? Number(form.pagoMensual) : null,
    moneda: form.moneda || null,
    situacion: form.situacion || null,
    activo: form.activo || null,
    orden: form.orden !== '' ? Number(form.orden) : null,
  });

  const handleSave = async () => {
    if (!form.codigo.trim()) {
      setFormError('El código del local es obligatorio.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = buildPayload();
      if (editingId) {
        await localesService.updateLocal(editingId, payload);
        setSuccessMessage('Local actualizado correctamente.');
      } else {
        await localesService.createLocal(payload);
        setSuccessMessage('Local creado correctamente.');
      }
      setShowModal(false);
      if (selectedPisoId) {
        await cargarLocales(selectedPisoId);
      } else {
        await cargarTodosLosLocales();
      }
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Error al guardar el local.';
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (local) => {
    setDeleteTarget(local);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await localesService.deleteLocal(deleteTarget.tiendaId);
      setShowDeleteModal(false);
      setDeleteTarget(null);
      setSuccessMessage('Local eliminado.');
      if (selectedPisoId) {
        await cargarLocales(selectedPisoId);
      } else {
        await cargarTodosLosLocales();
      }
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch {
      setShowDeleteModal(false);
      setError('No se pudo eliminar el local.');
    }
  };

  const pisoNombre = (pisoId) => {
    const piso = pisos.find((p) => p.pisoId === pisoId || p.id === pisoId);
    return piso ? piso.nombre : pisoId ?? '—';
  };

  return {
    selectedGaleria,
    pisos, selectedPisoId, setSelectedPisoId, locales,
    loading, error, successMessage,
    showModal, setShowModal, editingId, form, formError, saving,
    showDeleteModal, setShowDeleteModal, deleteTarget,
    handleOpenCreate, handleOpenEdit, handleChange, handleSave,
    handleDeleteClick, handleDeleteConfirm, pisoNombre
  };
};
