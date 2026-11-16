import { formatNumber, simboloMoneda } from '../../../utils/formatters';

/** «S/ 1,020.00» o «US$ 300.00» según la moneda. */
export const monto = (valor, moneda) => `${simboloMoneda(moneda)} ${formatNumber(valor ?? 0)}`;

// Cómo se pinta y cómo se llama cada estado (los que devuelve el servidor, en mayúsculas).
const CLASE_CONTRATO = {
  ACTUAL: 'success',
  FUTURO: 'info',
  VENCIDO: 'warning',
  INACTIVO: 'secondary',
  ANULADO: 'danger',
  'DADO DE BAJA': 'dark',
};

const TEXTO_CONTRATO = {
  ACTUAL: 'Actual',
  FUTURO: 'A futuro',
  VENCIDO: 'Vencido',
  INACTIVO: 'Inactivo',
  ANULADO: 'Anulado',
  'DADO DE BAJA': 'Dado de baja',
  LIBRE: 'Libre',
};

const AYUDA_CONTRATO = {
  ANULADO: 'Se anuló con su motivo y quedó registrado quién y cuándo.',
  'DADO DE BAJA': 'Se borró antes de que existiera la anulación con registro: no dice quién ni por qué.',
  VENCIDO: 'Terminó su plazo.',
  FUTURO: 'Empieza más adelante: pasa a Actual el día que empieza.',
};

export const claseEstadoContrato = (estado) => CLASE_CONTRATO[estado] ?? 'secondary';
export const textoEstadoContrato = (estado) => TEXTO_CONTRATO[estado] ?? estado ?? '—';
export const ayudaEstadoContrato = (estado) => AYUDA_CONTRATO[estado] ?? '';

const CLASE_CUOTA = { PAGADA: 'success', PARCIAL: 'info', VENCIDA: 'danger', PENDIENTE: 'secondary' };
const TEXTO_CUOTA = { PAGADA: 'Pagada', PARCIAL: 'A cuenta', VENCIDA: 'Vencida', PENDIENTE: 'Pendiente' };

export const claseEstadoCuota = (estado) => CLASE_CUOTA[estado] ?? 'secondary';
export const textoEstadoCuota = (estado) => TEXTO_CUOTA[estado] ?? estado ?? '—';

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic'];

/** «Mar 2026» (o solo el año, o un guion si la cuota no trae período). */
export const periodo = (mes, anno) => {
  const nombre = Number.isInteger(mes) && mes >= 1 && mes <= 12 ? MESES[mes - 1] : '';
  if (nombre && anno) return `${nombre} ${anno}`;
  return anno ? String(anno) : '—';
};

/** «ALQUILER» → «Alquiler»; un grupo vacío no dice nada. */
export const grupoLegible = (grupo) => {
  const g = String(grupo ?? '').trim().toLowerCase();
  return g ? g.charAt(0).toUpperCase() + g.slice(1) : '—';
};

/** Con qué se enlaza un movimiento a su contrato: la tienda y el número del contrato (como en el servidor). */
export const llaveContrato = (tienda, reg) =>
  reg === null || reg === undefined ? null : `${String(tienda ?? '').trim().toUpperCase()}|${reg}`;

/** Los contratos que siguen cobrando: ni anulados ni dados de baja. */
export const llavesVivas = (contratos = []) =>
  new Set(
    contratos
      .filter((c) => c.estado !== 'ANULADO' && c.estado !== 'DADO DE BAJA')
      .map((c) => llaveContrato(c.tienda, c.reg))
      .filter(Boolean),
  );

/** Todos los contratos que se conocen (vivos o no): un movimiento que no está aquí no tiene contrato. */
export const llavesConocidas = (contratos = []) =>
  new Set(contratos.map((c) => llaveContrato(c.tienda, c.reg)).filter(Boolean));

/** Suma por moneda: { soles, dolares } de una lista, con el importe y la moneda que dé cada elemento. */
export const sumarPorMoneda = (lista, importeDe, monedaDe, esDolares) =>
  lista.reduce(
    (acc, item) => {
      const valor = Number(importeDe(item)) || 0;
      if (esDolares(monedaDe(item))) acc.dolares += valor;
      else acc.soles += valor;
      return acc;
    },
    { soles: 0, dolares: 0 },
  );

/** Años distintos de una lista de fechas ISO, del más reciente al más antiguo. */
export const annosDe = (fechas) =>
  [...new Set(fechas.filter(Boolean).map((f) => Number(String(f).slice(0, 4))).filter(Number.isFinite))].sort((a, b) => b - a);

/** El piso como se muestra: «Piso N/D» (sin dato) no dice nada y se calla. */
export const pisoLegible = (piso) => {
  const texto = String(piso ?? '').trim();
  return !texto || /^(piso\s*)?n\/?d$/i.test(texto) ? null : texto;
};
