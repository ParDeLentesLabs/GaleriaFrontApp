import { useState, useEffect, useContext, useCallback } from 'react';
import { esFichaCambiada, mensajeFichaCambiada } from '../../../../utils/fichaCambiada';
import { AuthContext } from '../../../../context/AuthContext';
import { inquilinosService } from '../../../../api/services';
import { useToast } from '../../../../context/ToastContext';
import { logError } from '../../../../utils/errorLog';

const EMPTY_FORM = {
  nombre: '',
  situacion: 'ACTUAL',
  ruc: '',
  dni: '',
  ce: '',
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
    } catch {
      // ignore malformed stored value
    }
  }

  const { notify } = useToast();

  const [inquilinos, setInquilinos] = useState([]);
  const [loading, setLoading] = useState(false);

  const [busqueda, setBusqueda] = useState('');
  const [filtroSituacion, setFiltroSituacion] = useState('');
  const [filtroActivo, setFiltroActivo] = useState('activos');

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingVersion, setEditingVersion] = useState(null); // S-32
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [page, setPage] = useState(1);
  const [syncing, setSyncing] = useState(false);
  const pageSize = 50;

  const loadInquilinos = useCallback(async () => {
    setLoading(true);
    try {
      const data = await inquilinosService.getInquilinos();
      setInquilinos(data || []);
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'No se pudieron cargar los inquilinos.';
      notify(msg, 'danger');
      logError({ module: 'Inquilinos', message: msg, error: e });
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSyncFromPadron = useCallback(async () => {
    setSyncing(true);
    try {
      const result = await inquilinosService.syncFromPadron();
      await loadInquilinos();
      notify(result?.created != null
        ? `Se sincronizaron ${result.created} inquilinos desde padrón.`
        : 'Sincronización completada.', 'success');
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'No se pudo sincronizar los inquilinos desde padrón.';
      notify(msg, 'danger');
      logError({ module: 'Inquilinos', message: msg, error: e });
    } finally {
      setSyncing(false);
    }
  }, [loadInquilinos]);

  useEffect(() => {
    if (selectedGaleria?.id) {
      loadInquilinos();
    }
  }, [selectedGaleria?.id, loadInquilinos]);

  const filteredInquilinos = inquilinos.filter((c) => {
    if ((c.nombre || '').toUpperCase() === 'LIBRE') return false;
    if (filtroSituacion && c.situacion !== filtroSituacion) return false;
    if (filtroActivo === 'activos' && String(c.activo).toUpperCase() === 'N') return false;
    if (filtroActivo === 'inactivos' && String(c.activo).toUpperCase() !== 'N') return false;
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      return (
        (c.nombre || '').toLowerCase().includes(q) ||
        (c.ruc || '').toLowerCase().includes(q) ||
        (c.dni || '').toLowerCase().includes(q) ||
        (c.representanteLegal || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredInquilinos.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedInquilinos = filteredInquilinos.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => { setPage(1); }, [busqueda, filtroSituacion, filtroActivo]);

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (c) => {
    setEditingId(c.id);
    setEditingVersion(c.version ?? null);
    setForm({
      nombre: c.nombre || '',
      situacion: c.situacion || 'ACTUAL',
      ruc: c.ruc || '',
      dni: c.dni || '',
      ce: c.ce || '',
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
    ce: form.ce.trim() || null,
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
        await inquilinosService.updateInquilino(editingId, { ...payload, version: editingVersion });
        notify('Inquilino actualizado correctamente.', 'success');
      } else {
        await inquilinosService.createInquilino(payload);
        notify('Inquilino creado correctamente.', 'success');
      }
      setShowModal(false);
      await loadInquilinos();
    } catch (err) {
      if (esFichaCambiada(err)) {
        setShowModal(false);
        notify(mensajeFichaCambiada(err), 'warning');
        await loadInquilinos();
        return;
      }
      setFormError(err?.response?.data?.message ?? err?.message ?? 'Error al guardar el inquilino.');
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
      notify('Inquilino eliminado.', 'success');
      await loadInquilinos();
    } catch (e) {
      setShowDeleteModal(false);
      const msg = e?.response?.data?.message ?? e?.message ?? 'No se pudo eliminar el inquilino.';
      notify(msg, 'danger');
      logError({ module: 'Inquilinos', message: msg, error: e });
    }
  };

  return {
    selectedGaleria,
    inquilinos,
    loading,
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
    handleSyncFromPadron,
    syncing,
  };
};
