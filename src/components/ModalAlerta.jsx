import React from 'react';
import '../styles/components/ModalAlerta.css';

function ModalAlerta({ show, mensaje, onClose }) {
  if (!show) return null;

  return (
    <div className="modal show d-block alerta-overlay" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered alerta-dialog">
        <div className="modal-content alerta-content">
          {/* Header */}
          <div className="modal-header alerta-header">
            <div className="alerta-icon">ℹ️</div>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          {/* Body */}
          <div className="modal-body alerta-body">
            <h5 className="alerta-title">Aviso</h5>
            <p className="alerta-message">{mensaje}</p>
          </div>

          {/* Footer */}
          <div className="modal-footer alerta-footer">
            <button 
              type="button" 
              className="btn btn-primary btn-confirm"
              onClick={onClose}
            >
              Entendido
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalAlerta;
