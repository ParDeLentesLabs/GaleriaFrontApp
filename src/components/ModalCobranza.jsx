import { useEffect, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

function ModalCobranza({ show, onClose, tiendaData }) {
  const [fechaInicio, setFechaInicio] = useState(null);
  const [fechaFin, setFechaFin] = useState(null);

  const handleNumericKeyDown = (e) => {
    // Permitir solo números, punto decimal y teclas de control
    if (!/^[0-9.]$/.test(e.key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'].includes(e.key)) {
      e.preventDefault();
    }
  };

  if (!show) return null;

  return (
    <div className="modal show d-block cobranza-modal-custom" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
      <style>{`
        .cobranza-modal-custom input:not([type="checkbox"]):not([type="radio"]),
        .cobranza-modal-custom select {
          height: 36.06px !important;
          min-height: 36.06px !important;
          font-size: 0.82rem !important;
        }
        .cobranza-modal-custom .form-label, 
        .cobranza-modal-custom .small,
        .cobranza-modal-custom label,
        .cobranza-modal-custom td,
        .cobranza-modal-custom th,
        .cobranza-modal-custom span:not(.badge) {
          font-size: 0.82rem !important;
        }
        .cobranza-modal-custom .btn {
          font-size: 0.82rem !important;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .cobranza-modal-custom .btn:not(.py-0):not(.btn-close):not(.btn-link) {
          height: 36.06px !important;
          padding-top: 0;
          padding-bottom: 0;
        }
        .cobranza-modal-custom h6 {
           font-size: 0.95rem !important;
           letter-spacing: 0.5px;
           text-transform: uppercase;
        }
        .cobranza-modal-custom .badge {
           font-size: 0.82rem !important;
           display: inline-flex;
           align-items: center;
           justify-content: center;
           height: 36.06px !important;
        }
        .cobranza-modal-custom .react-datepicker-wrapper {
           width: 100%;
        }
      `}</style>
      <div className="modal-dialog modal-dialog-centered modal-xl" style={{ maxWidth: '1100px' }}>
        <div className="modal-content" style={{ display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}>
          
          {/* Header */}
          <div className="modal-header text-white" style={{ backgroundColor: '#0d6efd', flexShrink: 0 }}>
            <h5 className="modal-title fw-bold">COBRANZA</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          {/* Body */}
          <div className="modal-body" style={{ backgroundColor: '#f5f5f5', overflowY: 'auto', flex: 1 }}>
            
            {/* Cabecera / Advertencia */}
            {!tiendaData && (
              <div className="alert alert-primary py-2 text-center shadow-sm fw-bold mb-3">
                SELECCIONAR TIENDA ANTES DE REALIZAR UNA OPERACIÓN...
              </div>
            )}

            {/* Sección 1: Búsqueda y Recibo */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">DATOS DEL RECIBO</h6>
              <div className="row g-3 align-items-end">
                <div className="col-md-2">
                  <label className="form-label fw-semibold small">... Recibo:</label>
                  <input type="text" className="form-control form-control-sm" />
                </div>
                <div className="col-md-2">
                  <label className="form-label fw-semibold small">Fecha:</label>
                  <input type="date" className="form-control form-control-sm" defaultValue={new Date().toISOString().split('T')[0]} />
                </div>
                <div className="col-md-2">
                  <label className="form-label fw-semibold small">Tienda:</label>
                  <input type="text" className="form-control form-control-sm border-primary fw-bold text-primary bg-white" defaultValue={tiendaData?.tienda || ''} readOnly />
                </div>
                <div className="col-md-2">
                  <label className="form-label fw-semibold small">D.N.I.:</label>
                  <input type="text" className="form-control form-control-sm border-primary fw-bold text-primary bg-white" defaultValue={tiendaData?.dni || ''} readOnly />
                </div>
                <div className="col-md-1">
                  <label className="form-label fw-semibold small">Extra 1:</label>
                  <input type="text" className="form-control form-control-sm text-end" onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} defaultValue="0.00" />
                </div>
                <div className="col-md-1">
                  <label className="form-label fw-semibold small">Extra 2:</label>
                  <input type="text" className="form-control form-control-sm text-end" onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} defaultValue="0.00" />
                </div>
                <div className="col-md-2">
                  <label className="form-label d-none d-md-block">&nbsp;</label>
                  <button className="btn btn-primary btn-sm w-100 fw-bold">PASO</button>
                </div>
              </div>

              <div className="row g-3 mt-1">
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">Inquilino:</label>
                  <input type="text" className="form-control form-control-sm text-primary fw-bold border-primary bg-white" readOnly value={tiendaData?.inquilino || ''} />
                </div>
                <div className="col-md-2">
                  <label className="form-label fw-semibold small">Reg:</label>
                  <input type="text" className="form-control form-control-sm text-center border-primary fw-bold text-primary bg-white" readOnly value={tiendaData?.reg || ''} />
                </div>
                <div className="col-md-2">
                  <label className="form-label fw-semibold small">Nivel:</label>
                  <input type="text" className="form-control form-control-sm text-center text-primary border-primary fw-bold bg-white" readOnly value={tiendaData?.piso || ''} />
                </div>
                <div className="col-md-2">
                  <label className="form-label fw-semibold small">Fecha Inicio:</label>
                  <DatePicker
                    selected={fechaInicio}
                    onChange={(date) => setFechaInicio(date)}
                    className="form-control form-control-sm"
                    dateFormat="dd/MM/yyyy"
                    placeholderText="dd/mm/yyyy"
                    isClearable
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label fw-semibold small">Fecha Fin:</label>
                  <DatePicker
                    selected={fechaFin}
                    onChange={(date) => setFechaFin(date)}
                    className="form-control form-control-sm"
                    dateFormat="dd/MM/yyyy"
                    placeholderText="dd/mm/yyyy"
                    isClearable
                  />
                </div>
              </div>
            </div>

            {/* Sección 2: Pagos */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">DETALLE DE PAGOS</h6>
              <div className="table-responsive">
                <table className="table table-bordered table-sm align-middle mb-0">
                  <thead className="table-light text-center align-middle">
                    <tr>
                      <th style={{ width: '15%' }}>Grupo</th>
                      <th style={{ width: '9%' }}>Total ($)</th>
                      <th style={{ width: '9%' }}>A Cta. ($)</th>
                      <th style={{ width: '9%' }}>Saldo ($)</th>
                      <th style={{ width: '9%' }}>Detalle</th>
                      <th style={{ width: '8%' }} className="text-danger">Pagos<br/>2</th>
                      <th style={{ width: '12%' }}>Moneda</th>
                      <th style={{ width: '8%' }} className="text-danger">T.Cambio<br/>1</th>
                      <th style={{ width: '8%' }} className="text-danger">Soles<br/>2</th>
                      <th colSpan="2">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="fw-bold text-primary">Alquileres</td>
                      <td><input type="text" className="form-control form-control-sm text-end" onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} defaultValue="0.00" /></td>
                      <td><input type="text" className="form-control form-control-sm text-end" onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} defaultValue="0.00" /></td>
                      <td><input type="text" className="form-control form-control-sm text-end text-primary fw-bold" onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} defaultValue="0.00" /></td>
                      <td className="text-center"><button className="btn btn-link btn-sm text-decoration-none py-0">Ver Detalle</button></td>
                      <td><input type="text" className="form-control form-control-sm text-end" onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} defaultValue="0.00" /></td>
                      <td>
                        <select className="form-select form-select-sm" defaultValue="DOLARES">
                          <option value="DOLARES">DOLARES</option>
                          <option value="SOLES">SOLES</option>
                        </select>
                      </td>
                      <td><input type="text" className="form-control form-control-sm text-end" onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} defaultValue="0.00" /></td>
                      <td><input type="text" className="form-control form-control-sm text-end" onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} defaultValue="0.00" /></td>
                      <td className="text-center"><button className="btn btn-outline-danger btn-sm py-0">Grabar</button></td>
                      <td className="text-center"><button className="btn btn-outline-secondary btn-sm py-0">Ver Gráfico</button></td>
                    </tr>
                    <tr>
                      <td className="fw-bold text-primary">Mantenimiento</td>
                      <td><input type="text" className="form-control form-control-sm text-end" onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} defaultValue="0.00" /></td>
                      <td><input type="text" className="form-control form-control-sm text-end" onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} defaultValue="0.00" /></td>
                      <td><input type="text" className="form-control form-control-sm text-end text-primary fw-bold" onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} defaultValue="0.00" /></td>
                      <td className="text-center"><button className="btn btn-link btn-sm text-decoration-none py-0">Ver Detalle</button></td>
                      <td><input type="text" className="form-control form-control-sm text-end" onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} defaultValue="0.00" /></td>
                      <td></td>
                      <td colSpan="2" className="text-end fw-bold align-middle">Dscto.:</td>
                      <td className="text-center"><button className="btn btn-outline-danger btn-sm py-0">Grabar</button></td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="row g-3 mt-2">
                <div className="col-md-9">
                  <div className="d-flex align-items-center mb-2">
                    <label className="form-label fw-semibold small me-2 mb-0" style={{ width: '45px' }}>Obs.:</label>
                    <input type="text" className="form-control form-control-sm" />
                  </div>
                  <div className="d-flex align-items-center">
                    <label className="form-label fw-semibold small me-2 mb-0" style={{ width: '45px' }}>Nota :</label>
                    <input type="text" className="form-control form-control-sm" />
                  </div>
                </div>
                <div className="col-md-3 d-flex align-items-center justify-content-end">
                  <div className="form-check d-flex align-items-center gap-2 mb-0">
                    <input className="form-check-input m-0" style={{ width: '18px', height: '18px' }} type="checkbox" id="chkAceptarPagos" />
                    <label className="form-check-label fw-bold text-secondary" htmlFor="chkAceptarPagos" style={{ whiteSpace: 'nowrap' }}>
                      ACEPTAR SALDOS
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Sección 3: Reimpresión y Ratios */}
            <div className="row g-3">
              <div className="col-md-6">
                <div className="bg-white p-3 rounded h-100 shadow-sm border border-light">
                  <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom border-light">RATIOS DE DEUDA</h6>
                  
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div className="d-flex align-items-center">
                      <span className="badge bg-light text-secondary border me-2" style={{ padding: '0.4em 0.6em', fontSize: '0.75rem' }}>R1</span>
                      <span className="fw-semibold text-secondary small">LO QUE PAGÓ</span>
                    </div>
                    <div className="input-group input-group-sm w-50">
                      <span className="input-group-text bg-light text-secondary fw-bold">$</span>
                      <input type="text" className="form-control text-end fw-bold text-dark" onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} />
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div className="d-flex align-items-center">
                      <span className="badge bg-light text-secondary border me-2" style={{ padding: '0.4em 0.6em', fontSize: '0.75rem' }}>R2</span>
                      <span className="fw-semibold text-secondary small">FALTA PAGAR</span>
                    </div>
                    <div className="input-group input-group-sm w-50">
                      <span className="input-group-text bg-light text-secondary fw-bold">$</span>
                      <input type="text" className="form-control text-end fw-bold text-dark" onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} />
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center">
                      <span className="badge bg-danger bg-opacity-10 text-danger border border-danger me-2" style={{ padding: '0.4em 0.6em', fontSize: '0.75rem' }}>R3</span>
                      <span className="fw-bold text-danger" style={{ fontSize: '0.75rem', lineHeight: '1.2' }}>PERIODO ACTUAL</span>
                    </div>
                    <div className="d-flex w-50 gap-1">
                      <div className="input-group input-group-sm">
                        <span className="input-group-text bg-danger bg-opacity-10 text-danger fw-bold border-danger">$</span>
                        <input type="text" className="form-control border-danger text-end fw-bold text-danger" onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} />
                      </div>
                      <button className="btn btn-outline-danger btn-sm" style={{ padding: '0 8px' }}><i className="bi bi-three-dots"></i></button>
                    </div>
                  </div>

                </div>
              </div>

              <div className="col-md-6">
                <div className="bg-white p-3 rounded h-100 shadow-sm border border-light">
                  <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">REIMPRESIÓN Y REPORTES</h6>
                  
                  <div className="row g-2 mb-3 align-items-end">
                    <div className="col-8">
                      <label className="form-label fw-semibold small text-primary">Reimprimir Recibo:</label>
                      <input type="text" className="form-control form-control-sm" placeholder="Ingrese número..." />
                    </div>
                    <div className="col-4">
                      <button className="btn btn-outline-primary btn-sm w-100 fw-semibold">Consultar</button>
                    </div>
                  </div>

                  <div className="row g-2">
                    <div className="col-6">
                      <div className="form-check mb-2">
                        <input className="form-check-input" type="checkbox" id="chkAnulados" />
                        <label className="form-check-label small text-danger fw-semibold" htmlFor="chkAnulados">
                          Mostrar anulados
                        </label>
                      </div>
                      <div className="form-check">
                        <input className="form-check-input" type="checkbox" id="chkDeudas" />
                        <label className="form-check-label small text-danger fw-semibold" htmlFor="chkDeudas">
                          Mostrar todas las deudas
                        </label>
                      </div>
                    </div>
                    <div className="col-6 d-flex flex-column gap-2">
                      <button className="btn btn-outline-danger btn-sm text-start justify-content-start w-100 fw-semibold">
                        <i className="bi bi-file-earmark-person me-2"></i>Ver Deudas (Alquileres)
                      </button>
                      <button className="btn btn-outline-danger btn-sm text-start justify-content-start w-100 fw-semibold">
                        <i className="bi bi-file-earmark-person me-2"></i>Ver Deudas (Mante...)
                      </button>
                      <button className="btn btn-danger btn-sm text-start w-100 justify-content-start fw-bold">
                        <i className="bi bi-envelope-paper me-2"></i>IMPRESIÓN DE SOBRE
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Exportaciones (Excel) */}
            <div className="bg-white p-3 rounded shadow-sm mt-3 border border-light">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom border-light">REPORTES Y CONSOLIDADOS</h6>
              <div className="row g-3">
                {/* Ratios */}
                <div className="col-md-3">
                  <div className="p-3 border border-light rounded text-center h-100 d-flex flex-column shadow-sm" style={{ backgroundColor: '#fdfdfd' }}>
                    <span className="badge bg-light text-dark border text-uppercase fw-bold mb-3 w-100">RATIOS</span>
                    <div className="mt-auto d-flex gap-2">
                      <button className="btn btn-outline-primary fw-semibold flex-fill">Mostrar</button>
                      <button className="btn btn-outline-secondary fw-semibold flex-fill"><i className="bi bi-file-earmark-excel me-1"></i>Excel</button>
                    </div>
                  </div>
                </div>

                {/* Todos */}
                <div className="col-md-3">
                  <div className="p-3 border border-light rounded text-center h-100 d-flex flex-column shadow-sm" style={{ backgroundColor: '#fdfdfd' }}>
                    <span className="badge bg-light text-dark border text-uppercase fw-bold mb-3 w-100">TODOS</span>
                    <div className="mt-auto d-flex gap-2">
                      <button className="btn btn-outline-secondary fw-semibold flex-fill"><i className="bi bi-file-earmark-excel me-1"></i>Excel</button>
                    </div>
                  </div>
                </div>

                {/* Saldos R3 */}
                <div className="col-md-3">
                  <div className="p-3 border border-light rounded text-center h-100 d-flex flex-column shadow-sm" style={{ backgroundColor: '#fdfdfd' }}>
                    <span className="badge bg-light text-dark border text-uppercase fw-bold mb-3 w-100">SALDOS CON R3</span>
                    <div className="mt-auto d-flex gap-2">
                      <button className="btn btn-outline-primary fw-semibold flex-fill">Mostrar</button>
                      <button className="btn btn-outline-secondary fw-semibold flex-fill"><i className="bi bi-file-earmark-excel me-1"></i>Excel</button>
                    </div>
                  </div>
                </div>

                {/* Consolidado */}
                <div className="col-md-3">
                  <div className="p-3 border border-light rounded text-center h-100 d-flex flex-column shadow-sm" style={{ backgroundColor: '#fdfdfd' }}>
                    <span className="badge bg-light text-dark border text-uppercase fw-bold mb-2 w-100">CONSOLIDADO</span>
                    <div className="mt-auto row g-1 align-items-center">
                      <div className="col-6">
                        <button className="btn btn-outline-secondary fw-semibold w-100 px-1"><i className="bi bi-file-earmark-excel me-1"></i>Excel</button>
                      </div>
                      <div className="col-6 text-start ps-1">
                        <div className="form-check mb-0 d-flex gap-1 align-items-center p-0 m-0">
                          <input className="form-check-input m-0 flex-shrink-0" type="checkbox" id="chkCanceladosGeneral" style={{ width: '16px', height: '16px' }} />
                          <label className="form-check-label fw-bold text-secondary lh-1" style={{ fontSize: '0.70rem' }} htmlFor="chkCanceladosGeneral">
                            Incluir<br/>Cancelados
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="modal-footer bg-light" style={{ flexShrink: 0 }}>
            <button type="button" className="btn btn-outline-secondary px-4 me-auto fw-semibold" onClick={() => {}}>
              <i className="bi bi-file-earmark me-2"></i>NUEVO
            </button>

            <button type="button" className="btn btn-outline-secondary px-5 fw-semibold" onClick={onClose}>
              SALIR
            </button>
            <button type="button" className="btn btn-primary px-5 fw-bold" style={{ backgroundColor: '#0d6efd' }}>
              GRABAR / IMPRIMIR
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalCobranza;
