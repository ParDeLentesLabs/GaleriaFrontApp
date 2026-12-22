import React from 'react';
import { isSuperAdminUser } from '../../utils';
import { SectionSpinner } from '../../../../components/Spinner';

export default function ModalGalerias({
  showGaleriasModal, currentUsuarioGalerias, closeGaleriasModal, loadingGaleriasModal,
  canManageGaleriasUsuario, catalogoGalerias, usuarioGalerias = [],
  selectedEmpresaIds, setSelectedEmpresaIds, handleGuardarGalerias
}) {
  if (!showGaleriasModal || !currentUsuarioGalerias) return null;

  // S-30: el rol que la persona tiene en cada una de sus galerías.
  const rolesEn = (id) => usuarioGalerias.find((g) => (g.empresaId ?? g.id) === id)?.rolesDeLaPersona || [];

  const canManage = canManageGaleriasUsuario(currentUsuarioGalerias);

  return (
    <div className="modal-backdrop-accesos">
      <div className="modal-dialog-accesos">
        <div className="modal-content-accesos">
          <div className="modal-header-accesos">
            <h5 className="modal-title">
              <i className="bi bi-building me-2"></i>
              Galerías — {currentUsuarioGalerias.email}
            </h5>
            <button className="btn-close" onClick={closeGaleriasModal}></button>
          </div>

          <div className="modal-body-accesos">
            {loadingGaleriasModal ? (
              <SectionSpinner />
            ) : (
              <>
                {isSuperAdminUser(currentUsuarioGalerias) && (
                  <div className="alert alert-info py-2 mb-3">
                    <i className="bi bi-info-circle me-2"></i>
                    Este usuario es SuperAdmin y ya tiene acceso global a todas las galerías activas.
                  </div>
                )}
                {!canManage && (
                  <div className="alert alert-warning py-2 mb-3">
                    <i className="bi bi-lock me-2"></i>
                    {currentUsuarioGalerias?.laAdministraSuperAdmin
                      ? 'Solo lectura: esta persona también trabaja en otra galería, así que sus galerías las cambia un SuperAdmin. Aquí se ven solo las suyas. Su rol en esta galería sí puede cambiarlo, con «Cambiar rol».'
                      : 'Modo solo lectura: su rol actual no puede administrar galerías.'}
                  </div>
                )}

                <p className="text-muted small mb-2">
                  Seleccione las galerías que tendrá acceso este usuario. Al guardar se reemplaza la lista completa.
                  Al lado de cada galería, el rol que tiene en ella; en una galería nueva toma el rol que tiene en esta.
                </p>

                {catalogoGalerias.length === 0 ? (
                  <div className="text-muted small py-2">No hay galerías disponibles.</div>
                ) : (
                  <div className="roles-checkbox-container">
                    {catalogoGalerias.map((g) => {
                      const id = g.empresaId ?? g.id;
                      if (!id) return null;
                      return (
                        <div className="form-check" key={`galeria-check-${id}`}>
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`galeria-${id}`}
                            checked={selectedEmpresaIds.includes(id)}
                            disabled={!canManage}
                            onChange={(e) => {
                              if (e.target.checked) setSelectedEmpresaIds((prev) => [...prev, id]);
                              else setSelectedEmpresaIds((prev) => prev.filter((x) => x !== id));
                            }}
                          />
                          <label className="form-check-label" htmlFor={`galeria-${id}`}>
                            {g.nombreComercial || g.razonSocial || `Galería ${id}`}
                          </label>
                          {selectedEmpresaIds.includes(id) && rolesEn(id).length > 0 && (
                            <span className="small text-muted ms-2">· {rolesEn(id).join(', ')}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-2 text-muted small">
                  {selectedEmpresaIds.length} de {catalogoGalerias.length} seleccionada(s)
                </div>
              </>
            )}
          </div>

          <div className="modal-footer-accesos">
            <button className="btn btn-secondary" onClick={closeGaleriasModal}>Cerrar</button>
            <button
              className="btn btn-success"
              onClick={handleGuardarGalerias}
              disabled={loadingGaleriasModal || !canManage}
            >
              <i className="bi bi-floppy me-1"></i>Guardar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
