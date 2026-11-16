/**
 * Conversiones con el tipo de cambio, en céntimos exactos y con redondeo mitad hacia arriba.
 *
 * En coma flotante 0.15 × 3.3 × 100 da 49.4999… y Math.round dejaba S/ 0.49 en vez de S/ 0.50.
 * Aquí los montos se pasan a céntimos y el tipo de cambio a diezmilésimas (SUNAT publica tres
 * decimales), y la cuenta se hace con enteros.
 */

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

/**
 * Soles equivalentes a un monto en dólares.
 * @param {number|string} dolares - Monto en dólares
 * @param {number|string} tipoCambio - Soles por dólar
 * @returns {number} Soles con dos decimales (0 si el tipo de cambio no es válido)
 */
export const dolaresASoles = (dolares, tipoCambio) => {
  const centimos = Math.round(num(dolares) * 100);
  const tc = Math.round(num(tipoCambio) * 10000);
  if (tc <= 0) return 0;
  return Math.floor((centimos * tc + 5000) / 10000) / 100;
};

/**
 * Dólares equivalentes a un monto en soles.
 * @param {number|string} soles - Monto en soles
 * @param {number|string} tipoCambio - Soles por dólar
 * @returns {number} Dólares con dos decimales (0 si el tipo de cambio no es válido)
 */
export const solesADolares = (soles, tipoCambio) => {
  const centimos = Math.round(num(soles) * 100);
  const tc = Math.round(num(tipoCambio) * 10000);
  if (tc <= 0) return 0;
  return Math.floor((2 * centimos * 10000 + tc) / (2 * tc)) / 100;
};
