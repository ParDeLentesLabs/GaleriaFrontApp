import React, { useState, useRef } from 'react';
import { conceptosDeudaVariasMock } from '../../../data/comprobantesSubmodulosMock';
import { CardHeader } from '../shared';
import '../Gastos/Gastos.css';

function DeudasVariasView({ onBack }) {
  const [concepto, setConcepto] = useState(conceptosDeudaVariasMock[0]);
  const fechaEmisionRef = useRef(null);
  const fechaVencRef = useRef(null);
  const labelStyle = { fontSize: '0.82rem', fontWeight: '500', marginBottom: '0.25rem' };

  return (
    <>
      <style>{`
        .custom-date-input::-webkit-calendar-picker-indicator {
          display: none;
          -webkit-appearance: none;
        }
      `}</style>
      <div className="card shadow-sm mb-4">
        <div className="card-body p-4">
          <div className="comprobantes-form-box p-4 border rounded bg-light mb-4 mt-3">
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label text-secondary" style={labelStyle}>Concepto</label>
                <select
                  className="form-select form-select-sm"
                  value={concepto.codigo}
                  onChange={(e) => setConcepto(conceptosDeudaVariasMock.find((c) => c.codigo === e.target.value) || conceptosDeudaVariasMock[0])}
                >
                  {conceptosDeudaVariasMock.map((item) => (
                    <option key={item.codigo} value={item.codigo}>{item.cuenta}</option>
                  ))}
                </select>
              </div>
              <div className="col-12 col-md-3">
                <label className="form-label text-secondary" style={labelStyle}>Código</label>
                <input className="form-control form-control-sm" value={concepto.codigo} readOnly />
              </div>
              <div className="col-12 col-md-3">
                <label className="form-label text-secondary" style={labelStyle}>Grupo</label>
                <input className="form-control form-control-sm" value={concepto.grupo} readOnly />
              </div>

              <div className="col-12 col-md-3">
                <label className="form-label text-secondary" style={labelStyle}>Fecha Emisión</label>
                <div className="input-group input-group-sm">
                  <input type="date" className="form-control custom-date-input" defaultValue="2026-04-23" ref={fechaEmisionRef} />
                  <button className="btn btn-outline-secondary bg-white" type="button" onClick={() => fechaEmisionRef.current && fechaEmisionRef.current.showPicker()}>
                    <i className="bi bi-calendar3 text-primary"></i>
                  </button>
                </div>
              </div>
              <div className="col-12 col-md-3">
                <label className="form-label text-secondary" style={labelStyle}>Tienda De:</label>
                <input className="form-control form-control-sm" placeholder="0001" />
              </div>
              <div className="col-12 col-md-3">
                <label className="form-label text-secondary" style={labelStyle}>Tienda A:</label>
                <input className="form-control form-control-sm" placeholder="0001" />
              </div>
              <div className="col-12 col-md-3">
                <label className="form-label text-secondary" style={labelStyle}>Fecha Venc.</label>
                <div className="input-group input-group-sm">
                  <input type="date" className="form-control custom-date-input" defaultValue="2026-04-23" ref={fechaVencRef} />
                  <button className="btn btn-outline-secondary bg-white" type="button" onClick={() => fechaVencRef.current && fechaVencRef.current.showPicker()}>
                    <i className="bi bi-calendar3 text-primary"></i>
                  </button>
                </div>
              </div>

              <div className="col-12 col-md-2">
                <label className="form-label text-secondary" style={labelStyle}>Mes</label>
                <input type="number" className="form-control form-control-sm text-center" defaultValue="4" />
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label text-secondary" style={labelStyle}>Año</label>
                <input type="number" className="form-control form-control-sm text-center" defaultValue="2026" />
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label text-secondary" style={labelStyle}>Monto</label>
                <input type="number" step="0.01" className="form-control form-control-sm text-end" defaultValue="0.00" />
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label text-secondary" style={labelStyle}>Moneda</label>
                <select className="form-select form-select-sm">
                  <option>DOLARES</option>
                  <option>SOLES</option>
                </select>
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label text-secondary" style={labelStyle}>Observación</label>
                <input className="form-control form-control-sm text-uppercase" placeholder="Detalle de la deuda" />
              </div>
            </div>
          </div>

          <div className="d-block border-top pt-3">
            <div className="row g-2 justify-content-end">
              <div className="col-12 col-md-2">
                <button className="btn btn-primary w-100 px-4 fw-medium d-flex align-items-center justify-content-center" style={{ height: '40px' }}>
                  <i className="bi bi-check2-square me-2 fs-6"></i>Aceptar
                </button>
              </div>
              <div className="col-12 col-md-2">
                <button className="btn btn-outline-dark w-100 px-4 fw-medium d-flex align-items-center justify-content-center" style={{ height: '40px' }} onClick={onBack}>
                  <i className="bi bi-door-open me-2 fs-6"></i>Salir
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default DeudasVariasView;
