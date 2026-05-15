import React, { useRef } from 'react';
import { grillaArbitriosMock } from '../../../data/comprobantesSubmodulosMock';

export default function DeudaArbitriosView() {
  const fechaVencRef = useRef(null);
  const fechaEmisionRef = useRef(null);
  const lecturaHastaRef = useRef(null);

  return (
    <div className="container-fluid px-0">
      <style>{`
        .custom-date-input::-webkit-calendar-picker-indicator {
          display: none;
          -webkit-appearance: none;
        }
      `}</style>
      {/* Toolbar */}
      <div className="card shadow-sm mb-3 border-0">
        <div className="card-body p-3">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-2">
              <button className="btn btn-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }}>
                <i className="bi bi-gear-fill me-2 fs-6"></i>Generar Deuda
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }}>
                <i className="bi bi-calculator me-2 fs-6"></i>Calcular x Tienda
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }}>
                <i className="bi bi-square me-2 fs-6"></i>Desmarcar Todo
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }}>
                <i className="bi bi-check2-square me-2 fs-6"></i>Marcar Todo
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }}>
                <i className="bi bi-arrow-counterclockwise me-2 fs-6"></i>Mes Anterior
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }}>
                <i className="bi bi-door-open me-2 fs-6"></i>Salir
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="card shadow-sm mb-3 border-0">
        <div className="card-body p-3">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary small fw-semibold mb-1">Mes</label>
              <select className="form-select form-select-sm" style={{ height: '40px', fontSize: '0.85rem' }} defaultValue="ABRIL">
                <option>ENERO</option>
                <option>FEBRERO</option>
                <option>MARZO</option>
                <option>ABRIL</option>
                <option>MAYO</option>
              </select>
            </div>
            <div className="col-12 col-md-1">
              <label className="form-label text-secondary small fw-semibold mb-1">Año</label>
              <input type="number" className="form-control form-control-sm text-center" defaultValue="2026" style={{ height: '40px', fontSize: '0.85rem' }} />
            </div>
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary small fw-semibold mb-1">Fecha Venc.</label>
              <div className="input-group input-group-sm" style={{ height: '40px' }}>
                <input type="date" className="form-control custom-date-input" defaultValue="2026-04-23" style={{ fontSize: '0.85rem' }} ref={fechaVencRef} />
                <button className="btn btn-outline-secondary bg-white" type="button" onClick={() => fechaVencRef.current && fechaVencRef.current.showPicker()}>
                  <i className="bi bi-calendar3 text-primary"></i>
                </button>
              </div>
            </div>
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary small fw-semibold mb-1">Fecha Emisión</label>
              <div className="input-group input-group-sm" style={{ height: '40px' }}>
                <input type="date" className="form-control custom-date-input" defaultValue="2026-04-28" style={{ fontSize: '0.85rem' }} ref={fechaEmisionRef} />
                <button className="btn btn-outline-secondary bg-white" type="button" onClick={() => fechaEmisionRef.current && fechaEmisionRef.current.showPicker()}>
                  <i className="bi bi-calendar3 text-primary"></i>
                </button>
              </div>
            </div>
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary small fw-semibold mb-1">Lectura Hasta</label>
              <div className="input-group input-group-sm" style={{ height: '40px' }}>
                <input type="date" className="form-control custom-date-input" defaultValue="2026-04-28" style={{ fontSize: '0.85rem' }} ref={lecturaHastaRef} />
                <button className="btn btn-outline-secondary bg-white" type="button" onClick={() => lecturaHastaRef.current && lecturaHastaRef.current.showPicker()}>
                  <i className="bi bi-calendar3 text-primary"></i>
                </button>
              </div>
            </div>
            <div className="col-12 col-md-3">
              <div className="d-flex gap-2">
                <div className="w-50">
                  <label className="form-label text-secondary small fw-semibold mb-1">Monto Total</label>
                  <input type="number" step="0.01" className="form-control form-control-sm text-end" defaultValue="0.00" style={{ height: '40px', fontSize: '0.85rem' }} />
                </div>
                <div className="w-50">
                  <label className="form-label text-secondary small fw-semibold mb-1">Costo x Metro</label>
                  <input type="number" step="0.01" className="form-control form-control-sm text-end bg-light" defaultValue="0.00" style={{ height: '40px', fontSize: '0.85rem' }} readOnly />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="table-responsive bg-white rounded shadow-sm border border-light">
        <table className="table table-bordered table-hover table-sm align-middle mb-0" style={{ fontSize: '0.85rem' }}>
          <thead className="table-light text-center">
            <tr>
              <th>Tienda</th>
              <th>Piso</th>
              <th>Nombre</th>
              <th>Metraje</th>
              <th>Arbitrio S/.</th>
              <th>Marca</th>
              <th>Situación</th>
            </tr>
          </thead>
          <tbody>
            {grillaArbitriosMock.map((item, index) => (
              <tr key={index}>
                <td className="text-center">{item.tienda}</td>
                <td className="text-center">{item.piso}</td>
                <td>{item.nombre}</td>
                <td className="text-end">{item.metraje}</td>
                <td className="text-end fw-medium text-primary">{item.arbitrio}</td>
                <td className="text-center fw-bold">{item.marca}</td>
                <td className="text-center">{item.situacion}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="table-secondary fw-bold" style={{ borderTop: '2px solid #dee2e6' }}>
            <tr>
              <td colSpan="3" className="text-end pe-3">TOTALES:</td>
              <td className="text-end">4580.48</td>
              <td className="text-end text-primary">0.00</td>
              <td colSpan="2"></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

