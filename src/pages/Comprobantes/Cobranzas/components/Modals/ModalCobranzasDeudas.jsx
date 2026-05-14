import React from 'react';

function ModalCobranzasDeudas({ deudasModal, setDeudasModal, tienda, inquilino }) {
  if (!deudasModal) return null;

  return (
    <div className="modal d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.45)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header py-2">
            <h6 className="modal-title fw-bold text-danger">
              {deudasModal === 'alquileres' && 'Deudas del Cliente — Alquileres'}
              {deudasModal === 'mantenimiento' && 'Deudas del Cliente — Mantenimiento'}
              {deudasModal === 'sobre' && 'Impresión de Sobre de Deudas'}
            </h6>
            <button type="button" className="btn-close" onClick={() => setDeudasModal(null)} />
          </div>
          <div className="modal-body text-center py-4">
            <i className="bi bi-info-circle text-danger fs-1 mb-3"></i>
            <h5 className="fw-bold">Tienda: {tienda || 'N/A'}</h5>
            <p className="text-muted small">Inquilino: {inquilino || 'N/A'}</p>
            <div className="alert alert-secondary mt-3 mb-0 small text-start">
              El reporte de deudas (PDF/Impresión) se generará en una futura actualización,
              conectando con el endpoint de reportes.
            </div>
          </div>
          <div className="modal-footer justify-content-center py-2">
            <button className="btn btn-secondary btn-sm" onClick={() => setDeudasModal(null)}>Cerrar</button>
            <button className="btn btn-danger btn-sm">Generar Reporte</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalCobranzasDeudas;
