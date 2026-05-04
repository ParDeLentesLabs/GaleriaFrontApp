import React from 'react';

const VerPadronFilters = ({ filtros, pisoTabs = [] }) => {
  const {
    busqueda, setBusqueda,
    tiendasInactivas, setTiendasInactivas,
    soloMostrarActuales, setSoloMostrarActuales,
    selectedPiso, setSelectedPiso
  } = filtros;

  return (
    <div className="row g-2 align-items-center">
      <div className="col-12 col-md-6">
        <input
          type="text"
          className="form-control form-control-sm w-100"
          placeholder="Buscar..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ height: '40px', fontSize: '0.85rem' }}
        />
      </div>
      <div className="col-12 col-md-3">
        <select
          className="form-select form-select-sm w-100"
          style={{ height: '40px', fontSize: '0.85rem' }}
          value={selectedPiso}
          onChange={(e) => setSelectedPiso(e.target.value)}
        >
          <option value="">Todos los Niveles</option>
          {pisoTabs.map((piso) => (
            <option key={piso} value={piso}>{piso}</option>
          ))}
        </select>
      </div>

      <div className="col-12 col-md-3 d-flex justify-content-end align-items-center gap-3">
        <div className="form-check mb-0">
          <input
            className="form-check-input"
            type="checkbox"
            id="tiendasInactivas"
            checked={tiendasInactivas}
            onChange={(e) => setTiendasInactivas(e.target.checked)}
          />
          <label className="form-check-label" htmlFor="tiendasInactivas" style={{ fontSize: '0.85rem' }}>
            Inactivas
          </label>
        </div>
        <div className="form-check mb-0">
          <input
            className="form-check-input"
            type="checkbox"
            id="soloMostrarActuales"
            checked={soloMostrarActuales}
            onChange={(e) => setSoloMostrarActuales(e.target.checked)}
          />
          <label className="form-check-label" htmlFor="soloMostrarActuales" style={{ fontSize: '0.85rem' }}>
            Solo Actuales
          </label>
        </div>

      </div>
    </div>
  );
};

export default VerPadronFilters;
