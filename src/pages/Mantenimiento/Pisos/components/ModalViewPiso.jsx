import React from 'react';

export default function ModalViewPiso({ show, pisoToView, cerrarDetalle }) {
  if (!show || !pisoToView) return null;

  return (
    <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }} role="dialog">
      <div className="modal-dialog modal-dialog-centered" role="document">
        <div className="modal-content">
          <div className="modal-header bg-info bg-opacity-10">
            <h5 className="modal-title">
              <i className="bi bi-eye me-2"></i> Detalle del piso
            </h5>
            <button type="button" className="btn-close" onClick={cerrarDetalle}></button>
          </div>
          <div className="modal-body">
            <div className="row g-3">
              <div className="col-6">
                <small className="text-muted">Numero</small>
                <div className="fw-semibold">{pisoToView.numero}</div>
              </div>
              <div className="col-6">
                <small className="text-muted">Estado</small>
                <div className="fw-semibold">{pisoToView.activo ? 'Activo' : 'Inactivo'}</div>
              </div>
              <div className="col-12">
                <small className="text-muted">Nombre</small>
                <div className="fw-semibold">{pisoToView.nombre}</div>
              </div>
              <div className="col-12">
                <small className="text-muted">Descripcion</small>
                <div>{pisoToView.descripcion || '—'}</div>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline-secondary" onClick={cerrarDetalle}>
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}