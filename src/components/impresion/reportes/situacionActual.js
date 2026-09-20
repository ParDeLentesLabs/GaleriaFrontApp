import { campo, cuadro, documento, esc, linea, num, paginar, z } from '../hoja';

/**
 * Situación Actual, calcada de FoxPro `situacion.frx` (hoja apaisada).
 * Los topes de banda del .frx: título 0, cabecera 0.844, detalle 1.521, pie 1.969, resumen 2.542.
 */

const BANDA = { titulo: 0, cabecera: 0.844, detalle: 1.521, pie: 1.969, resumen: 2.542 };
const ALTO_UTIL = (210 - 10) / 25.4;
const ALTO_FILA = 0.219;
const ALTO_CABECERA = 0.406;
const ALTO_TITULO = 0.635;
const ALTO_PIE = 0.365;

const VERTICALES = [0.500, 0.896, 2.479, 2.927, 3.438, 4.042, 4.656, 4.969, 5.406,
  5.990, 6.604, 7.115, 7.677, 8.240, 8.604, 8.990, 9.385, 9.969];

/** [h, ancho] de cada columna del detalle, igual que en el .frx. */
const COL = {
  tda: [0.031, 0.448], reg: [0.510, 0.365], nombre: [0.927, 1.552], area: [2.500, 0.417],
  situacion: [2.979, 0.438], inicio: [3.490, 0.510], final: [4.083, 0.562], meses: [4.719, 0.229],
  mensual: [4.990, 0.385], totalS: [5.396, 0.573], totalD: [6.010, 0.542], aCta: [6.604, 0.469],
  saldoS: [7.073, 0.562], saldoD: [7.656, 0.552], r1: [8.240, 0.333], r2: [8.625, 0.344],
  r3: [9.021, 0.333], r3S: [9.406, 0.521], r3D: [10.021, 0.510],
};

function titulo(ctx) {
  const p = [];
  p.push(campo(esc(ctx.galeria), { v: 0.021, h: 0.052, an: 5.333, al: 0.188, f: 'narrow', t: 10 }));
  p.push(campo(`Fecha : ${esc(ctx.hoy)}`, { v: 0.052, h: 9.365, an: 1.198, al: 0.188, f: 'narrow', t: 10 }));
  p.push(campo('SITUACION ACTUAL', { v: 0.188, h: 4.417, an: 1.948, al: 0.240, f: 'arial', t: 14, n: 1, x: 'c' }));
  p.push(campo(`Hora : ${esc(ctx.hora)}`, { v: 0.240, h: 9.542, an: 1.021, al: 0.188, f: 'narrow', t: 10 }));
  p.push(campo(`Usuario : ${esc(ctx.usuario)}`, { v: 0.448, h: 0.052, an: 2.385, al: 0.188, f: 'narrow', t: 10 }));
  if (ctx.descripcion) {
    p.push(campo(esc(ctx.descripcion), { v: 0.430, h: 3.417, an: 3.948, al: 0.180, f: 'narrow', t: 9, x: 'c' }));
  }
  return p.join('');
}

function cabecera(y) {
  const p = [];
  const dv = y - BANDA.cabecera;
  p.push(cuadro({ v: 0.844 + dv, h: 0, an: 10.635, al: ALTO_CABECERA }));
  VERTICALES.filter((h) => h !== 8.990).forEach((h) => p.push(linea({ v: 0.844 + dv, h, an: 0.010, al: ALTO_CABECERA })));

  // Columna de una sola altura, título de grupo (mitad de arriba) y subcolumna (mitad de abajo).
  const col = (texto, h, an, t = 8) => p.push(campo(texto,
    { v: 0.844 + dv, h, an, al: ALTO_CABECERA, f: 'arial', t, n: 1, x: 'c', vcentro: true }));
  const grupo = (texto, h, an) => p.push(campo(texto,
    { v: 0.844 + dv, h, an, al: 0.198, f: 'arial', t: 9, x: 'c', vcentro: true }));
  const sub = (texto, h, an) => p.push(campo(texto,
    { v: 1.042 + dv, h, an, al: 0.208, f: 'arial', t: 8, n: 1, x: 'c', vcentro: true }));

  grupo('Totales', 5.406, 1.198);
  grupo('Saldos', 7.115, 1.125);
  grupo('Ratios', 8.240, 1.145);
  grupo('Saldos R3', 9.385, 1.250);
  p.push(linea({ v: 1.042 + dv, h: 5.406, an: 1.188, al: 0.010 }));
  p.push(linea({ v: 1.031 + dv, h: 7.115, an: 3.521, al: 0.010 }));
  [[1.042, 5.990], [1.042, 7.677], [1.042, 9.969], [1.052, 8.615], [1.052, 9.000]]
    .forEach(([vl, h]) => p.push(linea({ v: vl + dv, h, an: 0.010, al: 0.208 })));

  col('Tda.', 0.031, 0.448);
  col('Reg.', 0.510, 0.365);
  col('Nombre', 0.927, 1.552);
  col('Area', 2.500, 0.417);
  col('Situa<br/>cion', 2.979, 0.438);
  col('Fecha<br/>Inicial', 3.490, 0.510);
  col('Fecha<br/>Final', 4.083, 0.562);
  col('Me<br/>ses', 4.656, 0.300, 7);
  col('Men<br/>sual', 4.990, 0.385, 7);
  col('A Cta', 6.604, 0.469);
  sub('Soles', 5.406, 0.573);
  sub('Dolares', 6.010, 0.542);
  sub('Soles', 7.073, 0.562);
  sub('Dolares', 7.656, 0.552);
  sub('R1', 8.240, 0.333);
  sub('R2', 8.625, 0.344);
  sub('R3', 9.021, 0.333);
  sub('Soles', 9.406, 0.521);
  sub('Dolares', 10.021, 0.510);
  return p.join('');
}

function filaDetalle(y, row) {
  const p = [];
  const dv = y - BANDA.detalle;
  p.push(cuadro({ v: 1.521 + dv, h: 0, an: 10.635, al: ALTO_FILA }));
  VERTICALES.forEach((h) => p.push(linea({ v: 1.521 + dv, h, an: 0.010, al: ALTO_FILA })));
  const celda = (texto, [h, an], x = 'c') => p.push(campo(texto,
    { v: 1.542 + dv, h, an, al: 0.177, f: 'narrow', t: 8, x, extra: 'overflow:hidden' }));

  celda(esc(row.tienda), COL.tda, 'i');
  celda(esc(row.reg), COL.reg, 'i');
  celda(esc(row.inquilino), COL.nombre, 'i');
  celda(z(row.metraje), COL.area);
  celda(esc(row.situacion), COL.situacion, 'i');
  celda(esc(row.feInicio), COL.inicio);
  celda(esc(row.feFinal), COL.final);
  celda(esc(row.meses), COL.meses);
  celda(z(row.pagoMes), COL.mensual);
  celda(z(row.soles), COL.totalS);
  celda(z(row.dolares), COL.totalD);
  celda(z(row.aCuenta), COL.aCta);
  celda(z(row.saldosSoles), COL.saldoS);
  celda(z(row.saldosDolares), COL.saldoD);
  celda(num(row.r1), COL.r1);
  celda(num(row.r2), COL.r2);
  celda(num(row.r3), COL.r3);
  celda(z(row.saldosR3Soles), COL.r3S);
  celda(z(row.saldosR3Dolares), COL.r3D);
  return p.join('');
}

function resumen(y, totales) {
  const p = [];
  const dv = y - BANDA.resumen;
  p.push(cuadro({ v: 2.542 + dv, h: 2.625, an: 8.010, al: 0.281 }));
  const celda = (texto, [h, an]) => p.push(campo(texto,
    { v: 2.594 + dv, h, an, al: 0.177, f: 'narrow', t: 8, n: 1, x: 'c' }));
  p.push(campo('TOTAL  : ', { v: 2.594 + dv, h: 3.333, an: 1.062, al: 0.177, f: 'narrow', t: 8, n: 1, x: 'c' }));
  celda(num(totales?.soles), COL.totalS);
  celda(num(totales?.dolares), COL.totalD);
  celda(num(totales?.aCuenta), COL.aCta);
  celda(num(totales?.saldosSoles), COL.saldoS);
  celda(num(totales?.saldosDolares), COL.saldoD);
  celda(num(totales?.saldosR3Soles), COL.r3S);
  celda(num(totales?.saldosR3Dolares), COL.r3D);
  return p.join('');
}

/**
 * @param {Array} filas - filas visibles de la Situación Actual
 * @param {object} totales - totales calculados en la pantalla
 * @param {object} opciones - { galeria, usuario, descripcion }
 */
export function situacionActual(filas, totales, opciones = {}) {
  const ahora = new Date();
  const ctx = {
    galeria: opciones.galeria ?? '',
    usuario: opciones.usuario ?? '',
    descripcion: opciones.descripcion ?? '',
    hoy: ahora.toLocaleDateString('es-PE'),
    hora: ahora.toLocaleTimeString('es-PE', { hour12: false }),
  };
  const paginas = paginar({
    altoUtil: ALTO_UTIL - ALTO_PIE,
    inicioPrimera: ALTO_TITULO + ALTO_CABECERA,
    inicioResto: ALTO_CABECERA,
    altoFila: ALTO_FILA,
    total: filas.length,
    altoResumen: 0.42,
  });

  const hojas = paginas.map((pag, i) => {
    const partes = [];
    if (i === 0) partes.push(titulo(ctx));
    partes.push(cabecera(i === 0 ? ALTO_TITULO : 0));
    for (let f = pag.desde; f < pag.hasta; f += 1) {
      partes.push(filaDetalle(pag.inicio + (f - pag.desde) * ALTO_FILA, filas[f]));
    }
    if (pag.resumen) {
      partes.push(resumen(pag.inicio + (pag.hasta - pag.desde) * ALTO_FILA + 0.10, totales));
    }
    partes.push(campo(`Pag.: ${i + 1}`, { v: ALTO_UTIL - ALTO_PIE + 0.10, h: 9.354, an: 1.021, al: 0.188, f: 'narrow', t: 10 }));
    return partes.join('');
  });

  return documento({
    titulo: 'Situación Actual',
    archivo: `situacion_actual_${new Date().toISOString().slice(0, 10)}`,
    orientacion: 'horizontal',
    hojas,
  });
}
