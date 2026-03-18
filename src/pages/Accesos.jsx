import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Breadcrumb from '../components/Breadcrumb';
import rolesData from '../data/roles.json';
import usuariosData from '../data/usuarios.json';
import modulosData from '../data/modulos.json';
import '../styles/pages/Accesos.css';

const Accesos = () => {
  // ===== TAB MANAGEMENT =====
  const [activeTab, setActiveTab] = useState('roles');
  
  // ===== GLOBAL STATE =====
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const authContext = useContext(AuthContext);
  const user = authContext?.user;

  // ===== ROLES TAB STATE =====
  const [roles, setRoles] = useState([]);
  const [showCrearRolModal, setShowCrearRolModal] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState(null);
  const [editingRoleData, setEditingRoleData] = useState(null);
  const [showDeleteRoleModal, setShowDeleteRoleModal] = useState(false);
  const [deleteRoleConfirmText, setDeleteRoleConfirmText] = useState('');
  const [roleToDelete, setRoleToDelete] = useState(null);
  const [newRoleForm, setNewRoleForm] = useState({
    name: '',
    description: '',
    modules: [],
  });

  // ===== USUARIOS TAB STATE =====
  const [usuarios, setUsuarios] = useState([]);
  const [showCrearUsuarioModal, setShowCrearUsuarioModal] = useState(false);
  const [editingUsuarioId, setEditingUsuarioId] = useState(null);
  const [editingUsuarioData, setEditingUsuarioData] = useState(null);
  const [showDeleteUsuarioModal, setShowDeleteUsuarioModal] = useState(false);
  const [deleteUsuarioConfirmText, setDeleteUsuarioConfirmText] = useState('');
  const [usuarioToDelete, setUsuarioToDelete] = useState(null);
  const [newUsuarioForm, setNewUsuarioForm] = useState({
    email: '',
    nombre: '',
    apellido: '',
    roles: [],
    estado: 'activo',
  });

  // ===== AUDITORÍA TAB STATE =====
  const [auditLog, setAuditLog] = useState([]);

  // ===== MODULOS STATE =====
  const [modulos, setModulos] = useState([]);

  // ===== LOAD DATA ON MOUNT =====
  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = () => {
    try {
      setLoading(true);
      
      // Load from localStorage or use mock data
      const rolesGuardados = localStorage.getItem('roles');
      const usuariosGuardados = localStorage.getItem('usuarios');
      const auditGuardado = localStorage.getItem('auditLog');
      
      setRoles(rolesGuardados ? JSON.parse(rolesGuardados) : rolesData);
      setUsuarios(usuariosGuardados ? JSON.parse(usuariosGuardados) : usuariosData);
      setAuditLog(auditGuardado ? JSON.parse(auditGuardado) : []);
      setModulos(modulosData);
      
      setLoading(false);
    } catch (error) {
      console.error('Error cargando datos:', error);
      setError('Error al cargar los datos');
      setLoading(false);
    }
  };

  // ===== AUDIT LOGGING =====
  const registrarAuditoria = (accion, detalles) => {
    const nuevoRegistro = {
      id: Date.now(),
      accion,
      detalles,
      usuario: user?.email || 'Usuario Desconocido',
      fecha: new Date().toISOString(),
    };
    
    const nuevoAudit = [...auditLog, nuevoRegistro];
    setAuditLog(nuevoAudit);
    localStorage.setItem('auditLog', JSON.stringify(nuevoAudit));
  };

  // ===== ALERT HANDLERS =====
  const mostrarExito = (mensaje) => {
    setSuccessMessage(mensaje);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const mostrarError = (mensaje) => {
    setError(mensaje);
    setTimeout(() => setError(null), 4000);
  };

  // ========== ROLES MANAGEMENT ==========

  // Create Role
  const handleCrearRol = () => {
    // Validaciones
    if (!newRoleForm.name.trim()) {
      mostrarError('El nombre del rol es requerido');
      return;
    }
    
    if (roles.some(r => r.name.toLowerCase() === newRoleForm.name.toLowerCase())) {
      mostrarError('Ya existe un rol con este nombre');
      return;
    }
    
    if (newRoleForm.modules.length === 0) {
      mostrarError('Debe asignar al menos un módulo');
      return;
    }

    const nuevoRol = {
      id: Date.now(),
      name: newRoleForm.name,
      description: newRoleForm.description,
      modules: newRoleForm.modules,
      fechaCreacion: new Date().toISOString(),
    };

    const rolesActualizados = [...roles, nuevoRol];
    setRoles(rolesActualizados);
    localStorage.setItem('roles', JSON.stringify(rolesActualizados));
    
    registrarAuditoria('CREAR_ROL', `Nuevo rol: ${newRoleForm.name}`);
    mostrarExito('Rol creado exitosamente');
    
    // Reset form
    setNewRoleForm({ name: '', description: '', modules: [] });
    setShowCrearRolModal(false);
  };

  // Edit Role
  const handleEditarRol = () => {
    if (!editingRoleData.name.trim()) {
      mostrarError('El nombre del rol es requerido');
      return;
    }
    
    const nombreDuplicado = roles.some(r => 
      r.id !== editingRoleId && 
      r.name.toLowerCase() === editingRoleData.name.toLowerCase()
    );
    
    if (nombreDuplicado) {
      mostrarError('Ya existe un rol con este nombre');
      return;
    }
    
    if (editingRoleData.modules.length === 0) {
      mostrarError('Debe asignar al menos un módulo');
      return;
    }

    const rolesActualizados = roles.map(r => 
      r.id === editingRoleId 
        ? {
            ...r,
            name: editingRoleData.name,
            description: editingRoleData.description,
            modules: editingRoleData.modules,
          }
        : r
    );
    
    setRoles(rolesActualizados);
    localStorage.setItem('roles', JSON.stringify(rolesActualizados));
    
    registrarAuditoria('EDITAR_ROL', `Rol editado: ${editingRoleData.name}`);
    mostrarExito('Rol actualizado exitosamente');
    
    setEditingRoleId(null);
    setEditingRoleData(null);
  };

  // Delete Role
  const handleEliminarRol = () => {
    if (deleteRoleConfirmText !== 'Eliminar') {
      mostrarError('Debe escribir "Eliminar" para confirmar');
      return;
    }

    const rolesActualizados = roles.filter(r => r.id !== roleToDelete.id);
    setRoles(rolesActualizados);
    localStorage.setItem('roles', JSON.stringify(rolesActualizados));
    
    registrarAuditoria('ELIMINAR_ROL', `Rol eliminado: ${roleToDelete.name}`);
    mostrarExito('Rol eliminado exitosamente');
    
    setShowDeleteRoleModal(false);
    setDeleteRoleConfirmText('');
    setRoleToDelete(null);
  };

  const abrirModalEditarRol = (rol) => {
    setEditingRoleId(rol.id);
    setEditingRoleData({
      name: rol.name,
      description: rol.description,
      modules: rol.modules || [],
    });
  };

  const abrirModalEliminarRol = (rol) => {
    setRoleToDelete(rol);
    setShowDeleteRoleModal(true);
    setDeleteRoleConfirmText('');
  };

  // ========== USUARIOS MANAGEMENT ==========

  // Create Usuario
  const handleCrearUsuario = () => {
    // Validaciones
    if (!newUsuarioForm.email.trim()) {
      mostrarError('El email es requerido');
      return;
    }
    
    if (!newUsuarioForm.nombre.trim()) {
      mostrarError('El nombre es requerido');
      return;
    }
    
    if (usuarios.some(u => u.email.toLowerCase() === newUsuarioForm.email.toLowerCase())) {
      mostrarError('Ya existe un usuario con este email');
      return;
    }
    
    if (newUsuarioForm.roles.length === 0) {
      mostrarError('Debe asignar al menos un rol');
      return;
    }

    const nuevoUsuario = {
      id: Date.now(),
      email: newUsuarioForm.email,
      nombre: newUsuarioForm.nombre,
      apellido: newUsuarioForm.apellido,
      roles: newUsuarioForm.roles,
      estado: 'activo',
      fechaCreacion: new Date().toISOString(),
    };

    const usuariosActualizados = [...usuarios, nuevoUsuario];
    setUsuarios(usuariosActualizados);
    localStorage.setItem('usuarios', JSON.stringify(usuariosActualizados));
    
    registrarAuditoria('CREAR_USUARIO', `Nuevo usuario: ${newUsuarioForm.email}`);
    mostrarExito('Usuario creado exitosamente');
    
    // Reset form
    setNewUsuarioForm({ email: '', nombre: '', apellido: '', roles: [], estado: 'activo' });
    setShowCrearUsuarioModal(false);
  };

  // Edit Usuario
  const handleEditarUsuario = () => {
    if (!editingUsuarioData.email.trim()) {
      mostrarError('El email es requerido');
      return;
    }
    
    if (!editingUsuarioData.nombre.trim()) {
      mostrarError('El nombre es requerido');
      return;
    }
    
    const emailDuplicado = usuarios.some(u => 
      u.id !== editingUsuarioId && 
      u.email.toLowerCase() === editingUsuarioData.email.toLowerCase()
    );
    
    if (emailDuplicado) {
      mostrarError('Ya existe un usuario con este email');
      return;
    }
    
    if (editingUsuarioData.roles.length === 0) {
      mostrarError('Debe asignar al menos un rol');
      return;
    }

    const usuariosActualizados = usuarios.map(u => 
      u.id === editingUsuarioId 
        ? {
            ...u,
            email: editingUsuarioData.email,
            nombre: editingUsuarioData.nombre,
            apellido: editingUsuarioData.apellido,
            roles: editingUsuarioData.roles,
          }
        : u
    );
    
    setUsuarios(usuariosActualizados);
    localStorage.setItem('usuarios', JSON.stringify(usuariosActualizados));
    
    registrarAuditoria('EDITAR_USUARIO', `Usuario editado: ${editingUsuarioData.email}`);
    mostrarExito('Usuario actualizado exitosamente');
    
    setEditingUsuarioId(null);
    setEditingUsuarioData(null);
  };

  // Delete Usuario
  const handleEliminarUsuario = () => {
    if (deleteUsuarioConfirmText !== 'Eliminar') {
      mostrarError('Debe escribir "Eliminar" para confirmar');
      return;
    }

    const usuariosActualizados = usuarios.filter(u => u.id !== usuarioToDelete.id);
    setUsuarios(usuariosActualizados);
    localStorage.setItem('usuarios', JSON.stringify(usuariosActualizados));
    
    registrarAuditoria('ELIMINAR_USUARIO', `Usuario eliminado: ${usuarioToDelete.email}`);
    mostrarExito('Usuario eliminado exitosamente');
    
    setShowDeleteUsuarioModal(false);
    setDeleteUsuarioConfirmText('');
    setUsuarioToDelete(null);
  };

  // Toggle Usuario Estado
  const handleToggleUsuarioEstado = (usuario) => {
    const nuevoEstado = usuario.estado === 'activo' ? 'inactivo' : 'activo';
    const usuariosActualizados = usuarios.map(u => 
      u.id === usuario.id 
        ? { ...u, estado: nuevoEstado }
        : u
    );
    
    setUsuarios(usuariosActualizados);
    localStorage.setItem('usuarios', JSON.stringify(usuariosActualizados));
    
    registrarAuditoria(
      'TOGGLE_USUARIO_ESTADO', 
      `Estado de ${usuario.email} cambiado a: ${nuevoEstado}`
    );
    mostrarExito(`Usuario marcado como ${nuevoEstado}`);
  };

  const abrirModalEditarUsuario = (usuario) => {
    setEditingUsuarioId(usuario.id);
    setEditingUsuarioData({
      email: usuario.email,
      nombre: usuario.nombre,
      apellido: usuario.apellido || '',
      roles: usuario.roles || [],
    });
  };

  const abrirModalEliminarUsuario = (usuario) => {
    setUsuarioToDelete(usuario);
    setShowDeleteUsuarioModal(true);
    setDeleteUsuarioConfirmText('');
  };

  // ===== HELPER FUNCTIONS =====
  const obtenerNombresModulos = (moduleIds) => {
    return moduleIds 
      .map(id => modulos.find(m => m.id === id)?.name || id)
      .join(', ');
  };

  const obtenerNombresRoles = (roleIds) => {
    return roleIds 
      .map(id => roles.find(r => r.id === id)?.name || id)
      .join(', ');
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleString('es-ES');
  };

  // ===== RENDER TAB CONTENT =====

  const renderRolesTab = () => (
    <div className="tab-content-accesos">
      {/* Create Button */}
      <div className="mb-4">
        <button 
          className="btn btn-primary"
          onClick={() => setShowCrearRolModal(true)}
        >
          <i className="bi bi-plus-circle"></i> Crear Nuevo Rol
        </button>
      </div>

      {/* Roles Table */}
      {roles.length === 0 ? (
        <div className="alert alert-info text-center py-5">
          <i className="bi bi-info-circle"></i> No hay roles registrados. Cree el primero.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-hover">
            <thead className="table-dark">
              <tr>
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Módulos</th>
                <th className="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {roles.map(rol => (
                <tr key={rol.id}>
                  <td className="fw-bold">{rol.name}</td>
                  <td>{rol.description || '-'}</td>
                  <td>{obtenerNombresModulos(rol.modules || []) || '-'}</td>
                  <td className="text-center">
                    <button 
                      className="btn btn-sm btn-warning me-2"
                      onClick={() => abrirModalEditarRol(rol)}
                      title="Editar rol"
                    >
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button 
                      className="btn btn-sm btn-danger"
                      onClick={() => abrirModalEliminarRol(rol)}
                      title="Eliminar rol"
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal: Crear/Editar Rol */}
      {showCrearRolModal && (
        <div className="modal-backdrop-accesos">
          <div className="modal-dialog-accesos">
            <div className="modal-content-accesos">
              <div className="modal-header-accesos">
                <h5 className="modal-title">Crear Nuevo Rol</h5>
                <button 
                  className="btn-close"
                  onClick={() => {
                    setShowCrearRolModal(false);
                    setNewRoleForm({ name: '', description: '', modules: [] });
                  }}
                ></button>
              </div>
              <div className="modal-body-accesos">
                <div className="mb-3">
                  <label className="form-label">Nombre del Rol *</label>
                  <input 
                    type="text"
                    className="form-control"
                    value={newRoleForm.name}
                    onChange={(e) => setNewRoleForm({ ...newRoleForm, name: e.target.value })}
                    placeholder="Ej: Gerente de Tienda"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Descripción</label>
                  <textarea 
                    className="form-control"
                    rows="3"
                    value={newRoleForm.description}
                    onChange={(e) => setNewRoleForm({ ...newRoleForm, description: e.target.value })}
                    placeholder="Descripción del rol..."
                  ></textarea>
                </div>
                <div className="mb-3">
                  <label className="form-label">Asignar Módulos *</label>
                  <div className="modules-checkbox-container">
                    {modulos.map(modulo => (
                      <div key={modulo.id} className="form-check">
                        <input 
                          type="checkbox"
                          className="form-check-input"
                          id={`modulo-${modulo.id}`}
                          checked={newRoleForm.modules.includes(modulo.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewRoleForm({
                                ...newRoleForm,
                                modules: [...newRoleForm.modules, modulo.id]
                              });
                            } else {
                              setNewRoleForm({
                                ...newRoleForm,
                                modules: newRoleForm.modules.filter(m => m !== modulo.id)
                              });
                            }
                          }}
                        />
                        <label className="form-check-label" htmlFor={`modulo-${modulo.id}`}>
                          {modulo.name}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer-accesos">
                <button 
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowCrearRolModal(false);
                    setNewRoleForm({ name: '', description: '', modules: [] });
                  }}
                >
                  Cancelar
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={handleCrearRol}
                >
                  Crear Rol
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Editar Rol */}
      {editingRoleId && editingRoleData && (
        <div className="modal-backdrop-accesos">
          <div className="modal-dialog-accesos">
            <div className="modal-content-accesos">
              <div className="modal-header-accesos">
                <h5 className="modal-title">Editar Rol</h5>
                <button 
                  className="btn-close"
                  onClick={() => {
                    setEditingRoleId(null);
                    setEditingRoleData(null);
                  }}
                ></button>
              </div>
              <div className="modal-body-accesos">
                <div className="mb-3">
                  <label className="form-label">Nombre del Rol *</label>
                  <input 
                    type="text"
                    className="form-control"
                    value={editingRoleData.name}
                    onChange={(e) => setEditingRoleData({ ...editingRoleData, name: e.target.value })}
                    placeholder="Ej: Gerente de Tienda"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Descripción</label>
                  <textarea 
                    className="form-control"
                    rows="3"
                    value={editingRoleData.description}
                    onChange={(e) => setEditingRoleData({ ...editingRoleData, description: e.target.value })}
                    placeholder="Descripción del rol..."
                  ></textarea>
                </div>
                <div className="mb-3">
                  <label className="form-label">Asignar Módulos *</label>
                  <div className="modules-checkbox-container">
                    {modulos.map(modulo => (
                      <div key={modulo.id} className="form-check">
                        <input 
                          type="checkbox"
                          className="form-check-input"
                          id={`edit-modulo-${modulo.id}`}
                          checked={editingRoleData.modules.includes(modulo.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setEditingRoleData({
                                ...editingRoleData,
                                modules: [...editingRoleData.modules, modulo.id]
                              });
                            } else {
                              setEditingRoleData({
                                ...editingRoleData,
                                modules: editingRoleData.modules.filter(m => m !== modulo.id)
                              });
                            }
                          }}
                        />
                        <label className="form-check-label" htmlFor={`edit-modulo-${modulo.id}`}>
                          {modulo.name}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer-accesos">
                <button 
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditingRoleId(null);
                    setEditingRoleData(null);
                  }}
                >
                  Cancelar
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={handleEditarRol}
                >
                  Actualizar Rol
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Confirmar Eliminación de Rol */}
      {showDeleteRoleModal && roleToDelete && (
        <div className="modal-backdrop-accesos">
          <div className="modal-dialog-accesos modal-alert">
            <div className="modal-content-accesos">
              <div className="modal-header-accesos border-danger">
                <h5 className="modal-title text-danger">
                  <i className="bi bi-exclamation-triangle"></i> Confirmar Eliminación
                </h5>
                <button 
                  className="btn-close"
                  onClick={() => {
                    setShowDeleteRoleModal(false);
                    setDeleteRoleConfirmText('');
                    setRoleToDelete(null);
                  }}
                ></button>
              </div>
              <div className="modal-body-accesos">
                <p>¿Está seguro que desea eliminar el rol <strong>{roleToDelete.name}</strong>?</p>
                <p className="text-muted">Para confirmar, escriba "Eliminar" en el campo de abajo:</p>
                <input 
                  type="text"
                  className="form-control"
                  placeholder="Escriba 'Eliminar' para confirmar"
                  value={deleteRoleConfirmText}
                  onChange={(e) => setDeleteRoleConfirmText(e.target.value)}
                />
              </div>
              <div className="modal-footer-accesos">
                <button 
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowDeleteRoleModal(false);
                    setDeleteRoleConfirmText('');
                    setRoleToDelete(null);
                  }}
                >
                  Cancelar
                </button>
                <button 
                  className="btn btn-danger"
                  onClick={handleEliminarRol}
                  disabled={deleteRoleConfirmText !== 'Eliminar'}
                >
                  Eliminar Rol
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderUsuariosTab = () => (
    <div className="tab-content-accesos">
      {/* Create Button */}
      <div className="mb-4">
        <button 
          className="btn btn-primary"
          onClick={() => setShowCrearUsuarioModal(true)}
        >
          <i className="bi bi-plus-circle"></i> Crear Nuevo Usuario
        </button>
      </div>

      {/* Usuarios Table */}
      {usuarios.length === 0 ? (
        <div className="alert alert-info text-center py-5">
          <i className="bi bi-info-circle"></i> No hay usuarios registrados. Cree el primero.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-hover">
            <thead className="table-dark">
              <tr>
                <th>Email</th>
                <th>Nombre</th>
                <th>Roles</th>
                <th>Estado</th>
                <th className="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map(usuario => (
                <tr key={usuario.id}>
                  <td>{usuario.email}</td>
                  <td>{usuario.nombre} {usuario.apellido || ''}</td>
                  <td>{obtenerNombresRoles(usuario.roles || []) || '-'}</td>
                  <td>
                    <span className={`badge bg-${usuario.estado === 'activo' ? 'success' : 'danger'}`}>
                      {usuario.estado === 'activo' ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="text-center">
                    <button 
                      className="btn btn-sm btn-info me-2"
                      onClick={() => handleToggleUsuarioEstado(usuario)}
                      title={`Marcar como ${usuario.estado === 'activo' ? 'inactivo' : 'activo'}`}
                    >
                      <i className={`bi bi-${usuario.estado === 'activo' ? 'lock' : 'unlock'}`}></i>
                    </button>
                    <button 
                      className="btn btn-sm btn-warning me-2"
                      onClick={() => abrirModalEditarUsuario(usuario)}
                      title="Editar usuario"
                    >
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button 
                      className="btn btn-sm btn-danger"
                      onClick={() => abrirModalEliminarUsuario(usuario)}
                      title="Eliminar usuario"
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal: Crear Usuario */}
      {showCrearUsuarioModal && (
        <div className="modal-backdrop-accesos">
          <div className="modal-dialog-accesos">
            <div className="modal-content-accesos">
              <div className="modal-header-accesos">
                <h5 className="modal-title">Crear Nuevo Usuario</h5>
                <button 
                  className="btn-close"
                  onClick={() => {
                    setShowCrearUsuarioModal(false);
                    setNewUsuarioForm({ email: '', nombre: '', apellido: '', roles: [], estado: 'activo' });
                  }}
                ></button>
              </div>
              <div className="modal-body-accesos">
                <div className="mb-3">
                  <label className="form-label">Email *</label>
                  <input 
                    type="email"
                    className="form-control"
                    value={newUsuarioForm.email}
                    onChange={(e) => setNewUsuarioForm({ ...newUsuarioForm, email: e.target.value })}
                    placeholder="usuario@ejemplo.com"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Nombre *</label>
                  <input 
                    type="text"
                    className="form-control"
                    value={newUsuarioForm.nombre}
                    onChange={(e) => setNewUsuarioForm({ ...newUsuarioForm, nombre: e.target.value })}
                    placeholder="Juan"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Apellido</label>
                  <input 
                    type="text"
                    className="form-control"
                    value={newUsuarioForm.apellido}
                    onChange={(e) => setNewUsuarioForm({ ...newUsuarioForm, apellido: e.target.value })}
                    placeholder="Pérez"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Asignar Roles *</label>
                  <div className="roles-checkbox-container">
                    {roles.map(rol => (
                      <div key={rol.id} className="form-check">
                        <input 
                          type="checkbox"
                          className="form-check-input"
                          id={`rol-${rol.id}`}
                          checked={newUsuarioForm.roles.includes(rol.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewUsuarioForm({
                                ...newUsuarioForm,
                                roles: [...newUsuarioForm.roles, rol.id]
                              });
                            } else {
                              setNewUsuarioForm({
                                ...newUsuarioForm,
                                roles: newUsuarioForm.roles.filter(r => r !== rol.id)
                              });
                            }
                          }}
                        />
                        <label className="form-check-label" htmlFor={`rol-${rol.id}`}>
                          {rol.name}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer-accesos">
                <button 
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowCrearUsuarioModal(false);
                    setNewUsuarioForm({ email: '', nombre: '', apellido: '', roles: [], estado: 'activo' });
                  }}
                >
                  Cancelar
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={handleCrearUsuario}
                >
                  Crear Usuario
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Editar Usuario */}
      {editingUsuarioId && editingUsuarioData && (
        <div className="modal-backdrop-accesos">
          <div className="modal-dialog-accesos">
            <div className="modal-content-accesos">
              <div className="modal-header-accesos">
                <h5 className="modal-title">Editar Usuario</h5>
                <button 
                  className="btn-close"
                  onClick={() => {
                    setEditingUsuarioId(null);
                    setEditingUsuarioData(null);
                  }}
                ></button>
              </div>
              <div className="modal-body-accesos">
                <div className="mb-3">
                  <label className="form-label">Email *</label>
                  <input 
                    type="email"
                    className="form-control"
                    value={editingUsuarioData.email}
                    onChange={(e) => setEditingUsuarioData({ ...editingUsuarioData, email: e.target.value })}
                    placeholder="usuario@ejemplo.com"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Nombre *</label>
                  <input 
                    type="text"
                    className="form-control"
                    value={editingUsuarioData.nombre}
                    onChange={(e) => setEditingUsuarioData({ ...editingUsuarioData, nombre: e.target.value })}
                    placeholder="Juan"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Apellido</label>
                  <input 
                    type="text"
                    className="form-control"
                    value={editingUsuarioData.apellido}
                    onChange={(e) => setEditingUsuarioData({ ...editingUsuarioData, apellido: e.target.value })}
                    placeholder="Pérez"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Asignar Roles *</label>
                  <div className="roles-checkbox-container">
                    {roles.map(rol => (
                      <div key={rol.id} className="form-check">
                        <input 
                          type="checkbox"
                          className="form-check-input"
                          id={`edit-rol-${rol.id}`}
                          checked={editingUsuarioData.roles.includes(rol.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setEditingUsuarioData({
                                ...editingUsuarioData,
                                roles: [...editingUsuarioData.roles, rol.id]
                              });
                            } else {
                              setEditingUsuarioData({
                                ...editingUsuarioData,
                                roles: editingUsuarioData.roles.filter(r => r !== rol.id)
                              });
                            }
                          }}
                        />
                        <label className="form-check-label" htmlFor={`edit-rol-${rol.id}`}>
                          {rol.name}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer-accesos">
                <button 
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditingUsuarioId(null);
                    setEditingUsuarioData(null);
                  }}
                >
                  Cancelar
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={handleEditarUsuario}
                >
                  Actualizar Usuario
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Confirmar Eliminación de Usuario */}
      {showDeleteUsuarioModal && usuarioToDelete && (
        <div className="modal-backdrop-accesos">
          <div className="modal-dialog-accesos modal-alert">
            <div className="modal-content-accesos">
              <div className="modal-header-accesos border-danger">
                <h5 className="modal-title text-danger">
                  <i className="bi bi-exclamation-triangle"></i> Confirmar Eliminación
                </h5>
                <button 
                  className="btn-close"
                  onClick={() => {
                    setShowDeleteUsuarioModal(false);
                    setDeleteUsuarioConfirmText('');
                    setUsuarioToDelete(null);
                  }}
                ></button>
              </div>
              <div className="modal-body-accesos">
                <p>¿Está seguro que desea eliminar el usuario <strong>{usuarioToDelete.email}</strong>?</p>
                <p className="text-muted">Para confirmar, escriba "Eliminar" en el campo de abajo:</p>
                <input 
                  type="text"
                  className="form-control"
                  placeholder="Escriba 'Eliminar' para confirmar"
                  value={deleteUsuarioConfirmText}
                  onChange={(e) => setDeleteUsuarioConfirmText(e.target.value)}
                />
              </div>
              <div className="modal-footer-accesos">
                <button 
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowDeleteUsuarioModal(false);
                    setDeleteUsuarioConfirmText('');
                    setUsuarioToDelete(null);
                  }}
                >
                  Cancelar
                </button>
                <button 
                  className="btn btn-danger"
                  onClick={handleEliminarUsuario}
                  disabled={deleteUsuarioConfirmText !== 'Eliminar'}
                >
                  Eliminar Usuario
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderAuditoriaTab = () => (
    <div className="tab-content-accesos">
      {/* Audit Log Table */}
      {auditLog.length === 0 ? (
        <div className="alert alert-info text-center py-5">
          <i className="bi bi-info-circle"></i> No hay registros de auditoría disponibles.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-sm">
            <thead className="table-dark">
              <tr>
                <th>Fecha/Hora</th>
                <th>Usuario</th>
                <th>Acción</th>
                <th>Detalles</th>
              </tr>
            </thead>
            <tbody>
              {auditLog.map(registro => (
                <tr key={registro.id}>
                  <td className="text-nowrap">{formatearFecha(registro.fecha)}</td>
                  <td>{registro.usuario}</td>
                  <td>
                    <span className="badge bg-info">{registro.accion}</span>
                  </td>
                  <td>{registro.detalles}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  // ===== MAIN RENDER =====
  return (
    <div className="accesos-container">
      <Breadcrumb items={[{ label: 'Accesos' }]} />
      
      {/* Alert Messages */}
      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          <i className="bi bi-exclamation-circle"></i> {error}
          <button 
            type="button"
            className="btn-close"
            onClick={() => setError(null)}
          ></button>
        </div>
      )}
      
      {successMessage && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          <i className="bi bi-check-circle"></i> {successMessage}
          <button 
            type="button"
            className="btn-close"
            onClick={() => setSuccessMessage(null)}
          ></button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      )}

      {!loading && (
        <>
          {/* Tab Navigation */}
          <ul className="nav nav-tabs accesos-tabs mb-4" role="tablist">
            <li className="nav-item" role="presentation">
              <button 
                className={`nav-link ${activeTab === 'roles' ? 'active' : ''}`}
                onClick={() => setActiveTab('roles')}
                type="button"
                role="tab"
              >
                <i className="bi bi-shield-lock"></i> Roles
              </button>
            </li>
            <li className="nav-item" role="presentation">
              <button 
                className={`nav-link ${activeTab === 'usuarios' ? 'active' : ''}`}
                onClick={() => setActiveTab('usuarios')}
                type="button"
                role="tab"
              >
                <i className="bi bi-people"></i> Usuarios
              </button>
            </li>
            <li className="nav-item" role="presentation">
              <button 
                className={`nav-link ${activeTab === 'auditoria' ? 'active' : ''}`}
                onClick={() => setActiveTab('auditoria')}
                type="button"
                role="tab"
              >
                <i className="bi bi-file-earmark-text"></i> Auditoría
              </button>
            </li>
          </ul>

          {/* Tab Content */}
          <div className="tab-content accesos-tab-content">
            {activeTab === 'roles' && renderRolesTab()}
            {activeTab === 'usuarios' && renderUsuariosTab()}
            {activeTab === 'auditoria' && renderAuditoriaTab()}
          </div>
        </>
      )}
    </div>
  );
};

export default Accesos;
