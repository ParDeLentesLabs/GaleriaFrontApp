import React from 'react';

function ModalEliminarInquilino({ show, deleteTarget, onClose, onConfirm }) {
  if (!show || !deleteTarget) return null;

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title text-danger">
              <i className="bi bi-exclamation-triangle me-2"></i>
              Confirmar eliminación
            </h5>
            <button className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            ¿Estás seguro de que deseas eliminar al inquilino{' '}
            <strong>{deleteTarget.nombre}</strong>? Esta acción no se puede deshacer.
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button className="btn btn-danger" onClick={onConfirm}>Eliminar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalEliminarInquilino;
