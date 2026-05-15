import React from 'react';
import { isSuperAdminUser } from '../../utils';

export default function ModalGalerias({
  showGaleriasModal, currentUsuarioGalerias, closeGaleriasModal, loadingGaleriasModal,
  canManageGaleriasUsuario, empresaToAssign, setEmpresaToAssign, catalogoGalerias,
  handleAsignarGaleria, usuarioGalerias, handleRevocarGaleria, selectedEmpresaIds,
  setSelectedEmpresaIds, handleGuardarGalerias
}) {
  if (!showGaleriasModal || !currentUsuarioGalerias) return null;

  return (
    <div className="modal-backdrop-accesos">
      <div className="modal-dialog-accesos">
        <div className="modal-content-accesos">
          <div className="modal-header-accesos">
            <h5 className="modal-title">Galerías de {currentUsuarioGalerias.email}</h5>
            <button className="btn-close" onClick={closeGaleriasModal}></button>
          </div>

          <div className="modal-body-accesos">
            {loadingGaleriasModal ? (
              <div className="text-center py-4">
                <div className="spinner-border" role="status"></div>
              </div>
            ) : (
              <>
                {isSuperAdminUser(currentUsuarioGalerias) && (
                  <div className="alert alert-info">Este usuario es SuperAdmin y ya tiene acceso global a todas las galerías activas.</div>
                )}
                {!canManageGaleriasUsuario(currentUsuarioGalerias) && (
                  <div className="alert alert-warning">Modo solo lectura: su rol actual no puede administrar galerías en este módulo.</div>
                )}

                <div className="mb-3">
                  <label className="form-label">Asignación rápida</label>
                  <div className="d-flex gap-2">
                    <select className="form-select" value={empresaToAssign} onChange={(e) => setEmpresaToAssign(e.target.value)}>
                      <option value="">Seleccione galería</option>
                      {catalogoGalerias.map((g) => (
                        <option key={g.id} value={g.id}>{g.nombreComercial || `Galería ${g.id}`}</option>
                      ))}
                    </select>
                    <button className="btn btn-primary" onClick={handleAsignarGaleria} disabled={!canManageGaleriasUsuario(currentUsuarioGalerias)}>Asignar</button>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Asignadas actualmente</label>
                  {usuarioGalerias.length === 0 ? (
                    <div className="text-muted small">Sin galerías asignadas</div>
                  ) : (
                    <div className="d-flex flex-wrap gap-2">
                      {usuarioGalerias.map((g) => (
                        <span key={g.empresaId} className="badge bg-light text-dark border">
                          {g.nombreComercial || g.razonSocial || `Galería ${g.empresaId}`}
                          <button className="btn btn-sm ms-2 p-0 border-0 bg-transparent" onClick={() => handleRevocarGaleria(g.empresaId)} title="Revocar" disabled={!canManageGaleriasUsuario(currentUsuarioGalerias)}>
                            <i className="bi bi-x-circle"></i>
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="form-label">Reemplazo completo</label>
                  <div className="roles-checkbox-container">
                    {catalogoGalerias.map((g) => {
                      const id = g.id;
                      return (
                        <div className="form-check" key={id}>
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`galeria-${id}`}
                            checked={selectedEmpresaIds.includes(id)}
                            disabled={!canManageGaleriasUsuario(currentUsuarioGalerias)}
                            onChange={(e) => {
                              if (e.target.checked) setSelectedEmpresaIds((prev) => [...prev, id]);
                              else setSelectedEmpresaIds((prev) => prev.filter((x) => x !== id));
                            }}
                          />
                          <label className="form-check-label" htmlFor={`galeria-${id}`}>{g.nombreComercial || `Galería ${id}`}</label>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="modal-footer-accesos">
            <button className="btn btn-secondary" onClick={closeGaleriasModal}>Cerrar</button>
            <button className="btn btn-success" onClick={handleGuardarGalerias} disabled={loadingGaleriasModal || !canManageGaleriasUsuario(currentUsuarioGalerias)}>
              Guardar reemplazo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}