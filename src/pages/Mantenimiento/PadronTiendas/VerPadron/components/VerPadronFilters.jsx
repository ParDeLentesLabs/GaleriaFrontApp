import React, { useState, useEffect } from 'react';

const PAGE_SIZES = [10, 25, 50, 100];
const ORDER_MODES = [
  { value: 'TIENDA', label: 'Por Tienda' },
  { value: 'INQUILINO', label: 'Por Inquilino' },
  { value: 'PISO_TIENDA', label: 'Por Piso/Tienda' },
];

const VerPadronFilters = ({ filtros, pisoTabs = [], totalFiltered = 0 }) => {
  const {
    busqueda,
    setBusqueda,
    tiendasInactivas, setTiendasInactivas,
    soloMostrarActuales, setSoloMostrarActuales,
    selectedPiso, setSelectedPiso,
    pageSize, setPageSize,
    orderMode, setOrderMode,
    limpiar,
  } = filtros;

  const [inputValue, setInputValue] = useState(busqueda);

  useEffect(() => {
    setInputValue(busqueda);
  }, [busqueda]);

  const handleSearch = () => setBusqueda(inputValue.trim());

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <>
      <div className="row g-2 align-items-center mt-2">
        <div className="col-12 col-md-4">
          <div className="input-group input-group-sm">
            <input
              type="text"
              className="form-control"
              placeholder="Buscar nombre, tienda, RUC, DNI..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button className="btn btn-primary" type="button" onClick={handleSearch} title="Buscar">
              <i className="bi bi-search" />
            </button>
          </div>
        </div>

        <div className="col-6 col-md-2">
          <select
            className="form-select form-select-sm"
            value={orderMode}
            onChange={(e) => setOrderMode(e.target.value)}
            title="Ordenar por"
          >
            {ORDER_MODES.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>

        <div className="col-6 col-md-1">
          <select
            className="form-select form-select-sm"
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            title="Filas por página"
          >
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>{s}/pág</option>
            ))}
          </select>
        </div>

        <div className="col-12 col-md-auto d-flex flex-wrap gap-3 align-items-center">
          <div className="form-check mb-0">
            <input
              className="form-check-input"
              type="checkbox"
              id="tiendasInactivas"
              checked={tiendasInactivas}
              onChange={(e) => setTiendasInactivas(e.target.checked)}
            />
            <label className="form-check-label small" htmlFor="tiendasInactivas">Inactivas</label>
          </div>
          <div className="form-check mb-0">
            <input
              className="form-check-input"
              type="checkbox"
              id="soloMostrarActuales"
              checked={soloMostrarActuales}
              onChange={(e) => setSoloMostrarActuales(e.target.checked)}
            />
            <label className="form-check-label small" htmlFor="soloMostrarActuales">Solo Actuales</label>
          </div>
          {limpiar && (
            <button
              className="btn btn-outline-secondary btn-sm"
              onClick={limpiar}
              title="Limpiar todos los filtros"
            >
              <i className="bi bi-x-circle me-1" />Limpiar
            </button>
          )}
        </div>
      </div>

      {pisoTabs.length > 0 && (
        <div className="d-flex flex-wrap gap-1 mt-2">
          <button
            className={`btn btn-sm ${!selectedPiso ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setSelectedPiso('')}
          >
            Todos
          </button>
          {pisoTabs.map((p) => (
            <button
              key={p}
              className={`btn btn-sm ${selectedPiso === p ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setSelectedPiso(selectedPiso === p ? '' : p)}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {totalFiltered > 0 && (
        <div className="mt-1">
          <small className="text-muted">{totalFiltered.toLocaleString()} registro(s) encontrado(s)</small>
        </div>
      )}
    </>
  );
};

export default VerPadronFilters;
