import React from 'react';

function ClientesToolbar({
  busqueda,
  setBusqueda,
  filtroSituacion,
  setFiltroSituacion,
  filtroActivo,
  setFiltroActivo,
  handleOpenCreate,
  onAyuda,
}) {
  return (
    <>
      <div className="page-header mb-2">
        <h4 className="mb-0">
          <i className="bi bi-people me-2"></i>
          Clientes / Inquilinos
        </h4>
        <div className="d-flex gap-2">
          {onAyuda && (
            <button className="btn btn-outline-info btn-sm" onClick={onAyuda} title="Manual del módulo">
              <i className="bi bi-question-circle me-1" />Ayuda
            </button>
          )}
          <button className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
            <i className="bi bi-plus-lg me-1"></i> Nuevo Cliente
          </button>
        </div>
      </div>

      <div className="filter-bar mb-3">
        <div className="row g-2">
          <div className="col-12 col-md-5">
            <input
              className="form-control form-control-sm"
              placeholder="Buscar por nombre, tienda o RUC..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-3">
            <select
              className="form-select form-select-sm"
              value={filtroSituacion}
              onChange={(e) => setFiltroSituacion(e.target.value)}
            >
              <option value="">— Todas las situaciones —</option>
              <option value="ACTUAL">ACTUAL</option>
              <option value="VENCIDO">VENCIDO</option>
            </select>
          </div>
          <div className="col-6 col-md-3">
            <select
              className="form-select form-select-sm"
              value={filtroActivo}
              onChange={(e) => setFiltroActivo(e.target.value)}
            >
              <option value="activos">Solo activos</option>
              <option value="inactivos">Solo inactivos</option>
              <option value="todos">Todos</option>
            </select>
          </div>
        </div>
      </div>
    </>
  );
}

export default ClientesToolbar;
