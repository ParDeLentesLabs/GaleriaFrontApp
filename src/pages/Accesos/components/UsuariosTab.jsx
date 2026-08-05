import React, { useState } from 'react';
import { mapEstadoBadge, isSuperAdminUser } from '../utils';

function ModalCambiarRol({ usuario, assignableRoles, selectedRoleId, onChangeRole, onConfirm, onClose, saving }) {
  if (!usuario) return null;
  const nombreCompleto = `${usuario.nombre || ''} ${usuario.apellido || ''}`.trim() || usuario.email;
  const currentRole = usuario.roles?.[0] || 'Sin rol';

  return (
    <div
      className="modal show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
      onClick={(e) => { if (e.target === e.currentTarget && !saving) onClose(); }}
    >
      <div className="modal-dialog modal-sm modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header py-2 bg-primary text-white">
            <h6 className="modal-title mb-0 fw-semibold">
              <i className="bi bi-shield-lock me-2" />Cambiar rol
            </h6>
            <button className="btn-close btn-close-white" onClick={onClose} disabled={saving} />
          </div>
          <div className="modal-body">
            <p className="small mb-1">
              Usuario: <strong>{nombreCompleto}</strong>
            </p>
            <p className="small text-muted mb-3">
              Rol actual: <span className="badge bg-light text-dark border">{currentRole}</span>
            </p>
            <label className="form-label small fw-semibold">Nuevo rol</label>
            <select
              className="form-select form-select-sm"
              value={selectedRoleId}
              onChange={(e) => onChangeRole(e.target.value)}
              disabled={saving}
            >
              <option value="">— Seleccionar rol —</option>
              {assignableRoles.map((rol) => (
                <option key={rol.roleId} value={rol.roleId}>{rol.name}</option>
              ))}
            </select>
            {selectedRoleId && usuario.roles?.length > 0 && (
              <p className="small text-muted mt-2 mb-0">
                <i className="bi bi-info-circle me-1" />
                Reemplazará todos los roles actuales por el seleccionado.
              </p>
            )}
          </div>
          <div className="modal-footer py-2">
            <button className="btn btn-secondary btn-sm" onClick={onClose} disabled={saving}>
              Cancelar
            </button>
            <button
              className="btn btn-primary btn-sm"
              onClick={onConfirm}
              disabled={!selectedRoleId || saving}
            >
              {saving
                ? <><span className="spinner-border spinner-border-sm me-1" />Guardando...</>
                : <><i className="bi bi-check2 me-1" />Confirmar</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UsuariosTab({
  rolePermissions, openCreateUsuarioModal, loadData,
  filtroTexto, setFiltroTexto, setUsuariosPage,
  filtroRol, setFiltroRol, nombresRoles,
  filtroEstado, setFiltroEstado, usuariosFiltrados,
  usuariosPaginados, canRevocarRoleToUser, handleRevocarRol,
  selectedRoleByUser, canAssignRoleToUser, setSelectedRoleByUser,
  assignableRoles, handleReemplazarRol,
  openGaleriasModal, handleToggleEstado, canToggleEstadoUsuario,
  usuariosPage, usuariosTotalPages,
}) {
  const [cambiarRolUsuario, setCambiarRolUsuario] = useState(null);
  const [savingRol, setSavingRol] = useState(false);

  const hasActiveFilters = filtroTexto || filtroRol || filtroEstado;

  const clearFilters = () => {
    setFiltroTexto('');
    setFiltroRol('');
    setFiltroEstado('');
    setUsuariosPage(1);
  };

  const openCambiarRol = (usuario) => {
    // Pre-selecciona el rol actual si está entre los asignables
    const currentRoleId = assignableRoles.find((r) => usuario.roles?.includes(r.name))?.roleId ?? '';
    setSelectedRoleByUser((prev) => ({ ...prev, [usuario.usuarioId]: String(currentRoleId) }));
    setCambiarRolUsuario(usuario);
  };

  const closeCambiarRol = () => {
    if (!savingRol) setCambiarRolUsuario(null);
  };

  const confirmCambiarRol = async () => {
    if (!cambiarRolUsuario) return;
    setSavingRol(true);
    try {
      await handleReemplazarRol(cambiarRolUsuario.usuarioId);
      setCambiarRolUsuario(null);
    } finally {
      setSavingRol(false);
    }
  };

  return (
    <div className="tab-content-accesos">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <small className="text-muted">
          {rolePermissions.manageRoles || rolePermissions.manageEstado
            ? 'Gestión activa: asignación de rol y cambio de estado.'
            : 'Modo solo lectura para su rol actual.'}
        </small>
        <div className="d-flex gap-2">
          {rolePermissions.manageRoles && (
            <button className="btn btn-primary btn-sm" onClick={openCreateUsuarioModal}>
              <i className="bi bi-person-plus me-1" />Nuevo usuario
            </button>
          )}
          <button className="btn btn-outline-secondary btn-sm" onClick={loadData}>
            <i className="bi bi-arrow-clockwise" />
          </button>
        </div>
      </div>

      <div className="row g-2 mb-3 align-items-center">
        <div className="col-md-4">
          <input
            className="form-control form-control-sm"
            placeholder="Buscar por email o nombre"
            value={filtroTexto}
            onChange={(e) => { setFiltroTexto(e.target.value); setUsuariosPage(1); }}
          />
        </div>
        <div className="col-md-3">
          <select
            className="form-select form-select-sm"
            value={filtroRol}
            onChange={(e) => { setFiltroRol(e.target.value); setUsuariosPage(1); }}
          >
            <option value="">Todos los roles</option>
            {nombresRoles.map((rol) => (
              <option key={rol} value={rol}>{rol}</option>
            ))}
          </select>
        </div>
        <div className="col-md-2">
          <select
            className="form-select form-select-sm"
            value={filtroEstado}
            onChange={(e) => { setFiltroEstado(e.target.value); setUsuariosPage(1); }}
          >
            <option value="">Todos los estados</option>
            <option value="Activo">Activo</option>
            <option value="Inactivo">Inactivo</option>
            <option value="Eliminado">Eliminado</option>
          </select>
        </div>
        <div className="col-md-3 d-flex gap-2 align-items-center justify-content-end">
          {hasActiveFilters && (
            <button className="btn btn-outline-secondary btn-sm" onClick={clearFilters} title="Limpiar filtros">
              <i className="bi bi-x-circle me-1" />Limpiar
            </button>
          )}
          <span className="badge bg-secondary rounded-pill">{usuariosFiltrados.length}</span>
        </div>
      </div>

      <div className="table-responsive accesos-table-responsive">
        <table className="table table-striped table-hover accesos-table">
          <thead className="table-dark">
            <tr>
              <th>Email</th>
              <th>Nombre</th>
              <th>Rol actual</th>
              <th>Estado</th>
              <th className="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuariosPaginados.map((usuario) => (
              <tr key={usuario.usuarioId}>
                <td>{usuario.email}</td>
                <td>{`${usuario.nombre || ''} ${usuario.apellido || ''}`.trim() || '—'}</td>
                <td>
                  {usuario.roles?.length ? (
                    <div className="d-flex flex-wrap gap-1">
                      {usuario.roles.map((roleName) => (
                        <span key={`${usuario.usuarioId}-${roleName}`} className="badge bg-light text-dark border">
                          {roleName}
                          {canRevocarRoleToUser(usuario, roleName) && (
                            <button
                              className="btn btn-sm ms-1 p-0 border-0 bg-transparent"
                              onClick={() => handleRevocarRol(usuario, roleName)}
                              title={`Quitar ${roleName}`}
                            >
                              <i className="bi bi-x" />
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-muted small">Sin rol</span>
                  )}
                </td>
                <td>
                  <span className={`badge bg-${mapEstadoBadge(usuario.estado)}`}>{usuario.estado}</span>
                  {isSuperAdminUser(usuario) && <span className="badge bg-dark ms-1">SA</span>}
                </td>
                <td className="text-center">
                  <div className="d-flex gap-1 justify-content-center flex-wrap">
                    {canAssignRoleToUser(usuario) && (
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => openCambiarRol(usuario)}
                        title="Cambiar rol del usuario"
                      >
                        <i className="bi bi-shield-lock me-1" />Rol
                      </button>
                    )}
                    <button
                      className="btn btn-sm btn-outline-info"
                      onClick={() => openGaleriasModal(usuario)}
                      title="Administrar galerías del usuario"
                    >
                      <i className="bi bi-building me-1" />Galerías
                    </button>
                    <button
                      className={`btn btn-sm ${usuario.estado === 'Activo' ? 'btn-outline-warning' : 'btn-outline-success'}`}
                      onClick={() => handleToggleEstado(usuario)}
                      disabled={!canToggleEstadoUsuario(usuario)}
                      title={!canToggleEstadoUsuario(usuario) ? 'Sin permisos o usuario protegido' : ''}
                    >
                      {usuario.estado === 'Activo' ? 'Desactivar' : 'Activar'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {usuariosPaginados.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-muted py-4">
                  No se encontraron usuarios con los filtros actuales.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="d-flex justify-content-end align-items-center mt-3">
        <nav aria-label="Paginacion Usuarios">
          <ul className="pagination pagination-sm mb-0">
            <li className={`page-item${usuariosPage === 1 ? ' disabled' : ''}`}>
              <button className="page-link" onClick={() => setUsuariosPage(1)} disabled={usuariosPage === 1}>«</button>
            </li>
            <li className={`page-item${usuariosPage === 1 ? ' disabled' : ''}`}>
              <button className="page-link" onClick={() => setUsuariosPage((p) => Math.max(1, p - 1))} disabled={usuariosPage === 1}>‹</button>
            </li>
            {Array.from({ length: Math.min(5, usuariosTotalPages) }, (_, i) => {
              const start = Math.max(1, Math.min(usuariosPage - 2, usuariosTotalPages - 4));
              const num = start + i;
              return num <= usuariosTotalPages ? (
                <li key={num} className={`page-item${usuariosPage === num ? ' active' : ''}`}>
                  <button className="page-link" onClick={() => setUsuariosPage(num)}>{num}</button>
                </li>
              ) : null;
            })}
            <li className={`page-item${usuariosPage === usuariosTotalPages ? ' disabled' : ''}`}>
              <button className="page-link" onClick={() => setUsuariosPage((p) => Math.min(usuariosTotalPages, p + 1))} disabled={usuariosPage === usuariosTotalPages}>›</button>
            </li>
            <li className={`page-item${usuariosPage === usuariosTotalPages ? ' disabled' : ''}`}>
              <button className="page-link" onClick={() => setUsuariosPage(usuariosTotalPages)} disabled={usuariosPage === usuariosTotalPages}>»</button>
            </li>
          </ul>
        </nav>
        <span className="ms-3 small text-muted">Página {usuariosPage} de {usuariosTotalPages}</span>
      </div>

      <ModalCambiarRol
        usuario={cambiarRolUsuario}
        assignableRoles={assignableRoles}
        selectedRoleId={cambiarRolUsuario ? (selectedRoleByUser[cambiarRolUsuario.usuarioId] ?? '') : ''}
        onChangeRole={(roleId) => {
          if (cambiarRolUsuario) {
            setSelectedRoleByUser((prev) => ({ ...prev, [cambiarRolUsuario.usuarioId]: roleId }));
          }
        }}
        onConfirm={confirmCambiarRol}
        onClose={closeCambiarRol}
        saving={savingRol}
      />
    </div>
  );
}
