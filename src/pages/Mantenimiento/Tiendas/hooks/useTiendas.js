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
  metraje: '',
  fechaInicio: '',
  fechaFin: '',
  pagoMensual: '',
  moneda: 'SOLES',
  situacion: 'ACTUAL',
  activo: 'S',
  orden: '',
  upe: '',
};

export const EMPTY_PROP_FORM = {
  ruc: '',
  dni: '',
  representanteLegal: '',
  telefono: '',
  celular: '',
  direccion: '',
  orden: 1,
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

  // Propietarios
  const [propietarios, setPropietarios] = useState([]);
  const [loadingProps, setLoadingProps] = useState(false);
  const [propForm, setPropForm] = useState(EMPTY_PROP_FORM);
  const [editingPropId, setEditingPropId] = useState(null);
  const [showPropForm, setShowPropForm] = useState(false);
  const [savingProp, setSavingProp] = useState(false);
  const [propError, setPropError] = useState('');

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

  const cargarPropietarios = async (tiendaId) => {
    setLoadingProps(true);
    try {
      const data = await localesService.getPropietarios(tiendaId);
      setPropietarios(data || []);
    } catch {
      setPropietarios([]);
    } finally {
      setLoadingProps(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, pisoId: selectedPisoId || '' });
    setPropietarios([]);
    setPropForm(EMPTY_PROP_FORM);
    setEditingPropId(null);
    setShowPropForm(false);
    setPropError('');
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
      metraje: local.metraje ?? '',
      fechaInicio: local.fechaInicio ? local.fechaInicio.substring(0, 10) : '',
      fechaFin: local.fechaFin ? local.fechaFin.substring(0, 10) : '',
      pagoMensual: local.pagoMensual ?? '',
      moneda: local.moneda || 'SOLES',
      situacion: local.situacion || 'ACTUAL',
      activo: local.activo || 'S',
      orden: local.orden ?? '',
      upe: local.upe || '',
    });
    cargarPropietarios(local.tiendaId);
    setPropForm(EMPTY_PROP_FORM);
    setEditingPropId(null);
    setShowPropForm(false);
    setPropError('');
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
    metraje: form.metraje !== '' ? Number(form.metraje) : null,
    fechaInicio: form.fechaInicio || null,
    fechaFin: form.fechaFin || null,
    pagoMensual: form.pagoMensual !== '' ? Number(form.pagoMensual) : null,
    moneda: form.moneda || null,
    situacion: form.situacion || null,
    activo: form.activo || null,
    orden: form.orden !== '' ? Number(form.orden) : null,
    upe: form.upe.trim() || null,
  });

  const handlePropChange = (e) => {
    const { name, value } = e.target;
    setPropForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddPropClick = () => {
    setEditingPropId(null);
    setPropForm(EMPTY_PROP_FORM);
    setPropError('');
    setShowPropForm(true);
  };

  const handleEditPropClick = (prop) => {
    setEditingPropId(prop.propietarioId);
    setPropForm({
      ruc: prop.ruc || '',
      dni: prop.dni || '',
      representanteLegal: prop.representanteLegal || '',
      telefono: prop.telefono || '',
      celular: prop.celular || '',
      direccion: prop.direccion || '',
      orden: prop.orden ?? 1,
    });
    setPropError('');
    setShowPropForm(true);
  };

  const handleSaveProp = async () => {
    if (!editingId) return;
    setSavingProp(true);
    setPropError('');
    try {
      const payload = {
        ruc: propForm.ruc.trim() || null,
        dni: propForm.dni.trim() || null,
        representanteLegal: propForm.representanteLegal.trim() || null,
        telefono: propForm.telefono.trim() || null,
        celular: propForm.celular.trim() || null,
        direccion: propForm.direccion.trim() || null,
        orden: Number(propForm.orden) || 1,
      };
      if (editingPropId) {
        await localesService.updatePropietario(editingId, editingPropId, payload);
      } else {
        await localesService.addPropietario(editingId, payload);
      }
      await cargarPropietarios(editingId);
      setShowPropForm(false);
      setEditingPropId(null);
      setPropForm(EMPTY_PROP_FORM);
    } catch (err) {
      setPropError(err?.response?.data?.message || 'Error al guardar el propietario.');
    } finally {
      setSavingProp(false);
    }
  };

  const handleDeleteProp = async (propietarioId) => {
    if (!editingId) return;
    try {
      await localesService.deletePropietario(editingId, propietarioId);
      setPropietarios((prev) => prev.filter((p) => p.propietarioId !== propietarioId));
    } catch {
      setPropError('No se pudo eliminar el propietario.');
    }
  };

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

  // Detectar si el código UPE ingresado ya está asignado a otra tienda
  const upeConflict = form.upe.trim()
    ? locales.find(
        (l) => l.upe && l.upe.trim() === form.upe.trim() && l.tiendaId !== editingId
      ) ?? null
    : null;

  return {
    selectedGaleria,
    pisos, selectedPisoId, setSelectedPisoId, locales,
    loading, error, successMessage,
    showModal, setShowModal, editingId, form, formError, saving,
    showDeleteModal, setShowDeleteModal, deleteTarget,
    handleOpenCreate, handleOpenEdit, handleChange, handleSave,
    handleDeleteClick, handleDeleteConfirm, pisoNombre,
    upeConflict,
    // Propietarios
    propietarios, loadingProps, propForm, editingPropId, showPropForm, setShowPropForm,
    savingProp, propError,
    handlePropChange, handleAddPropClick, handleEditPropClick, handleSaveProp, handleDeleteProp,
  };
};
