import React, { useRef } from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import CobranzasDeudasList from './CobranzasDeudasList';
import { dolaresASoles, solesADolares } from '../../../../utils/tipoCambio';

function CobranzasPagos({
  rows,
  updateRow,
  obs, setObs,
  nota, setNota,
  chkAceptar, setChkAceptar,
  handleGrabarAlquileres,
  handleGrabarMantenimiento,
  setDetalleModal,
  grabando,
  pedirConfirmacion,
  deudasPendientes,
  deudasSeleccionadas,
  cargandoDeudas,
  handleToggleDeuda,
  handleToggleTodasDeudas,
  montosDeuda,
  handleMontoDeuda,
}) {
  const pagosAlqRef = useRef(null);

  const handleNumericKeyDown = (e) => {
    if (!/^[0-9.]$/.test(e.key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'].includes(e.key)) {
      e.preventDefault();
    }
  };

  const handlePagosAlqKeyDown = (e) => {
    if (e.key !== 'Enter') return;
    const pagos = parseFloat(rows[0].pagos) || 0;
    const tc = parseFloat(rows[0].tipoCambio) || 0;
    if (pagos > 0 && tc > 0) {
      updateRow(0, 'soles', String(dolaresASoles(pagos, tc)));
    }
  };

  const handleTCambioKeyDown = (e) => {
    if (e.key !== 'Enter') return;
    const pagos = parseFloat(rows[0].pagos) || 0;
    const tc = parseFloat(rows[0].tipoCambio) || 0;
    const soles = parseFloat(rows[0].soles) || 0;
    if (tc === 0) return;
    if (soles > 0) {
      updateRow(0, 'pagos', String(solesADolares(soles, tc)));
    } else {
      updateRow(0, 'soles', String(dolaresASoles(pagos, tc)));
    }
  };

  const handleSolesKeyDown = (e) => {
    if (e.key !== 'Enter') return;
    const tc = parseFloat(rows[0].tipoCambio) || 0;
    const soles = parseFloat(rows[0].soles) || 0;
    if (tc === 0) return;
    if (soles > 0) {
      updateRow(0, 'pagos', String(solesADolares(soles, tc)));
    }
  };

  const saldoAlq = parseFloat(rows[0].saldo) || 0;
  const pagosAlq = parseFloat(rows[0].pagos) || 0;

  return (
    <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
      <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">REGISTRO DE PAGOS</h6>

      <div className="row g-3">

        {/* ── Tarjeta Alquileres ── */}
        <div className="col-12 col-md-6">
          <div className="border rounded p-3 h-100 d-flex flex-column" style={{ backgroundColor: '#fafcff' }}>
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h6 className="fw-bold text-primary mb-0">
                <i className="bi bi-house-door me-2"></i>Alquileres
              </h6>
              <button
                className="btn btn-link btn-sm text-decoration-none text-muted py-0 px-1"
                onClick={() => setDetalleModal('alquileres')}
              >
                <i className="bi bi-list-ul me-1"></i>Ver detalle
              </button>
            </div>

            {/* Lista de cuotas pendientes */}
            <CobranzasDeudasList
              deudas={deudasPendientes}
              seleccionadas={deudasSeleccionadas}
              onToggle={handleToggleDeuda}
              onToggleAll={handleToggleTodasDeudas}
              cargando={cargandoDeudas}
              montos={montosDeuda}
              onMontoChange={handleMontoDeuda}
            />

            {/* Resumen: Total / A Cta / Saldo */}
            <div className="row g-2 mb-3">
              <div className="col-4">
                <label className="form-label form-label-sm text-muted">Total ({rows[0].moneda === 'DOLARES' ? '$' : 'S/'})</label>
                <input
                  type="text"
                  inputMode="decimal"
                  className="form-control form-control-sm text-end bg-light border-0 fw-semibold"
                  value={rows[0].total}
                  onChange={e => updateRow(0, 'total', e.target.value)}
                  onFocus={e => e.target.select()}
                  onKeyDown={handleNumericKeyDown}
                />
              </div>
              <div className="col-4">
                <label className="form-label form-label-sm text-muted">A Cuenta ({rows[0].moneda === 'DOLARES' ? '$' : 'S/'})</label>
                <input
                  type="text"
                  inputMode="decimal"
                  className="form-control form-control-sm text-end bg-light border-0 fw-semibold"
                  value={rows[0].aCta}
                  onChange={e => updateRow(0, 'aCta', e.target.value)}
                  onFocus={e => e.target.select()}
                  onKeyDown={handleNumericKeyDown}
                />
              </div>
              <div className="col-4">
                <label className="form-label form-label-sm text-muted">Saldo ({rows[0].moneda === 'DOLARES' ? '$' : 'S/'})</label>
                <input
                  type="text"
                  inputMode="decimal"
                  className={`form-control form-control-sm text-end fw-bold ${saldoAlq > 0 ? 'border-warning text-danger bg-warning bg-opacity-10' : 'bg-light border-0 text-primary'}`}
                  value={rows[0].saldo}
                  onChange={e => updateRow(0, 'saldo', e.target.value)}
                  onFocus={e => e.target.select()}
                  onKeyDown={handleNumericKeyDown}
                />
              </div>
            </div>

            {/* Ingreso de pago */}
            <div className="border-top pt-3 mt-1 flex-grow-1">
              <p className="text-muted small mb-2 d-none d-sm-block">
                <i className="bi bi-info-circle me-1"></i>
                Si paga en dólares, ingrese T. Cambio y presione <kbd>Enter</kbd> para calcular soles.
              </p>

              {/* Pago + Moneda */}
              <div className="row g-2 mb-2">
                <div className="col-12 col-sm-7">
                  <label className="form-label form-label-sm fw-semibold">
                    Pago recibido <span className="text-danger">*</span>
                  </label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-success bg-opacity-10 text-success fw-bold border-success border-opacity-25">$</span>
                    <input
                      type="text"
                      inputMode="decimal"
                      ref={pagosAlqRef}
                      className={`form-control fw-bold ${pagosAlq > 0 ? 'border-success text-success' : ''}`}
                      value={rows[0].pagos}
                      onChange={e => updateRow(0, 'pagos', e.target.value)}
                      onKeyDown={handlePagosAlqKeyDown}
                      onFocus={e => e.target.select()}
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div className="col-12 col-sm-5">
                  <label className="form-label form-label-sm fw-semibold">Moneda</label>
                  <select
                    className="form-select form-select-sm"
                    value={rows[0].moneda}
                    onChange={e => updateRow(0, 'moneda', e.target.value)}
                  >
                    <option value="DOLARES">DÓLARES</option>
                    <option value="SOLES">SOLES</option>
                  </select>
                </div>
              </div>

              {/* T. Cambio → Soles */}
              <div className="row g-2 align-items-end">
                <div className="col-6 col-sm-5">
                  <label className="form-label form-label-sm text-muted">
                    T. Cambio
                    <kbd className="bg-light border text-muted ms-1 d-none d-sm-inline" style={{ fontSize: '0.65rem' }}>Enter</kbd>
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm text-end"
                    value={rows[0].tipoCambio}
                    onChange={e => updateRow(0, 'tipoCambio', e.target.value)}
                    onKeyDown={handleTCambioKeyDown}
                    onFocus={e => e.target.select()}
                    placeholder="0.000"
                  />
                </div>
                <div className="col-1 text-center pb-1 d-none d-sm-block">
                  <i className="bi bi-arrow-right text-muted"></i>
                </div>
                <div className="col-6 col-sm-5 col-md-6">
                  <label className="form-label form-label-sm text-muted">
                    En Soles
                    <kbd className="bg-light border text-muted ms-1 d-none d-sm-inline" style={{ fontSize: '0.65rem' }}>Enter</kbd>
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-control form-control-sm text-end"
                    value={rows[0].soles}
                    onChange={e => updateRow(0, 'soles', e.target.value)}
                    onKeyDown={handleSolesKeyDown}
                    onFocus={e => e.target.select()}
                    placeholder="0.00"
                  />
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
              <button
                className="btn btn-link btn-sm text-decoration-none text-muted py-0 px-0"
                onClick={() => setDetalleModal('grafico')}
              >
                <i className="bi bi-bar-chart me-1"></i>
                <span className="d-none d-sm-inline">Ver gráfico</span>
              </button>
              <button
                className="btn btn-outline-success btn-sm fw-semibold cobranzas-btn-grabar"
                title="Grabar solo Alquileres"
                onClick={() => pedirConfirmacion('alquiler')}
                disabled={grabando}
              >
                {grabando
                  ? <ButtonSpinner />
                  : <i className="bi bi-check-lg me-1"></i>}
                Grabar Alquiler
              </button>
            </div>
          </div>
        </div>

        {/* ── Tarjeta Mantenimiento ── */}
        <div className="col-12 col-md-6">
          <div className="border rounded p-3 h-100 d-flex flex-column" style={{ backgroundColor: '#fafffe' }}>
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h6 className="fw-bold text-success mb-0">
                <i className="bi bi-tools me-2"></i>Mantenimiento
              </h6>
              <button
                className="btn btn-link btn-sm text-decoration-none text-muted py-0 px-1"
                onClick={() => setDetalleModal('mantenimiento')}
              >
                <i className="bi bi-list-ul me-1"></i>Ver detalle
              </button>
            </div>

            {/* Resumen */}
            <div className="row g-2 mb-3">
              <div className="col-4">
                <label className="form-label form-label-sm text-muted">Total ({rows[1].moneda === 'SOLES' ? 'S/' : '$'})</label>
                <input
                  type="text"
                  inputMode="decimal"
                  className="form-control form-control-sm text-end bg-light border-0 fw-semibold"
                  value={rows[1].total}
                  onChange={e => updateRow(1, 'total', e.target.value)}
                  onFocus={e => e.target.select()}
                  onKeyDown={handleNumericKeyDown}
                />
              </div>
              <div className="col-4">
                <label className="form-label form-label-sm text-muted">A Cuenta ({rows[1].moneda === 'SOLES' ? 'S/' : '$'})</label>
                <input
                  type="text"
                  inputMode="decimal"
                  className="form-control form-control-sm text-end bg-light border-0 fw-semibold"
                  value={rows[1].aCta}
                  onChange={e => updateRow(1, 'aCta', e.target.value)}
                  onFocus={e => e.target.select()}
                  onKeyDown={handleNumericKeyDown}
                />
              </div>
              <div className="col-4">
                <label className="form-label form-label-sm text-muted">Saldo ({rows[1].moneda === 'SOLES' ? 'S/' : '$'})</label>
                <input
                  type="text"
                  inputMode="decimal"
                  className="form-control form-control-sm text-end fw-bold bg-light border-0 text-primary"
                  value={rows[1].saldo}
                  onChange={e => updateRow(1, 'saldo', e.target.value)}
                  onFocus={e => e.target.select()}
                  onKeyDown={handleNumericKeyDown}
                />
              </div>
            </div>

            {/* Ingreso de pago */}
            <div className="border-top pt-3 mt-1 flex-grow-1">
              <div className="row g-2 align-items-end">
                <div className="col-12 col-sm-6">
                  <label className="form-label form-label-sm fw-semibold">
                    Pago recibido <span className="text-danger">*</span>
                  </label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-success bg-opacity-10 text-success fw-bold border-success border-opacity-25">$</span>
                    <input
                      type="text"
                      inputMode="decimal"
                      className="form-control fw-bold"
                      value={rows[1].pagos}
                      onChange={e => updateRow(1, 'pagos', e.target.value)}
                      onFocus={e => e.target.select()}
                      onKeyDown={handleNumericKeyDown}
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div className="col-12 col-sm-6">
                  <label className="form-label form-label-sm text-muted">Descuento (%)</label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-light text-muted">%</span>
                    <input
                      type="text"
                      inputMode="decimal"
                      className="form-control text-end"
                      value={rows[1].tipoCambio}
                      onChange={e => updateRow(1, 'tipoCambio', e.target.value)}
                      onFocus={e => e.target.select()}
                      onKeyDown={handleNumericKeyDown}
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-end mt-3 pt-2 border-top">
              <button
                className="btn btn-outline-success btn-sm fw-semibold cobranzas-btn-grabar"
                title="Grabar solo Mantenimiento"
                onClick={() => pedirConfirmacion('mantenimiento')}
                disabled={grabando}
              >
                {grabando
                  ? <ButtonSpinner />
                  : <i className="bi bi-check-lg me-1"></i>}
                Grabar Mantenimiento
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* ── Obs / Nota / Aceptar saldos ── */}
      <div className="row g-2 mt-3 align-items-end">
        <div className="col-12 col-sm-5 col-md-4">
          <label className="form-label form-label-sm fw-semibold">Observación</label>
          <input
            type="text"
            className="form-control form-control-sm"
            value={obs}
            onChange={e => setObs(e.target.value)}
            placeholder="Observación del recibo…"
          />
        </div>
        <div className="col-12 col-sm-7 col-md-5">
          <label className="form-label form-label-sm fw-semibold">Nota interna</label>
          <input
            type="text"
            className="form-control form-control-sm"
            value={nota}
            onChange={e => setNota(e.target.value)}
            placeholder="Nota interna…"
          />
        </div>
        <div className="col-12 col-md-3 d-flex justify-content-start justify-content-md-end">
          <div className="form-check d-flex align-items-center gap-2 mb-1">
            <input
              className="form-check-input m-0"
              style={{ width: 18, height: 18 }}
              type="checkbox"
              id="chkAceptarPagos"
              checked={chkAceptar}
              onChange={e => setChkAceptar(e.target.checked)}
            />
            <label className="form-check-label fw-bold text-secondary" htmlFor="chkAceptarPagos">
              ACEPTAR SALDOS
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CobranzasPagos;
