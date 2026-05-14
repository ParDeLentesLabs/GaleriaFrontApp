import React from 'react';

const SITUACIONES = ['ACTUAL', 'VENCIDO'];

function InquilinosToolbar({
  busqueda,
  setBusqueda,
  filtroSituacion,
  setFiltroSituacion,
  filtroActivo,
  setFiltroActivo,
  handleOpenCreate
}) {
  return (
    <>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h4 className="mb-0">
          <i className="bi bi-person-vcard me-2"></i>
          Inquilinos
        </h4>
        <button className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
          <i className="bi bi-plus-lg me-1"></i> Nuevo Inquilino
        </button>
      </div>

      <div className="row g-2 mb-3">
        <div className="col-md-5">
          <input
            className="form-control form-control-sm"
            placeholder="Buscar por nombre o RUC..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <div className="col-md-3">
          <select className="form-select form-select-sm" value={filtroSituacion} onChange={(e) => setFiltroSituacion(e.target.value)}>
            <option value="">— Todas las situaciones —</option>
            {SITUACIONES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="col-md-3">
          <select className="form-select form-select-sm" value={filtroActivo} onChange={(e) => setFiltroActivo(e.target.value)}>
            <option value="activos">Solo activos</option>
            <option value="inactivos">Solo inactivos</option>
            <option value="todos">Todos</option>
          </select>
        </div>
      </div>
    </>
  );
}

export default InquilinosToolbar;
