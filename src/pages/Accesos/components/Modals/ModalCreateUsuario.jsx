import React from 'react';
import { normalizeGaleriaId } from '../../utils';

export default function ModalCreateUsuario({
  showCreateUsuarioModal, closeCreateUsuarioModal, creatingUsuario,
  loadingCreateUsuarioModal, createUsuarioForm, handleCreateInputChange,
  handleCreateRoleChange, assignableRoles, isCreateRoleSuperAdmin,
  catalogoGaleriasCrear, handleCreateEmpresaToggle, handleCrearUsuario
}) {
  if (!showCreateUsuarioModal) return null;

  return (
    <div className="modal-backdrop-accesos">
      <div className="modal-dialog-accesos">
        <div className="modal-content-accesos">
          <div className="modal-header-accesos">
            <h5 className="modal-title">Crear usuario</h5>
            <button className="btn-close" onClick={closeCreateUsuarioModal} disabled={creatingUsuario}></button>
          </div>

          <div className="modal-body-accesos">
            {loadingCreateUsuarioModal ? (
              <div className="text-center py-4">
                <div className="spinner-border" role="status"></div>
              </div>
            ) : (
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Nombre</label>
                  <input className="form-control" value={createUsuarioForm.nombre} onChange={(e) => handleCreateInputChange('nombre', e.target.value)} maxLength={100} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Apellido</label>
                  <input className="form-control" value={createUsuarioForm.apellido} onChange={(e) => handleCreateInputChange('apellido', e.target.value)} maxLength={100} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" value={createUsuarioForm.email} onChange={(e) => handleCreateInputChange('email', e.target.value)} maxLength={250} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Nombre de usuario</label>
                  <input className="form-control" value={createUsuarioForm.nombreUsuario} onChange={(e) => handleCreateInputChange('nombreUsuario', e.target.value)} maxLength={100} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Teléfono</label>
                  <input className="form-control" value={createUsuarioForm.telefono} onChange={(e) => handleCreateInputChange('telefono', e.target.value)} maxLength={20} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Rol inicial</label>
                  <select className="form-select" value={createUsuarioForm.rolId} onChange={(e) => handleCreateRoleChange(e.target.value)}>
                    <option value="">Seleccione rol</option>
                    {assignableRoles.map((role) => (
                      <option key={role.roleId} value={role.roleId}>{role.name}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Contraseña</label>
                  <input type="password" className="form-control" value={createUsuarioForm.password} onChange={(e) => handleCreateInputChange('password', e.target.value)} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Confirmar contraseña</label>
                  <input type="password" className="form-control" value={createUsuarioForm.confirmPassword} onChange={(e) => handleCreateInputChange('confirmPassword', e.target.value)} />
                </div>
                <div className="col-12">
                  <label className="form-label mb-1">Galerías</label>
                  {isCreateRoleSuperAdmin ? (
                    <div className="alert alert-info mb-0">SuperAdmin tiene acceso global; no requiere asignación manual de galerías.</div>
                  ) : (
                    <div className="roles-checkbox-container">
                      {catalogoGaleriasCrear.length === 0 ? (
                        <div className="text-muted small">No hay galerías disponibles para asignar.</div>
                      ) : (
                        catalogoGaleriasCrear.map((g) => {
                          const id = normalizeGaleriaId(g);
                          if (!id) return null;
                          return (
                            <div className="form-check" key={`create-galeria-${id}`}>
                              <input className="form-check-input" type="checkbox" id={`create-galeria-${id}`} checked={createUsuarioForm.empresaIds.includes(id)} onChange={(e) => handleCreateEmpresaToggle(id, e.target.checked)} />
                              <label className="form-check-label" htmlFor={`create-galeria-${id}`}>
                                {g.nombreComercial || g.razonSocial || `Galería ${id}`}
                              </label>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="modal-footer-accesos">
            <button className="btn btn-secondary" onClick={closeCreateUsuarioModal} disabled={creatingUsuario}>Cancelar</button>
            <button className="btn btn-success" onClick={handleCrearUsuario} disabled={loadingCreateUsuarioModal || creatingUsuario}>
              {creatingUsuario ? 'Guardando...' : 'Crear usuario'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}