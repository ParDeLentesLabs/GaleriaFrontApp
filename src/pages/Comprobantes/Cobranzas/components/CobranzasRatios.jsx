import React from 'react';

function CobranzasRatios({
  r1, setR1,
  r2, setR2,
  r3, setR3,
  reg,
  buscando,
  handleBuscarPorReg,
  reimprimir, setReimprimir,
  chkAnulados, setChkAnulados,
  chkTodasDeudas, setChkTodasDeudas,
  chkResumenCancelados, setChkResumenCancelados,
  chkRatiosCancelados, setChkRatiosCancelados,
  handleMostrarRatios,
  handleExportarRatiosExcel,
  handleExportarTodosExcel,
  handleMostrarTodos,
  handleMostrarSaldos,
  handleExportarSaldosExcel,
  handleMostrarConsolidado,
  handleExportarConsolidadoExcel,
  chkSaldosCancelados, setChkSaldosCancelados,
  cargandoRatios,
  cargandoSaldos,
  cargandoConsolidado,
  setDeudasModal,
  setSobreModal,
}) {
  const handleNumericKeyDown = (e) => {
    if (!/^[0-9.]$/.test(e.key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'].includes(e.key)) {
      e.preventDefault();
    }
  };

  return (
    <>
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
                <input type="text" className="form-control text-end fw-bold text-dark" value={r1} onChange={e => setR1(e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} />
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="d-flex align-items-center">
                <span className="badge bg-light text-secondary border me-2" style={{ padding: '0.4em 0.6em', fontSize: '0.75rem' }}>R2</span>
                <span className="fw-semibold text-secondary small">FALTA PAGAR</span>
              </div>
              <div className="input-group input-group-sm w-50">
                <span className="input-group-text bg-light text-secondary fw-bold">$</span>
                <input type="text" className="form-control text-end fw-bold text-dark" value={r2} onChange={e => setR2(e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} />
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="d-flex align-items-center">
                <span className="badge bg-danger bg-opacity-10 text-danger border border-danger me-2" style={{ padding: '0.4em 0.6em', fontSize: '0.75rem' }}>R3</span>
                <span className="fw-bold text-danger" style={{ fontSize: '0.75rem', lineHeight: '1.2' }}>LO QUE FALTA PAGAR PARA ESTAR AL DIA EN EL PERIODO ACTUAL</span>
              </div>
              <div className="input-group input-group-sm w-50">
                <span className="input-group-text bg-danger bg-opacity-10 text-danger fw-bold border-danger">$</span>
                <input type="text" className="form-control border-danger text-end fw-bold text-danger" value={r3} onChange={e => setR3(e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} />
              </div>
            </div>

            <div className="d-flex justify-content-end">
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={handleBuscarPorReg}
                disabled={buscando || !reg}
                title={`Buscar tienda por REG ${reg || ''}`}
              >
                {buscando
                  ? <span className="spinner-border spinner-border-sm" role="status" />
                  : <><i className="bi bi-three-dots me-1"></i>Buscar por REG</>
                }
              </button>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="bg-white p-3 rounded h-100 shadow-sm border border-light">
            <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">REIMPRESIÓN Y REPORTES</h6>

            <div className="row g-2 mb-3 align-items-end">
              <div className="col-8">
                <label className="form-label fw-semibold small text-primary">Reimprimir Recibo:</label>
                <input type="text" className="form-control form-control-sm" value={reimprimir} onChange={e => setReimprimir(e.target.value)} placeholder="Ingrese número..." />
              </div>
              <div className="col-4">
                <button className="btn btn-outline-primary btn-sm w-100 fw-semibold">Consultar</button>
              </div>
            </div>

            <div className="row g-2">
              <div className="col-6">
                <div className="form-check mb-2">
                  <input className="form-check-input" type="checkbox" id="chkAnulados" checked={chkAnulados} onChange={e => setChkAnulados(e.target.checked)} />
                  <label className="form-check-label small text-danger fw-semibold" htmlFor="chkAnulados">
                    Mostrar anulados
                  </label>
                </div>
                <div className="form-check">
                  <input className="form-check-input" type="checkbox" id="chkDeudas" checked={chkTodasDeudas} onChange={e => setChkTodasDeudas(e.target.checked)} />
                  <label className="form-check-label small text-danger fw-semibold" htmlFor="chkDeudas">
                    Mostrar todas las deudas
                  </label>
                </div>
              </div>
              <div className="col-6 d-flex flex-column gap-2">
                <button className="btn btn-outline-danger btn-sm text-start justify-content-start w-100 fw-semibold" onClick={() => setDeudasModal('alquileres')}>
                  <i className="bi bi-file-earmark-person me-2"></i>Ver Deudas (Alquileres)
                </button>
                <button className="btn btn-outline-danger btn-sm text-start justify-content-start w-100 fw-semibold" onClick={() => setDeudasModal('mantenimiento')}>
                  <i className="bi bi-file-earmark-person me-2"></i>Ver Deudas (Mante...)
                </button>
                <button className="btn btn-danger btn-sm text-start w-100 justify-content-start fw-bold" onClick={() => setSobreModal(true)}>
                  <i className="bi bi-envelope-paper me-2"></i>IMPRESIÓN DE SOBRE
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-3 rounded shadow-sm mt-3 border border-light">
        <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom border-light">REPORTES Y CONSOLIDADOS</h6>
        <div className="row g-3">
          <div className="col-md-6">
            <div className="p-3 border border-light rounded h-100 d-flex flex-column shadow-sm" style={{ backgroundColor: '#fdfdfd' }}>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="badge bg-light text-dark border text-uppercase fw-bold">RATIOS</span>
                <div className="form-check d-flex gap-1 align-items-center p-0 m-0">
                  <input
                    className="form-check-input m-0 flex-shrink-0"
                    type="checkbox"
                    id="chkRatiosCancelados"
                    checked={chkRatiosCancelados}
                    onChange={e => setChkRatiosCancelados(e.target.checked)}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <label className="form-check-label fw-bold text-secondary" style={{ fontSize: '0.75rem' }} htmlFor="chkRatiosCancelados">
                    Incluir Cancelados
                  </label>
                </div>
              </div>
              <div className="mt-auto d-flex flex-column gap-2">
                <div className="d-flex align-items-center gap-2">
                  <span className="text-muted fw-semibold" style={{ fontSize: '0.72rem', width: '40px', flexShrink: 0 }}>RATIOS</span>
                  <button className="btn btn-outline-primary btn-sm fw-semibold flex-fill" onClick={handleMostrarRatios} disabled={cargandoRatios}>
                    {cargandoRatios ? <span className="spinner-border spinner-border-sm" role="status" /> : 'Mostrar'}
                  </button>
                  <button className="btn btn-outline-secondary btn-sm fw-semibold flex-fill" onClick={handleExportarRatiosExcel} disabled={cargandoRatios}>
                    {cargandoRatios ? <span className="spinner-border spinner-border-sm" role="status" /> : <><i className="bi bi-file-earmark-excel me-1"></i>Excel</>}
                  </button>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <span className="text-muted fw-semibold" style={{ fontSize: '0.72rem', width: '40px', flexShrink: 0 }}>TODOS</span>
                  <button className="btn btn-outline-primary btn-sm fw-semibold flex-fill" onClick={handleMostrarTodos} disabled={cargandoRatios}>
                    {cargandoRatios ? <span className="spinner-border spinner-border-sm" role="status" /> : 'Mostrar'}
                  </button>
                  <button className="btn btn-outline-secondary btn-sm fw-semibold flex-fill" onClick={handleExportarTodosExcel} disabled={cargandoRatios}>
                    {cargandoRatios ? <span className="spinner-border spinner-border-sm" role="status" /> : <><i className="bi bi-file-earmark-excel me-1"></i>Excel</>}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="p-3 border border-light rounded h-100 d-flex flex-column shadow-sm" style={{ backgroundColor: '#fdfdfd' }}>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="badge bg-light text-dark border text-uppercase fw-bold">SALDOS CON R3</span>
                <div className="form-check d-flex gap-1 align-items-center p-0 m-0">
                  <input
                    className="form-check-input m-0 flex-shrink-0"
                    type="checkbox"
                    id="chkSaldosCancelados"
                    checked={chkSaldosCancelados}
                    onChange={e => setChkSaldosCancelados(e.target.checked)}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <label className="form-check-label fw-bold text-secondary" style={{ fontSize: '0.75rem' }} htmlFor="chkSaldosCancelados">
                    Cancelados
                  </label>
                </div>
              </div>
              <div className="mt-auto d-flex gap-2">
                <button className="btn btn-outline-primary btn-sm fw-semibold flex-fill" onClick={handleMostrarSaldos} disabled={cargandoSaldos}>
                  {cargandoSaldos ? <span className="spinner-border spinner-border-sm" role="status" /> : 'Mostrar'}
                </button>
                <button className="btn btn-outline-secondary btn-sm fw-semibold flex-fill" onClick={handleExportarSaldosExcel} disabled={cargandoSaldos}>
                  {cargandoSaldos ? <span className="spinner-border spinner-border-sm" role="status" /> : <><i className="bi bi-file-earmark-excel me-1"></i>Excel</>}
                </button>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="p-3 border border-light rounded h-100 d-flex flex-column shadow-sm" style={{ backgroundColor: '#fdfdfd' }}>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="badge bg-light text-dark border text-uppercase fw-bold">CONSOLIDADO</span>
                <div className="form-check d-flex gap-1 align-items-center p-0 m-0">
                  <input
                    className="form-check-input m-0 flex-shrink-0"
                    type="checkbox"
                    id="chkCanceladosGeneral"
                    checked={chkResumenCancelados}
                    onChange={e => setChkResumenCancelados(e.target.checked)}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <label className="form-check-label fw-bold text-secondary" style={{ fontSize: '0.75rem' }} htmlFor="chkCanceladosGeneral">
                    Cancelados
                  </label>
                </div>
              </div>
              <div className="mt-auto d-flex gap-2">
                <button className="btn btn-outline-primary btn-sm fw-semibold flex-fill" onClick={handleMostrarConsolidado} disabled={cargandoConsolidado}>
                  {cargandoConsolidado ? <span className="spinner-border spinner-border-sm" role="status" /> : 'Mostrar'}
                </button>
                <button className="btn btn-outline-secondary btn-sm fw-semibold flex-fill" onClick={handleExportarConsolidadoExcel} disabled={cargandoConsolidado}>
                  {cargandoConsolidado ? <span className="spinner-border spinner-border-sm" role="status" /> : <><i className="bi bi-file-earmark-excel me-1"></i>Excel</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default CobranzasRatios;
