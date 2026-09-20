import { campo, cuadro, documento, esc, linea, num, paginar, z } from '../hoja';

/**
 * Cuadro del mes «Relacion de Luz, Arbitrios y Mantenimiento (Por Cobrar)», calcado de
 * FoxPro `manten_1.frx` (hoja apaisada). En el .frx las bandas están una debajo de otra y
 * las posiciones son absolutas; aquí se restan los topes de cada banda para poder repetir
 * la cabecera en todas las páginas.
 */

const BANDA = { titulo: 0, cabecera: 1.115, detalle: 1.719, pie: 2.177, resumen: 2.781 };
const ALTO_UTIL = (210 - 10) / 25.4;   // hoja A4 apaisada menos el margen físico
const ALTO_FILA = 0.208;
const ALTO_CABECERA = 0.406;
const ALTO_TITULO = 0.906;
const ALTO_PIE = 0.365;

/** Líneas verticales de la cabecera y de cada fila (posiciones del .frx). */
const VERTICALES = [0.583, 2.260, 2.708, 3.188, 3.625, 4.219, 4.740, 5.156, 5.615,
  6.125, 6.573, 7.167, 8.010, 8.677, 9.333, 10.031];

/** Columnas numéricas del detalle: [h, ancho, campo]. */
const COLUMNAS = {
  luz: [4.219, 0.427],
  c1: [4.688, 0.427],
  c2: [5.146, 0.427],
  c3: [5.646, 0.427],
  c4: [6.094, 0.458],
  total: [6.604, 0.500],
  anterior: [7.219, 0.750],
  deuda: [8.031, 0.646],
  cobrado: [8.729, 0.583],
  real: [9.396, 0.583],
  porCobrar: [10.094, 0.583],
};

const esEnergia = (c) => /E004|LUZ|ENERG/i.test(`${c.clave ?? ''} ${c.codigo ?? ''} ${c.nombre ?? ''}`);

function cabecera(y, conceptos, energia) {
  const p = [];
  const dv = y - BANDA.cabecera;
  p.push(cuadro({ v: 1.115 + dv, h: 0, an: 10.781, al: ALTO_CABECERA }));
  VERTICALES.forEach((h) => p.push(linea({ v: 1.115 + dv, h, an: 0.010, al: ALTO_CABECERA })));

  // Todas las cabeceras ocupan el alto de la banda y se centran, así los nombres largos caben.
  const etiqueta = (texto, h, an, t = 8) => p.push(campo(texto,
    { v: 1.130 + dv, h, an, al: 0.375, f: 'arial', t, n: 1, x: 'c', vcentro: true }));

  etiqueta('Fecha', 0.052, 0.479);
  etiqueta('Nombre', 0.885, 1.0);
  etiqueta('Anterior', 2.281, 0.375, 7);
  etiqueta('Actual', 2.740, 0.417, 7);
  etiqueta('Consumo', 3.198, 0.375, 7);
  etiqueta('S/.', 3.656, 0.500);
  etiqueta(energia ? 'Redond.<br/>LUZ' : '', 4.219, 0.427, 7);
  [conceptos[0], conceptos[1], conceptos[2], conceptos[3]].forEach((c, i) => {
    if (!c) return;
    const [h, an] = COLUMNAS[`c${i + 1}`];
    etiqueta(esc(c.nombre), h, an, 6);
  });
  etiqueta('TOTAL<br/>MES', COLUMNAS.total[0], COLUMNAS.total[1], 7);
  etiqueta('SALDO<br/>ANTERIOR', COLUMNAS.anterior[0], COLUMNAS.anterior[1], 7);
  etiqueta('TOTAL', COLUMNAS.deuda[0], COLUMNAS.deuda[1], 7);
  etiqueta('COBRADO', COLUMNAS.cobrado[0], COLUMNAS.cobrado[1], 7);
  etiqueta('S.A.<br/>REAL', COLUMNAS.real[0], COLUMNAS.real[1], 7);
  etiqueta('SALDO POR<br/>COBRAR', COLUMNAS.porCobrar[0], COLUMNAS.porCobrar[1], 7);
  return p.join('');
}

function filaDetalle(y, fila, conceptos, energia, factorLuz) {
  const p = [];
  const dv = y - BANDA.detalle;
  p.push(cuadro({ v: 1.719 + dv, h: 0, an: 10.781, al: 0.219 }));
  VERTICALES.forEach((h) => p.push(linea({ v: 1.719 + dv, h, an: 0.010, al: 0.219 })));

  const anterior = Number(fila.lecturaAnterior) || 0;
  const actual = Number(fila.lecturaActual) || 0;
  const consumo = actual - anterior;
  const celda = (texto, [h, an], x = 'c', t = 8) => p.push(campo(texto,
    { v: 1.740 + dv, h, an, al: 0.177, f: 'narrow', t, x }));

  p.push(campo(esc(fila.tienda), { v: 1.740 + dv, h: 0.062, an: 0.479, al: 0.177, f: 'narrow', t: 8 }));
  p.push(campo(esc(fila.nombre), { v: 1.740 + dv, h: 0.615, an: 1.583, al: 0.177, f: 'narrow', t: 8, extra: 'overflow:hidden' }));
  celda(z(anterior, 0), [2.281, 0.375]);
  celda(z(actual, 0), [2.740, 0.417]);
  celda(z(consumo, 0), [3.198, 0.375]);
  celda(factorLuz ? z(consumo * factorLuz, 0) : '', [3.656, 0.500]);

  celda(energia ? z(fila.montos?.[energia.clave], 0) : '', COLUMNAS.luz);
  [conceptos[0], conceptos[1], conceptos[2], conceptos[3]].forEach((c, i) => {
    if (!c) return;
    celda(z(fila.montos?.[c.clave], 0), COLUMNAS[`c${i + 1}`]);
  });
  celda(z(fila.totalMes, 0), COLUMNAS.total, 'c', 9);
  celda(z(fila.cargosAnteriores, 0), COLUMNAS.anterior, 'c', 9);
  celda(z(fila.totalDeuda, 0), COLUMNAS.deuda, 'c', 9);
  celda(z((Number(fila.cobrado) || 0) + (Number(fila.descuento) || 0), 0), COLUMNAS.cobrado, 'c', 9);
  celda(z(fila.saldoAnterior, 0), COLUMNAS.real, 'c', 9);
  celda(z(fila.porCobrar, 0), COLUMNAS.porCobrar, 'c', 9);
  return p.join('');
}

function resumen(y, filas, conceptos, energia, factorLuz) {
  const p = [];
  const dv = y - BANDA.resumen;
  const suma = (fn) => filas.reduce((s, f) => s + (Number(fn(f)) || 0), 0);
  p.push(cuadro({ v: 2.781 + dv, h: 1.885, an: 8.938, al: 0.281 }));
  const celda = (texto, [h, an], t = 8) => p.push(campo(texto,
    { v: 2.823 + dv, h, an, al: 0.177, f: 'narrow', t, n: 1, x: 'c' }));
  p.push(campo(`TOTAL  (${filas.length}) : `, { v: 2.823 + dv, h: 2.240, an: 1.062, al: 0.177, f: 'narrow', t: 8, n: 1, x: 'c' }));
  celda(factorLuz ? num(suma((f) => ((f.lecturaActual || 0) - (f.lecturaAnterior || 0)) * factorLuz), 0) : '', [3.656, 0.500]);
  celda(energia ? num(suma((f) => f.montos?.[energia.clave]), 0) : '', COLUMNAS.luz);
  [conceptos[0], conceptos[1], conceptos[2], conceptos[3]].forEach((c, i) => {
    if (!c) return;
    celda(num(suma((f) => f.montos?.[c.clave]), 0), COLUMNAS[`c${i + 1}`]);
  });
  celda(num(suma((f) => f.totalMes), 0), COLUMNAS.total, 9);
  celda(num(suma((f) => f.cargosAnteriores), 0), COLUMNAS.anterior, 9);
  celda(num(suma((f) => f.totalDeuda), 0), COLUMNAS.deuda, 9);
  celda(num(suma((f) => (Number(f.cobrado) || 0) + (Number(f.descuento) || 0)), 0), COLUMNAS.cobrado, 9);
  celda(num(suma((f) => f.saldoAnterior), 0), COLUMNAS.real, 9);
  celda(num(suma((f) => f.porCobrar), 0), COLUMNAS.porCobrar, 9);
  return p.join('');
}

function titulo(ctx, pagina) {
  const p = [];
  const izq = (texto, v) => p.push(campo(texto, { v, h: 0.052, an: 5.333, al: 0.188, f: 'narrow', t: 10 }));
  const der = (texto, v, h) => p.push(campo(texto, { v, h, an: 1.198, al: 0.188, f: 'narrow', t: 10 }));
  izq(esc(ctx.galeria), 0.000);
  der(`Fecha : ${esc(ctx.hoy)}`, 0.052, 9.344);
  izq(`Usuario : ${esc(ctx.usuario)}`, 0.198);
  der(`Hora : ${esc(ctx.hora)}`, 0.240, 9.521);
  izq(`Fecha : ${esc(ctx.fechaCuadro)}`, 0.396);
  der(`Pag.: ${pagina}`, 0.427, 9.521);
  p.push(campo('Relacion de Luz, Arbitrios y Mantenimiento (Por Cobrar)',
    { v: 0.562, h: 2.792, an: 5.365, al: 0.240, f: 'arial', t: 14, n: 1, x: 'c' }));
  if (ctx.descripcion) {
    p.push(campo(esc(ctx.descripcion), { v: 0.778, h: 2.792, an: 5.365, al: 0.125, f: 'narrow', t: 8, x: 'c' }));
  }
  return p.join('');
}

/**
 * @param {object} cuadroMes - respuesta de api/recibos-mantenimiento
 * @param {Array} filas - filas visibles en la pantalla
 * @param {object} opciones - { galeria, usuario, descripcion, factorLuz }
 */
export function cuadroMantenimiento(cuadroMes, filas, opciones = {}) {
  const ahora = new Date();
  const ctx = {
    galeria: opciones.galeria ?? '',
    usuario: opciones.usuario ?? '',
    descripcion: opciones.descripcion ?? '',
    fechaCuadro: cuadroMes?.periodo ?? '',
    hoy: ahora.toLocaleDateString('es-PE'),
    hora: ahora.toLocaleTimeString('es-PE', { hour12: false }),
  };
  // La energía tiene su propia columna («Redond. LUZ»); el resto ocupa las cuatro siguientes.
  const todos = cuadroMes?.conceptos ?? [];
  const energia = todos.find(esEnergia);
  const conceptos = todos.filter((c) => c !== energia).slice(0, 4);
  const paginas = paginar({
    altoUtil: ALTO_UTIL - ALTO_PIE,
    inicioPrimera: ALTO_TITULO + ALTO_CABECERA,
    inicioResto: ALTO_CABECERA,
    altoFila: ALTO_FILA,
    total: filas.length,
    altoResumen: 0.40,
  });

  const hojas = paginas.map((pag, i) => {
    const partes = [];
    if (i === 0) partes.push(titulo(ctx, 1));
    partes.push(cabecera(i === 0 ? ALTO_TITULO : 0, conceptos, energia));
    for (let f = pag.desde; f < pag.hasta; f += 1) {
      partes.push(filaDetalle(pag.inicio + (f - pag.desde) * ALTO_FILA, filas[f], conceptos, energia, opciones.factorLuz));
    }
    if (pag.resumen) {
      partes.push(resumen(pag.inicio + (pag.hasta - pag.desde) * ALTO_FILA + 0.10, filas, conceptos, energia, opciones.factorLuz));
    }
    partes.push(campo(`Pag.: ${i + 1}`, { v: ALTO_UTIL - ALTO_PIE + 0.10, h: 9.719, an: 1.021, al: 0.188, f: 'narrow', t: 10 }));
    return partes.join('');
  });

  return documento({
    titulo: `Cuadro de mantenimiento — ${cuadroMes?.periodo ?? ''}`,
    archivo: `cuadro_mantenimiento_${String(cuadroMes?.periodo || '').replace(/\s+/g, '_')}`,
    orientacion: 'horizontal',
    hojas,
  });
}
