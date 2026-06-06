import { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../../../../context/AuthContext';
import { inquilinosService } from '../../../../api/services';

const EMPTY_FORM = {
  nombre: '',
  situacion: 'ACTUAL',
  ruc: '',
  dni: '',
  representanteLegal: '',
  telefono: '',
  celular: '',
  fax: '',
  direccion: '',
  observaciones: '',
};

export const useInquilinos = () => {
  const authContext = useContext(AuthContext);
  let selectedGaleria = authContext?.selectedGaleria;
  if (!selectedGaleria) {
    try {
      const raw = localStorage.getItem('selectedGaleria');
      if (raw) selectedGaleria = JSON.parse(raw);
    } catch (_) {}
  }

  const [inquilinos, setInquilinos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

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

  const loadInquilinos = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await inquilinosService.getInquilinos();
      setInquilinos(data || []);
    } catch {
      setError('No se pudieron cargar los inquilinos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedGaleria?.id) {
      loadInquilinos();
    }
  }, [selectedGaleria?.id]);

  const filteredInquilinos = inquilinos.filter((c) => {
    const nombre = (c.nombre || '').toLowerCase();
    const ruc = (c.ruc || '').toLowerCase();
    const term = busqueda.toLowerCase();

    if (term && !nombre.includes(term) && !ruc.includes(term)) return false;
    if (filtroSituacion && c.situacion !== filtroSituacion) return false;
    if (filtroActivo === 'activos' && String(c.activo).toUpperCase() === 'N') return false;
    if (filtroActivo === 'inactivos' && String(c.activo).toUpperCase() !== 'N') return false;
    if ((c.nombre || '').toUpperCase() === 'LIBRE') return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredInquilinos.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedInquilinos = filteredInquilinos.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => { setPage(1); }, [busqueda, filtroSituacion, filtroActivo]);

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm({
      nombre: 'Inquilino de Prueba S.A.C.',
      situacion: 'ACTUAL',
      ruc: '20987654321',
      dni: '87654321',
      representanteLegal: 'María García Torres',
      telefono: '014556677',
      celular: '999888777',
      fax: '',
      direccion: 'Jr. Los Olivos 456, Lima',
      observaciones: 'Inquilino de prueba para testing',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (c) => {
    setEditingId(c.id);
    setForm({
      nombre: c.nombre || '',
      situacion: c.situacion || 'ACTUAL',
      ruc: c.ruc || '',
      dni: c.dni || '',
      representanteLegal: c.representanteLegal || '',
      telefono: c.telefono || '',
      celular: c.celular || '',
      fax: c.fax || '',
      direccion: c.direccion || '',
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
    nombre: form.nombre.trim(),
    situacion: form.situacion || null,
    ruc: form.ruc.trim() || null,
    dni: form.dni.trim() || null,
    representanteLegal: form.representanteLegal.trim() || null,
    telefono: form.telefono.trim() || null,
    celular: form.celular.trim() || null,
    fax: form.fax.trim() || null,
    direccion: form.direccion.trim() || null,
    observaciones: form.observaciones.trim() || null,
  });

  const handleSave = async () => {
    if (!form.nombre.trim()) {
      setFormError('El nombre del inquilino es obligatorio.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = buildPayload();
      if (editingId) {
        await inquilinosService.updateInquilino(editingId, payload);
        setSuccessMessage('Inquilino actualizado correctamente.');
      } else {
        await inquilinosService.createInquilino(payload);
        setSuccessMessage('Inquilino creado correctamente.');
      }
      setShowModal(false);
      await loadInquilinos();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Error al guardar el inquilino.';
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
      await inquilinosService.deleteInquilino(deleteTarget.id);
      setShowDeleteModal(false);
      setDeleteTarget(null);
      setSuccessMessage('Inquilino eliminado.');
      await loadInquilinos();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch {
      setShowDeleteModal(false);
      setError('No se pudo eliminar el inquilino.');
    }
  };

  return {
    selectedGaleria,
    inquilinos,
    loading,
    error,
    successMessage,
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
    filteredInquilinos,
    totalPages,
    currentPage,
    pagedInquilinos,
    handleOpenCreate,
    handleOpenEdit,
    handleChange,
    handleSave,
    handleDeleteClick,
    handleDeleteConfirm,
  };
};
