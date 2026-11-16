/**
 * Las reglas de FoxPro para el impuesto de arrendamiento, las mismas que aplica el servidor
 * (CalculoImpuestoArrendamiento.cs). Sirven para que «Datos de SUNAT» recalcule la fila mientras
 * se escribe, como hacía cuadro2.scx:
 *  - al cambiar el monto o el TC: soles = CEILING(monto × TC) (o CEILING(monto) en soles),
 *    tributo = CEILING(soles × % / 100) e importe = CEILING(tributo + interés);
 *  - al corregir a mano el tributo o el interés: importe = tributo + interés.
 * FoxPro guardaba cada paso en un campo de dos decimales antes del CEILING.
 */

// Redondeo a dos decimales en centavos enteros, sin arrastrar el error del punto flotante.
const r2 = (n) => Math.round((Number(n) || 0) * 100 + Number.EPSILON * 100) / 100;
// «+ 0» evita el -0 de Math.ceil(-1e-9), que se mostraba como «-0.00».
const subir = (n) => Math.ceil(r2(n) - 1e-9) + 0;

export const esDolares = (moneda) => {
  const m = String(moneda ?? '').trim().toUpperCase();
  return m.startsWith('DOL') || m.startsWith('DÓL') || ['USD', 'US$', '$', 'ME'].includes(m);
};

export const normalizarMoneda = (moneda) => (esDolares(moneda) ? 'DOLARES' : 'SOLES');

export const baseSoles = (moneda, monto, tipoCambio) =>
  subir(esDolares(moneda) ? (Number(monto) || 0) * (Number(tipoCambio) || 0) : (Number(monto) || 0));

export const netoDe = (base, porcentajeIgv) => {
  const igv = Number(porcentajeIgv) || 0;
  if (igv <= 0) return Number(base) || 0;
  return r2((Number(base) || 0) / (1 + igv / 100));
};

export const tributoDe = (neto, porcentajeRenta) => {
  const renta = Number(porcentajeRenta) || 0;
  return renta <= 0 ? 0 : subir(((Number(neto) || 0) * renta) / 100);
};

export const importeRecalculado = (tributo, interes) => subir((Number(tributo) || 0) + (Number(interes) || 0));

export const importeManual = (tributo, interes) => r2((Number(tributo) || 0) + (Number(interes) || 0));

/** La fila recalculada desde el monto o el TC, como cuadro2.scx. */
export const recalcularDesdeMonto = (fila, { porcentajeRenta, porcentajeIgv }) => {
  const montoBruto = baseSoles(fila.moneda, fila.monto, fila.tipoCambio);
  const impuestoRenta = tributoDe(netoDe(montoBruto, porcentajeIgv), porcentajeRenta);
  return { ...fila, montoBruto, impuestoRenta, importePagado: importeRecalculado(impuestoRenta, fila.interes) };
};
