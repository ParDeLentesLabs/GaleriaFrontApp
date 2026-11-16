import React from 'react';

export default function PanelRangoPisos({
  rangoConfig,
  handleRangoChange,
  handleRangoCheckboxChange,
  generarPisos,
  formatearNombrePiso,
  handleCrearRango,
  setShowCrearRango,
  loading
}) {
  const pisosGenerados = generarPisos(rangoConfig.pisoMinimo, rangoConfig.pisoMaximo, rangoConfig.incluirPlantaBaja);

  return (
    <div className="card shadow-sm mb-4 border-warning">
      <div className="card-header bg-warning bg-opacity-10">
        <h6 className="mb-0">
          <i className="bi bi-sliders me-2"></i>Crear Rango de Pisos
        </h6>
      </div>
      <div className="card-body">
        <div className="row g-3 align-items-end">
          <div className="col-md-3">
            <label htmlFor="panel-rango-pisos-piso-minimo-sotanos" className="form-label fw-bold">Piso Mínimo (Sótanos)</label>
            <input id="panel-rango-pisos-piso-minimo-sotanos"
              type="number"
              className="form-control"
              name="pisoMinimo"
              value={rangoConfig.pisoMinimo}
              onChange={handleRangoChange}
              placeholder="Ej: -2"
              disabled={loading}
            />
            <small className="text-muted d-block mt-1">Números negativos = Sótanos (-1, -2, etc.)</small>
          </div>
          <div className="col-md-3">
            <label htmlFor="panel-rango-pisos-piso-maximo" className="form-label fw-bold">Piso Máximo</label>
            <input id="panel-rango-pisos-piso-maximo"
              type="number"
              className="form-control"
              name="pisoMaximo"
              value={rangoConfig.pisoMaximo}
              onChange={handleRangoChange}
              placeholder="Ej: 5"
              disabled={loading}
            />
            <small className="text-muted d-block mt-1">Números positivos = Pisos (1, 2, 3...)</small>
          </div>
          <div className="col-md-3">
            <label className="form-label fw-bold">Crear Planta Baja (0)</label>
            <div className="form-check mt-2">
              <input
                className="form-check-input"
                type="checkbox"
                id="incluirPlantaBaja"
                name="incluirPlantaBaja"
                checked={rangoConfig.incluirPlantaBaja}
                onChange={handleRangoCheckboxChange}
                disabled={loading}
              />
              <label className="form-check-label" htmlFor="incluirPlantaBaja">
                Incluir piso 0
              </label>
            </div>
          </div>
          <div className="col-md-6">
            <div className="alert alert-info mb-0">
              <strong>Resumen:</strong> Se crearán {pisosGenerados.length} pisos:
              <br />
              {pisosGenerados.map((piso, idx, arr) => (
                <span key={piso.numero}>
                  {formatearNombrePiso(piso.numero)}{idx < arr.length - 1 ? ', ' : ''}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="row g-2 mt-3">
          <div className="col-auto">
            <button className="btn btn-warning" onClick={handleCrearRango} disabled={loading}>
              <i className="bi bi-check-circle me-2"></i>Crear Pisos
            </button>
          </div>
          <div className="col-auto">
            <button className="btn btn-outline-secondary" onClick={() => setShowCrearRango(false)} disabled={loading}>
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}