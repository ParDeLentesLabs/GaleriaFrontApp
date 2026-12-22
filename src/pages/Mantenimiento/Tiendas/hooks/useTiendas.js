import { useState, useEffect, useContext, useRef } from 'react';
import { esFichaCambiada, mensajeFichaCambiada } from '../../../../utils/fichaCambiada';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../../context/AuthContext';
import { pisosEdificioService, localesService } from '../../../../api/services';
import { useToast } from '../../../../context/ToastContext';
import { logError } from '../../../../utils/errorLog';
import { esSoloConsulta } from '../../../../utils/roleUtils';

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
  moneda: 'SOLES',
  activo: 'S',
  upe: '',
  partidaElectronica: '',
};

export const EMPTY_PROP_FORM = {
  tipoPersona: 'natural',
  razonSocial: '',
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
  // Consulta (Lector): ve el catálogo; no crea, edita ni borra tiendas (la API lo frena igual).
  const soloConsulta = esSoloConsulta(authContext?.user);
  let selectedGaleria = authContext?.selectedGaleria;
  if (!selectedGaleria) {
    try {
      const raw = localStorage.getItem('selectedGaleria');
      if (raw) selectedGaleria = JSON.parse(raw);
    } catch (_) {}
  }

  const { notify } = useToast();

  const [pisos, setPisos] = useState([]);
  const [selectedPisoId, setSelectedPisoId] = useState('');
  const [locales, setLocales] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroSituacion, setFiltroSituacion] = useState('');
  const [filtroActivo, setFiltroActivo] = useState('');
  const [loading, setLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingVersion, setEditingVersion] = useState(null); // S-32
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Propietarios (tienda existente — respaldados por API)
  const [propietarios, setPropietarios] = useState([]);
  const [loadingProps, setLoadingProps] = useState(false);
  const [propForm, setPropForm] = useState(EMPTY_PROP_FORM);
  const [editingPropId, setEditingPropId] = useState(null);
  const [showPropForm, setShowPropForm] = useState(false);
  const [savingProp, setSavingProp] = useState(false);
  const [propError, setPropError] = useState('');

  // Propietarios pendientes (tienda nueva — en cola hasta que se grabe)
  const [pendingPropietarios, setPendingPropietarios] = useState([]);

  // Validación de código duplicado
  const [codigoConflict, setCodigoConflict] = useState(null);
  const [codigoChecking, setCodigoChecking] = useState(false);
  const codigoDebounceRef = useRef(null);
  const codigoPeticionRef = useRef(0);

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
    } catch (err) {
      const msg = 'No se pudieron cargar los pisos.';
      notify(msg, 'danger');
      logError({ module: 'Tiendas', message: msg, error: err });
    }
  };

  const cargarTodosLosLocales = async () => {
    setLoading(true);
    try {
      const data = await localesService.getLocales();
      setLocales(data || []);
    } catch (err) {
      const msg = 'No se pudieron cargar los locales.';
      notify(msg, 'danger');
      logError({ module: 'Tiendas', message: msg, error: err });
    } finally {
      setLoading(false);
    }
  };

  const cargarLocales = async (pisoId) => {
    setLoading(true);
    try {
      const data = await localesService.getLocalesByPiso(pisoId);
      setLocales(data || []);
    } catch (err) {
      const msg = 'No se pudieron cargar los locales del piso seleccionado.';
      notify(msg, 'danger');
      logError({ module: 'Tiendas', message: msg, error: err });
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

  const sugerirCodigo = (pisoId) => {
    if (!pisoId) return '';
    const piso = pisos.find((p) => (p.pisoId ?? p.id) === Number(pisoId));
    if (!piso) return '';
    const prefix =
      piso.numero < 0  ? `S${Math.abs(piso.numero)}-` :
      piso.numero === 0 ? 'PB-' :
                          `P${piso.numero}-`;
    const inPiso = locales.filter((l) => l.pisoId === Number(pisoId));
    const nextNum = (inPiso.length + 1).toString().padStart(2, '0');
    return `${prefix}${nextNum}`;
  };

  const resetCodigoConflict = () => {
    if (codigoDebounceRef.current) clearTimeout(codigoDebounceRef.current);
    codigoPeticionRef.current += 1;
    setCodigoConflict(null);
    setCodigoChecking(false);
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    resetCodigoConflict();
    const pisoId = selectedPisoId || '';
    setForm({ ...EMPTY_FORM, pisoId, codigo: pisoId ? sugerirCodigo(pisoId) : '' });
    setPropietarios([]);
    setPendingPropietarios([]);
    setPropForm(EMPTY_PROP_FORM);
    setEditingPropId(null);
    setShowPropForm(false);
    setPropError('');
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (local) => {
    resetCodigoConflict();
    setEditingId(local.tiendaId);
    setEditingVersion(local.version ?? null);
    setForm({
      codigo: local.codigo || '',
      reg: local.reg ?? '',
      pisoId: local.pisoId ?? '',
      pisoTexto: local.pisoTexto || '',
      nombre: local.nombre || '',
      metraje: local.metraje ?? '',
      fechaInicio: local.fechaInicio ? local.fechaInicio.substring(0, 10) : '',
      fechaFin: local.fechaFin ? local.fechaFin.substring(0, 10) : '',
      moneda: local.moneda || 'SOLES',
      activo: local.activo || 'S',
      upe: local.upe || '',
      partidaElectronica: local.partidaElectronica || '',
    });
    setPendingPropietarios([]);
    cargarPropietarios(local.tiendaId);
    setPropForm(EMPTY_PROP_FORM);
    setEditingPropId(null);
    setShowPropForm(false);
    setPropError('');
    setFormError('');
    setShowModal(true);
  };

  // Enlace directo desde otras pantallas: /mantenimiento/tiendas?editar=<tiendaId> abre esa
  // tienda para editarla. Arbitrios lo usa porque el metraje solo se cambia aquí.
  const location = useLocation();
  const navigate = useNavigate();
  const tiendaPedida = useRef(Number(new URLSearchParams(location.search).get('editar')) || null);

  useEffect(() => {
    if (!tiendaPedida.current || loading || locales.length === 0) return;
    const id = tiendaPedida.current;
    tiendaPedida.current = null;
    navigate(location.pathname, { replace: true });
    const local = locales.find((l) => l.tiendaId === id);
    if (!local) {
      notify('No se encontró la tienda del enlace: puede estar dada de baja.', 'warning');
      return;
    }
    setBusqueda(local.codigo || '');
    // Al rol de consulta solo se le muestra la tienda: no se le abre para editarla.
    if (soloConsulta) return;
    handleOpenEdit(local);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locales, loading]);

  const dispararVerificacionCodigo = (codigo, currentEditingId) => {
    if (codigoDebounceRef.current) clearTimeout(codigoDebounceRef.current);
    // Cada cambio invalida la respuesta pendiente de un código anterior.
    const peticion = ++codigoPeticionRef.current;
    const trimmed = codigo.trim();
    if (!trimmed) {
      setCodigoConflict(null);
      setCodigoChecking(false);
      return;
    }
    setCodigoChecking(true);
    codigoDebounceRef.current = setTimeout(async () => {
      try {
        const conflict = await localesService.verificarCodigo(trimmed, currentEditingId || undefined);
        if (peticion === codigoPeticionRef.current) setCodigoConflict(conflict ?? null);
      } catch {
        if (peticion === codigoPeticionRef.current) setCodigoConflict(null);
      } finally {
        if (peticion === codigoPeticionRef.current) setCodigoChecking(false);
      }
    }, 500);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'pisoId' && !editingId && !prev.codigo.trim()) {
        next.codigo = sugerirCodigo(value);
      }
      return next;
    });
    if (name === 'codigo') {
      dispararVerificacionCodigo(value, editingId);
    }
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
    moneda: form.moneda || null,
    activo: form.activo || null,
    upe: form.upe.trim() || null,
    partidaElectronica: form.partidaElectronica?.trim() || null,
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
    const baseForm = {
      tipoPersona: prop.tipoPersona || 'natural',
      razonSocial: prop.razonSocial || '',
      ruc: prop.ruc || '',
      dni: prop.dni || '',
      representanteLegal: prop.representanteLegal || '',
      telefono: prop.telefono || '',
      celular: prop.celular || '',
      direccion: prop.direccion || '',
      orden: prop.orden ?? 1,
    };
    if (!editingId) {
      setEditingPropId(prop._tempId);
      setPropForm(baseForm);
      setPropError('');
      setShowPropForm(true);
      return;
    }
    setEditingPropId(prop.propietarioId);
    setPropForm(baseForm);
    setPropError('');
    setShowPropForm(true);
  };

  const handleSaveProp = async () => {
    setSavingProp(true);
    setPropError('');
    const payload = {
      tipoPersona: propForm.tipoPersona || 'natural',
      razonSocial: propForm.tipoPersona === 'juridica' ? (propForm.razonSocial?.trim() || null) : null,
      ruc: propForm.ruc.trim() || null,
      dni: propForm.dni.trim() || null,
      representanteLegal: propForm.representanteLegal.trim() || null,
      telefono: propForm.telefono.trim() || null,
      celular: propForm.celular.trim() || null,
      direccion: propForm.direccion.trim() || null,
      orden: Number(propForm.orden) || 1,
    };

    if (!editingId) {
      // Flujo pendiente — sin llamada API, se grabará al crear la tienda
      if (editingPropId) {
        setPendingPropietarios((prev) =>
          prev.map((p) => p._tempId === editingPropId ? { ...payload, _tempId: editingPropId } : p)
        );
      } else {
        setPendingPropietarios((prev) => [
          ...prev,
          { ...payload, _tempId: `_pending_${Date.now()}_${Math.random().toString(36).slice(2)}` },
        ]);
      }
      setShowPropForm(false);
      setEditingPropId(null);
      setPropForm(EMPTY_PROP_FORM);
      setSavingProp(false);
      return;
    }

    // Flujo real — llamada API
    try {
      if (editingPropId) {
        await localesService.updatePropietario(editingId, editingPropId, payload);
      } else {
        await localesService.addPropietario(editingId, payload);
      }
      await cargarPropietarios(editingId);
      setShowPropForm(false);
      setEditingPropId(null);
      setPropForm(EMPTY_PROP_FORM);
      notify('Propietario guardado correctamente.', 'success');
      return true;
    } catch (err) {
      setPropError(err?.response?.data?.message ?? err?.message ?? 'Error al guardar el propietario.');
      return false;
    } finally {
      setSavingProp(false);
    }
  };

  const handleDeleteProp = async (propId) => {
    if (!editingId) {
      // Quitar de la lista pendiente
      setPendingPropietarios((prev) => prev.filter((p) => p._tempId !== propId));
      return;
    }
    try {
      await localesService.deletePropietario(editingId, propId);
      setPropietarios((prev) => prev.filter((p) => p.propietarioId !== propId));
    } catch {
      setPropError('No se pudo eliminar el propietario.');
    }
  };

  const handleSave = async () => {
    if (!form.codigo.trim()) {
      setFormError('El número de tienda es obligatorio.');
      return;
    }
    if (showPropForm) {
      setFormError('Hay un propietario con cambios sin guardar. Guarda o cancela el formulario de propietario antes de continuar.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = buildPayload();
      if (editingId) {
        await localesService.updateLocal(editingId, { ...payload, version: editingVersion });
        notify('Local actualizado correctamente.', 'success');
      } else {
        const created = await localesService.createLocal(payload);
        // Grabar propietarios pendientes con el nuevo ID
        const newTiendaId = created?.tiendaId ?? created?.id;
        if (newTiendaId && pendingPropietarios.length > 0) {
          for (const { _tempId, ...propPayload } of pendingPropietarios) {
            try {
              await localesService.addPropietario(newTiendaId, propPayload);
            } catch {
              // La tienda se creó; los propietarios fallidos se ignoran silenciosamente
            }
          }
        }
        notify('Local creado correctamente.', 'success');
      }
      setShowModal(false);
      if (selectedPisoId) {
        await cargarLocales(selectedPisoId);
      } else {
        await cargarTodosLosLocales();
      }
    } catch (err) {
      if (esFichaCambiada(err)) {
        setShowModal(false);
        notify(mensajeFichaCambiada(err), 'warning');
        if (selectedPisoId) await cargarLocales(selectedPisoId);
        else await cargarTodosLosLocales();
        return;
      }
      const msg = err?.response?.data?.message ?? err?.message ?? 'Error al guardar el local.';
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
      notify('Local eliminado.', 'success');
      if (selectedPisoId) {
        await cargarLocales(selectedPisoId);
      } else {
        await cargarTodosLosLocales();
      }
    } catch (err) {
      setShowDeleteModal(false);
      const msg = 'No se pudo eliminar el local.';
      notify(msg, 'danger');
      logError({ module: 'Tiendas', message: msg, error: err });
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

  // Locales filtrados por búsqueda de texto y selectores
  const filteredLocales = locales.filter((l) => {
    if (filtroSituacion && l.situacion !== filtroSituacion) return false;
    if (filtroActivo && l.activo !== filtroActivo) return false;
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      return (
        (l.codigo || '').toLowerCase().includes(q) ||
        (l.nombre || '').toLowerCase().includes(q) ||
        (l.pisoTexto || '').toLowerCase().includes(q) ||
        (l.upe || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return {
    selectedGaleria,
    soloConsulta,
    pisos, selectedPisoId, setSelectedPisoId,
    locales, filteredLocales, busqueda, setBusqueda,
    loading,
    showModal, setShowModal, editingId, form, formError, saving,
    showDeleteModal, setShowDeleteModal, deleteTarget,
    handleOpenCreate, handleOpenEdit, handleChange, handleSave,
    handleDeleteClick, handleDeleteConfirm, pisoNombre,
    upeConflict,
    codigoConflict, codigoChecking,
    filtroSituacion, setFiltroSituacion,
    filtroActivo, setFiltroActivo,
    // Propietarios reales
    propietarios, loadingProps, propForm, editingPropId, showPropForm, setShowPropForm,
    savingProp, propError,
    handlePropChange, handleAddPropClick, handleEditPropClick, handleSaveProp, handleDeleteProp,
    // Propietarios pendientes (tienda nueva)
    pendingPropietarios,
  };
};
