import React from 'react';

export default function EgresoCajaForm({
  selectedUser,
  concepto,
  conceptosEgresoMock,
  handleNameKeyDown,
  handleConceptoChange,
  setShowSearch,
  onBack
}) {
  return (
    <div className="position-relative">
      <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
        <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">DATOS DEL EGRESO</h6>
        <div className="row g-3">
          <div className="col-md-2">
            <label className="form-label fw-semibold small">Recibo:</label>
            <input className="form-control" style={{ height: '40px' }} placeholder="000001" />
          </div>
          <div className="col-md-2">
            <label className="form-label fw-semibold small">Fecha:</label>
            <div className="input-group">
              <input type="date" className="form-control" style={{ height: '40px' }} value="2026-03-23" readOnly />
              <span className="input-group-text bg-light text-secondary" style={{ height: '40px' }}><i className="bi bi-calendar3"></i></span>
            </div>
          </div>
          <div className="col-md-4">
            <label className="form-label fw-semibold small">Nombre (F2 para buscar):</label>
            <div className="input-group">
              <input
                className="form-control border-primary fw-bold text-primary bg-white"
                style={{ height: '40px' }}
                value={selectedUser?.nombre || ''}
                placeholder="Presiona F2 o usa Buscar"
                onKeyDown={handleNameKeyDown}
                readOnly
              />
              <button className="btn btn-primary" type="button" style={{ height: '40px' }} onClick={() => setShowSearch(true)}>
                <i className="bi bi-search me-1"></i> Buscar
              </button>
            </div>
          </div>
          <div className="col-md-4">
            <label className="form-label fw-semibold small">Concepto:</label>
            <select
              className="form-select"
              style={{ height: '40px' }}
              value={concepto.codigo}
              onChange={handleConceptoChange}
            >
              {conceptosEgresoMock.map((c) => <option key={c.codigo} value={c.codigo}>{c.descripcion}</option>)}
            </select>
          </div>

          <div className="col-md-2">
            <label className="form-label fw-semibold small">Código:</label>
            <input className="form-control bg-light" style={{ height: '40px' }} value={concepto.codigo} readOnly />
          </div>
          <div className="col-md-2">
            <label className="form-label fw-semibold small">Grupo:</label>
            <input className="form-control bg-light" style={{ height: '40px' }} value={concepto.grupo} readOnly />
          </div>
          <div className="col-md-2">
            <label className="form-label fw-semibold small">Monto:</label>
            <input className="form-control text-end border-primary fw-bold text-primary" style={{ height: '40px' }} value="0.00" readOnly={false} />
          </div>
          <div className="col-md-2">
            <label className="form-label fw-semibold small">Moneda:</label>
            <select className="form-select" style={{ height: '40px' }}>
              <option>DOLARES</option>
              <option>SOLES</option>
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label fw-semibold small">Descripción:</label>
            <input className="form-control" style={{ height: '40px' }} placeholder="Detalle del egreso" />
          </div>
        </div>
      </div>

      {/* Botones inferiores al estilo Cobranzas */}
      <div className="card-footer bg-transparent d-flex justify-content-between py-3 border-0 mt-2 px-0">
        <div className="d-flex gap-2">
          <button type="button" className="btn btn-outline-secondary px-4 fw-semibold border-2" style={{ height: '40px' }}>
            <i className="bi bi-file-earmark me-2"></i>NUEVO
          </button>
          <button type="button" className="btn btn-outline-secondary px-4 fw-semibold border-2" style={{ height: '40px' }}>
            <i className="bi bi-pencil me-2"></i>MODIFICAR
          </button>
          <button type="button" className="btn btn-outline-danger px-4 fw-semibold border-2" style={{ height: '40px' }}>
            <i className="bi bi-trash me-2"></i>ANULAR
          </button>
        </div>
        
        <div className="d-flex gap-2">
          <button type="button" className="btn btn-outline-dark px-4 fw-semibold border-2" style={{ height: '40px' }} onClick={onBack}>
            <i className="bi bi-box-arrow-left me-2"></i>SALIR
          </button>
          <button type="button" className="btn btn-primary px-5 fw-bold shadow-sm" style={{ backgroundColor: '#0d6efd', height: '40px' }}>
            <i className="bi bi-save me-2"></i>GRABAR / IMPRIMIR
          </button>
        </div>
      </div>
    </div>
  );
}
