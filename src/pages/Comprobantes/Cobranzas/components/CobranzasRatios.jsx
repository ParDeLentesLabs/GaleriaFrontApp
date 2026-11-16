import React from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';

function CobranzasRatios({
  r1, setR1,
  r2, setR2,
  r3, setR3,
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
  onReimprimir,
  reimprimiendo,
  errorReimpresion,
}) {
  const handleNumericKeyDown = (e) => {
    if (!/^[0-9.]$/.test(e.key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'].includes(e.key)) {
      e.preventDefault();
    }
  };

  return (
    <>
      <div className="row g-3">

        {/* ── Ratios de deuda ── */}
        <div className="col-12 col-md-6">
          <div className="bg-white p-3 rounded h-100 shadow-sm border border-light">
            <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">RATIOS DE DEUDA</h6>

            <RatioRow
              label="R1"
              title="Lo que pagó"
              value={r1}
              onChange={e => setR1(e.target.value)}
              onKeyDown={handleNumericKeyDown}
              colorClass=""
            />
            <RatioRow
              label="R2"
              title="Falta por pagar"
              value={r2}
              onChange={e => setR2(e.target.value)}
              onKeyDown={handleNumericKeyDown}
              colorClass=""
            />
            <RatioRow
              label="R3"
              title="Para estar al día en el período actual"
              value={r3}
              onChange={e => setR3(e.target.value)}
              onKeyDown={handleNumericKeyDown}
              colorClass="danger"
            />
          </div>
        </div>

        {/* ── Reimpresión y acciones ── */}
        <div className="col-12 col-md-6">
          <div className="bg-white p-3 rounded h-100 shadow-sm border border-light">
            <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">REIMPRESIÓN Y CONSULTAS</h6>

            <div className="row g-2 mb-3 align-items-end">
              <div className="col-8 col-sm-9">
                <label className="form-label form-label-sm fw-semibold">N° Recibo a reimprimir</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={reimprimir}
                  onChange={e => setReimprimir(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') onReimprimir?.(); }}
                  placeholder="CO-00014 o solo 14"
                />
              </div>
              <div className="col-4 col-sm-3">
                <button
                  className="btn btn-outline-primary btn-sm w-100 fw-semibold"
                  onClick={() => onReimprimir?.()}
                  disabled={reimprimiendo || !String(reimprimir ?? '').trim()}
                  title="Vuelve a imprimir el recibo tal como se emitió (marcado como reimpresión)"
                >
                  {reimprimiendo
                    ? <ButtonSpinner />
                    : <i className="bi bi-printer me-1 d-none d-sm-inline"></i>}Reimprimir
                </button>
              </div>
              {errorReimpresion && <div className="col-12 small text-danger">{errorReimpresion}</div>}
            </div>

            <div className="border-top pt-3">
              <div className="row g-2">
                <div className="col-12 col-sm-6 d-flex flex-column gap-2">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="chkAnulados"
                      checked={chkAnulados}
                      onChange={e => setChkAnulados(e.target.checked)}
                    />
                    <label className="form-check-label small text-danger fw-semibold" htmlFor="chkAnulados">
                      Mostrar anulados
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="chkDeudas"
                      checked={chkTodasDeudas}
                      onChange={e => setChkTodasDeudas(e.target.checked)}
                    />
                    <label className="form-check-label small text-danger fw-semibold" htmlFor="chkDeudas">
                      Mostrar todas las deudas
                    </label>
                  </div>
                </div>
                <div className="col-12 col-sm-6 d-flex flex-column gap-2">
                  <button
                    className="btn btn-outline-danger btn-sm w-100 text-start fw-semibold"
                    onClick={() => setDeudasModal('alquileres')}
                  >
                    <i className="bi bi-file-earmark-person me-2"></i>Deudas — Alquileres
                  </button>
                  <button
                    className="btn btn-outline-danger btn-sm w-100 text-start fw-semibold"
                    onClick={() => setDeudasModal('mantenimiento')}
                  >
                    <i className="bi bi-file-earmark-person me-2"></i>Deudas — Mantenimiento
                  </button>
                  <button
                    className="btn btn-danger btn-sm w-100 text-start fw-bold"
                    onClick={() => setSobreModal(true)}
                  >
                    <i className="bi bi-envelope-paper me-2"></i>IMPRESIÓN DE SOBRE
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Reportes y consolidados ── */}
      <div className="bg-white p-3 rounded shadow-sm mt-3 border border-light">
        <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">REPORTES Y CONSOLIDADOS</h6>
        <div className="row g-3">
          <ReporteCard
            titulo="Ratios"
            chkId="chkRatiosCancelados"
            chkValue={chkRatiosCancelados}
            onChkChange={e => setChkRatiosCancelados(e.target.checked)}
            cargando={cargandoRatios}
            onMostrar={handleMostrarRatios}
            onExcel={handleExportarRatiosExcel}
            extraRow={{ label: 'TODOS', onMostrar: handleMostrarTodos, onExcel: handleExportarTodosExcel }}
            colSize="col-12 col-sm-6"
          />
          <ReporteCard
            titulo="Saldos con R3"
            chkId="chkSaldosCancelados"
            chkValue={chkSaldosCancelados}
            onChkChange={e => setChkSaldosCancelados(e.target.checked)}
            cargando={cargandoSaldos}
            onMostrar={handleMostrarSaldos}
            onExcel={handleExportarSaldosExcel}
            colSize="col-12 col-sm-6 col-md-3"
          />
          <ReporteCard
            titulo="Consolidado"
            chkId="chkCanceladosGeneral"
            chkValue={chkResumenCancelados}
            onChkChange={e => setChkResumenCancelados(e.target.checked)}
            cargando={cargandoConsolidado}
            onMostrar={handleMostrarConsolidado}
            onExcel={handleExportarConsolidadoExcel}
            colSize="col-12 col-sm-6 col-md-3"
          />
        </div>
      </div>
    </>
  );
}

function RatioRow({ label, title, value, onChange, onKeyDown, colorClass }) {
  const isRed = colorClass === 'danger';
  return (
    <div className={`d-flex justify-content-between align-items-center mb-3 gap-2 ${isRed ? 'p-2 rounded bg-danger bg-opacity-10 border border-danger border-opacity-25' : ''}`}>
      <div className="d-flex align-items-center gap-2 flex-shrink-0 flex-grow-1 min-w-0">
        <span
          className={`badge rounded-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0 ${isRed ? 'bg-danger' : 'bg-secondary bg-opacity-25 text-dark'}`}
          style={{ width: 28, height: 28, fontSize: '0.75rem' }}
        >
          {label}
        </span>
        <span className={`fw-semibold small text-truncate ${isRed ? 'text-danger' : 'text-secondary'}`}>
          {title}
        </span>
      </div>
      <div className="input-group input-group-sm cobranzas-ratio-input flex-shrink-0">
        <span className={`input-group-text fw-bold ${isRed ? 'bg-danger bg-opacity-10 text-danger border-danger border-opacity-25' : 'bg-light text-secondary'}`}>$</span>
        <input
          type="text"
          inputMode="decimal"
          className={`form-control text-end fw-bold ${isRed ? 'border-danger border-opacity-25 text-danger' : 'text-dark'}`}
          value={value}
          onChange={onChange}
          onFocus={e => e.target.select()}
          onKeyDown={onKeyDown}
          placeholder="0.00"
        />
      </div>
    </div>
  );
}

function ReporteCard({ titulo, chkId, chkValue, onChkChange, cargando, onMostrar, onExcel, extraRow, colSize = 'col-12 col-sm-6' }) {
  return (
    <div className={colSize}>
      <div className="p-3 border border-light rounded h-100 d-flex flex-column shadow-sm" style={{ backgroundColor: '#fdfdfd' }}>
        <div className="d-flex align-items-center justify-content-between mb-3">
          <span className="badge bg-light text-dark border text-uppercase fw-bold">{titulo}</span>
          <div className="form-check d-flex gap-1 align-items-center p-0 m-0">
            <input
              className="form-check-input m-0 flex-shrink-0"
              type="checkbox"
              id={chkId}
              checked={chkValue}
              onChange={onChkChange}
              style={{ width: 16, height: 16 }}
            />
            <label className="form-check-label fw-semibold text-secondary" style={{ fontSize: '0.75rem' }} htmlFor={chkId}>
              Cancelados
            </label>
          </div>
        </div>
        <div className="mt-auto d-flex flex-column gap-2">
          <div className="d-flex gap-2">
            <button className="btn btn-outline-primary btn-sm fw-semibold flex-fill" onClick={onMostrar} disabled={cargando}>
              {cargando ? <ButtonSpinner /> : 'Mostrar'}
            </button>
            <button className="btn btn-outline-secondary btn-sm fw-semibold flex-fill" onClick={onExcel} disabled={cargando}>
              {cargando ? <ButtonSpinner /> : <><i className="bi bi-file-earmark-excel me-1"></i>Excel</>}
            </button>
          </div>
          {extraRow && (
            <div className="d-flex gap-2 align-items-center">
              <span className="text-muted fw-semibold flex-shrink-0" style={{ fontSize: '0.72rem', width: 40 }}>
                {extraRow.label}
              </span>
              <button className="btn btn-outline-primary btn-sm fw-semibold flex-fill" onClick={extraRow.onMostrar} disabled={cargando}>
                {cargando ? <ButtonSpinner /> : 'Mostrar'}
              </button>
              <button className="btn btn-outline-secondary btn-sm fw-semibold flex-fill" onClick={extraRow.onExcel} disabled={cargando}>
                {cargando ? <ButtonSpinner /> : <><i className="bi bi-file-earmark-excel me-1"></i>Excel</>}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CobranzasRatios;
