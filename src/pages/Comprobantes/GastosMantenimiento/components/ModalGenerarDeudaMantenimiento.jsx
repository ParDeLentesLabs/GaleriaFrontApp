import React, { useRef } from 'react';

function ModalGenerarDeudaMantenimiento({ show, onClose, onGenerate }) {
  const fechaEmisionRef = useRef(null);
  const fechaVencRef = useRef(null);
  const lecturaHastaRef = useRef(null);

  if (!show) return null;

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <style>{`
        .custom-date-input::-webkit-calendar-picker-indicator {
          display: none;
          -webkit-appearance: none;
        }
      `}</style>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header bg-primary text-white border-0 py-3">
            <h5 className="modal-title fs-6 fw-bold mb-0 d-flex align-items-center">
              <i className="bi bi-gear-fill me-2"></i>Generar Deuda de Mantenimiento
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} aria-label="Close"></button>
          </div>
          <div className="modal-body p-4 bg-light">
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label small text-secondary fw-semibold mb-1">Mes</label>
                <select className="form-select" defaultValue="ABRIL" style={{ height: '36.06px', fontSize: '0.85rem' }}>
                  <option>ENERO</option>
                  <option>FEBRERO</option>
                  <option>MARZO</option>
                  <option>ABRIL</option>
                  <option>MAYO</option>
                  <option>JUNIO</option>
                </select>
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label small text-secondary fw-semibold mb-1">Año</label>
                <input type="number" className="form-control text-center" defaultValue="2026" style={{ height: '36.06px', fontSize: '0.85rem' }} />
              </div>
              <div className="col-12">
                <label className="form-label small text-secondary fw-semibold mb-1">Fecha de Emisión</label>
                <div className="input-group" style={{ height: '36.06px' }}>
                  <input type="date" className="form-control custom-date-input" defaultValue="2026-04-28" style={{ fontSize: '0.85rem' }} ref={fechaEmisionRef} />
                  <button className="btn btn-outline-secondary bg-white" type="button" onClick={() => fechaEmisionRef.current && fechaEmisionRef.current.showPicker()}>
                    <i className="bi bi-calendar3 text-primary"></i>
                  </button>
                </div>
              </div>
              <div className="col-12">
                <label className="form-label small text-secondary fw-semibold mb-1">Fecha de Vencimiento</label>
                <div className="input-group" style={{ height: '36.06px' }}>
                  <input type="date" className="form-control custom-date-input" defaultValue="2026-04-23" style={{ fontSize: '0.85rem' }} ref={fechaVencRef} />
                  <button className="btn btn-outline-secondary bg-white" type="button" onClick={() => fechaVencRef.current && fechaVencRef.current.showPicker()}>
                    <i className="bi bi-calendar3 text-primary"></i>
                  </button>
                </div>
              </div>
              <div className="col-12">
                <label className="form-label small text-secondary fw-semibold mb-1">Lectura Hasta</label>
                <div className="input-group" style={{ height: '36.06px' }}>
                  <input type="date" className="form-control custom-date-input" defaultValue="2026-04-28" style={{ fontSize: '0.85rem' }} ref={lecturaHastaRef} />
                  <button className="btn btn-outline-secondary bg-white" type="button" onClick={() => lecturaHastaRef.current && lecturaHastaRef.current.showPicker()}>
                    <i className="bi bi-calendar3 text-primary"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-footer border-0 bg-white pt-3 pb-3 px-4">
            <div className="row g-2 w-100 justify-content-end m-0">
              <div className="col-12 col-sm-auto p-0">
                <button type="button" className="btn btn-primary w-100 d-flex align-items-center justify-content-center fw-medium px-4" style={{ height: '40px' }} onClick={() => { if(onGenerate) onGenerate(); onClose(); }}>
                  <i className="bi bi-gear-fill me-2 fs-6"></i>Generar Deuda
                </button>
              </div>
              <div className="col-12 col-sm-auto p-0 ps-sm-2">
                <button type="button" className="btn btn-outline-dark w-100 d-flex align-items-center justify-content-center fw-medium px-4" style={{ height: '40px' }} onClick={onClose}>
                  <i className="bi bi-door-open me-2 fs-6"></i>Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalGenerarDeudaMantenimiento;
