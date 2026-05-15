import React from 'react';

export default function ModalAddPiso({
  show,
  newPisoForm,
  handleNewPisoFormChange,
  confirmarAgregarPiso,
  cancelarAgregarPiso,
  pisoYaExiste,
  loading,
  error,
  pisos
}) {
  if (!show) return null;

  return (
    <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }} role="dialog">
      <div className="modal-dialog modal-dialog-centered" role="document">
        <div className="modal-content">
          <div className="modal-header bg-success bg-opacity-10">
            <h5 className="modal-title">
              <i className="bi bi-plus-circle text-success me-2"></i> Agregar Piso Individual
            </h5>
            <button type="button" className="btn-close" onClick={cancelarAgregarPiso} disabled={loading}></button>
          </div>
          <div className="modal-body">
            {error && (
              <div className="alert alert-danger" role="alert">
                <i className="bi bi-exclamation-triangle-fill me-2"></i> {error}
              </div>
            )}
            <div className="mb-3">
              <label htmlFor="numeroPiso" className="form-label fw-bold">
                <i className="bi bi-building me-2"></i> Número del Piso <span className="text-danger">*</span>
              </label>
              <div className="input-group">
                <input
                  type="number"
                  id="numeroPiso"
                  className="form-control form-control-lg"
                  placeholder="Ej: -1, 0, 1, 2..."
                  name="numero"
                  value={newPisoForm.numero}
                  onChange={handleNewPisoFormChange}
                  disabled={loading}
                  autoFocus
                />
                <span className="input-group-text"><i className="bi bi-info-circle"></i></span>
              </div>
              <small className="text-muted d-block mt-2">Negativo = Sótano (-1, -2) | Cero = Planta Baja | Positivo = Piso (1, 2...)</small>
              <div className="mt-3">
                <small className="text-muted">
                  <strong>Pisos existentes:</strong> {pisos.length > 0 ? pisos.map(p => p.numero).sort((a, b) => b - a).join(', ') : 'Ninguno'}
                </small>
              </div>
            </div>
            <div className="mb-3">
              <label htmlFor="nombrePiso" className="form-label fw-bold">
                <i className="bi bi-type me-2"></i> Nombre del Piso <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                id="nombrePiso"
                className="form-control"
                placeholder="Ej: Sótano 1, Planta Baja, Piso 1..."
                name="nombre"
                value={newPisoForm.nombre}
                onChange={handleNewPisoFormChange}
                disabled={loading}
              />
              <small className="text-muted d-block mt-1">Se auto-genera según el número, pero puedes personalizarlo</small>
            </div>
            <div className="mb-3">
              <label htmlFor="descripcionPiso" className="form-label fw-bold">
                <i className="bi bi-chat-left-text me-2"></i> Descripción <span className="text-muted">(Opcional)</span>
              </label>
              <textarea
                id="descripcionPiso"
                className="form-control"
                placeholder="Ej: Estacionamiento, Oficinas, Viviendas..."
                name="descripcion"
                value={newPisoForm.descripcion}
                onChange={handleNewPisoFormChange}
                disabled={loading}
                rows="3"
              ></textarea>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline-secondary" onClick={cancelarAgregarPiso} disabled={loading}>
              Cancelar
            </button>
            <button
              type="button"
              className="btn btn-success"
              onClick={confirmarAgregarPiso}
              disabled={loading || newPisoForm.numero === '' || pisoYaExiste(parseInt(newPisoForm.numero))}
            >
              {loading ? (
                <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Agregando...</>
              ) : (
                <><i className="bi bi-plus-lg me-2"></i>Agregar Piso</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}