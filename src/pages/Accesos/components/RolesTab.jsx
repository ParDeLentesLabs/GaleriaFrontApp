import React from 'react';

export default function RolesTab({ 
  loadData, 
  rolesPaginados, 
  canManageRoleModules, 
  rolesPage, 
  rolesTotalPages, 
  setRolesPage, 
  openModulosRolModal 
}) {
  return (
    <div className="tab-content-accesos">
      <div className="d-flex justify-content-end mb-3">
        <button className="btn btn-outline-secondary btn-sm" onClick={loadData}>
          <i className="bi bi-arrow-clockwise"></i> Refrescar
        </button>
      </div>

      <div className="table-responsive accesos-table-responsive">
        <table className="table table-striped table-hover accesos-table">
          <thead className="table-dark">
            <tr>
              <th>Rol</th>
              <th>Descripción</th>
              <th>Sistema</th>
              <th className="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {rolesPaginados.map((rol) => (
              <tr key={rol.roleId}>
                <td className="fw-semibold">{rol.name}</td>
                <td>{rol.description || '-'}</td>
                <td>
                  <span className={`badge ${rol.isSystemRole ? 'bg-success' : 'bg-secondary'}`}>
                    {rol.isSystemRole ? 'Sí' : 'No'}
                  </span>
                </td>
                <td className="text-center">
                  {rol.name === 'SuperAdmin' ? (
                    <span className="badge bg-dark">Acceso global</span>
                  ) : (
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => openModulosRolModal(rol)}
                      disabled={!canManageRoleModules}
                      title={!canManageRoleModules ? 'Solo SuperAdmin/AdminGaleria pueden administrar módulos por rol' : 'Configurar módulos visibles para este rol'}
                    >
                      Módulos
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="d-flex justify-content-end align-items-center mt-3">
        <nav aria-label="Paginacion Roles">
          <ul className="pagination pagination-sm mb-0">
            <li className={`page-item${rolesPage === 1 ? ' disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setRolesPage((prev) => Math.max(1, prev - 1))}
                disabled={rolesPage === 1}
              >
                &laquo;
              </button>
            </li>
            {Array.from({ length: rolesTotalPages }, (_, i) => i + 1).map((num) => (
              <li key={num} className={`page-item${rolesPage === num ? ' active' : ''}`}>
                <button className="page-link" onClick={() => setRolesPage(num)}>{num}</button>
              </li>
            ))}
            <li className={`page-item${rolesPage === rolesTotalPages ? ' disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setRolesPage((prev) => Math.min(rolesTotalPages, prev + 1))}
                disabled={rolesPage === rolesTotalPages}
              >
                &raquo;
              </button>
            </li>
          </ul>
        </nav>
        <span className="ms-3 small text-muted">Página {rolesPage} de {rolesTotalPages}</span>
      </div>
    </div>
  );
}