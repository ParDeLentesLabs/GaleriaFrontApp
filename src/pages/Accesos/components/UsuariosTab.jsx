import React from 'react';
import { mapEstadoBadge, isSuperAdminUser } from '../utils';

export default function UsuariosTab({
  rolePermissions, openCreateUsuarioModal, loadData,
  filtroTexto, setFiltroTexto, setUsuariosPage,
  filtroRol, setFiltroRol, nombresRoles,
  filtroEstado, setFiltroEstado, usuariosFiltrados,
  usuariosPaginados, canRevocarRoleToUser, handleRevocarRol,
  selectedRoleByUser, canAssignRoleToUser, setSelectedRoleByUser,
  assignableRoles, handleReemplazarRol,
  openGaleriasModal, handleToggleEstado, canToggleEstadoUsuario,
  usuariosPage, usuariosTotalPages
}) {
  const hasActiveFilters = filtroTexto || filtroRol || filtroEstado;

  const clearFilters = () => {
    setFiltroTexto('');
    setFiltroRol('');
    setFiltroEstado('');
    setUsuariosPage(1);
  };

  return (
    <div className="tab-content-accesos">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <small className="text-muted">
          {rolePermissions.manageRoles || rolePermissions.manageEstado
            ? 'Gestión activa por API: asignación de rol y cambio de estado.'
            : 'Modo solo lectura para su rol actual.'}
        </small>
        <div className="d-flex gap-2">
          {rolePermissions.manageRoles && (
            <button className="btn btn-primary btn-sm" onClick={openCreateUsuarioModal}>
              <i className="bi bi-person-plus"></i> Nuevo usuario
            </button>
          )}
          <button className="btn btn-outline-secondary btn-sm" onClick={loadData}>
            <i className="bi bi-arrow-clockwise"></i> Refrescar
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
              <i className="bi bi-x-circle me-1"></i>Limpiar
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
              <th>Roles</th>
              <th>Estado</th>
              <th>Actualizar rol</th>
              <th className="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuariosPaginados.map((usuario) => (
              <tr key={usuario.usuarioId}>
                <td>{usuario.email}</td>
                <td>{`${usuario.nombre || ''} ${usuario.apellido || ''}`.trim() || '-'}</td>
                <td>
                  {usuario.roles?.length ? (
                    <div className="d-flex flex-wrap gap-1">
                      {usuario.roles.map((roleName) => (
                        <span key={`${usuario.usuarioId}-${roleName}`} className="badge bg-light text-dark border">
                          {roleName}
                          <button
                            className="btn btn-sm ms-1 p-0 border-0 bg-transparent"
                            onClick={() => handleRevocarRol(usuario, roleName)}
                            title={canRevocarRoleToUser(usuario, roleName) ? `Quitar ${roleName}` : 'Sin permisos'}
                            disabled={!canRevocarRoleToUser(usuario, roleName)}
                          >
                            <i className="bi bi-x"></i>
                          </button>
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
                <td style={{ minWidth: 200 }}>
                  <div className="d-flex gap-1">
                    <select
                      className="form-select form-select-sm"
                      value={selectedRoleByUser[usuario.usuarioId] || ''}
                      disabled={!canAssignRoleToUser(usuario)}
                      onChange={(e) => setSelectedRoleByUser((prev) => ({ ...prev, [usuario.usuarioId]: e.target.value }))}
                    >
                      <option value="">Seleccionar</option>
                      {assignableRoles.map((rol) => (
                        <option key={rol.roleId} value={rol.roleId}>{rol.name}</option>
                      ))}
                    </select>
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => handleReemplazarRol(usuario.usuarioId)}
                      disabled={!canAssignRoleToUser(usuario) || !selectedRoleByUser[usuario.usuarioId]}
                      title="Reemplaza todos los roles actuales por el seleccionado"
                    >
                      <i className="bi bi-check2"></i>
                    </button>
                  </div>
                </td>
                <td className="text-center accesos-actions-cell">
                  <div className="accesos-actions-grid">
                    <button className="btn btn-sm btn-outline-info" onClick={() => openGaleriasModal(usuario)}>
                      <i className="bi bi-building me-1"></i>Galerías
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
          </tbody>
        </table>
      </div>

      <div className="d-flex justify-content-end align-items-center mt-3">
        <nav aria-label="Paginacion Usuarios">
          <ul className="pagination pagination-sm mb-0">
            <li className={`page-item${usuariosPage === 1 ? ' disabled' : ''}`}>
              <button className="page-link" onClick={() => setUsuariosPage((prev) => Math.max(1, prev - 1))} disabled={usuariosPage === 1}>&laquo;</button>
            </li>
            {Array.from({ length: usuariosTotalPages }, (_, i) => i + 1).map((num) => (
              <li key={num} className={`page-item${usuariosPage === num ? ' active' : ''}`}>
                <button className="page-link" onClick={() => setUsuariosPage(num)}>{num}</button>
              </li>
            ))}
            <li className={`page-item${usuariosPage === usuariosTotalPages ? ' disabled' : ''}`}>
              <button className="page-link" onClick={() => setUsuariosPage((prev) => Math.min(usuariosTotalPages, prev + 1))} disabled={usuariosPage === usuariosTotalPages}>&raquo;</button>
            </li>
          </ul>
        </nav>
        <span className="ms-3 small text-muted">Página {usuariosPage} de {usuariosTotalPages}</span>
      </div>
    </div>
  );
}
