import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Breadcrumb from '../../../../../components/Breadcrumb';
import { useCobranzas } from '../../../../Comprobantes/Cobranzas/hooks/useCobranzas';
import ModalAyuda from '../../../../../components/ModalAyuda';
import { AYUDA } from '../../../../../data/ayudaContent';
import ModalReciboCobranza from '../../../../Comprobantes/Cobranzas/components/Modals/ModalReciboCobranza';
import './Cobranza2.css';

const parseNumber = (value) => {
  const raw = value === null || value === undefined ? '' : String(value).trim().replace(',', '.');
  const parsed = parseFloat(raw);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const fmt = (value) => {
  if (value === null || value === undefined || value === '') return '0.00';
  const n = parseFloat(value);
  return Number.isNaN(n) ? '0.00' : n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

function Cobranza2Page() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showAyuda, setShowAyuda] = useState(false);
  const [clearedOnPay, setClearedOnPay] = useState(null); // null = no clear, string = success message
  const tiendaData = location.state?.tiendaData;
  const hooks = useCobranzas(tiendaData);

  const {
    tienda,
    reg,
    inquilino,
    dni,
    piso,
    rows,
    obs,
    nota,
    chkAceptar,
    setChkAceptar,
    handleNuevo,
    handleGrabarAlquileres,
    handleGrabarMantenimiento,
    setObs,
    setNota,
    grabando,
    buscando,
    updateRow,
    fechaVencMant,
    setFechaVencMant,
    pagoMensual,
    toast,
    hideToast,
    reciboModal,
    setReciboModal,
  } = hooks;

  const alquilerRow    = rows[0] || {};
  const mantRow        = rows[1] || {};
  const monedaLabel    = alquilerRow.moneda === 'SOLES' ? 'S/' : '$';
  const esDolares      = alquilerRow.moneda !== 'SOLES';

  const recAlquiler    = alquilerRow.saldo || pagoMensual || '';
  const recMant        = mantRow.saldo || '';

  const hasSaldo       = Boolean(alquilerRow.saldo || mantRow.saldo);
  const hasPagoMensual = parseNumber(pagoMensual) > 0;
  const hasSelection   = Boolean(tienda?.trim() || tiendaData);
  const sinDatos       = hasSelection && !buscando && !hasSaldo && !hasPagoMensual;

  // Auto-rellenar campos de pago cuando llegan los datos
  useEffect(() => {
    if (!hasSelection || buscando) return;
    if (!alquilerRow.pagos || alquilerRow.pagos === '0.00') {
      if (alquilerRow.saldo)                          updateRow(0, 'pagos', String(alquilerRow.saldo));
      else if (parseNumber(pagoMensual) > 0)          updateRow(0, 'pagos', String(pagoMensual));
    }
    if (mantRow.saldo && (!mantRow.pagos || mantRow.pagos === '0.00')) {
      updateRow(1, 'pagos', String(mantRow.saldo));
    }
  }, [hasSelection, buscando, alquilerRow.saldo, alquilerRow.pagos, mantRow.saldo, mantRow.pagos, pagoMensual, updateRow]);

  const calcSoles = () => {
    const p = parseNumber(alquilerRow.pagos), tc = parseNumber(alquilerRow.tipoCambio);
    if (tc > 0) updateRow(0, 'soles', String(Math.round(p * tc * 100) / 100));
  };
  const calcDolares = () => {
    const s = parseNumber(alquilerRow.soles), tc = parseNumber(alquilerRow.tipoCambio);
    if (tc > 0) updateRow(0, 'pagos', String(Math.round((s / tc) * 100) / 100));
  };

  // ── Helpers de UI ─────────────────────────────────────────────────────────
  const StepBadge = ({ n, color = 'primary' }) => (
    <span className={`badge bg-${color} rounded-pill me-2`} style={{ fontSize: '0.78rem', padding: '0.35em 0.7em' }}>
      Paso {n}
    </span>
  );

  const InfoField = ({ label, value, hint }) => (
    <div className="mb-3">
      <label className="form-label small fw-semibold text-secondary mb-1">{label}</label>
      <div className="c2-info-field d-flex align-items-center justify-content-between px-3 py-2 rounded-3">
        <span className="text-muted small"><i className="bi bi-lock-fill me-1 opacity-50" />Solo lectura</span>
        <span className="fw-bold fs-5">{value || '—'}</span>
      </div>
      {hint && <div className="form-text">{hint}</div>}
    </div>
  );

  return (
    <div className="container-fluid cobranza2-page py-3">
      <Breadcrumb
        items={[
          { label: 'Mantenimiento', path: '/mantenimiento' },
          { label: 'Padrón', path: '/mantenimiento/padron-tiendas' },
          { label: 'Ver Padrón', path: '/mantenimiento/padron-tiendas/ver-padron' },
          { label: 'Cobranza 2', path: '/mantenimiento/padron-tiendas/ver-padron/cobranza2' },
        ]}
      />

      {/* ── Banner de tienda seleccionada ─────────────────────────────────── */}
      <div className={`c2-tienda-banner d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3 px-4 py-3 rounded-4 shadow-sm ${hasSelection ? 'c2-banner-ok' : 'c2-banner-warn'}`}>
        <div className="d-flex align-items-center gap-3">
          <i className={`bi fs-3 ${hasSelection ? 'bi-shop' : 'bi-exclamation-circle'}`} />
          {hasSelection ? (
            <div>
              <div className="fw-bold fs-6">{tienda}{reg ? ` — Reg. ${reg}` : ''} &nbsp;·&nbsp; {inquilino || 'Sin inquilino'}</div>
              <div className="small opacity-75">{piso ? `Piso: ${piso}` : ''}{piso && dni ? '  ·  ' : ''}{dni ? `DNI: ${dni}` : ''}</div>
            </div>
          ) : (
            <div>
              <div className="fw-bold">Sin tienda seleccionada</div>
              <div className="small opacity-75">Debes volver al padrón y hacer clic en "Cobranza 2"</div>
            </div>
          )}
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <button className="btn btn-sm btn-outline-light fw-medium" onClick={() => navigate('/mantenimiento/padron-tiendas/ver-padron')}>
            <i className="bi bi-arrow-left-circle me-1" />Cambiar tienda
          </button>
          <button className="btn btn-sm btn-outline-light" onClick={() => setShowAyuda(true)}>
            <i className="bi bi-question-circle me-1" />Ayuda
          </button>
          <button className="btn btn-sm btn-outline-light" onClick={handleNuevo}>
            <i className="bi bi-arrow-counterclockwise me-1" />Reiniciar
          </button>
        </div>
      </div>

      {/* ── Guía de pasos ─────────────────────────────────────────────────── */}
      <div className="c2-steps-guide d-flex align-items-stretch gap-0 mb-4 rounded-4 overflow-hidden shadow-sm bg-white">
        <div className="c2-step c2-step-done flex-fill px-3 py-3">
          <div className="c2-step-num">1</div>
          <div className="c2-step-title">Tienda</div>
          <div className="c2-step-desc">Seleccionada desde Ver Padrón</div>
        </div>
        <div className="c2-step-sep" />
        <div className={`c2-step flex-fill px-3 py-3 ${hasSelection && !buscando ? 'c2-step-active' : ''}`}>
          <div className="c2-step-num">2</div>
          <div className="c2-step-title">Verificar montos</div>
          <div className="c2-step-desc">Los campos se auto-cargan; ajústalos si es necesario</div>
        </div>
        <div className="c2-step-sep" />
        <div className="c2-step flex-fill px-3 py-3">
          <div className="c2-step-num">3</div>
          <div className="c2-step-title">Grabar</div>
          <div className="c2-step-desc">Alquiler y/o mantenimiento por separado</div>
        </div>
      </div>

      {/* ── Alertas de estado ─────────────────────────────────────────────── */}
      {buscando && hasSelection && (
        <div className="alert alert-info d-flex align-items-center gap-2 mb-3 rounded-4">
          <span className="spinner-border spinner-border-sm" />
          <span><strong>Cargando datos de la tienda...</strong> Espera un momento.</span>
        </div>
      )}
      {!buscando && hasSelection && !hasSaldo && hasPagoMensual && (
        <div className="alert alert-info d-flex align-items-center gap-2 mb-3 rounded-4">
          <i className="bi bi-info-circle-fill fs-5" />
          <span>No hay saldo en cuenta corriente. Se usó el <strong>pago mensual del contrato ({monedaLabel} {fmt(pagoMensual)})</strong> como monto sugerido.</span>
        </div>
      )}
      {sinDatos && (
        <div className="alert alert-warning d-flex align-items-center gap-2 mb-3 rounded-4">
          <i className="bi bi-exclamation-triangle-fill fs-5" />
          <span><strong>Sin datos de pago.</strong> La tienda no tiene saldo ni pago mensual definido. Revisa el registro en el padrón.</span>
        </div>
      )}

      {/* ── Checkbox "Aceptar saldos" — requisito previo visible ─────────── */}
      {hasSelection && (
        <div className={`c2-aceptar-banner d-flex align-items-center gap-3 px-4 py-3 rounded-4 mb-4 shadow-sm ${chkAceptar ? 'c2-aceptar-ok' : 'c2-aceptar-pending'}`}>
          <div className="form-check form-check-inline mb-0 me-0">
            <input
              className="form-check-input c2-check-big"
              type="checkbox"
              id="chkAceptarSaldos"
              checked={chkAceptar}
              onChange={(e) => setChkAceptar(e.target.checked)}
            />
          </div>
          <label htmlFor="chkAceptarSaldos" className="fw-semibold mb-0" style={{ cursor: 'pointer' }}>
            {chkAceptar
              ? <><i className="bi bi-check-circle-fill me-2 text-success" />Saldos verificados — puedes grabar</>
              : <><i className="bi bi-circle me-2" />Marca aquí para confirmar que revisaste los montos antes de grabar</>}
          </label>
        </div>
      )}

      {/* ── Contenido principal ───────────────────────────────────────────── */}
      <div className="row gx-3 gy-3">

        {/* Columna izquierda: datos de la tienda */}
        <div className="col-xl-3">
          <div className="card border-0 shadow-sm h-100 rounded-4">
            <div className="card-header bg-white border-bottom fw-semibold rounded-top-4 py-3">
              <i className="bi bi-building me-2 text-secondary" />Datos de la tienda
            </div>
            <div className="card-body p-3">
              {[
                { icon: 'bi-shop',           label: 'Tienda',    value: tienda },
                { icon: 'bi-hash',           label: 'Reg.',      value: reg },
                { icon: 'bi-person-fill',    label: 'Inquilino', value: inquilino },
                { icon: 'bi-card-text',      label: 'DNI',       value: dni },
                { icon: 'bi-layers',         label: 'Piso',      value: piso },
                { icon: 'bi-currency-dollar',label: 'Pago mens.',value: pagoMensual ? `${monedaLabel} ${fmt(pagoMensual)}` : null },
              ].map(({ icon, label, value }) => (
                <div key={label} className="c2-dato d-flex align-items-center gap-2 mb-2 px-3 py-2 rounded-3">
                  <i className={`bi ${icon} text-secondary`} style={{ width: 18 }} />
                  <span className="text-secondary small">{label}</span>
                  <span className="ms-auto fw-semibold small">{value || <span className="text-muted">—</span>}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Columna derecha: formularios */}
        <div className="col-xl-9">
          <div className="row gx-3 gy-3">

            {/* ── PASO 2: Alquiler ─────────────────────────────────────── */}
            <div className="col-md-6">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-header c2-card-header-blue d-flex align-items-center gap-2 rounded-top-4 py-3">
                  <StepBadge n={2} color="light" />
                  <span className="fw-semibold text-white">Cobro de Alquiler</span>
                </div>
                <div className="card-body p-4">

                  {/* Saldo (info) */}
                  <InfoField
                    label="Deuda pendiente de alquiler"
                    value={alquilerRow.saldo ? `${monedaLabel} ${fmt(alquilerRow.saldo)}` : null}
                    hint="Calculado automáticamente desde cuenta corriente."
                  />

                  {/* Moneda */}
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary mb-1">Moneda del pago</label>
                    <select
                      className="form-select"
                      value={alquilerRow.moneda || 'DOLARES'}
                      onChange={(e) => updateRow(0, 'moneda', e.target.value)}
                    >
                      <option value="DOLARES">Dólares ($)</option>
                      <option value="SOLES">Soles (S/)</option>
                    </select>
                  </div>

                  {/* Monto a pagar — campo principal */}
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary mb-1">
                      Monto que paga ahora ({monedaLabel}) <span className="text-danger">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="form-control form-control-lg text-end c2-input-main"
                      value={alquilerRow.pagos || ''}
                      onChange={(e) => updateRow(0, 'pagos', e.target.value)}
                      placeholder="0.00"
                    />
                    {recAlquiler && (
                      <div className="d-flex justify-content-between align-items-center mt-1">
                        <span className="form-text">
                          {alquilerRow.saldo ? 'Saldo pendiente' : 'Pago mensual'}: {monedaLabel} {fmt(recAlquiler)}
                        </span>
                        <button
                          type="button"
                          className="btn btn-link btn-sm p-0 text-primary"
                          onClick={() => updateRow(0, 'pagos', String(recAlquiler))}
                        >
                          Usar este monto
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Tipo de cambio + equivalencia — solo cuando es en dólares */}
                  {esDolares && (
                    <div className="c2-tc-section p-3 rounded-3 mb-3">
                      <div className="small fw-semibold text-secondary mb-2">
                        <i className="bi bi-arrow-left-right me-1" />Conversión a Soles
                        <span className="badge bg-secondary fw-normal ms-2" style={{ fontSize: '0.68rem' }}>Opcional</span>
                      </div>
                      <div className="alert alert-light border py-2 px-3 mb-2" style={{ fontSize: '0.78rem' }}>
                        <i className="bi bi-info-circle text-primary me-1" />
                        Completa esto <strong>solo si el inquilino paga en soles</strong> un monto equivalente en dólares.
                        Ingresa el tipo de cambio del día y usa los botones para calcular automáticamente.
                      </div>
                      <div className="row g-2">
                        <div className="col-12">
                          <label className="form-label small text-secondary mb-1">
                            Tipo de cambio (S/ por $)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.001"
                            className="form-control form-control-sm text-end"
                            value={alquilerRow.tipoCambio || ''}
                            onChange={(e) => updateRow(0, 'tipoCambio', e.target.value)}
                            placeholder="ej: 3.75"
                          />
                          <div className="form-text">Consulta el tipo de cambio actual en Mantenimiento → Tipo de Cambio.</div>
                        </div>
                        <div className="col-12">
                          <label className="form-label small text-secondary mb-1">Equivalente en S/</label>
                          <div className="input-group input-group-sm">
                            <input
                              type="number"
                              className="form-control text-end"
                              value={alquilerRow.soles || ''}
                              onChange={(e) => updateRow(0, 'soles', e.target.value)}
                              placeholder="0.00"
                            />
                            <button
                              className="btn btn-outline-info"
                              type="button"
                              onClick={calcSoles}
                              title="Usa el monto en $ y el tipo de cambio para obtener el equivalente en S/"
                            >
                              <i className="bi bi-calculator me-1" />$ → S/
                            </button>
                            <button
                              className="btn btn-outline-warning"
                              type="button"
                              onClick={calcDolares}
                              title="Usa el monto en S/ y el tipo de cambio para obtener el equivalente en $"
                            >
                              <i className="bi bi-calculator me-1" />S/ → $
                            </button>
                          </div>
                          <div className="form-text">
                            <strong>$ → S/:</strong> calcula cuántos soles equivalen al monto en dólares.&nbsp;
                            <strong>S/ → $:</strong> calcula cuántos dólares equivalen al monto en soles ingresado.
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    className="btn btn-primary btn-lg w-100 mt-auto"
                    type="button"
                    onClick={async () => {
                      const result = await handleGrabarAlquileres();
                      if (result?.cleared)
                        setClearedOnPay(`Pago de alquiler registrado. Tienda ${tienda}${reg ? ` — Reg. ${reg}` : ''} marcado como CANCELADO.`);
                    }}
                    disabled={grabando || !hasSelection}
                  >
                    {grabando
                      ? <><span className="spinner-border spinner-border-sm me-2" />Guardando...</>
                      : <><i className="bi bi-check2-circle me-2" />Grabar alquiler</>}
                  </button>
                </div>
              </div>
            </div>

            {/* ── PASO 3: Mantenimiento ──────────────────────────────── */}
            <div className="col-md-6">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-header c2-card-header-green d-flex align-items-center gap-2 rounded-top-4 py-3">
                  <StepBadge n={3} color="light" />
                  <span className="fw-semibold text-white">Cobro de Mantenimiento</span>
                </div>
                <div className="card-body p-4">

                  {/* Saldo (info) */}
                  <InfoField
                    label="Deuda pendiente de mantenimiento"
                    value={mantRow.saldo ? `S/ ${fmt(mantRow.saldo)}` : null}
                    hint="Calculado automáticamente desde cuenta corriente."
                  />

                  {/* Monto a pagar — campo principal */}
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary mb-1">
                      Monto que paga ahora (S/) <span className="text-danger">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="form-control form-control-lg text-end c2-input-main"
                      value={mantRow.pagos || ''}
                      onChange={(e) => updateRow(1, 'pagos', e.target.value)}
                      placeholder="0.00"
                    />
                    {recMant && (
                      <div className="d-flex justify-content-between align-items-center mt-1">
                        <span className="form-text">Saldo pendiente: S/ {fmt(recMant)}</span>
                        <button
                          type="button"
                          className="btn btn-link btn-sm p-0 text-primary"
                          onClick={() => updateRow(1, 'pagos', String(recMant))}
                        >
                          Usar este monto
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Fecha de vencimiento */}
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary mb-1">Fecha de vencimiento</label>
                    <input
                      type="date"
                      className="form-control"
                      value={fechaVencMant}
                      onChange={(e) => setFechaVencMant(e.target.value)}
                    />
                    <div className="form-text">Fecha límite de pago del mantenimiento.</div>
                  </div>

                  <button
                    className="btn btn-success btn-lg w-100 mt-auto"
                    type="button"
                    onClick={async () => {
                      const result = await handleGrabarMantenimiento();
                      if (result?.cleared)
                        setClearedOnPay(`Pago de mantenimiento registrado. Tienda ${tienda}${reg ? ` — Reg. ${reg}` : ''} marcado como CANCELADO.`);
                    }}
                    disabled={grabando || !hasSelection}
                  >
                    {grabando
                      ? <><span className="spinner-border spinner-border-sm me-2" />Guardando...</>
                      : <><i className="bi bi-check2-circle me-2" />Grabar mantenimiento</>}
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* ── Observaciones (colapsable) ──────────────────────────────── */}
          <details className="mt-3">
            <summary className="c2-notes-summary d-flex align-items-center gap-2 px-4 py-3 rounded-4 bg-white shadow-sm border-0">
              <i className="bi bi-chat-left-text text-secondary" />
              <span className="fw-semibold">Observaciones y notas <span className="text-muted fw-normal">(opcional)</span></span>
            </summary>
            <div className="c2-notes-body mt-2 p-4 bg-white rounded-4 shadow-sm">
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold text-secondary">Observaciones</label>
                  <textarea className="form-control" rows="3" value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Comentario sobre este pago..." />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold text-secondary">Nota interna</label>
                  <textarea className="form-control" rows="3" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Nota para el registro..." />
                </div>
              </div>
            </div>
          </details>
        </div>
      </div>

      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['cobranza2']} />

      <ModalReciboCobranza
        show={reciboModal?.show}
        recibo={reciboModal?.data}
        onClose={() => {
          setReciboModal({ show: false, data: null });
          if (clearedOnPay) {
            navigate('/mantenimiento/padron-tiendas/ver-padron', {
              state: { successMessage: clearedOnPay },
            });
          }
        }}
      />

      {toast.show && (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1100 }}>
          <div
            className={`toast show align-items-center text-white border-0 rounded-3 shadow-lg ${toast.type === 'success' ? 'bg-success' : 'bg-danger'}`}
            style={{ minWidth: '320px' }}
          >
            <div className="d-flex">
              <div className="toast-body fw-semibold d-flex align-items-center gap-2">
                <i className={`bi fs-5 ${toast.type === 'success' ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}`} />
                <span>
                  {toast.message}
                  {toast.recibo && (
                    <span className="ms-2 badge bg-white text-success fw-bold">Recibo: {toast.recibo}</span>
                  )}
                </span>
              </div>
              <button type="button" className="btn-close btn-close-white me-2 m-auto" onClick={hideToast} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cobranza2Page;
