import { campo, cuadro, documento, esc, fechaCorta, fechaMas, linea, MESES, num, z } from '../hoja';

/**
 * Aviso de mantenimiento por tienda, calcado de FoxPro `manten.frx`.
 * Las medidas son las mismas del .frx (pulgadas desde la esquina imprimible de la hoja).
 */

const marca = (galeria) => {
  const palabras = String(galeria || 'GALERIA EXPORTADORES').toUpperCase().split(/\s+/).filter(Boolean);
  return { primera: palabras[0] ?? '', resto: palabras.slice(1).join(' ') };
};

/** «(LECTURA DEL MEDIDOR HASTA EL 28 DE AGOSTO DE 2026)» */
const lecturaEnLetras = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''));
  if (!m) return '';
  return `(LECTURA DEL MEDIDOR HASTA EL ${Number(m[3])} DE ${MESES[Number(m[2]) - 1]} DE ${m[1]})`;
};

/** Las seis ranuras de conceptos del aviso (man3, man4, man5, man6, man1, man2 en FoxPro). */
const FILAS_CONCEPTO = [6.219, 6.500, 6.781, 7.062, 7.365, 7.646];
const SEPARADORES = [6.458, 6.750, 7.031, 7.312, 7.594, 7.885];

export function hojaAviso(fila, ctx) {
  const { primera, resto } = marca(ctx.galeria);
  const conceptos = (ctx.conceptos ?? []).slice(0, 6);
  const partes = [];

  partes.push(campo(esc(primera), { v: 0.333, h: 0.229, an: 0.583, al: 0.167, t: 10 }));
  partes.push(campo(esc(resto), { v: 0.448, h: 0.229, an: 2.2, al: 0.229, t: 14, n: 1 }));
  partes.push(campo('MANTENIMIENTO', { v: 0.938, h: 3.115, an: 2.573, al: 0.375, t: 24, n: 1, u: 1 }));

  // Recuadro del número de tienda
  partes.push(cuadro({ v: 1.708, h: 2.177, an: 4.260, al: 0.760 }));
  partes.push(linea({ v: 1.719, h: 4.302, an: 0.010, al: 0.740 }));
  partes.push(campo('TIENDA Nº', { v: 1.958, h: 2.531, an: 1.594, al: 0.344, t: 22, n: 1 }));
  partes.push(campo(esc(fila.tienda), { v: 1.948, h: 4.396, an: 1.917, al: 0.365, t: 22, n: 1 }));

  partes.push(campo(`INQUILINO: ${esc(fila.nombre)}`, { v: 2.656, h: 2.188, an: 5.427, al: 0.250, t: 14, n: 1 }));
  partes.push(campo(`PERIODO: ${esc(ctx.periodo)}`, { v: 2.875, h: 2.188, an: 5.427, al: 0.250, t: 14, n: 1 }));
  partes.push(campo(esc(lecturaEnLetras(fila.lecturaHasta ?? ctx.lecturaHasta)),
    { v: 3.479, h: 1.240, an: 6.760, al: 0.250, t: 14, n: 1 }));

  // Recuadro de lecturas del medidor
  partes.push(cuadro({ v: 3.958, h: 1.250, an: 6.385, al: 1.385 }));
  partes.push(linea({ v: 3.958, h: 5.125, an: 0.010, al: 1.385 }));
  const anterior = Number(fila.lecturaAnterior) || 0;
  const actual = Number(fila.lecturaActual) || 0;
  partes.push(campo('LECTURA ANTERIOR', { v: 4.135, h: 1.854, an: 1.667, al: 0.188, t: 12, n: 1 }));
  partes.push(campo(z(anterior, 0), { v: 4.125, h: 5.448, an: 1.167, al: 0.208, t: 12, n: 1, x: 'c' }));
  partes.push(linea({ v: 4.427, h: 1.250, an: 6.385, al: 0.010 }));
  partes.push(campo('LECTURA ACTUAL', { v: 4.552, h: 1.854, an: 1.458, al: 0.188, t: 12, n: 1 }));
  partes.push(campo(z(actual, 0), { v: 4.542, h: 5.448, an: 1.167, al: 0.208, t: 12, n: 1, x: 'c' }));
  partes.push(linea({ v: 4.875, h: 1.240, an: 6.385, al: 0.010 }));
  partes.push(campo('DIFERENCIAS ENTRE LECTURAS', { v: 4.990, h: 1.865, an: 2.708, al: 0.188, t: 12, n: 1 }));
  partes.push(campo(z(actual - anterior, 0), { v: 4.979, h: 5.458, an: 1.167, al: 0.208, t: 12, n: 1, x: 'c' }));

  // Recuadro del detalle a pagar
  partes.push(cuadro({ v: 5.531, h: 1.250, an: 6.385, al: 3.271 }));
  partes.push(campo('DESCRIPCION DEL MONTO A PAGAR', { v: 5.583, h: 2.583, an: 3.323, al: 0.229, t: 14, n: 1 }));
  partes.push(campo('(Expresado en soles)', { v: 5.833, h: 3.010, an: 2.292, al: 0.229, t: 14, n: 1 }));
  partes.push(linea({ v: 6.104, h: 1.250, an: 6.385, al: 0.010 }));
  partes.push(linea({ v: 6.115, h: 5.125, an: 0.010, al: 2.677 }));

  FILAS_CONCEPTO.forEach((v, i) => {
    const concepto = conceptos[i];
    const monto = concepto ? Number(fila.montos?.[concepto.clave]) || 0 : 0;
    partes.push(campo(monto > 0.005 ? esc(concepto.nombre) : '', { v, h: 1.79, an: 2.635, al: 0.208, t: 12, n: 1 }));
    partes.push(campo(z(monto), { v, h: 5.68, an: 0.885, al: 0.208, t: 12, n: 1, x: 'c' }));
    partes.push(linea({ v: SEPARADORES[i], h: 1.250, an: 6.385, al: 0.010 }));
  });

  partes.push(campo('TOTAL MES (SOLES) S/', { v: 7.969, h: 1.906, an: 2.292, al: 0.229, t: 14, n: 1 }));
  partes.push(campo(z(fila.totalMes), { v: 7.948, h: 5.677, an: 0.885, al: 0.250, t: 14, n: 1, x: 'c' }));
  partes.push(campo('SALDO ANTERIOR (SOLES) S/', { v: 8.219, h: 1.906, an: 2.865, al: 0.229, t: 14, n: 1 }));
  partes.push(campo(z(Math.max(Number(fila.saldoAnterior) || 0, 0)),
    { v: 8.198, h: 5.677, an: 0.885, al: 0.250, t: 14, n: 1, x: 'c' }));
  partes.push(linea({ v: 8.469, h: 1.250, an: 6.385, al: 0.010 }));
  partes.push(campo('IMPORTE TOTAL A PAGAR(SOLES)S/', { v: 8.521, h: 1.281, an: 3.750, al: 0.240, t: 15, n: 1 }));
  partes.push(campo(num(fila.porCobrar), { v: 8.510, h: 5.385, an: 1.146, al: 0.260, t: 16, n: 1, x: 'c' }));

  if (ctx.nota) {
    partes.push(campo('Nota:', { v: 8.865, h: 1.260, an: 0.375, al: 0.240, f: 'narrow', t: 14 }));
    partes.push(campo(esc(ctx.nota), { v: 8.854, h: 1.698, an: 5.938, al: 0.740, f: 'narrow', t: 14, parrafo: true }));
  }

  const vence = fila.ultimoDiaPago ?? ctx.ultimoDiaPago;
  partes.push(campo('ULTIMO DIA DE PAGO: ', { v: 9.750, h: 1.729, an: 2.917, al: 0.281, t: 18, n: 1 }));
  partes.push(campo(esc(fechaCorta(vence)), { v: 9.740, h: 4.667, an: 1.844, al: 0.302, t: 18, n: 1 }));
  partes.push(campo('CORTE DE LUZ:', { v: 10.104, h: 1.729, an: 1.896, al: 0.281, t: 18, n: 1 }));
  partes.push(campo(esc(fila.corteLuz ? fechaCorta(fila.corteLuz) : fechaMas(vence, 1)),
    { v: 10.094, h: 4.667, an: 1.844, al: 0.302, t: 18, n: 1 }));

  partes.push(campo('La Administracion.', { v: 10.802, h: 5.500, an: 2.062, al: 0.229, t: 14, n: 1 }));

  return partes.join('');
}

/**
 * Documento con un aviso por tienda.
 * @param {object} cuadroMes - { periodo, lecturaHasta, ultimoDiaPago, conceptos }
 * @param {Array} filas - filas del cuadro que se van a imprimir
 * @param {object} opciones - { galeria, nota }
 */
export function avisosMantenimiento(cuadroMes, filas, { galeria, nota } = {}) {
  const ctx = {
    galeria,
    nota,
    periodo: cuadroMes.periodo,
    lecturaHasta: cuadroMes.lecturaHasta,
    ultimoDiaPago: cuadroMes.ultimoDiaPago,
    conceptos: cuadroMes.conceptos ?? [],
  };
  return documento({
    titulo: `Avisos de mantenimiento — ${cuadroMes.periodo}`,
    archivo: `avisos_mantenimiento_${String(cuadroMes.periodo || '').replace(/\s+/g, '_')}`,
    orientacion: 'vertical',
    hojas: filas.map((fila) => hojaAviso(fila, ctx)),
  });
}
