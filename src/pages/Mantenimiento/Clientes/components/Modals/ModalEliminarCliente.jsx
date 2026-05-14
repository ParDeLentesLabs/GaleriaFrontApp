import React from 'react';

function ModalEliminarCliente({ show, deleteTarget, onClose, onConfirm }) {
  if (!show || !deleteTarget) return null;

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header bg-danger text-white">
            <h5 className="modal-title">Confirmar Eliminación</h5>
            <button className="btn-close btn-close-white" onClick={onClose} />
          </div>
          <div className="modal-body">
            <p>
              ¿Estás seguro de que deseas eliminar al cliente{' '}
              <strong>{deleteTarget.nombre}</strong> (Tienda: {deleteTarget.puesto})?
            </p>
            <p className="text-muted small">Esta acción no se puede deshacer.</p>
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

export default ModalEliminarCliente;
