import React from 'react';

function PadronTiendasFiltros({
  busqueda,
  onSearchChange,
  filtro,
  onFiltroChange,
  tiendaOptions,
  tiendasConRegistro,
  setTiendasConRegistro,
  mostrarCancelados,
  setMostrarCancelados
}) {
  return (
    <div className="row g-2 align-items-center">
      <div className="col-12 col-md-3">
        <input
          type="text"
          className="form-control form-control-sm w-100"
          placeholder="Buscar..."
          value={busqueda}
          onChange={onSearchChange}
          style={{ height: '35px', fontSize: '0.85rem' }}
        />
      </div>

      <div className="col-12 col-md-3">
        <select
          className="form-select form-select-sm w-100"
          style={{ height: '35px', fontSize: '0.85rem' }}
          value={filtro}
          onChange={onFiltroChange}
        >
          <option value="">Seleccionar...</option>
          {tiendaOptions.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>

      <div className="col-12 col-md-6 d-flex justify-content-end align-items-center gap-3">
        <div className="form-check mb-0">
          <input
            className="form-check-input"
            type="checkbox"
            id="tiendasRegistro"
            checked={tiendasConRegistro}
            onChange={(e) => setTiendasConRegistro(e.target.checked)}
          />
          <label className="form-check-label" htmlFor="tiendasRegistro" style={{ fontSize: '0.85rem' }}>
            Tiendas con registro
          </label>
        </div>

        <div className="form-check mb-0">
          <input
            className="form-check-input"
            type="checkbox"
            id="mostrarCancelados"
            checked={mostrarCancelados}
            onChange={(e) => setMostrarCancelados(e.target.checked)}
          />
          <label className="form-check-label" htmlFor="mostrarCancelados" style={{ fontSize: '0.85rem' }}>
            Mostrar Cancelados
          </label>
        </div>
      </div>
    </div>
  );
}

export default PadronTiendasFiltros;
