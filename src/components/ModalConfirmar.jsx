function ModalConfirmar({ show, titulo, mensaje, onConfirm, onCancel, confirmLabel = 'Confirmar', cancelLabel = 'Cancelar', danger = false }) {
  if (!show) return null;

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '440px' }}>
        <div className="modal-content">
          <div className={`modal-header ${danger ? 'bg-danger text-white' : ''}`}>
            <h5 className="modal-title">{titulo || 'Confirmar'}</h5>
            <button type="button" className={`btn-close ${danger ? 'btn-close-white' : ''}`} onClick={onCancel} />
          </div>
          <div className="modal-body">
            <p className="mb-0">{mensaje}</p>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onCancel}>{cancelLabel}</button>
            <button type="button" className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>{confirmLabel}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalConfirmar;
