import { esDolares } from './formatters';

/**
 * Líneas del estado de cuenta (/api/cobranzas/estado-cuenta y estado-cuenta-dni).
 *
 * Op: 'E' cargo, 'S' abono (pago o descuento), 'A' recibo anulado (solo cuando se piden los
 * anulados: se muestra pero no suma). Cada línea va en su moneda; un contrato de alquiler en
 * dólares y su mantenimiento en soles no se pueden sumar juntos.
 */

/** El descuento por inicio de contrato llega como abono sin recibo. */
export const esDescuento = (l) => l?.op === 'S' && !l?.recibo && /^DESCUENTO/i.test(l?.concepto ?? '');

/** 'CARGO' | 'PAGO' | 'DESCUENTO' | 'ANULADO' */
export const tipoLinea = (l) => {
  if (l?.op === 'E') return 'CARGO';
  if (l?.op === 'A') return 'ANULADO';
  return esDescuento(l) ? 'DESCUENTO' : 'PAGO';
};

export const TIPOS_LINEA = {
  CARGO:     { texto: 'Cargo',     clase: 'bg-danger' },
  PAGO:      { texto: 'Pago',      clase: 'bg-success' },
  DESCUENTO: { texto: 'Descuento', clase: 'bg-info text-dark' },
  ANULADO:   { texto: 'Anulado',   clase: 'bg-secondary' },
};

/** 'USD' o 'PEN' según la moneda, tolerando 'MN', 'Soles', 'DÓLARES'… */
export const codigoMoneda = (moneda) => (esDolares(moneda) ? 'USD' : 'PEN');

const redondear = (n) => Math.round(n * 100) / 100;

const ORDEN_OP = { E: 0, S: 1, A: 2 };
const dia = (fecha) => (fecha ? String(fecha).slice(0, 10) : '');

/**
 * Por fecha y, dentro del mismo día, primero los cargos: así el saldo corrido no pasa por
 * negativo cuando el cargo y su pago son del mismo día. Estable para lo demás.
 */
export const ordenarLineas = (lineas = []) =>
  lineas
    .map((l, i) => ({ l, i }))
    .sort((a, b) => dia(a.l.fecha).localeCompare(dia(b.l.fecha))
      || (ORDEN_OP[a.l.op] ?? 3) - (ORDEN_OP[b.l.op] ?? 3)
      || a.i - b.i)
    .map(({ l }) => l);

/**
 * Agrega el saldo corrido de la moneda de cada línea (en el orden recibido).
 * @returns {Array} copias de las líneas con `saldo` y `codigoMoneda`
 */
export function conSaldoCorrido(lineas = []) {
  const saldos = { PEN: 0, USD: 0 };
  return lineas.map((l) => {
    const codigo = codigoMoneda(l.moneda);
    const monto = Number(l.monto) || 0;
    if (l.op === 'E') saldos[codigo] = redondear(saldos[codigo] + monto);
    else if (l.op === 'S') saldos[codigo] = redondear(saldos[codigo] - monto);
    return { ...l, codigoMoneda: codigo, saldo: saldos[codigo] };
  });
}

/**
 * Totales por moneda. Solo aparecen las monedas que tienen movimientos.
 * @returns {Array<{codigo, simbolo, cargos, pagos, descuentos, saldo}>}
 */
export function totalesPorMoneda(lineas = []) {
  const t = {};
  for (const l of lineas) {
    if (l.op !== 'E' && l.op !== 'S') continue;
    const codigo = codigoMoneda(l.moneda);
    t[codigo] ??= { codigo, simbolo: codigo === 'USD' ? 'US$' : 'S/', cargos: 0, pagos: 0, descuentos: 0 };
    const monto = Number(l.monto) || 0;
    if (l.op === 'E') t[codigo].cargos += monto;
    else if (esDescuento(l)) t[codigo].descuentos += monto;
    else t[codigo].pagos += monto;
  }
  return ['PEN', 'USD']
    .filter((c) => t[c])
    .map((c) => {
      const x = t[c];
      const cargos = redondear(x.cargos);
      const pagos = redondear(x.pagos);
      const descuentos = redondear(x.descuentos);
      return { ...x, cargos, pagos, descuentos, saldo: redondear(cargos - pagos - descuentos) };
    });
}
