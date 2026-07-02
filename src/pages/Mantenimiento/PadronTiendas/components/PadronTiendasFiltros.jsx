import React from 'react';

function PadronTiendasFiltros({
  busqueda,
  onSearchChange,
  filtro,
  onFiltroChange,
  tiendaOptions,
  tiendasConRegistro,
  setTiendasConRegistro,
  soloCancelados,
  setSoloCancelados
}) {
  return (
    <div className="row g-2 align-items-center">
      <div className="col-12 col-md-3">
        <input
          type="text"
          className="form-control form-control-sm"
          placeholder="Buscar..."
          value={busqueda}
          onChange={onSearchChange}
        />
      </div>

      <div className="col-12 col-md-3">
        <select
          className="form-select form-select-sm"
          value={filtro}
          onChange={onFiltroChange}
        >
          <option value="">Seleccionar...</option>
          {tiendaOptions.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>

      <div className="col-12 col-md-6 d-flex flex-wrap align-items-center gap-3">
        <div className="form-check mb-0">
          <input
            className="form-check-input"
            type="checkbox"
            id="tiendasRegistro"
            checked={tiendasConRegistro}
            onChange={(e) => setTiendasConRegistro(e.target.checked)}
          />
          <label className="form-check-label small" htmlFor="tiendasRegistro">
            Tiendas con registro
          </label>
        </div>

        <div className="form-check mb-0">
          <input
            className="form-check-input"
            type="checkbox"
            id="soloCancelados"
            checked={soloCancelados}
            onChange={(e) => setSoloCancelados(e.target.checked)}
          />
          <label className="form-check-label small" htmlFor="soloCancelados">
            Solo Cancelados
          </label>
        </div>
      </div>
    </div>
  );
}

export default PadronTiendasFiltros;
