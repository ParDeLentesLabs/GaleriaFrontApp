import { campo, cuadro, documento, esc, fechaCorta, linea, num, z } from '../hoja';

/**
 * Estado de cuenta de un contrato, calcado de FoxPro `ctas.frx` (alquiler) y `ctas_mm.frx`
 * (mantenimiento). Topes de banda del .frx: cabecera 0, detalle 1.917, pie de columna 2.303,
 * resumen 3.596.
 */

const ALTO_UTIL = (297 - 10) / 25.4;
const ALTO_FILA = 0.177;
const ALTO_TOTAL = 0.375;
const ALTO_RESUMEN = 1.083;
// Al imprimir, el detalle empieza donde termina la banda de cabecera (1.5"), no donde
// está dibujado en el .frx (1.917", que incluye las barras de separación del diseñador).
const INICIO_FILAS = 1.500;

const esDolares = (moneda) => /^(D|US|USD|DOLAR)/i.test(String(moneda ?? '').trim());

function cabecera(ctx, ec, carta, pagina) {
  const p = [];
  p.push(cuadro({ v: 0.031, h: 3.208, an: 2.021, al: 0.260 }));
  p.push(campo(`Fecha : ${esc(ctx.hoy)}`, { v: 0.062, h: 6.469, an: 1.198, al: 0.188, f: 'narrow', t: 10 }));
  p.push(campo('CUENTA CORRIENTE', { v: 0.073, h: 3.312, an: 1.750, al: 0.208, f: 'times', t: 12, n: 1 }));
  p.push(campo(esc(ctx.galeria), { v: 0.083, h: 0.146, an: 2.385, al: 0.188, f: 'narrow', t: 10 }));
  p.push(campo(`Hora : ${esc(ctx.hora)}`, { v: 0.250, h: 6.646, an: 1.021, al: 0.188, f: 'narrow', t: 10 }));
  p.push(campo(ec.grupo === 'MANTENIMIENTO' ? 'MANTENIMIENTO' : 'ALQUILERES',
    { v: 0.302, h: 3.333, an: 2.302, al: 0.271, f: 'times', t: 16, n: 1 }));
  p.push(campo(`Pag.: ${pagina}`, { v: 0.438, h: 6.646, an: 1.021, al: 0.188, f: 'narrow', t: 10 }));
  p.push(campo(`Usuario : ${esc(ctx.usuario)}`, { v: 0.458, h: 0.146, an: 2.385, al: 0.188, f: 'narrow', t: 10 }));
  p.push(campo(esc(carta.piso ?? ''), { v: 0.760, h: 4.240, an: 1.406, al: 0.250, f: 'times', t: 14, n: 1 }));
  p.push(campo('Tienda:', { v: 0.771, h: 5.677, an: 0.646, al: 0.240, f: 'times', t: 14, n: 1 }));
  p.push(campo(esc(ec.tienda), { v: 0.760, h: 6.375, an: 1.656, al: 0.250, f: 'times', t: 14, n: 1 }));
  p.push(campo('Nombre :', { v: 0.792, h: 0.094, an: 0.656, al: 0.208, f: 'times', t: 12, n: 1 }));
  p.push(campo(esc(carta.nombre), { v: 0.781, h: 0.781, an: 3.396, al: 0.219, f: 'times', t: 12, n: 1 }));
  p.push(campo(carta.ruc ? `RUC : ${esc(carta.ruc)}` : `DNI : ${esc(carta.dni ?? '')}`,
    { v: 1.010, h: 0.094, an: 2.917, al: 0.271, f: 'times', t: 16, n: 1 }));
  p.push(campo(`Rep. Legal. : ${esc(carta.representanteLegal ?? '')}`,
    { v: 1.031, h: 2.792, an: 5.240, al: 0.198, f: 'times', t: 11, n: 1 }));
  p.push(cuadro({ v: 1.260, h: 0.010, an: 7.885, al: 0.240 }));
  p.push(campo('F.VENC./FECHA', { v: 1.312, h: 0.292, an: 0.958, al: 0.167, f: 'times', t: 10, n: 1 }));
  p.push(campo('RECIBO', { v: 1.312, h: 1.688, an: 0.500, al: 0.167, f: 'times', t: 10, n: 1 }));
  p.push(campo('CONCEPTO', { v: 1.312, h: 2.906, an: 0.729, al: 0.167, f: 'times', t: 10, n: 1 }));
  p.push(campo('MONEDA', { v: 1.312, h: 6.135, an: 0.573, al: 0.167, f: 'times', t: 10, n: 1 }));
  p.push(campo('MONTO', { v: 1.312, h: 6.896, an: 0.500, al: 0.167, f: 'times', t: 10, n: 1 }));
  return p.join('');
}

function fila(y, l, monedaContrato) {
  const p = [];
  const dv = y - 1.917;
  const celda = (texto, h, an, x = 'i') => p.push(campo(texto,
    { v: 1.917 + dv, h, an, al: 0.177, f: 'times', t: 9, x, extra: 'overflow:hidden' }));
  celda(esc(fechaCorta(l.fecha)), 0.396, 0.781);
  celda(esc(l.recibo ?? ''), 1.667, 1.125);
  celda(esc(l.concepto ?? ''), 2.802, 3.146);
  celda(esDolares(l.moneda ?? monedaContrato) ? 'DOLARES' : 'SOLES', 5.969, 0.615, 'c');
  celda(z(l.monto), 6.625, 0.781, 'c');
  return p.join('');
}

function totalGrupo(y, etiqueta, monto) {
  const p = [];
  const dv = y - 2.303;
  p.push(linea({ v: 2.323 + dv, h: 5.573, an: 1.958, al: 0.010 }));
  p.push(campo(etiqueta, { v: 2.354 + dv, h: 5.333, an: 0.979, al: 0.177, f: 'times', t: 9, n: 1 }));
  p.push(campo(z(monto), { v: 2.354 + dv, h: 6.625, an: 0.781, al: 0.177, f: 'times', t: 9, n: 1, x: 'c' }));
  return p.join('');
}

function resumen(y, ec) {
  const p = [];
  const dv = y - 3.596;
  p.push(cuadro({ v: 3.615 + dv, h: 5.125, an: 2.385, al: 0.292 }));
  p.push(campo('SALDO TOTAL : ', { v: 3.677 + dv, h: 5.344, an: 0.979, al: 0.177, f: 'times', t: 9, n: 1 }));
  p.push(campo(num(ec.saldo), { v: 3.677 + dv, h: 6.635, an: 0.781, al: 0.177, f: 'times', t: 9, n: 1, x: 'c' }));
  if (Math.abs(Number(ec.saldo) || 0) < 0.005) {
    p.push(campo('CANCELADO', { v: 3.927 + dv, h: 5.354, an: 1.906, al: 0.292, f: 'times', t: 18, n: 1 }));
  }
  if (ec.grupo !== 'MANTENIMIENTO') {
    p.push(cuadro({ v: 4.375 + dv, h: 0.000, an: 3.885, al: 0.229 }));
    p.push(campo(`R3 : ${num(ec.r3)}`, { v: 4.406 + dv, h: 0.042, an: 0.885, al: 0.167, f: 'times', t: 8 }));
    p.push(campo(`Saldo vencido por pagar: ${num(ec.saldoVencido)}`,
      { v: 4.406 + dv, h: 1.781, an: 2.594, al: 0.167, f: 'times', t: 8 }));
  }
  return p.join('');
}

/**
 * Hojas del estado de cuenta de un contrato: cargos, TOTAL DEUDA, pagos, TOTAL PAGOS y el
 * resumen con el saldo.
 * @returns {string[]} HTML de cada hoja
 */
export function hojasEstadoCuenta(ec, carta, ctx) {
  const cargos = (ec.lineas ?? []).filter((l) => l.op === 'E');
  const pagos = (ec.lineas ?? []).filter((l) => l.op !== 'E');
  const bloques = [
    ...cargos.map((l) => ({ tipo: 'fila', alto: ALTO_FILA, l })),
    { tipo: 'total', alto: ALTO_TOTAL, etiqueta: 'TOTAL DEUDA : ', monto: ec.totalCargos },
    ...pagos.map((l) => ({ tipo: 'fila', alto: ALTO_FILA, l })),
    { tipo: 'total', alto: ALTO_TOTAL, etiqueta: 'TOTAL PAGOS :', monto: ec.totalPagos },
    { tipo: 'resumen', alto: ALTO_RESUMEN },
  ];

  const hojas = [];
  let partes = [];
  let y = INICIO_FILAS;
  const abrirHoja = () => {
    partes = [cabecera(ctx, ec, carta, hojas.length + 1)];
    y = INICIO_FILAS;
  };
  abrirHoja();
  bloques.forEach((b) => {
    if (y + b.alto > ALTO_UTIL - 0.3) {
      hojas.push(partes.join(''));
      abrirHoja();
    }
    if (b.tipo === 'fila') partes.push(fila(y, b.l, ec.moneda));
    if (b.tipo === 'total') partes.push(totalGrupo(y, b.etiqueta, b.monto));
    if (b.tipo === 'resumen') partes.push(resumen(y, ec));
    y += b.alto;
  });
  hojas.push(partes.join(''));
  return hojas;
}

/**
 * P-05: estados de cuenta sueltos o en lote, sin memorándum. cartas = lo que devuelve GET /api/cobranzas/estados-cuenta
 * (cada una con su cabecera y sus estadosCuenta). Una o más hojas por contrato.
 */
export function documentoEstadosCuenta(cartas, opciones = {}) {
  const ahora = new Date();
  const ctx = {
    galeria: opciones.galeria || '',
    usuario: opciones.usuario || '',
    hoy: ahora.toLocaleDateString('es-PE'),
    hora: ahora.toLocaleTimeString('es-PE', { hour12: false }),
  };
  const hojas = [];
  (cartas ?? []).forEach((carta) => {
    (carta.estadosCuenta ?? []).forEach((ec) => hojasEstadoCuenta(ec, carta, ctx).forEach((h) => hojas.push(h)));
  });
  return documento({
    titulo: opciones.titulo || 'Estado de cuenta',
    archivo: opciones.archivo || 'estado_de_cuenta',
    orientacion: 'vertical',
    hojas,
  });
}
