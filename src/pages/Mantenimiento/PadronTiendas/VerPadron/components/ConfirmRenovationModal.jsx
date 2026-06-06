import '../../../../../styles/components/ConfirmRenovationModal.css';

function ConfirmRenovationModal({ show, onConfirm, onCancel }) {
  if (!show) return null;

  return (
    <div className="modal show d-block confirm-renovation-overlay" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered confirm-renovation-dialog">
        <div className="modal-content confirm-renovation-content">
          {/* Header */}
          <div className="modal-header confirm-renovation-header">
            <div className="confirm-renovation-icon">⚠️</div>
            <button type="button" className="btn-close" onClick={onCancel}></button>
          </div>

          {/* Body */}
          <div className="modal-body confirm-renovation-body">
            <h5 className="confirm-renovation-title">¿Desea renovar?</h5>
            <p className="confirm-renovation-message">
              Está a punto de iniciar el proceso de generación de deudas de alquiler para un nuevo período de contrato.
            </p>
            <p className="confirm-renovation-subtitle">
              Seleccione una opción para continuar:
            </p>
          </div>

          {/* Footer */}
          <div className="modal-footer confirm-renovation-footer">
            <button 
              type="button" 
              className="btn btn-light btn-cancel"
              onClick={onCancel}
            >
              No, Cancelar
            </button>
            <button 
              type="button" 
              className="btn btn-primary btn-confirm"
              onClick={onConfirm}
            >
              Sí, Continuar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfirmRenovationModal;
