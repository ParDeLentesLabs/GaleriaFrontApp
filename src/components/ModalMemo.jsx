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
          margin-bottom: 0px;
        }
        .modal-memo-custom-font .form-check-input {
          cursor: pointer;
        }
      `}</style>
      <div className="modal fade show d-block modal-memo-custom-font" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
        <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '750px' }}>
          <div className="modal-content shadow-lg border-2">

            {/* Header */}
            <div className="modal-header bg-primary text-white py-2">
              <h6 className="modal-title mb-0 fw-bold d-flex align-items-center" style={{ fontSize: '0.85rem' }}>
                <i className="bi bi-file-earmark-text me-2 fs-5"></i>
                Memorandum
              </h6>
              <button type="button" className="btn-close btn-close-white" style={{ fontSize: '0.65rem' }} onClick={onClose}></button>
            </div>

            {/* Body */}
            <div className="modal-body p-4 bg-light" style={{ backgroundColor: '#f1f4f8' }}>
              
              {/* Sección: Información General */}
              <div className="bg-white p-3 rounded mb-3 shadow-sm border">
                <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom" style={{ fontSize: '0.85rem' }}>INFORMACIÓN GENERAL</h6>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-bold text-secondary" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>FECHA:</label>
                    <input type="text" className="form-control form-control-sm text-center fw-bold" value={fecha} onChange={(e) => setFecha(e.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold text-secondary" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>N° DE MEMORANDUM:</label>
                    <input type="text" className="form-control form-control-sm text-center fw-bold text-primary" value={numMemo} onChange={(e) => setNumMemo(e.target.value)} />
                  </div>
                </div>
              </div>

              {/* Sección: Parámetros del Reporte */}
              <div className="bg-white p-3 rounded mb-3 shadow-sm border">
                <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom" style={{ fontSize: '0.85rem' }}>PARÁMETROS DEL REPORTE</h6>
                
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label fw-bold text-secondary" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>R3 DESDE:</label>
                    <input type="text" className="form-control form-control-sm text-end fw-bold" value={r3Desde} onChange={(e) => setR3Desde(e.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold text-secondary" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>R3 HASTA:</label>
                    <input type="text" className="form-control form-control-sm text-end fw-bold" value={r3Hasta} onChange={(e) => setR3Hasta(e.target.value)} />
                  </div>
                </div>

                <div className="d-flex flex-column gap-2">
                  <div className="form-check p-2 border rounded bg-light d-flex align-items-center m-0 transition-hover" style={{ cursor: 'pointer' }} onClick={() => setAgrupaSaldos(!agrupaSaldos)}>
                    <input className="form-check-input mt-0 me-3" type="checkbox" checked={agrupaSaldos} onChange={(e) => setAgrupaSaldos(e.target.checked)} onClick={(e) => e.stopPropagation()} />
                    <label className="form-check-label fw-bold text-dark pt-1" style={{ fontSize: '0.78rem', cursor: 'pointer' }}>INCLUYE Y AGRUPA SALDOS CONTRATOS VENCIDOS</label>
                  </div>
                  <div className="form-check p-2 border rounded bg-light d-flex align-items-center m-0 transition-hover" style={{ cursor: 'pointer' }} onClick={() => setIncluyeEstado(!incluyeEstado)}>
                    <input className="form-check-input mt-0 me-3" type="checkbox" checked={incluyeEstado} onChange={(e) => setIncluyeEstado(e.target.checked)} onClick={(e) => e.stopPropagation()} />
                    <label className="form-check-label fw-bold text-dark pt-1" style={{ fontSize: '0.78rem', cursor: 'pointer' }}>INCLUYE ESTADO DE CUENTA</label>
                  </div>
                </div>
              </div>

              {/* Sección: Observaciones */}
              <div className="bg-white p-3 rounded shadow-sm border">
                <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom" style={{ fontSize: '0.85rem' }}>OBSERVACIONES</h6>
                <div className="form-check mb-2 d-flex align-items-center">
                  <input className="form-check-input mt-0 me-2" type="checkbox" id="notaCheck" checked={notaCheck} onChange={(e) => setNotaCheck(e.target.checked)} />
                  <label className="form-check-label fw-bold text-secondary pt-1" style={{ fontSize: '0.78rem', cursor: 'pointer' }} htmlFor="notaCheck">Añadir Nota Adicional</label>
                </div>
                <textarea 
                  className="form-control form-control-sm text-uppercase" 
                  rows="2" 
                  style={{ resize: 'none', height: 'auto', backgroundColor: notaCheck ? '#fff' : '#e9ecef' }}
                  value={notaText} 
                  onChange={(e) => setNotaText(e.target.value)} 
                  disabled={!notaCheck} 
                />
              </div>

            </div>

            {/* Footer */}
            <div className="modal-footer bg-light d-flex justify-content-between align-items-center" style={{ flexShrink: 0 }}>
              <button type="button" className="btn bg-white text-danger fw-bold d-flex flex-column align-items-center py-2 px-4 shadow-sm" style={{ border: '1px solid #ccc', fontSize: '0.82rem' }} onClick={() => window.print()}>
                <i className="bi bi-printer mb-1 text-dark" style={{ fontSize: '1.2rem' }}></i>
                IMPRIMIR
              </button>
              <button type="button" className="btn btn-outline-secondary px-4 fw-bold" style={{ fontSize: '0.82rem' }} onClick={onClose}>
                SALIR
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ModalMemo;
