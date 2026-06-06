import React from 'react';

export default function PisosActionPanel({
  showCrearRango,
  setShowCrearRango,
  abrirModalAgregarPiso,
  cargarPisos,
  loading
}) {
  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body">
        <div className="row g-2 align-items-center pisos-actions-row">
          <div className="col-auto">
            <button
              className="btn btn-primary"
              onClick={() => setShowCrearRango(!showCrearRango)}
              disabled={loading}
            >
              <i className="bi bi-plus-circle me-2"></i>Crear Rango de Pisos
            </button>
          </div>
          <div className="col-auto">
            <button
              className="btn btn-success"
              onClick={abrirModalAgregarPiso}
              disabled={loading}
            >
              <i className="bi bi-plus me-2"></i>Agregar Piso Individual
            </button>
          </div>
          <div className="col d-flex justify-content-end">
            <button
              className="btn btn-outline-secondary"
              onClick={cargarPisos}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise me-2"></i>Actualizar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}