/**
 * Lo que comparten las pantallas de anulaciones: «Ver anulados» del contrato, el reporte de Recibos Anulados y el de Cobros y
 * Anulaciones. Las fechas llegan de la API ya en hora de Lima y sin zona: se leen del texto, no con new Date(), que las corría un día.
 */

const PARTES_FECHA = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/;

/** «2026-10-16T00:00:00» → «16/10/2026». */
export const fechaCorta = (valor) => {
  const m = String(valor ?? '').match(PARTES_FECHA);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
};

/** «2026-10-16T14:32:05» → «14:32» (vacío si el texto no trae hora). */
export const horaCorta = (valor) => {
  const m = String(valor ?? '').match(PARTES_FECHA);
  return m && m[4] !== undefined ? `${m[4]}:${m[5]}` : '';
};

/** «2026-10-16T14:32:05» → «16/10/2026 14:32». */
export const fechaHora = (valor) => {
  const dia = fechaCorta(valor);
  const hora = horaCorta(valor);
  return hora ? `${dia} ${hora}` : dia;
};

/**
 * Qué pasó con la deuda de un recibo anulado, como lo calcula la API (CobrosAnulacionesCalculo.EstadoCobro). «clase» es la
 * variante de la insignia; «ayuda» sale al pasar el mouse.
 */
export const ESTADOS_COBRO = {
  VUELTO_A_COBRAR: {
    texto: 'Vuelto a cobrar',
    clase: 'success',
    ayuda: 'Todas las cuotas que pagaba este recibo se volvieron a cobrar del todo con otro recibo.',
  },
  EN_PARTE: {
    texto: 'Cobrado en parte',
    clase: 'warning',
    ayuda: 'Se cobró algo de lo que pagaba este recibo (una cuota completa o un pago a cuenta), pero queda deuda.',
  },
  SIN_COBRAR: {
    texto: 'Sin cobrar',
    clase: 'danger',
    ayuda: 'Lo que pagaba este recibo sigue sin volver a cobrarse: la deuda está pendiente.',
  },
  SIN_CUOTAS: {
    texto: 'Sin cuotas',
    clase: 'secondary',
    ayuda: 'No pagaba cuotas (un adelanto o un contrato sin cuotas): no se puede saber si se volvió a cobrar.',
  },
};

export const estadoDeCobro = (codigo) => ESTADOS_COBRO[codigo] ?? ESTADOS_COBRO.SIN_CUOTAS;
