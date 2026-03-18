import { useState, useEffect, useContext } from 'react';
import Breadcrumb from '../../components/Breadcrumb';
import { AuthContext } from '../../context/AuthContext';
import { pisosEdificioService } from '../../api/services';
import useApi from '../../hooks/useApi';
import pisosData from '../../data/pisos.json';
import '../../styles/pages/Pisos.css';

function Pisos() {
  const authContext = useContext(AuthContext);
  let selectedGaleria = authContext?.selectedGaleria;
  const user = authContext?.user;
  
  // Fallback: intentar obtener de localStorage si no está en contexto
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
  
  // Estado para crear nuevo rango de pisos
  const [showCrearRango, setShowCrearRango] = useState(false);
  const [rangoConfig, setRangoConfig] = useState({
    pisoMinimo: 0,
    pisoMaximo: 5,
  });

  // Estado para editar piso
  const [editingId, setEditingId] = useState(null);
  const [editingData, setEditingData] = useState(null);

  // Estado para modal de eliminación
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [pisoToDelete, setPisoToDelete] = useState(null);

  // Estado para modal de agregar piso individual
  const [showAddPisoModal, setShowAddPisoModal] = useState(false);
  const [newPisoForm, setNewPisoForm] = useState({
    numero: '',
    nombre: '',
    descripcion: '',
  });

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Pisos', path: '/mantenimiento/pisos' }
  ];

  /**
   * Cargar pisos de la galería
   */
  useEffect(() => {
    if (selectedGaleria?.id) {
      cargarPisos();
    }
  }, [selectedGaleria?.id]);

  /**
   * Cargar pisos desde el servidor
   */
  const cargarPisos = async () => {
    setLoading(true);
    setError(null);
    try {
      // Primero intentar cargar desde localStorage (cambios guardados)
      const pisosGuardados = localStorage.getItem(`pisos_${selectedGaleria.id}`);
      if (pisosGuardados) {
        setPisos(JSON.parse(pisosGuardados));
        console.log(`Pisos cargados desde localStorage para galería ${selectedGaleria.id}:`, JSON.parse(pisosGuardados));
      } else {
        // Si no hay datos guardados, cargar desde el JSON (datos iniciales)
        // Cuando el backend esté listo, descomentar:
        // const data = await pisosEdificioService.getPisosByGaleria(selectedGaleria.id);
        // setPisos(data);
        
        // Por ahora, cargar desde JSON local
        const pisosIniciales = pisosData.filter(p => p.galeriaId === selectedGaleria.id || selectedGaleria.id === 1);
        setPisos(pisosIniciales);
        // Guardar en localStorage para futuras cargas
        localStorage.setItem(`pisos_${selectedGaleria.id}`, JSON.stringify(pisosIniciales));
        console.log(`Pisos cargados desde JSON para galería ${selectedGaleria.id}:`, pisosIniciales);
      }
    } catch (err) {
      console.error('Error en cargarPisos:', err);
      setError('Error al cargar los pisos: ' + (err.message || 'Error desconocido'));
    } finally {
      setLoading(false);
    }
  };

  /**
   * Generar pisos basado en el rango (mínimo a máximo)
   */
  const generarPisos = (minimo, maximo) => {
    const nuevosPisos = [];
    // Obtener el ID máximo actual para asignar IDs secuenciales
    const maxId = pisos.length > 0 ? Math.max(...pisos.map(p => typeof p.id === 'number' ? p.id : parseInt(p.id) || 0)) : 0;
    
    for (let i = minimo; i <= maximo; i++) {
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

  /**
   * Formatear nombre del piso: -2 -> "Sótano 2", -1 -> "Sótano 1", 0 -> "Planta Baja", 1+ -> "Piso 1", etc.
   */
  const formatearNombrePiso = (numero) => {
    if (numero < 0) {
      return `Sótano ${Math.abs(numero)}`;
    }
    if (numero === 0) {
      return 'Planta Baja';
    }
    return `Piso ${numero}`;
  };

  /**
   * Manejar cambios en el rango de configuración
   */
  const handleRangoChange = (e) => {
    const { name, value } = e.target;
    setRangoConfig(prev => ({
      ...prev,
      [name]: parseInt(value) || 0
    }));
  };

  /**
   * Crear pisos en lote
   */
  const handleCrearRango = async () => {
    if (rangoConfig.pisoMinimo > rangoConfig.pisoMaximo) {
      setError('El piso mínimo no puede ser mayor que el máximo');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const nuevosPisos = generarPisos(rangoConfig.pisoMinimo, rangoConfig.pisoMaximo);
      
      // Validar que no haya conflictos con pisos existentes
      const pisosExistentes = pisos.map(p => p.numero);
      const numerosNuevos = nuevosPisos.map(p => p.numero);
      const conflictos = numerosNuevos.filter(num => pisosExistentes.includes(num));
      
      if (conflictos.length > 0) {
        setError(`Ya existen pisos con los números: ${conflictos.join(', ')}. 
        Elige otro rango o elimina los pisos conflictivos primero.`);
        setLoading(false);
        return;
      }

      // Cuando el backend esté listo:
      // await pisosEdificioService.batchCreatePisos({
      //   pisoMinimo: rangoConfig.pisoMinimo,
      //   pisoMaximo: rangoConfig.pisoMaximo,
      //   galeriaId: selectedGaleria.id
      // });

      // OPCIÓN A: Combinar con los existentes (no reemplazar)
      const pisosCombinados = [...pisos, ...nuevosPisos];
      
      setPisos(pisosCombinados);
      localStorage.setItem(`pisos_${selectedGaleria.id}`, JSON.stringify(pisosCombinados));
      setShowCrearRango(false);
      setRangoConfig({ pisoMinimo: 0, pisoMaximo: 5 }); // Reset del formulario
      setSuccessMessage(`${nuevosPisos.length} pisos han sido agregados exitosamente. Total: ${pisosCombinados.length} pisos`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError('Error al crear pisos: ' + (err.message || 'Error desconocido'));
    } finally {
      setLoading(false);
    }
  };

  /**
   * Iniciar edición de un piso
   */
  const iniciarEdicion = (piso) => {
    setEditingId(piso.id);
    setEditingData({ ...piso });
  };

  /**
   * Cancelar edición
   */
  const cancelarEdicion = () => {
    setEditingId(null);
    setEditingData(null);
  };

  /**
   * Guardar cambios de edición
   */
  const guardarEdicion = async () => {
    if (!editingData.nombre || editingData.nombre.trim() === '') {
      setError('El nombre del piso no puede estar vacío');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Cuando el backend esté listo:
      // await pisosEdificioService.updatePiso(editingId, editingData);

      const pisoActualizado = pisos.map(p => 
        p.id === editingId ? editingData : p
      );
      
      setPisos(pisoActualizado);
      localStorage.setItem(`pisos_${selectedGaleria.id}`, JSON.stringify(pisoActualizado));
      setSuccessMessage('Piso actualizado exitosamente');
      setTimeout(() => setSuccessMessage(''), 3000);
      cancelarEdicion();
    } catch (err) {
      setError('Error al actualizar el piso: ' + (err.message || 'Error desconocido'));
    } finally {
      setLoading(false);
    }
  };

  /**
   * Abrir modal de eliminación
   */
  const handleEliminarPiso = (id) => {
    setPisoToDelete(pisos.find(p => p.id === id));
    setDeleteConfirmText('');
    setShowDeleteModal(true);
  };

  /**
   * Confirmar eliminación del piso
   */
  const confirmarEliminacion = async () => {
    if (deleteConfirmText !== 'Eliminar') {
      setError('Debes escribir "Eliminar" para confirmar');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Cuando el backend esté listo:
      // await pisosEdificioService.deletePiso(pisoToDelete.id);

      const pisosFiltrados = pisos.filter(p => p.id !== pisoToDelete.id);
      setPisos(pisosFiltrados);
      localStorage.setItem(`pisos_${selectedGaleria.id}`, JSON.stringify(pisosFiltrados));
      setSuccessMessage('Piso eliminado exitosamente');
      setTimeout(() => setSuccessMessage(''), 3000);
      setShowDeleteModal(false);
      setDeleteConfirmText('');
      setPisoToDelete(null);
    } catch (err) {
      setError('Error al eliminar el piso: ' + (err.message || 'Error desconocido'));
    } finally {
      setLoading(false);
    }
  };

  /**
   * Cancelar eliminación
   */
  const cancelarEliminacion = () => {
    setShowDeleteModal(false);
    setDeleteConfirmText('');
    setPisoToDelete(null);
    setError(null);
  };

  /**
   * Agregar un piso individual
   */
  /**
   * Abrir modal para agregar piso individual
   */
  const abrirModalAgregarPiso = () => {
    setNewPisoForm({
      numero: '',
      nombre: '',
      descripcion: '',
    });
    setError(null);
    setShowAddPisoModal(true);
  };

  /**
   * Manejar cambios en el formulario de nuevo piso
   */
  const handleNewPisoFormChange = (e) => {
    const { name, value } = e.target;
    let updatedForm = { ...newPisoForm, [name]: value };

    // Auto-generar nombre si cambia el número
    if (name === 'numero' && value !== '') {
      updatedForm.nombre = formatearNombrePiso(parseInt(value) || 0);
    }

    setNewPisoForm(updatedForm);
  };

  /**
   * Validar que no exista un piso con el mismo número
   */
  const pisoYaExiste = (numero) => {
    return pisos.some(p => p.numero === parseInt(numero));
  };

  /**
   * Confirmar adición de nuevo piso
   */
  const confirmarAgregarPiso = async () => {
    // Validaciones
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
      // Generar ID secuencial basado en el máximo ID actual
      const maxId = pisos.length > 0 ? Math.max(...pisos.map(p => typeof p.id === 'number' ? p.id : parseInt(p.id) || 0)) : 0;
      
      const nuevoPiso = {
        id: maxId + 1,
        numero: numero,
        nombre: newPisoForm.nombre,
        galeriaId: selectedGaleria.id,
        activo: true,
        descripcion: newPisoForm.descripcion || '',
      };

      // Cuando el backend esté listo:
      // await pisosEdificioService.createPiso(nuevoPiso);

      setPisos([...pisos, nuevoPiso]);
      localStorage.setItem(`pisos_${selectedGaleria.id}`, JSON.stringify([...pisos, nuevoPiso]));
      setSuccessMessage('Piso agregado exitosamente');
      setTimeout(() => setSuccessMessage(''), 3000);
      setShowAddPisoModal(false);
      setNewPisoForm({
        numero: '',
        nombre: '',
        descripcion: '',
      });
      setError(null);
    } catch (err) {
      setError('Error al agregar el piso: ' + (err.message || 'Error desconocido'));
    } finally {
      setLoading(false);
    }
  };

  /**
   * Cancelar adición de piso
   */
  const cancelarAgregarPiso = () => {
    setShowAddPisoModal(false);
    setNewPisoForm({
      numero: '',
      nombre: '',
      descripcion: '',
    });
    setError(null);
  };

  /**
   * Toggle de estado activo/inactivo
   */
  const handleAgregarPiso = () => {
    abrirModalAgregarPiso();
  };

  /**
   * Toggle de estado activo/inactivo
   */
  const handleToggleActivo = (id) => {
    const pisoActualizado = pisos.map(p => 
      p.id === id ? { ...p, activo: !p.activo } : p
    );
    setPisos(pisoActualizado);
    localStorage.setItem(`pisos_${selectedGaleria.id}`, JSON.stringify(pisoActualizado));
  };

  if (!selectedGaleria) {
    return (
      <div className="container-fluid p-4">
        <Breadcrumb items={breadcrumbItems} />
        <div className="alert alert-warning mt-4" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          <strong>Galería no seleccionada</strong>
          <p className="mt-2 mb-0">
            Por favor, selecciona una galería/empresa antes de acceder a este módulo.
          </p>
          <small className="text-muted mt-2 d-block">
            Verifica que el localStorage contenga 'selectedGaleria'.
          </small>
        </div>
      </div>
    );
  }

  if (!selectedGaleria?.id && !selectedGaleria?.ID) {
    return (
      <div className="container-fluid p-4">
        <Breadcrumb items={breadcrumbItems} />
        <div className="alert alert-danger mt-4" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          <strong>Error de configuración</strong>
          <p className="mt-2 mb-0">
            La galería seleccionada no tiene un ID válido. Intenta seleccionar nuevamente.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <Breadcrumb items={breadcrumbItems} />

      {/* Mostrar mensajes de error */}
      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError(null)}></button>
        </div>
      )}

      {/* Mostrar mensajes de éxito */}
      {successMessage && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {successMessage}
          <button type="button" className="btn-close" onClick={() => setSuccessMessage('')}></button>
        </div>
      )}

      {/* Información de galería */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="card-title mb-0">
            <i className="bi bi-building me-2"></i>Galería: <strong>{selectedGaleria.nombre || selectedGaleria.name}</strong>
          </h5>
        </div>
      </div>

      {/* Botones de control */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-2 align-items-center">
            <div className="col-auto">
              <button
                className="btn btn-primary"
                onClick={() => setShowCrearRango(!showCrearRango)}
                disabled={loading}
              >
                <i className="bi bi-plus-circle me-2"></i>Crear Rango de Pisos
              </button>
            </div>
            <div className="col-auto">
              <button
                className="btn btn-success"
                onClick={handleAgregarPiso}
                disabled={loading}
              >
                <i className="bi bi-plus me-2"></i>Agregar Piso Individual
              </button>
            </div>
            <div className="col d-flex justify-content-end">
              <button
                className="btn btn-outline-secondary"
                onClick={cargarPisos}
                disabled={loading}
              >
                <i className="bi bi-arrow-clockwise me-2"></i>Actualizar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Panel de crear rango */}
      {showCrearRango && (
        <div className="card shadow-sm mb-4 border-warning">
          <div className="card-header bg-warning bg-opacity-10">
            <h6 className="mb-0">
              <i className="bi bi-sliders me-2"></i>Crear Rango de Pisos
            </h6>
          </div>
          <div className="card-body">
            <div className="row g-3 align-items-end">
              <div className="col-md-3">
                <label className="form-label fw-bold">Piso Mínimo (Sótanos)</label>
                <input
                  type="number"
                  className="form-control"
                  name="pisoMinimo"
                  value={rangoConfig.pisoMinimo}
                  onChange={handleRangoChange}
                  placeholder="Ej: -2"
                  disabled={loading}
                />
                <small className="text-muted d-block mt-1">
                  Números negativos = Sótanos (-1, -2, etc.)
                </small>
              </div>
              <div className="col-md-3">
                <label className="form-label fw-bold">Piso Máximo</label>
                <input
                  type="number"
                  className="form-control"
                  name="pisoMaximo"
                  value={rangoConfig.pisoMaximo}
                  onChange={handleRangoChange}
                  placeholder="Ej: 5"
                  disabled={loading}
                />
                <small className="text-muted d-block mt-1">
                  Números positivos = Pisos (1, 2, 3...)
                </small>
              </div>
              <div className="col-md-6">
                <div className="alert alert-info mb-0">
                  <strong>Resumen:</strong> Se crearán {rangoConfig.pisoMaximo - rangoConfig.pisoMinimo + 1} pisos:
                  <br />
                  {Array.from(
                    { length: rangoConfig.pisoMaximo - rangoConfig.pisoMinimo + 1 },
                    (_, i) => rangoConfig.pisoMinimo + i
                  ).map((num, idx) => (
                    <span key={idx}>
                      {formatearNombrePiso(num)}{idx < rangoConfig.pisoMaximo - rangoConfig.pisoMinimo ? ', ' : ''}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="row g-2 mt-3">
              <div className="col-auto">
                <button
                  className="btn btn-warning"
                  onClick={handleCrearRango}
                  disabled={loading}
                >
                  <i className="bi bi-check-circle me-2"></i>Crear Pisos
                </button>
              </div>
              <div className="col-auto">
                <button
                  className="btn btn-outline-secondary"
                  onClick={() => setShowCrearRango(false)}
                  disabled={loading}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lista de pisos */}
      <div className="card shadow-sm">
        <div className="card-header">
          <h6 className="mb-0">
            <i className="bi bi-list-ul me-2"></i>
            Pisos Configurados ({pisos.length})
          </h6>
        </div>
        <div className="card-body">
          {loading && (
            <div className="text-center">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Cargando...</span>
              </div>
            </div>
          )}

          {!loading && pisos.length === 0 && (
            <div className="alert alert-info text-center mb-0">
              <i className="bi bi-info-circle me-2"></i>
              <strong>No hay pisos configurados.</strong>
              <p className="mb-2 mt-2">
                Usa los botones de arriba para:
              </p>
              <ul className="list-unstyled">
                <li>📊 <strong>Crear Rango de Pisos</strong> - Define un rango (ejemplo: -1 a 5)</li>
                <li>➕ <strong>Agregar Piso Individual</strong> - Agrega pisos uno a uno</li>
              </ul>
            </div>
          )}

          {!loading && pisos.length > 0 && (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Número</th>
                    <th>Nombre</th>
                    <th>Descripción</th>
                    <th className="text-center">Estado</th>
                    <th className="text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {[...pisos].sort((a, b) => b.numero - a.numero).map((piso) => (
                    <tr key={piso.id} className={!piso.activo ? 'opacity-50' : ''}>
                      {editingId === piso.id ? (
                        <>
                          <td>
                            <input
                              type="number"
                              className="form-control form-control-sm"
                              value={editingData.numero}
                              onChange={(e) => setEditingData({
                                ...editingData,
                                numero: parseInt(e.target.value) || 0
                              })}
                              disabled={loading}
                            />
                          </td>
                          <td>
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              value={editingData.nombre}
                              onChange={(e) => setEditingData({
                                ...editingData,
                                nombre: e.target.value
                              })}
                              disabled={loading}
                            />
                          </td>
                          <td>
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              value={editingData.descripcion || ''}
                              onChange={(e) => setEditingData({
                                ...editingData,
                                descripcion: e.target.value
                              })}
                              placeholder="Opcional"
                              disabled={loading}
                            />
                          </td>
                          <td className="text-center">
                            <div className="form-check form-switch d-inline-block">
                              <input
                                className="form-check-input"
                                type="checkbox"
                                checked={editingData.activo}
                                onChange={(e) => setEditingData({
                                  ...editingData,
                                  activo: e.target.checked
                                })}
                                disabled={loading}
                              />
                            </div>
                          </td>
                          <td className="text-center">
                            <button
                              className="btn btn-sm btn-success me-2"
                              onClick={guardarEdicion}
                              disabled={loading}
                            >
                              <i className="bi bi-check"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-outline-secondary"
                              onClick={cancelarEdicion}
                              disabled={loading}
                            >
                              <i className="bi bi-x"></i>
                            </button>
                          </td>
                        </>
                      ) : (
                        <>
                          <td>
                            <strong>{piso.numero}</strong>
                          </td>
                          <td>
                            {piso.nombre}
                          </td>
                          <td>
                            {piso.descripcion || <span className="text-muted">—</span>}
                          </td>
                          <td className="text-center">
                            {piso.activo ? (
                              <span className="badge bg-success">
                                <i className="bi bi-check-circle me-1"></i>Activo
                              </span>
                            ) : (
                              <span className="badge bg-danger">
                                <i className="bi bi-x-circle me-1"></i>Inactivo
                              </span>
                            )}
                          </td>
                          <td className="text-center">
                            <button
                              className="btn btn-sm btn-primary me-2"
                              onClick={() => iniciarEdicion(piso)}
                              disabled={loading}
                              title="Editar"
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-warning me-2"
                              onClick={() => handleToggleActivo(piso.id)}
                              disabled={loading}
                              title={piso.activo ? 'Desactivar' : 'Activar'}
                            >
                              <i className={`bi bi-${piso.activo ? 'eye-slash' : 'eye'}`}></i>
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => handleEliminarPiso(piso.id)}
                              disabled={loading}
                              title="Eliminar"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal de confirmación de eliminación */}
      {showDeleteModal && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }} role="dialog">
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header bg-danger bg-opacity-10">
                <h5 className="modal-title">
                  <i className="bi bi-exclamation-triangle-fill text-danger me-2"></i>
                  Confirmar Eliminación
                </h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={cancelarEliminacion}
                  disabled={loading}
                ></button>
              </div>
              <div className="modal-body">
                <p className="mb-3">
                  <strong>¿Está seguro de que desea eliminar este piso?</strong>
                </p>
                <div className="alert alert-warning mb-3" role="alert">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  <strong>{pisoToDelete?.nombre}</strong> (Número: {pisoToDelete?.numero})
                  <br />
                  <small className="text-muted">Esta acción no se puede deshacer.</small>
                </div>
                <p className="mb-2">
                  Para confirmar, escribe la palabra <strong>"Eliminar"</strong> en el campo de abajo:
                </p>
                <input
                  type="text"
                  className="form-control form-control-lg"
                  placeholder="Escribe 'Eliminar'"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  disabled={loading}
                  autoFocus
                />
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={cancelarEliminacion}
                  disabled={loading}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={confirmarEliminacion}
                  disabled={loading || deleteConfirmText !== 'Eliminar'}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Eliminando...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-trash me-2"></i>
                      Eliminar Piso
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de agregar piso individual */}
      {showAddPisoModal && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }} role="dialog">
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header bg-success bg-opacity-10">
                <h5 className="modal-title">
                  <i className="bi bi-plus-circle text-success me-2"></i>
                  Agregar Piso Individual
                </h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={cancelarAgregarPiso}
                  disabled={loading}
                ></button>
              </div>
              <div className="modal-body">
                {error && (
                  <div className="alert alert-danger" role="alert">
                    <i className="bi bi-exclamation-triangle-fill me-2"></i>
                    {error}
                  </div>
                )}
                
                <div className="mb-3">
                  <label htmlFor="numeroPiso" className="form-label fw-bold">
                    <i className="bi bi-building me-2"></i>
                    Número del Piso <span className="text-danger">*</span>
                  </label>
                  <div className="input-group">
                    <input
                      type="number"
                      id="numeroPiso"
                      className="form-control form-control-lg"
                      placeholder="Ej: -1, 0, 1, 2..."
                      name="numero"
                      value={newPisoForm.numero}
                      onChange={handleNewPisoFormChange}
                      disabled={loading}
                      autoFocus
                    />
                    <span className="input-group-text">
                      <i className="bi bi-info-circle"></i>
                    </span>
                  </div>
                  <small className="text-muted d-block mt-2">
                    Negativo = Sótano (-1, -2) | Cero = Planta Baja | Positivo = Piso (1, 2...)
                  </small>

                  {/* Mostrar pisos disponibles */}
                  <div className="mt-3">
                    <small className="text-muted">
                      <strong>Pisos existentes:</strong> {pisos.length > 0 ? pisos.map(p => p.numero).sort((a, b) => b - a).join(', ') : 'Ninguno'}
                    </small>
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="nombrePiso" className="form-label fw-bold">
                    <i className="bi bi-type me-2"></i>
                    Nombre del Piso <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    id="nombrePiso"
                    className="form-control"
                    placeholder="Ej: Sótano 1, Planta Baja, Piso 1..."
                    name="nombre"
                    value={newPisoForm.nombre}
                    onChange={handleNewPisoFormChange}
                    disabled={loading}
                  />
                  <small className="text-muted d-block mt-1">
                    Se auto-genera según el número, pero puedes personalizarlo
                  </small>
                </div>

                <div className="mb-3">
                  <label htmlFor="descripcionPiso" className="form-label fw-bold">
                    <i className="bi bi-chat-left-text me-2"></i>
                    Descripción <span className="text-muted">(Opcional)</span>
                  </label>
                  <textarea
                    id="descripcionPiso"
                    className="form-control"
                    placeholder="Ej: Estacionamiento, Oficinas, Viviendas..."
                    name="descripcion"
                    value={newPisoForm.descripcion}
                    onChange={handleNewPisoFormChange}
                    disabled={loading}
                    rows="3"
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={cancelarAgregarPiso}
                  disabled={loading}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={confirmarAgregarPiso}
                  disabled={loading || newPisoForm.numero === '' || pisoYaExiste(parseInt(newPisoForm.numero))}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Agregando...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-plus-lg me-2"></i>
                      Agregar Piso
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Pisos;
