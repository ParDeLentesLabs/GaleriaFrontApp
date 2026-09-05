/**
 * Utilidades de cuotas de cobranza.
 *
 * Una cuota puede pagarse en varias veces: el backend devuelve `monto` (importe de la cuota),
 * `pagado` (lo ya cobrado) y `saldo` (lo que falta). Los campos montoS/montoD se mantienen
 * como respaldo para respuestas anteriores a los pagos parciales.
 */

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

/** Importe total de la cuota, en su moneda. */
export function montoCuota(d) {
  if (d?.monto != null && num(d.monto) > 0) return num(d.monto);
  const esSoles = String(d?.moneda || 'SOLES').toUpperCase() === 'SOLES';
  return esSoles
    ? num(d?.montoS != null ? d.montoS : d?.montoD)
    : num(d?.montoD != null && d.montoD !== 0 ? d.montoD : d?.montoS);
}

/** Lo que falta cobrar de la cuota (importe − pagos parciales previos). */
export function saldoCuota(d) {
  if (d?.saldo != null) return num(d.saldo);
  return Math.max(0, montoCuota(d) - num(d?.pagado));
}

/**
 * Importe que se va a cobrar de una cuota: el que escribió el cajero o, si no tocó nada,
 * el saldo completo.
 */
export function montoACobrar(d, montos = {}) {
  const v = montos?.[d?.movimientoId];
  if (v === undefined || v === '') return saldoCuota(d);
  return Math.max(0, num(v));
}
