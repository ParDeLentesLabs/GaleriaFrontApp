import { useEffect, useState } from 'react';

function ModalCobranza({ show, onClose, tiendaData }) {
  if (!show) return null;

  return (
    <div className="modal show d-block cobranza-inputs" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
      <style>{`
        .cobranza-inputs input:not([type="checkbox"]), 
        .cobranza-inputs select {
          height: 35px !important;
          min-height: 35px !important;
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
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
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
                  <input type="text" className="form-control form-control-sm text-end" defaultValue="0.00" />
                </div>
                <div className="col-md-2">
                  <label className="form-label fw-semibold small">Extra 2:</label>
                  <input type="text" className="form-control form-control-sm text-end" defaultValue="0.00" />
                </div>
                <div className="col-md-1">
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
                  <input type="date" className="form-control form-control-sm" />
                </div>
                <div className="col-md-2">
                  <label className="form-label fw-semibold small">Fecha Fin:</label>
                  <input type="date" className="form-control form-control-sm" />
                </div>
              </div>
            </div>

            {/* Sección 2: Pagos */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">DETALLE DE PAGOS</h6>
              <div className="table-responsive">
                <table className="table table-bordered table-sm align-middle mb-0" style={{ fontSize: '0.85rem' }}>
                  <thead className="table-light text-center">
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
                      <td><input type="text" className="form-control form-control-sm text-end" defaultValue="0.00" /></td>
                      <td><input type="text" className="form-control form-control-sm text-end" defaultValue="0.00" /></td>
                      <td><input type="text" className="form-control form-control-sm text-end text-primary fw-bold" defaultValue="0.00" /></td>
                      <td className="text-center"><button className="btn btn-link btn-sm text-decoration-none py-0">Ver Detalle</button></td>
                      <td><input type="text" className="form-control form-control-sm text-end" defaultValue="0.00" /></td>
                      <td>
                        <select className="form-select form-select-sm" defaultValue="DOLARES">
                          <option value="DOLARES">DOLARES</option>
                          <option value="SOLES">SOLES</option>
                        </select>
                      </td>
                      <td><input type="text" className="form-control form-control-sm text-end" defaultValue="0.00" /></td>
                      <td><input type="text" className="form-control form-control-sm text-end" defaultValue="0.00" /></td>
                      <td className="text-center"><button className="btn btn-outline-danger btn-sm py-0">Grabar</button></td>
                      <td className="text-center"><button className="btn btn-outline-secondary btn-sm py-0">Ver Gráfico</button></td>
                    </tr>
                    <tr>
                      <td className="fw-bold text-primary">Mantenimiento</td>
                      <td><input type="text" className="form-control form-control-sm text-end" defaultValue="0.00" /></td>
                      <td><input type="text" className="form-control form-control-sm text-end" defaultValue="0.00" /></td>
                      <td><input type="text" className="form-control form-control-sm text-end text-primary fw-bold" defaultValue="0.00" /></td>
                      <td className="text-center"><button className="btn btn-link btn-sm text-decoration-none py-0">Ver Detalle</button></td>
                      <td><input type="text" className="form-control form-control-sm text-end" defaultValue="0.00" /></td>
                      <td></td>
                      <td colSpan="2" className="text-end fw-bold align-middle">Dscto.:</td>
                      <td className="text-center"><button className="btn btn-outline-danger btn-sm py-0">Grabar</button></td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="row g-3 mt-2">
                <div className="col-md-11">
                  <div className="d-flex align-items-center mb-2">
                    <label className="form-label fw-semibold small me-2 mb-0" style={{ width: '45px' }}>Obs.:</label>
                    <input type="text" className="form-control form-control-sm" />
                  </div>
                  <div className="d-flex align-items-center">
                    <label className="form-label fw-semibold small me-2 mb-0" style={{ width: '45px' }}>Nota :</label>
                    <input type="text" className="form-control form-control-sm" />
                  </div>
                </div>
                <div className="col-md-1 d-flex align-items-center">
                  <div className="form-check">
                    <input className="form-check-input" type="checkbox" id="chkAceptarPagos" />
                    <label className="form-check-label fw-bold text-muted" htmlFor="chkAceptarPagos" style={{ fontSize: '0.7rem' }}>
                      ACEPTAR<br/>SALDOS
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Sección 3: Reimpresión y Ratios */}
            <div className="row g-3">
              <div className="col-md-6">
                <div className="bg-white p-3 rounded h-100 shadow-sm border border-danger">
                  <h6 className="fw-bold text-danger mb-3 pb-2 border-bottom border-danger">RATIOS DE DEUDA</h6>
                  <div className="row g-2 mb-2">
                    <div className="col-9 d-flex align-items-center">
                      <span className="fw-bold small">R1 -&gt; LO QUE PAGÓ:</span>
                    </div>
                    <div className="col-3">
                      <input type="text" className="form-control form-control-sm text-end" />
                    </div>
                  </div>
                  <div className="row g-2 mb-2">
                    <div className="col-9 d-flex align-items-center">
                      <span className="fw-bold small">R2 -&gt; LO QUE FALTA PAGAR:</span>
                    </div>
                    <div className="col-3">
                      <input type="text" className="form-control form-control-sm text-end" />
                    </div>
                  </div>
                  <div className="row g-2">
                    <div className="col-9 d-flex align-items-center">
                      <span className="fw-bold small text-danger">R3 -&gt; LO QUE FALTA PAGAR PERIODO ACTUAL:</span>
                    </div>
                    <div className="col-3 d-flex gap-1">
                      <input type="text" className="form-control form-control-sm text-end" />
                      <button className="btn btn-outline-secondary btn-sm px-2">...</button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="bg-white p-3 rounded h-100 shadow-sm">
                  <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">REIMPRESIÓN Y REPORTES</h6>
                  
                  <div className="row g-2 mb-3 align-items-end">
                    <div className="col-8">
                      <label className="form-label fw-semibold small text-primary">Reimprimir Recibo:</label>
                      <input type="text" className="form-control form-control-sm" placeholder="Ingrese número..." />
                    </div>
                    <div className="col-4">
                      <button className="btn btn-outline-primary btn-sm w-100">Consultar</button>
                    </div>
                  </div>

                  <div className="d-flex justify-content-between">
                    <div>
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
                    <div className="d-flex flex-column gap-2" style={{ width: '220px' }}>
                      <button className="btn btn-outline-danger btn-sm text-start" style={{ fontSize: '0.75rem' }}>
                        <i className="bi bi-file-earmark-person me-2"></i>Ver Deudas (Alquileres)
                      </button>
                      <button className="btn btn-outline-danger btn-sm text-start" style={{ fontSize: '0.75rem' }}>
                        <i className="bi bi-file-earmark-person me-2"></i>Ver Deudas (Mantenimiento)
                      </button>
                      <button className="btn btn-danger btn-sm text-start" style={{ fontSize: '0.75rem' }}>
                        <i className="bi bi-envelope-paper me-2"></i>IMPRESIÓN DE SOBRE
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Exportaciones (Excel) */}
            <div className="bg-white p-3 rounded shadow-sm mt-3 border">
              <div className="row align-items-center g-3">
                {/* Ratios y Todos */}
                <div className="col-md-7 d-flex flex-wrap align-items-center gap-2">
                  <span className="badge bg-danger py-2" style={{ minWidth: '100px', fontSize: '0.75rem' }}>RATIOS</span>
                  <button className="btn btn-sm btn-outline-secondary fw-semibold">Mostrar</button>
                  <button className="btn btn-sm btn-success fw-semibold"><i className="bi bi-file-earmark-excel me-1"></i>Excel</button>
                  
                  <span className="badge bg-primary py-2 ms-md-3" style={{ minWidth: '100px', fontSize: '0.75rem' }}>TODOS</span>
                  <button className="btn btn-sm btn-success fw-semibold"><i className="bi bi-file-earmark-excel me-1"></i>Excel</button>
                </div>

                {/* Saldos R3 */}
                <div className="col-md-5 d-flex align-items-center gap-2 justify-content-md-end">
                  <span className="badge bg-danger py-2" style={{ minWidth: '120px', fontSize: '0.75rem' }}>SALDOS CON R3</span>
                  <button className="btn btn-sm btn-outline-secondary fw-semibold">Mostrar</button>
                  <button className="btn btn-sm btn-success fw-semibold"><i className="bi bi-file-earmark-excel me-1"></i>Excel</button>
                </div>

                {/* Consolidado */}
                <div className="col-12 d-flex align-items-center gap-2 pt-3 mt-1 border-top">
                  <span className="badge bg-danger py-2" style={{ minWidth: '100px', fontSize: '0.75rem' }}>CONSOLIDADO</span>
                  <button className="btn btn-sm btn-success fw-semibold"><i className="bi bi-file-earmark-excel me-1"></i>Excel Consolidado</button>
                  <div className="form-check ms-3 mb-0 d-flex align-items-center gap-2">
                    <input className="form-check-input" type="checkbox" id="chkCanceladosGeneral" style={{ marginTop: 0 }} />
                    <label className="form-check-label small fw-bold text-danger" htmlFor="chkCanceladosGeneral">
                      Incluir Cancelados
                    </label>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="modal-footer bg-light" style={{ flexShrink: 0 }}>
            <button type="button" className="btn btn-outline-secondary px-4 me-auto" onClick={() => {}}>
              <i className="bi bi-file-earmark me-2"></i>NUEVO
            </button>

            <button type="button" className="btn btn-outline-secondary px-5" onClick={onClose}>
              SALIR
            </button>
            <button type="button" className="btn btn-primary px-5" style={{ backgroundColor: '#0d6efd' }}>
              GRABAR / IMPRIMIR
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalCobranza;
