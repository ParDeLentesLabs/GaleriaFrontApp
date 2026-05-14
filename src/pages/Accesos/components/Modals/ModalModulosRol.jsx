import React from 'react';

export default function ModalModulosRol({
  showModulosRolModal, currentRolModulos, closeModulosRolModal, savingModulosRol,
  loadingModulosRolModal, catalogoModulos, selectedModuloIds, handleToggleModuloRol,
  handleGuardarModulosRol
}) {
  if (!showModulosRolModal) return null;

  return (
    <div className="modal-backdrop-accesos">
      <div className="modal-dialog-accesos">
        <div className="modal-content-accesos">
          <div className="modal-header-accesos">
            <h5 className="modal-title">Módulos visibles por rol: {currentRolModulos?.name || '-'}</h5>
            <button className="btn-close" onClick={closeModulosRolModal} disabled={savingModulosRol}></button>
          </div>

          <div className="modal-body-accesos">
            {loadingModulosRolModal ? (
              <div className="text-center py-4">
                <div className="spinner-border" role="status"></div>
              </div>
            ) : (
              <>
                <div className="alert alert-info">Seleccione los módulos que estarán visibles para este rol en Sidebar y Home.</div>
                <div className="roles-checkbox-container">
                  {catalogoModulos.length === 0 ? (
                    <div className="text-muted small">No hay módulos habilitados para configurar.</div>
                  ) : (
                    catalogoModulos.map((modulo) => (
                      <div className="form-check" key={`modulo-rol-${modulo.moduloId}`}>
                        <input className="form-check-input" type="checkbox" id={`modulo-rol-${modulo.moduloId}`} checked={selectedModuloIds.includes(modulo.moduloId)} onChange={(e) => handleToggleModuloRol(modulo.moduloId, e.target.checked)} />
                        <label className="form-check-label" htmlFor={`modulo-rol-${modulo.moduloId}`}>
                          {modulo.nombre} {modulo.url ? ` (${modulo.url})` : ''}
                        </label>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>

          <div className="modal-footer-accesos">
            <button className="btn btn-secondary" onClick={closeModulosRolModal} disabled={savingModulosRol}>Cancelar</button>
            <button className="btn btn-success" onClick={handleGuardarModulosRol} disabled={loadingModulosRolModal || savingModulosRol}>
              {savingModulosRol ? 'Guardando...' : 'Guardar módulos visibles'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}