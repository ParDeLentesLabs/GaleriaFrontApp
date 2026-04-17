import React from 'react';

function ModalAlerta({ show, mensaje, onClose }) {
  if (!show) return null;

  return (
    <>
      <style>{`
        .modal-alerta-custom-font {
          font-size: 0.82rem;
        }
        .modal-alerta-custom-font .btn {
          font-size: 0.82rem;
        }
        .modal-alerta-custom-font p, .modal-alerta-custom-font h6 {
          font-size: 0.82rem !important;
        }
      `}</style>
      <div className="modal fade show d-block modal-alerta-custom-font" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
        <div className="modal-dialog modal-dialog-centered modal-sm">
          <div className="modal-content shadow-lg border-0">
          <div className="modal-header bg-primary text-white py-2">
            <h6 className="modal-title mb-0 fw-bold d-flex align-items-center">
              <i className="bi bi-info-circle-fill me-2 fs-5"></i>
              Aviso
            </h6>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>
          <div className="modal-body text-center py-4 bg-light">
            <p className="mb-0 fw-bold text-secondary">{mensaje}</p>
          </div>
          <div className="modal-footer justify-content-center py-2 bg-light border-0">
            <button type="button" className="btn btn-primary btn-sm px-4 fw-bold shadow-sm" onClick={onClose}>
              Entendido
            </button>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}

export default ModalAlerta;
