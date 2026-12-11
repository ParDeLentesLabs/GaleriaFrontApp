import React from 'react';
import { montoCuota, saldoCuota } from '../utils/cuotas';

// Conceptos que ya nombra el propio panel de cobro: repetirlos en cada fila no aporta.
const CONCEPTOS_DEL_PANEL = ['ALQUILER', 'MANTENIMIENTO'];

const MONTH_NAMES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

function formatPeriodo(deuda) {
  if (deuda.fInicio) {
    const d = new Date(deuda.fInicio);
    if (!isNaN(d)) return `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
  }
  if (deuda.mes && deuda.anno) return `${MONTH_NAMES[deuda.mes - 1]} ${deuda.anno}`;
  if (deuda.fecha) {
    const d = new Date(deuda.fecha);
    if (!isNaN(d)) return `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
  }
  return '—';
}

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

function CobranzasDeudasList({
  deudas,
  seleccionadas,
  onToggle,
  onToggleAll,
  cargando,
  montos = {},
  onMontoChange,
}) {
  if (cargando) {
    return (
      <div className="d-flex align-items-center gap-2 text-muted small py-2">
        <span className="spinner-border spinner-border-sm" role="status" />
        Cargando deudas pendientes…
      </div>
    );
  }

  if (!deudas || deudas.length === 0) return null;

  const todasSeleccionadas = deudas.length > 0 && deudas.every(d => seleccionadas.has(d.movimientoId));
  const hayParciales = deudas.some(d => num(d.pagado) > 0);
  const editable = typeof onMontoChange === 'function';
  // En mantenimiento el mismo mes trae mantenimiento, energía, agua y arbitrios: sin el
  // concepto se veían filas idénticas. Solo se omite cuando todas las cuotas son del concepto
  // que ya nombra el panel: una tienda con solo arbitrios pendientes mostraba cuotas en
  // «Cobro de Mantenimiento» sin decir que eran arbitrios.
  const conceptos = new Set(deudas.map(d => (d.concepto || '').trim().toUpperCase()).filter(Boolean));
  const unico = conceptos.size === 1 ? [...conceptos][0] : null;
  const mostrarConcepto = conceptos.size > 1 || (unico !== null && !CONCEPTOS_DEL_PANEL.includes(unico));

  const totalAPagar = deudas.reduce((sum, d) => {
    if (!seleccionadas.has(d.movimientoId)) return sum;
    const v = montos[d.movimientoId];
    return sum + (v === undefined || v === '' ? saldoCuota(d) : num(v));
  }, 0);

  const simbolo = (d) => (String(d.moneda || 'SOLES').toUpperCase() === 'SOLES' ? 'S/' : '$');

  // CO-9: lo vencido (ya pasó la fecha de vencimiento de la cuota; la API lo dice con la regla de Deudores).
  const vencidas = deudas.filter((d) => d.vencida);
  const saldoVencido = vencidas.reduce((s, d) => s + saldoCuota(d), 0);

  return (
    <div className="mb-3">
      <div className="d-flex align-items-center justify-content-between mb-1">
        <span className="text-muted small fw-semibold">
          <i className="bi bi-calendar3 me-1"></i>Cuotas pendientes ({deudas.length})
          {vencidas.length > 0 && (
            <span className="badge bg-danger ms-2" title="Cuotas cuya fecha de vencimiento ya pasó">
              Vencido: {vencidas.length} · {simbolo(vencidas[0])} {saldoVencido.toFixed(2)}
            </span>
          )}
        </span>
        <button
          type="button"
          className="btn btn-link btn-sm py-0 text-decoration-none"
          onClick={onToggleAll}
        >
          {todasSeleccionadas ? 'Deseleccionar todo' : 'Seleccionar todo'}
        </button>
      </div>

      {editable && (
        <div className="text-muted mb-1" style={{ fontSize: '0.72rem' }}>
          Marca las cuotas a cobrar. Puedes editar el importe de cada una para registrar un
          <strong> pago parcial</strong>; el resto queda como saldo de esa cuota.
        </div>
      )}

      <div style={{ maxHeight: 200, overflowY: 'auto' }} className="border rounded">
        <table className="table table-sm table-hover mb-0" style={{ fontSize: '0.8rem' }}>
          <thead className="table-light sticky-top" style={{ top: 0 }}>
            <tr>
              <th style={{ width: 32 }}></th>
              <th>Período</th>
              <th className="text-end">Cuota</th>
              {hayParciales && <th className="text-end">Pagado</th>}
              <th className="text-end">Saldo</th>
              {editable && <th className="text-end" style={{ width: 110 }}>A pagar</th>}
            </tr>
          </thead>
          <tbody>
            {deudas.map(d => {
              const isChecked = seleccionadas.has(d.movimientoId);
              const monto  = montoCuota(d);
              const pagado = num(d.pagado);
              const saldo  = saldoCuota(d);
              const sim    = simbolo(d);
              const valor  = montos[d.movimientoId];
              const aPagar = valor === undefined || valor === '' ? saldo : num(valor);
              const excede = aPagar - saldo > 0.005;

              return (
                <tr
                  key={d.movimientoId}
                  className={isChecked ? 'table-primary' : ''}
                  style={{ cursor: 'pointer' }}
                  onClick={() => onToggle(d.movimientoId, saldo, d.moneda)}
                >
                  <td className="text-center align-middle">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={isChecked}
                      onChange={() => onToggle(d.movimientoId, saldo, d.moneda)}
                      onClick={e => e.stopPropagation()}
                    />
                  </td>
                  <td className="align-middle">
                    {formatPeriodo(d)}
                    {mostrarConcepto && d.concepto && (
                      <div className="text-muted text-uppercase" style={{ fontSize: '0.66rem', letterSpacing: '.02em' }}>
                        {d.concepto}
                      </div>
                    )}
                    {pagado > 0 && (
                      <span className="badge bg-warning text-dark ms-1" style={{ fontSize: '0.62rem' }}>
                        Parcial
                      </span>
                    )}
                    {d.vencida && (
                      <span className="badge bg-danger ms-1" style={{ fontSize: '0.62rem' }} title="Ya pasó su fecha de vencimiento">
                        Vencida
                      </span>
                    )}
                  </td>
                  <td className="text-end align-middle text-muted">{sim} {monto.toFixed(2)}</td>
                  {hayParciales && (
                    <td className="text-end align-middle" style={{ color: pagado > 0 ? '#198754' : '#adb5bd' }}>
                      {sim} {pagado.toFixed(2)}
                    </td>
                  )}
                  <td className="text-end align-middle fw-semibold">{sim} {saldo.toFixed(2)}</td>
                  {editable && (
                    <td className="text-end align-middle" onClick={e => e.stopPropagation()}>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max={saldo}
                        className={`form-control form-control-sm text-end py-0 ${excede ? 'is-invalid' : ''}`}
                        style={{ fontSize: '0.78rem' }}
                        disabled={!isChecked}
                        value={isChecked ? (valor === undefined ? saldo.toFixed(2) : valor) : ''}
                        onChange={e => onMontoChange(d.movimientoId, e.target.value)}
                        title={excede ? `No puede superar el saldo de la cuota (${saldo.toFixed(2)})` : 'Importe a cobrar de esta cuota'}
                      />
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
          {editable && (
            <tfoot className="table-light">
              <tr>
                <td colSpan={hayParciales ? 4 : 3} className="text-end fw-semibold">Total a cobrar:</td>
                <td className="text-end" />
                <td className="text-end fw-bold">{totalAPagar.toFixed(2)}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}

export default CobranzasDeudasList;
