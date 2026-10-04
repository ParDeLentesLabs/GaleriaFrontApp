import { sumarMeses } from './formatters';

/**
 * Plazos de un contrato con las mismas reglas que el servidor (Domain/Services/ContratoSiguiente.cs). El fin se escribe
 * a veces como el último día (01/01–31/12) y a veces como el mismo día del mes (15/01–15/01): las dos formas son 12
 * meses, y lo que sigue al contrato (la adenda o el contrato siguiente) empieza el día siguiente a su última cuota.
 */

/** Más meses que esto es un dato roto (MesesCreibles del servidor). */
const MESES_CREIBLES = 1200;

const iso = (valor) => {
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(valor ?? ''));
  return m ? m[1] : '';
};

const partes = (fecha) => fecha.split('-').map(Number);

const sumarDias = (fecha, dias) => {
  const [a, m, d] = partes(fecha);
  return new Date(Date.UTC(a, m - 1, d + dias)).toISOString().slice(0, 10);
};

const diasEntre = (desde, hasta) => {
  const [a1, m1, d1] = partes(desde);
  const [a2, m2, d2] = partes(hasta);
  return Math.round((Date.UTC(a2, m2 - 1, d2) - Date.UTC(a1, m1 - 1, d1)) / 86400000);
};

/** Meses completos de un contrato contando el día del fin: 01/01–31/12 = 12, 15/01–15/01 = 12, 31/01–28/02 = 1. */
export const mesesEntre = (inicio, fin) => {
  const a = iso(inicio);
  const b = iso(fin);
  if (!a || !b || b < a) return '';
  const tope = sumarDias(b, 1);
  const [ya, ma] = partes(a);
  const [yt, mt] = partes(tope);
  let n = (yt - ya) * 12 + (mt - ma);
  while (n > 0 && sumarMeses(a, n) > tope) n -= 1;
  while (n < MESES_CREIBLES && sumarMeses(a, n + 1) <= tope) n += 1;
  return n > 0 ? String(n) : '';
};

/**
 * Fin para otro plazo, escrito como el fin actual: «último día» (01/01–31/12, un día antes) o el mismo día del mes
 * (15/01–15/01). Sin fin actual, el mismo día del mes. '' si no hay inicio o el plazo no sirve.
 */
export const finParaPlazo = (inicio, finActual, meses) => {
  const a = iso(inicio);
  const n = Math.trunc(Number(meses));
  if (!a || !(n >= 1 && n <= MESES_CREIBLES)) return '';
  const porPlazo = sumarMeses(a, n);
  const b = iso(finActual);
  const actuales = b ? Math.trunc(Number(mesesEntre(a, b))) : 0;
  const ultimoDia = actuales >= 1 && sumarDias(b, 1) === sumarMeses(a, actuales);
  return ultimoDia ? sumarDias(porPlazo, -1) : porPlazo;
};

/** Primer día libre del contrato, el día en que empezaría su cuota siguiente (FinExclusivo del servidor). */
export const primerDiaLibre = (inicio, meses, fin) => {
  const a = iso(inicio);
  const b = iso(fin);
  const n = Math.trunc(Number(meses));
  // Un inicio cerca del año 9999 es un dato roto: el servidor toma el fin tal cual (B-07).
  if (a && a < '9000-01-01' && n >= 1 && n <= MESES_CREIBLES) {
    const porPlazo = sumarMeses(a, n);
    return b && b > porPlazo ? b : porPlazo;
  }
  return b;
};

/**
 * Ampliación con adenda (ContratoSiguiente.Ampliar del servidor): las cuotas nuevas empiezan el primer día libre y el
 * fin nuevo conserva cómo estaba escrito (31/12 + 6 meses = 30/06; 15/01 + 6 meses = 15/07). Null si no se puede.
 */
export const ampliarPlazo = (inicio, fin, meses, agregados) => {
  const n = Math.trunc(Number(agregados));
  const actuales = Math.max(0, Math.trunc(Number(meses)) || 0);
  const inicioCuotas = primerDiaLibre(inicio, actuales, fin);
  // Como el servidor: un fin después de 2100 es un dato roto y la adenda no se calcula (I-07 del CODIGO 123).
  if (!inicioCuotas || !(n >= 1) || inicioCuotas > '2100-12-31') return null;
  const finAnterior = iso(fin) || inicioCuotas;
  const finCuotas = sumarMeses(inicioCuotas, n);
  const desfase = diasEntre(finAnterior, inicioCuotas);
  const finNuevo = desfase > 0 && desfase <= 31 ? sumarDias(finCuotas, -desfase) : finCuotas;
  return { finAnterior, finNuevo, inicioCuotas, mesesTotal: actuales + n };
};
