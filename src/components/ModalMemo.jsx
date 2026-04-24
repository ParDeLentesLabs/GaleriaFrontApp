import React, { useState, useEffect } from 'react';

function ModalMemo({ show, onClose }) {
  const [fecha, setFecha] = useState('');
  const [r3Desde, setR3Desde] = useState('0.00');
  const [r3Hasta, setR3Hasta] = useState('0.00');
  const [agrupaSaldos, setAgrupaSaldos] = useState(false);
  const [numMemo, setNumMemo] = useState('');
  const [incluyeEstado, setIncluyeEstado] = useState(false);
  const [notaCheck, setNotaCheck] = useState(false);
  const [notaText, setNotaText] = useState('NOTA: SE LE ADJUNTA EL ESTADO DE CUENTA CORRIENTE PARA UN MAYOR ENTENDIMIENTO');

  useEffect(() => {
    if (show) {
      const now = new Date();
      const day = String(now.getDate()).padStart(2, '0');
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const year = now.getFullYear();
      setFecha(`${day}/${month}/${year}`);
    }
  }, [show]);

  if (!show) return null;

  return (
    <>
      <style>{`
        .modal-memo-custom-font {
          font-size: 0.82rem;
        }
        .modal-memo-custom-font .form-control,
        .modal-memo-custom-font .form-select {
          height: 36.06px;
          font-size: 0.82rem;
        }
        .modal-memo-custom-font .form-label {
          margin-bottom: 0.2rem;
          font-weight: 600;
        }
        .modal-memo-custom-font .form-check-input {
          cursor: pointer;
        }
      `}</style>
      <div className="modal fade show d-block modal-memo-custom-font" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
        <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '750px' }}>
          <div className="modal-content shadow-lg border-0">

            {/* Header */}
            <div className="modal-header text-white" style={{ backgroundColor: '#0d6efd', flexShrink: 0 }}>
              <h5 className="modal-title fw-bold" style={{ fontSize: '1rem' }}>
                <i className="bi bi-file-earmark-text me-2"></i>REPORTE MEMORÁNDUM
              </h5>
              <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
            </div>

            {/* Body */}
            <div className="modal-body p-4" style={{ backgroundColor: '#f5f5f5' }}>
              
              {/* Sección: Información General */}
              <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
                <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom" style={{ fontSize: '0.85rem' }}>INFORMACIÓN GENERAL</h6>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Fecha:</label>
                    <input type="text" className="form-control form-control-sm" value={fecha} onChange={(e) => setFecha(e.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">N° de Memorandum:</label>
                    <input type="text" className="form-control form-control-sm" value={numMemo} onChange={(e) => setNumMemo(e.target.value)} />
                  </div>
                </div>
              </div>

              {/* Sección: Parámetros del Reporte */}
              <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
                <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom" style={{ fontSize: '0.85rem' }}>PARÁMETROS DEL REPORTE</h6>
                
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">R3 Desde:</label>
                    <input type="text" className="form-control form-control-sm text-end" value={r3Desde} onChange={(e) => setR3Desde(e.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">R3 Hasta:</label>
                    <input type="text" className="form-control form-control-sm text-end" value={r3Hasta} onChange={(e) => setR3Hasta(e.target.value)} />
                  </div>
                </div>

                <div className="d-flex flex-column gap-2">
                  <div className="form-check p-2 border border-light rounded bg-light d-flex align-items-center m-0" style={{ cursor: 'pointer' }} onClick={() => setAgrupaSaldos(!agrupaSaldos)}>
                    <input className="form-check-input mt-0 me-3" type="checkbox" checked={agrupaSaldos} onChange={(e) => setAgrupaSaldos(e.target.checked)} onClick={(e) => e.stopPropagation()} />
                    <label className="form-check-label fw-semibold text-secondary pt-1" style={{ fontSize: '0.82rem', cursor: 'pointer' }}>Incluye y agrupa saldos contratos vencidos</label>
                  </div>
                  <div className="form-check p-2 border border-light rounded bg-light d-flex align-items-center m-0" style={{ cursor: 'pointer' }} onClick={() => setIncluyeEstado(!incluyeEstado)}>
                    <input className="form-check-input mt-0 me-3" type="checkbox" checked={incluyeEstado} onChange={(e) => setIncluyeEstado(e.target.checked)} onClick={(e) => e.stopPropagation()} />
                    <label className="form-check-label fw-semibold text-secondary pt-1" style={{ fontSize: '0.82rem', cursor: 'pointer' }}>Incluye estado de cuenta</label>
                  </div>
                </div>
              </div>

              {/* Sección: Observaciones */}
              <div className="bg-white p-3 rounded shadow-sm border border-light">
                <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom" style={{ fontSize: '0.85rem' }}>OBSERVACIONES</h6>
                <div className="form-check mb-2 d-flex align-items-center">
                  <input className="form-check-input mt-0 me-2" type="checkbox" id="notaCheck" checked={notaCheck} onChange={(e) => setNotaCheck(e.target.checked)} />
                  <label className="form-check-label fw-semibold text-secondary pt-1" style={{ fontSize: '0.82rem', cursor: 'pointer' }} htmlFor="notaCheck">Añadir Nota Adicional</label>
                </div>
                <textarea 
                  className="form-control form-control-sm" 
                  rows="2" 
                  style={{ resize: 'none', height: 'auto', backgroundColor: notaCheck ? '#fff' : '#f8f9fa' }}
                  value={notaText} 
                  onChange={(e) => setNotaText(e.target.value)} 
                  disabled={!notaCheck} 
                />
              </div>

            </div>

            {/* Footer */}
            <div className="modal-footer bg-light d-block border-top-0" style={{ flexShrink: 0 }}>
              <div className="row g-2 justify-content-end">
                <div className="col-12 col-sm-auto">
                  <button type="button" className="btn btn-primary w-100 px-4 fw-medium d-flex align-items-center justify-content-center" style={{ height: '40px' }} onClick={() => window.print()}>
                    <i className="bi bi-printer me-2 fs-6"></i>Imprimir
                  </button>
                </div>
                <div className="col-12 col-sm-auto">
                  <button type="button" className="btn btn-outline-dark w-100 px-4 fw-medium d-flex align-items-center justify-content-center" style={{ height: '40px' }} onClick={onClose}>
                    <i className="bi bi-door-open me-2 fs-6"></i>Salir
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ModalMemo;
