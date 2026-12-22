import { useState, useEffect, useContext } from 'react';
import { esFichaCambiada, mensajeFichaCambiada } from '../../../../utils/fichaCambiada';
import { AuthContext } from '../../../../context/AuthContext';
import { pisosEdificioService } from '../../../../api/services';
import { useToast } from '../../../../context/ToastContext';
import { logError } from '../../../../utils/errorLog';

export const usePisos = () => {
  const authContext = useContext(AuthContext);
  let selectedGaleria = authContext?.selectedGaleria;

  if (!selectedGaleria) {
    const galeriaFromStorage = localStorage.getItem('selectedGaleria');
    if (galeriaFromStorage) {
      try {
        selectedGaleria = JSON.parse(galeriaFromStorage);
      } catch (e) {
        console.error('Error parsing selectedGaleria from localStorage:', e);
      }
    }
  }

  const { notify } = useToast();

  const [pisos, setPisos] = useState([]);
  const [loading, setLoading] = useState(false);

  // Estados de interfaz
  const [showCrearRango, setShowCrearRango] = useState(false);
  const [rangoConfig, setRangoConfig] = useState({ pisoMinimo: 0, pisoMaximo: 5, incluirPlantaBaja: false });
  const [editingId, setEditingId] = useState(null);
  const [editingData, setEditingData] = useState(null);

  // Modales
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [pisoToDelete, setPisoToDelete] = useState(null);

  const [showAddPisoModal, setShowAddPisoModal] = useState(false);
  const [newPisoForm, setNewPisoForm] = useState({ numero: '', nombre: '', descripcion: '' });

  const [showViewModal, setShowViewModal] = useState(false);
  const [pisoToView, setPisoToView] = useState(null);

  const getApiErrorMessage = (err, fallback) => {
    const apiMessage = err?.response?.data?.message;
    if (apiMessage) return apiMessage;
    return fallback + (err?.message ? `: ${err.message}` : '');
  };

  useEffect(() => {
    if (selectedGaleria?.id) {
      cargarPisos();
    }
  }, [selectedGaleria?.id]);

  const cargarPisos = async () => {
    setLoading(true);
    try {
      const data = await pisosEdificioService.getPisosByGaleria(selectedGaleria.id);
      setPisos(data);
    } catch (err) {
      console.error('Error en cargarPisos:', err);
      const msg = getApiErrorMessage(err, 'Error al cargar los pisos');
      notify(msg, 'danger');
      logError({ module: 'Pisos', message: msg, error: err });
    } finally {
      setLoading(false);
    }
  };

  const formatearNombrePiso = (numero) => {
    if (numero < 0) return `Sótano ${Math.abs(numero)}`;
    if (numero === 0) return 'Planta Baja';
    return `Piso ${numero}`;
  };

  const generarPisos = (minimo, maximo, incluirPlantaBaja) => {
    const nuevosPisos = [];
    const maxId = pisos.length > 0 ? Math.max(...pisos.map(p => typeof p.id === 'number' ? p.id : parseInt(p.id) || 0)) : 0;
    for (let i = minimo; i <= maximo; i++) {
      if (!incluirPlantaBaja && i === 0) continue;
      nuevosPisos.push({
        id: maxId + i - minimo + 1,
        numero: i,
        nombre: formatearNombrePiso(i),
        galeriaId: selectedGaleria.id,
        activo: true,
        descripcion: '',
      });
    }
    return nuevosPisos;
  };

  const handleRangoChange = (e) => {
    const { name, value } = e.target;
    setRangoConfig(prev => ({ ...prev, [name]: parseInt(value) || 0 }));
  };

  const handleRangoCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setRangoConfig(prev => ({ ...prev, [name]: checked }));
  };

  const handleCrearRango = async () => {
    if (rangoConfig.pisoMinimo > rangoConfig.pisoMaximo) {
      notify('El piso mínimo no puede ser mayor que el máximo', 'warning');
      return;
    }
    setLoading(true);
    try {
      const nuevosPisos = generarPisos(rangoConfig.pisoMinimo, rangoConfig.pisoMaximo, rangoConfig.incluirPlantaBaja);
      const pisosExistentes = pisos.map(p => p.numero);
      const numerosNuevos = nuevosPisos.map(p => p.numero);
      const conflictos = numerosNuevos.filter(num => pisosExistentes.includes(num));

      if (conflictos.length > 0) {
        notify(`Ya existen pisos con los números: ${conflictos.join(', ')}. Elige otro rango o elimina los pisos conflictivos primero.`, 'warning');
        setLoading(false);
        return;
      }

      await pisosEdificioService.batchCreatePisos({
        pisoMinimo: rangoConfig.pisoMinimo,
        pisoMaximo: rangoConfig.pisoMaximo,
        galeriaId: selectedGaleria.id,
        incluirPlantaBaja: rangoConfig.incluirPlantaBaja
      });

      await cargarPisos();
      setShowCrearRango(false);
      setRangoConfig({ pisoMinimo: 0, pisoMaximo: 5, incluirPlantaBaja: false });
      notify(`Se creó el rango de pisos (${rangoConfig.pisoMinimo} a ${rangoConfig.pisoMaximo}).`, 'success');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Error al crear pisos');
      notify(msg, 'danger');
      logError({ module: 'Pisos', message: msg, error: err });
    } finally {
      setLoading(false);
    }
  };

  const iniciarEdicion = (piso) => {
    setEditingId(piso.id);
    setEditingData({ ...piso });
  };

  const cancelarEdicion = () => {
    setEditingId(null);
    setEditingData(null);
  };

  const pisoNumeroEnUso = (numero, excludeId) => {
    return pisos.some(p => p.numero === parseInt(numero) && p.id !== excludeId);
  };

  const guardarEdicion = async () => {
    if (!editingData.nombre || editingData.nombre.trim() === '') {
      notify('El nombre del piso no puede estar vacío', 'warning');
      return;
    }
    if (pisoNumeroEnUso(editingData.numero, editingId)) {
      notify(`Ya existe un piso con el número ${editingData.numero}.`, 'warning');
      return;
    }
    setLoading(true);
    try {
      await pisosEdificioService.updatePiso(editingId, {
        numero: editingData.numero,
        nombre: editingData.nombre,
        descripcion: editingData.descripcion,
        activo: editingData.activo,
        version: editingData.version ?? null, // S-32
      });
      await cargarPisos();
      notify('Piso actualizado exitosamente', 'success');
      cancelarEdicion();
    } catch (err) {
      if (esFichaCambiada(err)) {
        notify(mensajeFichaCambiada(err), 'warning');
        cancelarEdicion();
        await cargarPisos();
        return;
      }
      const msg = getApiErrorMessage(err, 'Error al actualizar el piso');
      notify(msg, 'danger');
      logError({ module: 'Pisos', message: msg, error: err });
    } finally {
      setLoading(false);
    }
  };

  const handleEliminarPiso = (id) => {
    setPisoToDelete(pisos.find(p => p.id === id));
    setDeleteConfirmText('');
    setShowDeleteModal(true);
  };

  const confirmarEliminacion = async () => {
    if (deleteConfirmText !== 'Eliminar') {
      notify('Debes escribir "Eliminar" para confirmar', 'warning');
      return;
    }
    setLoading(true);
    try {
      await pisosEdificioService.deletePiso(pisoToDelete.id);
      await cargarPisos();
      notify('Piso eliminado exitosamente', 'success');
      setShowDeleteModal(false);
      setDeleteConfirmText('');
      setPisoToDelete(null);
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Error al eliminar el piso');
      notify(msg, 'danger');
      logError({ module: 'Pisos', message: msg, error: err });
    } finally {
      setLoading(false);
    }
  };

  const cancelarEliminacion = () => {
    setShowDeleteModal(false);
    setDeleteConfirmText('');
    setPisoToDelete(null);
  };

  const handleVerDetalle = (piso) => {
    setPisoToView(piso);
    setShowViewModal(true);
  };

  const cerrarDetalle = () => {
    setShowViewModal(false);
    setPisoToView(null);
  };

  const abrirModalAgregarPiso = () => {
    setNewPisoForm({ numero: '', nombre: '', descripcion: '' });
    setShowAddPisoModal(true);
  };

  const handleNewPisoFormChange = (e) => {
    const { name, value } = e.target;
    let updatedForm = { ...newPisoForm, [name]: value };
    if (name === 'numero' && value !== '') {
      updatedForm.nombre = formatearNombrePiso(parseInt(value) || 0);
    }
    setNewPisoForm(updatedForm);
  };

  const pisoYaExiste = (numero) => {
    return pisos.some(p => p.numero === parseInt(numero));
  };

  const confirmarAgregarPiso = async () => {
    if (newPisoForm.numero === '' || newPisoForm.numero === null) {
      notify('El número del piso es requerido', 'warning');
      return;
    }
    const numero = parseInt(newPisoForm.numero);
    if (pisoYaExiste(numero)) {
      notify(`Ya existe un piso con el número ${numero}. Elige otro número o edita el existente.`, 'warning');
      return;
    }
    if (!newPisoForm.nombre || newPisoForm.nombre.trim() === '') {
      notify('El nombre del piso no puede estar vacío', 'warning');
      return;
    }
    setLoading(true);
    try {
      await pisosEdificioService.createPiso({
        numero: numero,
        nombre: newPisoForm.nombre,
        descripcion: newPisoForm.descripcion || '',
        activo: true,
      });
      await cargarPisos();
      notify('Piso agregado exitosamente', 'success');
      setShowAddPisoModal(false);
      setNewPisoForm({ numero: '', nombre: '', descripcion: '' });
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Error al agregar el piso');
      notify(msg, 'danger');
      logError({ module: 'Pisos', message: msg, error: err });
    } finally {
      setLoading(false);
    }
  };

  const cancelarAgregarPiso = () => {
    setShowAddPisoModal(false);
    setNewPisoForm({ numero: '', nombre: '', descripcion: '' });
  };

  return {
    selectedGaleria,
    pisos, loading,
    showCrearRango, setShowCrearRango, rangoConfig, handleRangoChange, handleRangoCheckboxChange, handleCrearRango, generarPisos, formatearNombrePiso,
    editingId, editingData, setEditingData, iniciarEdicion, cancelarEdicion, guardarEdicion,
    showDeleteModal, deleteConfirmText, setDeleteConfirmText, pisoToDelete, handleEliminarPiso, confirmarEliminacion, cancelarEliminacion,
    showAddPisoModal, newPisoForm, abrirModalAgregarPiso, handleNewPisoFormChange, confirmarAgregarPiso, cancelarAgregarPiso, pisoYaExiste,
    showViewModal, pisoToView, handleVerDetalle, cerrarDetalle,
    cargarPisos
  };
};
