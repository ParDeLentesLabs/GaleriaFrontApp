import React from 'react';
import { mapEstadoBadge, isSuperAdminUser } from '../utils';

export default function UsuariosTab({
  rolePermissions, openCreateUsuarioModal, loadData,
  filtroTexto, setFiltroTexto, setUsuariosPage,
  filtroRol, setFiltroRol, nombresRoles,
  filtroEstado, setFiltroEstado, usuariosFiltrados,
  usuariosPaginados, canRevocarRoleToUser, handleRevocarRol,
  selectedRoleByUser, canAssignRoleToUser, setSelectedRoleByUser,
  assignableRoles, handleAsignarRol, handleReemplazarRol,
  openGaleriasModal, handleToggleEstado, canToggleEstadoUsuario,
  usuariosPage, usuariosTotalPages
}) {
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

      <div className="row g-2 mb-3">
        <div className="col-md-4">
          <input
            className="form-control form-control-sm"
            placeholder="Buscar por email o nombre"
            value={filtroTexto}
            onChange={(e) => {
              setFiltroTexto(e.target.value);
              setUsuariosPage(1);
            }}
          />
        </div>
        <div className="col-md-3">
          <select
            className="form-select form-select-sm"
            value={filtroRol}
            onChange={(e) => {
              setFiltroRol(e.target.value);
              setUsuariosPage(1);
            }}
          >
            <option value="">Todos los roles</option>
            {nombresRoles.map((rol) => (
              <option key={rol} value={rol}>{rol}</option>
            ))}
          </select>
        </div>
        <div className="col-md-3">
          <select
            className="form-select form-select-sm"
            value={filtroEstado}
            onChange={(e) => {
              setFiltroEstado(e.target.value);
              setUsuariosPage(1);
            }}
          >
            <option value="">Todos los estados</option>
            <option value="Activo">Activo</option>
            <option value="Inactivo">Inactivo</option>
            <option value="Eliminado">Eliminado</option>
          </select>
        </div>
        <div className="col-md-2 text-md-end">
          <small className="text-muted">{usuariosFiltrados.length} resultado(s)</small>
        </div>
      </div>

      <div className="table-responsive accesos-table-responsive">
        <table className="table table-striped table-hover accesos-table">
          <thead className="table-dark">
            <tr>
              <th>Email</th>
              <th>Nombre</th>
              <th>Roles actuales</th>
              <th>Estado</th>
              <th>Asignar rol</th>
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
                    <div className="d-flex flex-wrap gap-2">
                      {usuario.roles.map((roleName) => (
                        <span key={`${usuario.usuarioId}-${roleName}`} className="badge bg-light text-dark border">
                          {roleName}
                          <button
                            className="btn btn-sm ms-2 p-0 border-0 bg-transparent"
                            onClick={() => handleRevocarRol(usuario, roleName)}
                            title={canRevocarRoleToUser(usuario, roleName) ? `Quitar rol ${roleName}` : 'Sin permisos para revocar este rol'}
                            disabled={!canRevocarRoleToUser(usuario, roleName)}
                          >
                            <i className="bi bi-x-circle"></i>
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    '-'
                  )}
                </td>
                <td>
                  <span className={`badge bg-${mapEstadoBadge(usuario.estado)}`}>{usuario.estado}</span>
                  {isSuperAdminUser(usuario) && <span className="badge bg-dark ms-2">SuperAdmin</span>}
                </td>
                <td style={{ minWidth: 220 }}>
                  <div className="asignar-rol-cell">
                    <select
                      className="form-select form-select-sm"
                      value={selectedRoleByUser[usuario.usuarioId] || ''}
                      disabled={!canAssignRoleToUser(usuario)}
                      onChange={(e) => {
                        const roleId = e.target.value;
                        setSelectedRoleByUser((prev) => ({ ...prev, [usuario.usuarioId]: roleId }));
                      }}
                    >
                      <option value="">Seleccionar rol</option>
                      {assignableRoles.map((rol) => (
                        <option key={rol.roleId} value={rol.roleId}>
                          {rol.name}
                        </option>
                      ))}
                    </select>
                    <div className="asignar-rol-actions">
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => handleAsignarRol(usuario.usuarioId)}
                        disabled={!canAssignRoleToUser(usuario)}
                        title={!canAssignRoleToUser(usuario) ? 'Sin permisos para asignar rol' : 'Agregar un nuevo rol sin quitar los actuales'}
                      >
                        Agregar
                      </button>
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleReemplazarRol(usuario.usuarioId)}
                        disabled={!canAssignRoleToUser(usuario)}
                        title={!canAssignRoleToUser(usuario) ? 'Sin permisos para reemplazar rol' : 'Dejar un unico rol para este usuario'}
                      >
                        Reemplazar
                      </button>
                    </div>
                  </div>
                </td>
                <td className="text-center accesos-actions-cell">
                  <div className="accesos-actions-grid">
                    <button className="btn btn-sm btn-outline-info" onClick={() => openGaleriasModal(usuario)}>
                      Galerías
                    </button>
                    <button
                      className={`btn btn-sm ${usuario.estado === 'Activo' ? 'btn-outline-warning' : 'btn-outline-success'}`}
                      onClick={() => handleToggleEstado(usuario)}
                      disabled={!canToggleEstadoUsuario(usuario)}
                      title={!canToggleEstadoUsuario(usuario) ? 'Sin permisos o usuario protegido del sistema' : ''}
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
              <button
                className="page-link"
                onClick={() => setUsuariosPage((prev) => Math.max(1, prev - 1))}
                disabled={usuariosPage === 1}
              >
                &laquo;
              </button>
            </li>
            {Array.from({ length: usuariosTotalPages }, (_, i) => i + 1).map((num) => (
              <li key={num} className={`page-item${usuariosPage === num ? ' active' : ''}`}>
                <button className="page-link" onClick={() => setUsuariosPage(num)}>{num}</button>
              </li>
            ))}
            <li className={`page-item${usuariosPage === usuariosTotalPages ? ' disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setUsuariosPage((prev) => Math.min(usuariosTotalPages, prev + 1))}
                disabled={usuariosPage === usuariosTotalPages}
              >
                &raquo;
              </button>
            </li>
          </ul>
        </nav>
        <span className="ms-3 small text-muted">Página {usuariosPage} de {usuariosTotalPages}</span>
      </div>
    </div>
  );
}