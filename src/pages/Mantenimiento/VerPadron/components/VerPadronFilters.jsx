import React from 'react';

const VerPadronFilters = ({ filtros }) => {
  const {
    busqueda, setBusqueda,
    tiendasInactivas, setTiendasInactivas,
    soloMostrarActuales, setSoloMostrarActuales,
    nivelFiltrado, setNivelFiltrado
  } = filtros;

  return (
    <div className="row g-2 align-items-center">
      <div className="col-12 col-md-3">
        <input
          type="text"
          className="form-control form-control-sm w-100"
          placeholder="Buscar..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ height: '35px', fontSize: '0.85rem' }}
        />
      </div>
      <div className="col-12 col-md-3">
        <select 
          className="form-select form-select-sm w-100" 
          style={{ height: '35px', fontSize: '0.85rem' }}
          value={nivelFiltrado}
          onChange={(e) => setNivelFiltrado(e.target.value)}
        >
          <option value="">Ver Todos los Niveles</option>
          <option value="1">Nivel 1</option>
          <option value="2">Nivel 2</option>
          <option value="3">Nivel 3</option>
        </select>
      </div>
      <div className="col-12 col-md-6 d-flex justify-content-end align-items-center gap-3">
        <div className="form-check mb-0">
          <input
            className="form-check-input"
            type="checkbox"
            id="tiendasInactivas"
            checked={tiendasInactivas}
            onChange={(e) => setTiendasInactivas(e.target.checked)}
          />
          <label className="form-check-label" htmlFor="tiendasInactivas" style={{ fontSize: '0.85rem' }}>
            Tiendas Inactivas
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
            Solo Mostrar Actuales
          </label>
        </div>
      </div>
    </div>
  );
};

export default VerPadronFilters;
