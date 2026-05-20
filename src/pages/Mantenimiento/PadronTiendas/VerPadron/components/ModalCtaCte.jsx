import { useState } from 'react';

function ModalCtaCte({ show, onClose, tiendaData }) {
  const [concepto, setConcepto] = useState('Ambos');

  if (!show) return null;

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '650px' }}>
        <div className="modal-content shadow-lg border-2">
          {/* Header */}
          <div className="modal-header bg-light py-2">
            <h6 className="modal-title mb-0 fw-bold" style={{ fontSize: '0.9rem', color: '#333' }}>CUENTA CORRIENTE</h6>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          {/* Body */}
          <div className="modal-body p-4 bg-light">
             <div className="row">
                <div className="col-8">
                  {/* Row 1: Tienda and Inquilino */}
                  <div className="d-flex align-items-center mb-3">
                    <label className="fw-bold me-2 mb-0" style={{ fontSize: '0.85rem', width: '70px' }}>Tienda :</label>
                    <input 
                      type="text" 
                      className="form-control form-control-sm text-center fw-bold bg-white text-dark shadow-sm me-3" 
                      style={{ width: '80px', border: '1px solid #ccc' }} 
                      value={tiendaData?.tienda || ''} 
                      readOnly 
                    />
                    <label className="fw-bold me-2 mb-0" style={{ fontSize: '0.85rem' }}>Inquilino :</label>
                    <input 
                      type="text" 
                      className="form-control form-control-sm fw-bold bg-white text-dark shadow-sm flex-grow-1" 
                      style={{ border: '1px solid #ccc' }} 
                      value={tiendaData?.inquilino || ''} 
                      readOnly 
                    />
                  </div>

                  {/* Row 2: Reg and Piso */}
                  <div className="d-flex align-items-center mb-4 justify-content-center gap-2">
                    <input 
                      type="text" 
                      className="form-control form-control-sm text-center fw-bold bg-white text-dark shadow-sm" 
                      style={{ width: '60px', border: '1px solid #ccc' }} 
                      value={tiendaData?.reg || ''} 
                      readOnly 
                    />
                    <input 
                      type="text" 
                      className="form-control form-control-sm text-center fw-bold text-primary shadow-sm" 
                      style={{ width: '120px', border: '1px solid #ccc' }} 
                      value={tiendaData?.piso || ''} 
                      readOnly 
                    />
                  </div>

                  {/* Row 3: Radios Concepto */}
                  <div className="d-flex justify-content-center p-3 border rounded bg-white shadow-sm" style={{ borderColor: '#ddd' }}>
                    <div className="form-check form-check-inline mx-2">
                      <input className="form-check-input" type="radio" name="conceptoOptions" id="radioAlquileres" value="Alquileres" checked={concepto === 'Alquileres'} onChange={() => setConcepto('Alquileres')} />
                      <label className="form-check-label" style={{ fontSize: '0.85rem' }} htmlFor="radioAlquileres">Alquileres</label>
                    </div>
                    <div className="form-check form-check-inline mx-2">
                      <input className="form-check-input" type="radio" name="conceptoOptions" id="radioMantenimiento" value="Mantenimiento" checked={concepto === 'Mantenimiento'} onChange={() => setConcepto('Mantenimiento')} />
                      <label className="form-check-label" style={{ fontSize: '0.85rem' }} htmlFor="radioMantenimiento">Mantenimiento</label>
                    </div>
                    <div className="form-check form-check-inline mx-2">
                      <input className="form-check-input" type="radio" name="conceptoOptions" id="radioAmbos" value="Ambos" checked={concepto === 'Ambos'} onChange={() => setConcepto('Ambos')} />
                      <label className="form-check-label" style={{ fontSize: '0.85rem' }} htmlFor="radioAmbos">Ambos</label>
                    </div>
                  </div>
                </div>

                <div className="col-4 d-flex align-items-center justify-content-end">
                   <div className="d-flex w-100 gap-2">
                      {/* Left button column */}
                      <div className="d-flex flex-column gap-2 flex-grow-1">
                        <button className="btn btn-outline-danger bg-white text-danger fw-bold d-flex flex-column align-items-center py-2 shadow-sm" style={{ fontSize: '0.75rem', border: '1px solid #dc3545' }} onClick={() => window.print()}>
                          <i className="bi bi-printer mb-1" style={{ fontSize: '1.2rem' }}></i>
                          IMPRIMIR
                        </button>
                        <button className="btn btn-outline-danger bg-white text-danger fw-bold d-flex flex-column align-items-center py-2 shadow-sm" style={{ fontSize: '0.75rem', border: '1px solid #dc3545' }}>
                          <i className="bi bi-printer-fill mb-1" style={{ fontSize: '1.2rem' }}></i>
                          DEUDORES
                        </button>
                      </div>
                      {/* Right button column */}
                      <div className="d-flex flex-column flex-grow-1">
                        <button className="btn btn-outline-success bg-white text-success fw-bold d-flex flex-column align-items-center justify-content-center h-100 shadow-sm" style={{ fontSize: '0.75rem', border: '1px solid #198754' }} onClick={onClose}>
                          <i className="bi bi-box-arrow-right mb-2" style={{ fontSize: '1.8rem' }}></i>
                          SALIR
                        </button>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalCtaCte;
