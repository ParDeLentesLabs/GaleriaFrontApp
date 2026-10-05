import React, { useState } from 'react';
import { normalizeGaleriaId } from '../../utils';
import { SectionSpinner, ButtonSpinner } from '../../../../components/Spinner';

export default function ModalCreateUsuario({
  showCreateUsuarioModal, closeCreateUsuarioModal, creatingUsuario,
  loadingCreateUsuarioModal, createUsuarioForm, handleCreateInputChange,
  handleCreateRoleChange, assignableRoles, isCreateRoleSuperAdmin,
  catalogoGaleriasCrear, handleCreateEmpresaToggle, handleCrearUsuario
}) {
  const [showPwd, setShowPwd] = useState(false);

  if (!showCreateUsuarioModal) return null;

  const passwordMismatch = createUsuarioForm.confirmPassword.length > 0 &&
    createUsuarioForm.password !== createUsuarioForm.confirmPassword;

  const isFormValid =
    createUsuarioForm.nombre.trim() &&
    createUsuarioForm.apellido.trim() &&
    createUsuarioForm.email.trim() &&
    createUsuarioForm.password.length >= 8 &&
    !passwordMismatch &&
    createUsuarioForm.rolId;

  return (
    <div className="modal-backdrop-accesos">
      <div className="modal-dialog-accesos">
        <div className="modal-content-accesos">
          <div className="modal-header-accesos">
            <h5 className="modal-title"><i className="bi bi-person-plus me-2"></i>Crear usuario</h5>
            <button className="btn-close" onClick={closeCreateUsuarioModal} disabled={creatingUsuario}></button>
          </div>

          <div className="modal-body-accesos">
            {loadingCreateUsuarioModal ? (
              <SectionSpinner />
            ) : (
              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="modal-create-usuario-nombre" className="form-label">Nombre <span className="text-danger">*</span></label>
                  <input id="modal-create-usuario-nombre" className="form-control" value={createUsuarioForm.nombre} onChange={(e) => handleCreateInputChange('nombre', e.target.value)} maxLength={100} />
                </div>
                <div className="col-md-6">
                  <label htmlFor="modal-create-usuario-apellido" className="form-label">Apellido <span className="text-danger">*</span></label>
                  <input id="modal-create-usuario-apellido" className="form-control" value={createUsuarioForm.apellido} onChange={(e) => handleCreateInputChange('apellido', e.target.value)} maxLength={100} />
                </div>
                <div className="col-md-6">
                  <label htmlFor="modal-create-usuario-email" className="form-label">Email <span className="text-danger">*</span></label>
                  <input id="modal-create-usuario-email" type="email" className="form-control" value={createUsuarioForm.email} onChange={(e) => handleCreateInputChange('email', e.target.value)} maxLength={250} />
                </div>
                <div className="col-md-6">
                  <label htmlFor="modal-create-usuario-nombre-de-usuario" className="form-label">Nombre de usuario</label>
                  <input id="modal-create-usuario-nombre-de-usuario" className="form-control" value={createUsuarioForm.nombreUsuario} onChange={(e) => handleCreateInputChange('nombreUsuario', e.target.value)} maxLength={100} />
                </div>
                <div className="col-md-6">
                  <label htmlFor="modal-create-usuario-telefono" className="form-label">Teléfono</label>
                  <input id="modal-create-usuario-telefono" className="form-control" value={createUsuarioForm.telefono} onChange={(e) => handleCreateInputChange('telefono', e.target.value)} maxLength={20} inputMode="tel" />
                </div>
                <div className="col-md-6">
                  <label htmlFor="modal-create-usuario-rol-inicial" className="form-label">Rol inicial <span className="text-danger">*</span></label>
                  <select id="modal-create-usuario-rol-inicial" className="form-select" value={createUsuarioForm.rolId} onChange={(e) => handleCreateRoleChange(e.target.value)}>
                    <option value="">Seleccione rol</option>
                    {assignableRoles.map((role) => (
                      <option key={role.roleId} value={role.roleId}>{role.name}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label htmlFor="modal-create-usuario-contrasena" className="form-label">Contraseña <span className="text-danger">*</span></label>
                  <div className="input-group">
                    <input id="modal-create-usuario-contrasena"
                      type={showPwd ? 'text' : 'password'}
                      className="form-control"
                      value={createUsuarioForm.password}
                      onChange={(e) => handleCreateInputChange('password', e.target.value)}
                      autoComplete="new-password"
                    />
                    <button type="button" className="btn btn-outline-secondary" onClick={() => setShowPwd(p => !p)}
                            tabIndex={-1} aria-label={showPwd ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                      <i className={`bi ${showPwd ? 'bi-eye-slash' : 'bi-eye'}`} />
                    </button>
                  </div>
                  <div className="form-text">Mínimo 8 caracteres. Se la entrega usted a la persona, en privado: ella no puede cambiarla por su cuenta.</div>
                </div>
                <div className="col-md-6">
                  <label htmlFor="modal-create-usuario-confirmar-contrasena" className="form-label">Confirmar contraseña <span className="text-danger">*</span></label>
                  <div className="input-group">
                    <input id="modal-create-usuario-confirmar-contrasena"
                      type={showPwd ? 'text' : 'password'}
                      className={`form-control${passwordMismatch ? ' is-invalid' : ''}`}
                      value={createUsuarioForm.confirmPassword}
                      onChange={(e) => handleCreateInputChange('confirmPassword', e.target.value)}
                      autoComplete="new-password"
                    />
                    <button type="button" className="btn btn-outline-secondary" onClick={() => setShowPwd(p => !p)}
                            tabIndex={-1} aria-label={showPwd ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                      <i className={`bi ${showPwd ? 'bi-eye-slash' : 'bi-eye'}`} />
                    </button>
                    {passwordMismatch && <div className="invalid-feedback">Las contraseñas no coinciden</div>}
                  </div>
                </div>
                <div className="col-12">
                  <label className="form-label mb-1">Galerías</label>
                  {isCreateRoleSuperAdmin ? (
                    <div className="alert alert-info mb-0 py-2"><i className="bi bi-info-circle me-2"></i>SuperAdmin tiene acceso global; no requiere asignación manual de galerías.</div>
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
                <div className="col-12">
                  <small className="text-muted"><span className="text-danger">*</span> Campo obligatorio</small>
                </div>
              </div>
            )}
          </div>
          <div className="modal-footer-accesos">
            <button className="btn btn-secondary" onClick={closeCreateUsuarioModal} disabled={creatingUsuario}>Cancelar</button>
            <button className="btn btn-success" onClick={handleCrearUsuario} disabled={loadingCreateUsuarioModal || creatingUsuario || !isFormValid}>
              {creatingUsuario ? <><ButtonSpinner />Guardando...</> : 'Crear usuario'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
