import { campo, cuadro, documento, esc, fechaCorta, linea, marcaAgua, num } from '../hoja';
import { hojasEstadoCuenta } from './estadoCuenta';

/**
 * Memorándum de deuda, calcado de FoxPro `memora.frx` (alquiler) y `memora_M.frx`
 * (mantenimiento). Una hoja por carta; detrás de cada carta, si se pidió, el estado de
 * cuenta de cada contrato (ctas.frx).
 */

const esDolares = (moneda) => /^(D|US|USD|DOLAR)/i.test(String(moneda ?? '').trim());

/**
 * En el .frx las bandas están dibujadas una debajo de otra con una barra de separación entre
 * ellas, pero al imprimir salen pegadas: la primera fila del detalle empieza donde termina la
 * cabecera de página (5.636") y el pie arranca donde termina la última fila.
 */
const FIN_CABECERA = 5.636;
const BANDA_PIE = { alquiler: 6.552, mantenimiento: 6.573 };

/** Las celdas no se salen de su columna, como los campos del .frx. */
const RECORTE = 'overflow:hidden';

/**
 * Cuerpo de letra para que un texto entre en su ancho (pulgadas): los .frx se diseñaron para tiendas
 * de 3 o 4 cifras y códigos como «TDA-320» o «MU-0116» salían cortados («TDA-32»). Nunca baja de «min».
 * «ancho por punto» es lo que mide en promedio un carácter de esa fuente por cada punto de cuerpo.
 */
const cuerpoQueEntra = (texto, ancho, max, min, anchoPorPunto) => {
  const n = String(texto ?? '').length;
  return n ? Math.max(min, Math.min(max, Math.floor((ancho / (n * anchoPorPunto)) * 2) / 2)) : max;
};

const marca = (galeria) => {
  const palabras = String(galeria || 'GALERIA EXPORTADORES').toUpperCase().split(/\s+/).filter(Boolean);
  return { primera: palabras[0] ?? '', resto: palabras.slice(1).join(' ') };
};

/** Cabecera común a los dos memorándums. */
function cabecera(doc, carta, ctx, esMant) {
  const { primera, resto } = marca(ctx.galeria);
  const p = [];
  p.push(campo(esc(primera), { v: 0.104, h: 0.521, an: 1.2, al: 0.198, t: 12, n: 1, c: 1 }));
  p.push(campo(esc(resto), { v: 0.208, h: 0.510, an: 3.2, al: 0.323, t: 20, n: 1, c: 1 }));
  // Una copia posterior se distingue del papel que se entregó: el número y el contenido son
  // los mismos, pero queda dicho que es una reimpresión y de qué día.
  if (ctx.reimpresion) {
    p.push(campo(`REIMPRESIÓN ${ctx.hoy} ${ctx.hora}`,
      { v: 0.104, h: 4.900, an: 2.700, al: 0.170, f: 'arial', t: 8, x: 'd', extra: 'color:#7a7a7a' }));
  }
  p.push(campo('MEMORANDUM Nº', { v: 0.781, h: 2.354, an: 2.042, al: 0.260, f: 'tahoma', t: 16, n: 1 }));
  p.push(campo(esc(doc.numero), { v: 0.771, h: 4.490, an: 1.635, al: 0.281, f: 'tahoma', t: 16, n: 1 }));
  p.push(campo('La Victoria, ', { v: 1.406, h: esMant ? 4.708 : 4.781, an: 0.938, al: 0.188, f: 'tahoma', t: 11, n: 1 }));
  p.push(campo(esc(doc.fechaTexto), { v: 1.396, h: esMant ? 5.667 : 5.719, an: 2.094, al: 0.208, f: 'tahoma', t: 11, n: 1 }));
  p.push(cuadro({ v: 1.719, h: 5.396, an: 2.125, al: 0.344 }));
  p.push(linea({ v: 1.729, h: 6.302, an: 0.010, al: 0.323 }));
  p.push(campo('TIENDA:', { v: 1.771, h: 5.458, an: 0.729, al: 0.198, f: 'tahoma', t: 12, n: 1 }));
  p.push(campo(esc(carta.tiendas), { v: 1.760, h: 6.365, an: 1.104, al: 0.219, f: 'tahoma', t: cuerpoQueEntra(carta.tiendas, 1.06, 11, 7, 0.0082), n: 1, extra: RECORTE }));
  p.push(campo('Estimado inquilino:', { v: 2.281, h: 0.542, an: 1.219, al: 0.188, f: 'tahoma', t: 11 }));
  p.push(campo('Sr.(a)(es)  :', { v: 2.531, h: 0.542, an: 0.833, al: 0.188, f: 'tahoma', t: 11 }));
  p.push(campo(esc(carta.nombre), { v: 2.531, h: 1.458, an: 6.031, al: 0.208, f: 'tahoma', t: 11 }));
  p.push(campo('ASUNTO    :', { v: 3.271, h: 0.542, an: 0.865, al: 0.188, f: 'tahoma', t: 11 }));
  p.push(campo(esMant ? 'DEUDA DE MANTENIMIENTO - PENDIENTE DE PAGO' : 'DEUDA DE ALQUILER - PENDIENTE DE PAGO',
    { v: 3.271, h: 1.438, an: 4.031, al: 0.188, f: 'tahoma', t: 11, n: 1 }));
  p.push(campo('Por medio del presente, me dirijo a Usted para saludarlo a fin de poner en conocimiento lo siguiente.',
    { v: 3.917, h: 0.833, an: 6.854, al: 0.188, f: 'tahoma', t: 11 }));
  p.push(campo(esMant
    ? 'Que teniendo en consideración que en nuestros registros de cobranza.  Usted registra'
    : 'Que teniendo en consideración que en nuestros registros de cobranza de alquiler. Usted registra',
  { v: esMant ? 4.240 : 4.260, h: 0.833, an: 6.854, al: 0.188, f: 'tahoma', t: 11 }));
  p.push(campo('deuda pendiente de pago', { v: 4.542, h: 0.552, an: 1.927, al: 0.188, f: 'tahoma', t: 11, n: 1, u: 1 }));
  p.push(campo(esMant ? 'por concepto de mantenimiento de la tienda ' : 'por concepto de arrendamiento de la tienda ',
    { v: 4.542, h: 2.625, an: 3.042, al: 0.188, f: 'tahoma', t: 11 }));
  p.push(campo(esc(carta.tiendas), { v: 4.531, h: 5.688, an: 1.750, al: 0.208, f: 'tahoma', t: 11, n: 1 }));
  p.push(campo('segun el detalle siguiente:', { v: 4.833, h: 0.562, an: 1.729, al: 0.188, f: 'tahoma', t: 11 }));
  return p.join('');
}

/** Tabla del memorándum de alquiler (memora.frx). */
function tablaAlquiler(carta) {
  const p = [];
  const verticales = [0.969, 1.812, 2.698, 3.594, 4.406, 5.292, 6.312];
  p.push(cuadro({ v: 5.229, h: 0.521, an: 6.781, al: 0.365 }));
  verticales.forEach((h) => p.push(linea({ v: 5.229, h, an: 0.010, al: 0.365 })));
  const et = (texto, v, h, an, t = 9) => p.push(campo(texto,
    { v, h, an, al: 0.344, f: 'arial', t, n: 1, x: 'c', parrafo: true, interlinea: 1.0 }));
  et('Tda.', 5.323, 0.560, 0.400);
  et('Fecha<br/>de Inicio', 5.260, 0.990, 0.800);
  et('Fecha<br/>Final', 5.260, 1.840, 0.830);
  et('Moneda', 5.323, 2.740, 0.830);
  et('Total Deuda<br/>segun contrato', 5.260, 3.610, 0.780, 7);
  et('Total Pagos<br/>realizados<br/>a la fecha', 5.232, 4.420, 0.860, 7);
  et('Total a Pagar<br/>al vencimiento<br/>del contrato', 5.232, 5.300, 1.000, 7);
  et('Deuda vencida<br/>Pendiente<br/>de Pago', 5.232, 6.320, 0.960, 7);

  const filas = carta.lineas ?? [];
  filas.forEach((l, i) => {
    const v = FIN_CABECERA + i * 0.271;
    p.push(cuadro({ v, h: 0.521, an: 6.781, al: 0.271 }));
    verticales.forEach((h) => p.push(linea({ v, h, an: 0.010, al: 0.271 })));
    const celda = (texto, h, an, x = 'i') => p.push(campo(texto,
      { v: v + 0.021, h, an, al: 0.229, f: 'narrow', t: 11, n: 1, x, extra: RECORTE }));
    // La tienda puede tener código largo (MU-0005): se usa toda la columna y un cuerpo menor.
    p.push(campo(esc(l.tienda), { v: v + 0.021, h: 0.560, an: 0.400, al: 0.229, f: 'narrow', t: cuerpoQueEntra(l.tienda, 0.39, 10, 6.5, 0.0072), n: 1, extra: RECORTE }));
    celda(esc(fechaCorta(l.fechaInicio)), 1.010, 0.708);
    celda(esc(fechaCorta(l.fechaFin)), 1.865, 0.771);
    celda(esDolares(l.moneda) ? 'DOLARES' : 'SOLES', 2.781, 0.750);
    celda(num(l.total), 3.635, 0.688);
    celda(num(l.aCuenta), 4.438, 0.771);
    celda(num(l.saldo), 5.375, 0.865);
    celda(num(l.deudaVencida), 6.323, 0.865, 'c');
  });

  const dv = FIN_CABECERA + Math.max(1, filas.length) * 0.271 - BANDA_PIE.alquiler;
  p.push(linea({ v: 6.552 + dv, h: 6.312, an: 0.010, al: 0.333 }));
  p.push(cuadro({ v: 6.562 + dv, h: 5.292, an: 2.010, al: 0.323 }));
  p.push(campo('TOTAL:', { v: 6.573 + dv, h: 5.500, an: 0.562, al: 0.188, f: 'tahoma', t: 11, n: 1 }));
  // Si el inquilino debe en las dos monedas, el total va en dos renglones dentro del recuadro.
  const total = [];
  if ((carta.totalSoles ?? 0) > 0.005 || (carta.totalDolares ?? 0) <= 0.005) total.push(`S/ ${num(carta.totalSoles)}`);
  if ((carta.totalDolares ?? 0) > 0.005) total.push(`US$ ${num(carta.totalDolares)}`);
  p.push(campo(total.join('<br/>'), {
    v: 6.562 + dv, h: 6.323, an: 0.930, al: 0.229, f: 'narrow', t: total.length > 1 ? 9 : 11, n: 1, x: 'c',
    parrafo: total.length > 1, interlinea: 1.05, extra: RECORTE,
  }));
  return { html: p.join(''), dv };
}

/** Tabla del memorándum de mantenimiento (memora_M.frx). */
function tablaMantenimiento(doc, carta) {
  const p = [];
  const verticales = [0.969, 2.052, 3.010, 3.979, 5.010, 6.073];
  p.push(cuadro({ v: 5.229, h: 0.521, an: 6.781, al: 0.365 }));
  verticales.forEach((h) => p.push(linea({ v: 5.229, h, an: 0.010, al: 0.365 })));
  const et = (texto, v, h, an) => p.push(campo(texto,
    { v, h, an, al: 0.344, f: 'arial', t: 9, n: 1, x: 'c', parrafo: true, interlinea: 1.0 }));
  et('Tda.', 5.323, 0.560, 0.400);
  et('Tipo de Moneda', 5.260, 1.000, 1.040);
  et('Lectura Hasta', 5.260, 2.080, 0.920);
  et('Periodo', 5.323, 3.040, 0.930);
  et('Monto', 5.323, 4.010, 0.990);
  et('Deuda<br/>Anterior', 5.260, 5.040, 1.020);
  et('Total Deuda', 5.323, 6.100, 1.180);

  const filas = carta.lineas ?? [];
  filas.forEach((l, i) => {
    const v = FIN_CABECERA + i * 0.333;
    p.push(cuadro({ v, h: 0.521, an: 6.781, al: 0.333 }));
    verticales.forEach((h) => p.push(linea({ v, h, an: 0.010, al: 0.333 })));
    const celda = (texto, h, an, x = 'i') => p.push(campo(texto,
      { v: v + 0.042, h, an, al: 0.229, f: 'narrow', t: 11, n: 1, x, extra: RECORTE }));
    p.push(campo(esc(l.tienda), { v: v + 0.042, h: 0.560, an: 0.400, al: 0.229, f: 'narrow', t: cuerpoQueEntra(l.tienda, 0.39, 10, 6.5, 0.0072), n: 1, extra: RECORTE }));
    celda('SOLES', 1.135, 0.771);
    celda(esc(fechaCorta(l.lecturaHasta ?? doc.lecturaHasta)), 2.125, 0.771);
    p.push(campo(esc(l.periodo ?? doc.periodo ?? ''),
      { v: v + 0.042, h: 3.040, an: 0.920, al: 0.229, f: 'narrow', t: 10, n: 1, extra: RECORTE }));
    celda(num(l.totalMes), 4.115, 0.771);
    celda(num(l.deudaAnterior), 5.177, 0.771);
    celda(num(l.saldo), 6.260, 0.771, 'c');
  });

  const dv = FIN_CABECERA + Math.max(1, filas.length) * 0.333 - BANDA_PIE.mantenimiento;
  p.push(linea({ v: 6.573 + dv, h: 6.073, an: 0.010, al: 0.333 }));
  p.push(cuadro({ v: 6.583 + dv, h: 5.010, an: 2.292, al: 0.323 }));
  p.push(campo('TOTAL:', { v: 6.635 + dv, h: 5.312, an: 0.562, al: 0.188, f: 'tahoma', t: 11, n: 1 }));
  p.push(campo(num(carta.totalSoles), { v: 6.625 + dv, h: 6.250, an: 0.900, al: 0.229, f: 'narrow', t: 11, n: 1, x: 'c', extra: RECORTE }));
  return { html: p.join(''), dv };
}

/** Párrafos de cierre, la nota y la firma. */
function cierre(doc, dv, esMant) {
  const p = [];
  const t = (texto, v, h, an, n = 0) => p.push(campo(texto,
    { v: v + dv, h, an, al: 0.188, f: 'tahoma', t: 11, n }));
  if (esMant) {
    t('Por ello se le REQUIERE con carácter de URGENCIA acercarse a la oficina administrativa, ubicado', 6.979, 0.781, 6.583);
    t('en la Galeria Exportadores piso 14 Oficina Nº 1407. Con el fin de ', 7.240, 0.542, 4.417);
    t('regularizar su deuda y su ', 7.240, 4.979, 2.000, 1);
    t('situación contractual.', 7.510, 0.531, 1.688, 1);
    t('De caso contrario se aplicara un incremento ', 7.906, 0.760, 3.021);
    t(', ya que esto genera gastos administrativos e intereses', 7.906, 3.667, 3.781);
    t('moratorios.', 8.104, 0.542, 0.771);
  } else {
    t('Por ello se le REQUIERE con carácter de URGENCIA acercarse a la oficina administrativa, ubicado', 6.917, 0.781, 6.583);
    t('en la Galeria Exportadores piso 14 Oficina Nº 1407. Con el fin de ', 7.177, 0.542, 4.417);
    t('regularizar su deuda y su ', 7.177, 4.979, 2.000, 1);
    t('situación contractual.', 7.448, 0.531, 1.688, 1);
    t('Además, se hace mención que de acuerdo al ', 7.792, 0.771, 3.125);
    t('ARTICULO TERCERO del CONTRATO DE', 7.792, 3.917, 3.062, 1);
    t('ARRENDAMIENTO', 8.062, 0.552, 1.417, 1);
    t('los pagos se realizan de ', 8.062, 2.062, 1.667);
    t('FORMA ADELANTADA.', 8.062, 3.781, 1.719, 1);
    t('De caso contrario se aplicara un incremento en el monto del arrendamiento que será reflejado', 8.458, 0.760, 6.385);
    t('en la siguiente renovación, ya que esto genera gastos administrativos e intereses moratorios.', 8.729, 0.542, 6.344);
  }
  if (doc.incluirNota && doc.nota) {
    p.push(campo(esc(doc.nota), {
      v: (esMant ? 8.906 : 9.125) + dv, h: 0.854, an: 6.250, al: 0.354, t: 10, parrafo: true,
    }));
  }
  p.push(campo('Atentamente', { v: (esMant ? 9.562 : 9.885) + dv, h: 5.927, an: 0.885, al: 0.188, f: 'tahoma', t: 11 }));
  p.push(campo('LA ADMINISTRACION', { v: (esMant ? 10.271 : 10.344) + dv, h: 5.365, an: 1.708, al: 0.188, f: 'tahoma', t: 11, n: 1 }));
  return p.join('');
}

/**
 * @param {object} doc - MemorandumDocumentoDto
 * @param {object} opciones - { galeria, usuario, borrador }
 */
export function memorandum(doc, opciones = {}) {
  const esMant = doc.tipo === 'MANTENIMIENTO';
  const ahora = new Date();
  const ctx = {
    galeria: opciones.galeria || 'GALERIA EXPORTADORES',
    usuario: opciones.usuario || '',
    reimpresion: !!opciones.reimpresion,
    hoy: ahora.toLocaleDateString('es-PE'),
    hora: ahora.toLocaleTimeString('es-PE', { hour12: false }),
  };

  const hojas = [];
  (doc.cartas ?? []).forEach((carta) => {
    const tabla = esMant ? tablaMantenimiento(doc, carta) : tablaAlquiler(carta);
    hojas.push([
      opciones.borrador ? marcaAgua('VISTA PREVIA — NO EMITIDO') : '',
      cabecera(doc, carta, ctx, esMant),
      tabla.html,
      cierre(doc, tabla.dv, esMant),
    ].join(''));
    if (doc.incluirEstadoCuenta) {
      (carta.estadosCuenta ?? []).forEach((ec) => {
        hojasEstadoCuenta(ec, carta, ctx).forEach((h) => hojas.push(
          opciones.borrador ? marcaAgua('VISTA PREVIA — NO EMITIDO') + h : h,
        ));
      });
    }
  });

  return documento({
    titulo: `Memorándum ${doc.numero}${esMant ? ' — mantenimiento' : ' — alquiler'}${opciones.reimpresion ? ' (reimpresión)' : ''}`,
    archivo: `memorandum_${String(doc.numero || '').replace(/\W+/g, '_')}`,
    orientacion: 'vertical',
    hojas,
  });
}
