import React from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';

function CobranzasSearch({
  recibo, setRecibo,
  fecha, setFecha,
  tienda, setTienda,
  inquilino,
  dni, setDni,
  nMeses, setNMeses,
  pagoMensual, setPagoMensual,
  reg, setReg,
  piso,
  fInicio, setFInicio,
  fFinal, setFFinal,
  buscando,
  handleReciboKeyDown,
  handleTiendaKeyDown,
  handleBuscarPorReg,
  onOpenTiendaModal,
  onOpenDniModal,
  rows,
  onVerDetalle,
}) {
  const tiendaCargada = !!inquilino;

  const fInicioISO = fInicio
    ? (fInicio.includes('/') ? fInicio.split('/').reverse().join('-') : fInicio)
    : '';
  const fFinalISO = fFinal
    ? (fFinal.includes('/') ? fFinal.split('/').reverse().join('-') : fFinal)
    : '';

  return (
    <div className="mb-3">

      {/* ── PASO 1: Identificar tienda ── */}
      <div className="bg-white rounded shadow-sm border border-light p-3 mb-2">
        <div className="d-flex align-items-center gap-2 mb-3">
          <span
            className="badge bg-primary rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 24, height: 24, fontSize: '0.75rem' }}
          >1</span>
          <h6 className="fw-bold text-primary mb-0">Identificar Tienda</h6>
          <span className="text-muted small ms-1 d-none d-sm-inline">
            — busque por número de tienda, por búsqueda o por Reg
          </span>
        </div>

        <div className="row g-2 align-items-end">
          {/* Recibo */}
          <div className="col-6 col-sm-3 col-md-2">
            <label className="form-label form-label-sm fw-semibold">N° Recibo</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={recibo}
              onChange={e => setRecibo(e.target.value)}
              onKeyDown={handleReciboKeyDown}
              disabled={buscando}
              placeholder="Opcional"
            />
          </div>
          {/* Fecha (solo visible en sm+) */}
          <div className="col-6 col-sm-3 col-md-2 d-none d-sm-block">
            <label className="form-label form-label-sm fw-semibold">Fecha</label>
            <div className="input-group input-group-sm">
              <input type="date" className="form-control" value={fecha} onChange={e => setFecha(e.target.value)} />
              <span className="input-group-text bg-light">
                <i className="bi bi-calendar3 text-muted"></i>
              </span>
            </div>
          </div>
          {/* Tienda */}
          <div className="col-12 col-sm-6 col-md-3">
            <label className="form-label form-label-sm fw-semibold">
              Tienda <span className="text-muted fw-normal d-none d-md-inline">(Enter o 🔍)</span>
            </label>
            <div className="input-group input-group-sm">
              <input
                type="text"
                className={`form-control fw-bold ${tiendaCargada ? 'border-success text-success' : ''}`}
                value={tienda}
                onChange={e => setTienda(e.target.value)}
                onKeyDown={handleTiendaKeyDown}
                disabled={buscando}
                placeholder="Número de tienda…"
              />
              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={onOpenTiendaModal}
                disabled={buscando}
                title="Buscar tienda"
              >
                <i className="bi bi-search"></i>
              </button>
            </div>
          </div>
          {/* DNI / RUC */}
          <div className="col-12 col-sm-6 col-md-3">
            <label className="form-label form-label-sm fw-semibold">
              DNI / RUC
            </label>
            <div className="input-group input-group-sm">
              <input
                type="text"
                inputMode="numeric"
                className="form-control"
                value={dni}
                onChange={e => setDni(e.target.value)}
                placeholder="DNI o RUC…"
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={onOpenDniModal}
                disabled={buscando}
                title="Buscar por DNI/RUC"
              >
                <i className="bi bi-person-badge"></i>
              </button>
            </div>
          </div>
          {/* Reg */}
          <div className="col-6 col-sm-4 col-md-2">
            <label className="form-label form-label-sm fw-semibold">Por Reg</label>
            <div className="input-group input-group-sm">
              <input
                type="text"
                inputMode="numeric"
                className="form-control text-center"
                value={reg}
                onChange={e => setReg(e.target.value)}
                placeholder="N° Reg"
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={handleBuscarPorReg}
                disabled={buscando || !reg}
                title="Buscar por Reg"
              >
                {buscando
                  ? <ButtonSpinner />
                  : <i className="bi bi-arrow-right"></i>}
              </button>
            </div>
          </div>
          {/* Fecha visible solo en xs (abajo del todo) */}
          <div className="col-6 d-sm-none">
            <label className="form-label form-label-sm fw-semibold">Fecha</label>
            <input type="date" className="form-control form-control-sm" value={fecha} onChange={e => setFecha(e.target.value)} />
          </div>
        </div>
      </div>

      {/* ── PASO 2: Datos del contrato (auto-cargados) ── */}
      <div className={`rounded border p-3 ${tiendaCargada ? 'bg-white border-success border-opacity-25' : 'bg-light border-light'}`}>
        <div className="d-flex align-items-center gap-2 mb-3">
          <span
            className={`badge rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 ${tiendaCargada ? 'bg-success' : 'bg-secondary'}`}
            style={{ width: 24, height: 24, fontSize: '0.75rem' }}
          >2</span>
          <h6 className={`fw-bold mb-0 ${tiendaCargada ? 'text-success' : 'text-muted'}`}>
            Datos del Contrato
          </h6>
          {tiendaCargada
            ? <span className="text-success small"><i className="bi bi-check-circle-fill me-1"></i>Tienda cargada</span>
            : <span className="text-muted small d-none d-sm-inline">— se completa al seleccionar una tienda</span>
          }
        </div>

        {/* Fila 1: Inquilino (full) + Reg + Piso */}
        <div className="row g-2 mb-2">
          <div className="col-12 col-sm-6 col-md-5">
            <label className="form-label form-label-sm text-muted">Inquilino</label>
            <input
              type="text"
              className="form-control form-control-sm bg-light border-0 fw-semibold text-primary"
              value={inquilino}
              readOnly
              tabIndex={-1}
              placeholder="— sin tienda seleccionada —"
            />
          </div>
          <div className="col-6 col-sm-3 col-md-2">
            <label className="form-label form-label-sm text-muted">Reg</label>
            <input
              type="text"
              className="form-control form-control-sm bg-light border-0 text-center fw-semibold"
              value={reg}
              readOnly
              tabIndex={-1}
            />
          </div>
          <div className="col-6 col-sm-3 col-md-2">
            <label className="form-label form-label-sm text-muted">Nivel / Piso</label>
            <input
              type="text"
              className="form-control form-control-sm bg-light border-0 text-center fw-semibold"
              value={piso}
              readOnly
              tabIndex={-1}
            />
          </div>
          <div className="col-6 col-sm-6 col-md-2">
            <label className="form-label form-label-sm text-muted">F. Inicio</label>
            <input
              type="date"
              className="form-control form-control-sm bg-light border-0"
              value={fInicioISO}
              onChange={e => setFInicio(e.target.value)}
              tabIndex={-1}
            />
          </div>
          <div className="col-6 col-sm-6 col-md-2">
            <label className="form-label form-label-sm text-muted">F. Fin</label>
            <input
              type="date"
              className="form-control form-control-sm bg-light border-0"
              value={fFinalISO}
              onChange={e => setFFinal(e.target.value)}
              tabIndex={-1}
            />
          </div>
        </div>

        {/* Fila 2: N° Meses + Pago/Mes + hint */}
        <div className="row g-2 align-items-end">
          <div className="col-6 col-sm-3 col-md-2">
            <label className="form-label form-label-sm fw-semibold">
              N° Meses <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              inputMode="decimal"
              className="form-control form-control-sm text-end"
              value={nMeses}
              onChange={e => setNMeses(e.target.value)}
              onFocus={e => e.target.select()}
              placeholder="0"
              disabled={!tiendaCargada}
            />
          </div>
          <div className="col-6 col-sm-3 col-md-2">
            <label className="form-label form-label-sm fw-semibold">
              Pago / Mes <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              inputMode="decimal"
              className="form-control form-control-sm text-end"
              value={pagoMensual}
              onChange={e => setPagoMensual(e.target.value)}
              onFocus={e => e.target.select()}
              placeholder="0.00"
              disabled={!tiendaCargada}
            />
          </div>
          <div className="col-12 col-sm-6 col-md-8 d-flex align-items-end">
            <small className="text-muted fst-italic">
              <i className="bi bi-info-circle me-1"></i>
              <span className="d-none d-sm-inline">N° Meses y Pago/Mes se cargan del padrón. Puede ajustarlos si es necesario.</span>
              <span className="d-sm-none">Se cargan del padrón. Ajuste si es necesario.</span>
            </small>
          </div>
        </div>

        {tiendaCargada && ((parseFloat(rows?.[0]?.saldo) || 0) > 0 || (parseFloat(rows?.[1]?.saldo) || 0) > 0) && (
          <div className="d-flex align-items-center gap-2 mt-2 pt-2 border-top">
            <i className="bi bi-clock-history text-warning" />
            <small className="text-muted fst-italic">Tiene saldo pendiente en este contrato.</small>
            <button
              type="button"
              className="btn btn-link btn-sm py-0 px-0 text-decoration-none text-primary ms-auto"
              onClick={onVerDetalle}
            >
              Ver estado de cuenta <i className="bi bi-arrow-right-short" />
            </button>
          </div>
        )}
      </div>

    </div>
  );
}

export default CobranzasSearch;
