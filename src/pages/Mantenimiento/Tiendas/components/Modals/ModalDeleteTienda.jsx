import React from 'react';

export default function ModalDeleteTienda({
  showDeleteModal, setShowDeleteModal, deleteTarget, handleDeleteConfirm
}) {
  if (!showDeleteModal || !deleteTarget) return null;

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header bg-danger text-white">
            <h5 className="modal-title">Confirmar Eliminación</h5>
            <button className="btn-close btn-close-white" onClick={() => setShowDeleteModal(false)} />
          </div>
          <div className="modal-body">
            <p>
              ¿Estás seguro de que deseas eliminar el local{' '}
              <strong>{deleteTarget.codigo}</strong>
              {deleteTarget.nombre ? ` — ${deleteTarget.nombre}` : ''}?
            </p>
            <p className="text-muted small">Esta acción no se puede deshacer.</p>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setShowDeleteModal(false)}>
              Cancelar
            </button>
            <button className="btn btn-danger" onClick={handleDeleteConfirm}>
              Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}