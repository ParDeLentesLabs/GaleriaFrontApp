import { useEffect, useRef } from 'react';

function ModalConfirmar({ show, titulo, mensaje, children, onConfirm, onCancel, confirmLabel = 'Confirmar', cancelLabel = 'Cancelar', danger = false, maxWidth = '440px', headerClass, disabled = false }) {
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!show) return;
    cancelRef.current?.focus();
    const handleKey = (e) => { if (e.key === 'Escape') onCancel?.(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [show, onCancel]);

  if (!show) return null;
  const darkHeader = danger || !!headerClass;

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth }}>
        <div className="modal-content">
          <div className={`modal-header ${headerClass ?? (danger ? 'bg-danger text-white' : '')}`}>
            <h5 className="modal-title">{titulo || 'Confirmar'}</h5>
            <button type="button" className={`btn-close ${darkHeader ? 'btn-close-white' : ''}`} onClick={onCancel} />
          </div>
          <div className="modal-body">
            {children ?? <p className="mb-0">{mensaje}</p>}
          </div>
          <div className="modal-footer">
            <button ref={cancelRef} type="button" className="btn btn-secondary" onClick={onCancel}>{cancelLabel}</button>
            <button type="button" className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm} disabled={disabled}>{confirmLabel}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalConfirmar;
