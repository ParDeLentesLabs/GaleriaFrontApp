import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../../../context/AuthContext';
import { pisosEdificioService } from '../../../../api/services';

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

  const [pisos, setPisos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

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
    setError(null);
    try {
      const data = await pisosEdificioService.getPisosByGaleria(selectedGaleria.id);
      setPisos(data);
    } catch (err) {
      console.error('Error en cargarPisos:', err);
      setError(getApiErrorMessage(err, 'Error al cargar los pisos'));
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
      setError('El piso mínimo no puede ser mayor que el máximo');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const nuevosPisos = generarPisos(rangoConfig.pisoMinimo, rangoConfig.pisoMaximo, rangoConfig.incluirPlantaBaja);
      const pisosExistentes = pisos.map(p => p.numero);
      const numerosNuevos = nuevosPisos.map(p => p.numero);
      const conflictos = numerosNuevos.filter(num => pisosExistentes.includes(num));

      if (conflictos.length > 0) {
        setError(`Ya existen pisos con los números: ${conflictos.join(', ')}. Elige otro rango o elimina los pisos conflictivos primero.`);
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
      setSuccessMessage(`Se creo el rango de pisos (${rangoConfig.pisoMinimo} a ${rangoConfig.pisoMaximo}).`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Error al crear pisos'));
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
      setError('El nombre del piso no puede estar vacío');
      return;
    }
    if (pisoNumeroEnUso(editingData.numero, editingId)) {
      setError(`Ya existe un piso con el número ${editingData.numero}.`);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await pisosEdificioService.updatePiso(editingId, {
        numero: editingData.numero,
        nombre: editingData.nombre,
        descripcion: editingData.descripcion,
        activo: editingData.activo,
      });
      await cargarPisos();
      setSuccessMessage('Piso actualizado exitosamente');
      setTimeout(() => setSuccessMessage(''), 3000);
      cancelarEdicion();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Error al actualizar el piso'));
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
      setError('Debes escribir "Eliminar" para confirmar');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await pisosEdificioService.deletePiso(pisoToDelete.id);
      await cargarPisos();
      setSuccessMessage('Piso eliminado exitosamente');
      setTimeout(() => setSuccessMessage(''), 3000);
      setShowDeleteModal(false);
      setDeleteConfirmText('');
      setPisoToDelete(null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Error al eliminar el piso'));
    } finally {
      setLoading(false);
    }
  };

  const cancelarEliminacion = () => {
    setShowDeleteModal(false);
    setDeleteConfirmText('');
    setPisoToDelete(null);
    setError(null);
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
    setError(null);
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
      setError('El número del piso es requerido');
      return;
    }
    const numero = parseInt(newPisoForm.numero);
    if (pisoYaExiste(numero)) {
      setError(`Ya existe un piso con el número ${numero}. Elige otro número o edita el existente.`);
      return;
    }
    if (!newPisoForm.nombre || newPisoForm.nombre.trim() === '') {
      setError('El nombre del piso no puede estar vacío');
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
      setSuccessMessage('Piso agregado exitosamente');
      setTimeout(() => setSuccessMessage(''), 3000);
      setShowAddPisoModal(false);
      setNewPisoForm({ numero: '', nombre: '', descripcion: '' });
      setError(null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Error al agregar el piso'));
    } finally {
      setLoading(false);
    }
  };

  const cancelarAgregarPiso = () => {
    setShowAddPisoModal(false);
    setNewPisoForm({ numero: '', nombre: '', descripcion: '' });
    setError(null);
  };

  return {
    selectedGaleria,
    pisos, loading, error, setError, successMessage, setSuccessMessage,
    showCrearRango, setShowCrearRango, rangoConfig, handleRangoChange, handleRangoCheckboxChange, handleCrearRango, generarPisos, formatearNombrePiso,
    editingId, editingData, setEditingData, iniciarEdicion, cancelarEdicion, guardarEdicion,
    showDeleteModal, deleteConfirmText, setDeleteConfirmText, pisoToDelete, handleEliminarPiso, confirmarEliminacion, cancelarEliminacion,
    showAddPisoModal, newPisoForm, abrirModalAgregarPiso, handleNewPisoFormChange, confirmarAgregarPiso, cancelarAgregarPiso, pisoYaExiste,
    showViewModal, pisoToView, handleVerDetalle, cerrarDetalle,
    cargarPisos
  };
};