import React from 'react';

export default function PlanCuentasToolbar({
  search, handleSearchChange, handleNuevo, handleRefresh, handleImprimir, handleSalir, onAyuda
}) {
  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body">
        <div className="row g-2 align-items-center">
          <div className="col-auto">
            <input
              id="plan-cuentas-search"
              className="form-control"
              style={{ width: '240px' }}
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Buscar por código, cuenta o grupo..."
            />
          </div>
          <div className="col d-flex justify-content-end gap-2 plan-cuentas-top-actions">
            {onAyuda && (
              <button className="btn btn-outline-info" onClick={onAyuda} title="Manual del módulo">
                <i className="bi bi-question-circle me-1" />Ayuda
              </button>
            )}
            <button className="btn btn-primary px-4" onClick={handleNuevo}>
              <i className="bi bi-plus-square me-1" /> Nuevo
            </button>
            <button className="btn btn-outline-secondary px-4" onClick={handleRefresh}>
              <i className="bi bi-arrow-clockwise me-1" /> Actualizar
            </button>
            <button className="btn btn-outline-secondary px-4" onClick={handleImprimir}>
              <i className="bi bi-printer me-1" /> Imprimir
            </button>
            <button className="btn btn-outline-secondary px-4" onClick={handleSalir}>
              <i className="bi bi-box-arrow-left me-1" /> Salir
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
