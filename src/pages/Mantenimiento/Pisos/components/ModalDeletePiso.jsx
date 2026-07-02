import React from 'react';

export default function ModalDeletePiso({
  show,
  pisoToDelete,
  deleteConfirmText,
  setDeleteConfirmText,
  confirmarEliminacion,
  cancelarEliminacion,
  loading
}) {
  if (!show) return null;

  return (
    <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }} role="dialog">
      <div className="modal-dialog modal-dialog-centered" role="document">
        <div className="modal-content">
          <div className="modal-header bg-danger bg-opacity-10">
            <h5 className="modal-title">
              <i className="bi bi-exclamation-triangle-fill text-danger me-2"></i>
              Confirmar Eliminación
            </h5>
            <button type="button" className="btn-close" onClick={cancelarEliminacion} disabled={loading}></button>
          </div>
          <div className="modal-body">
            <p className="mb-3">
              <strong>¿Está seguro de que desea eliminar este piso?</strong>
            </p>
            <div className="alert alert-warning mb-3" role="alert">
              <i className="bi bi-exclamation-triangle me-2"></i>
              <strong>{pisoToDelete?.nombre}</strong> (Número: {pisoToDelete?.numero})
              <br />
              <small className="text-muted">Esta acción no se puede deshacer.</small>
            </div>
            <p className="mb-2">
              Para confirmar, escribe la palabra <strong>"Eliminar"</strong> en el campo de abajo:
            </p>
            <input
              type="text"
              className="form-control form-control-lg pisos-delete-input"
              placeholder="Escribe 'Eliminar'"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              disabled={loading}
              autoFocus
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline-secondary" onClick={cancelarEliminacion} disabled={loading}>
              Cancelar
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={confirmarEliminacion}
              disabled={loading || deleteConfirmText !== 'Eliminar'}
            >
              {loading ? (
                <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Eliminando...</>
              ) : (
                <><i className="bi bi-trash me-2"></i>Eliminar Piso</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}