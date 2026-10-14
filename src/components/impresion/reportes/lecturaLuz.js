import { campo, cuadro, documento, esc, linea, num, paginar } from '../hoja';
import { toLocalISODate } from '../../../utils/formatters';

/**
 * Hoja de lectura de luz, calcada de FoxPro `lectura.frx` (hoja vertical): la que se imprime para salir a leer los
 * medidores. Cabecera con galería, fecha, hora, usuario y página; título «Lectura de Luz» con su línea para escribir;
 * y una fila por tienda con Puesto, Nombre y Apellido, Lectura Anterior y la Lectura Actual (en blanco hasta que se
 * anota). Se agrega la columna Consumo, que la pantalla ya calcula y que sale vacía mientras no hay lectura.
 *
 * Las bandas del .frx están dibujadas una debajo de otra con una barra de separación (~0.21"); al imprimir salen pegadas:
 * cabecera de página 0, cabecera de columnas 0.8125 y detalle 1.1563. La cabecera se repite en cada página.
 */

const ALTO_UTIL = (297 - 10) / 25.4;
const ALTO_FILA = 0.25;
const INICIO = 1.1563;
const ALTO_PIE = 0.35;

// El .frx mide 7.01" de ancho (papel carta de la impresora de FoxPro); en A4 se ensancha para usar el ancho útil de la hoja
// con el mismo margen a los dos lados (8.2 mm contando los 5 mm que la impresora no imprime).
const X = 0.125;
const ANCHO = 7.62;
const DERECHA = X + ANCHO;

/** [h, ancho] de cada columna. El .frx tiene cuatro; aquí la última se parte en Lectura Actual y Consumo. */
const COL = {
  puesto: [0.125, 0.825],
  nombre: [0.950, 3.050],
  anterior: [4.000, 1.250],
  actual: [5.250, 1.250],
  consumo: [6.500, DERECHA - 6.500],
};
const SEPARADORES = [0.950, 4.000, 5.250, 6.500];

function cabecera(ctx, pagina) {
  const p = [];
  p.push(campo(esc(ctx.galeria), { v: 0.0729, h: 0.0938, an: 4.5, al: 0.1875, f: 'arial', t: 10 }));
  // Fecha, hora y página pegadas al borde derecho de la tabla.
  const derecha = (texto, v) => p.push(campo(texto, { v, h: DERECHA - 1.6, an: 1.6, al: 0.1875, f: 'arial', t: 10, x: 'd' }));
  derecha(`Fecha : ${esc(ctx.hoy)}`, 0.0729);
  derecha(`Hora : ${esc(ctx.hora)}`, 0.2604);
  derecha(`Pag.: ${pagina}`, 0.4479);
  p.push(campo(`Usuario : ${esc(ctx.usuario)}`, { v: 0.4688, h: 0.1042, an: 3.2, al: 0.1875, f: 'arial', t: 10 }));
  // El título va centrado sobre la tabla.
  p.push(campo('Lectura de Luz: ______________', { v: 0.3333, h: X + ANCHO / 2 - 1.5833, an: 3.1667, al: 0.2396, f: 'arial', t: 14, n: 1, x: 'c' }));

  // Cabecera de columnas: un solo marco con las líneas que separan las columnas.
  p.push(cuadro({ v: 0.8229, h: X, an: ANCHO, al: 0.3229 }));
  SEPARADORES.forEach((h) => p.push(linea({ v: 0.8125, h, an: 0.010, al: 0.3333 })));
  const col = (texto, [h, an]) => p.push(campo(texto,
    { v: 0.8229, h, an, al: 0.3229, f: 'arial', t: 10, n: 1, x: 'c', vcentro: true }));
  col('Puesto', COL.puesto);
  col('Nombre y Apellido', COL.nombre);
  col('Lectura<br/>Anterior', COL.anterior);
  col('Lectura<br/>Actual', COL.actual);
  col('Consumo<br/>(kW)', COL.consumo);
  return p.join('');
}

function filaDetalle(y, row) {
  const p = [];
  p.push(cuadro({ v: y, h: X, an: ANCHO, al: ALTO_FILA }));
  SEPARADORES.forEach((h) => p.push(linea({ v: y, h, an: 0.010, al: ALTO_FILA })));
  const celda = (texto, [h, an], x) => p.push(campo(texto,
    { v: y + 0.04, h: h + 0.05, an: an - 0.10, al: 0.17, f: 'times', t: 9, x, extra: 'overflow:hidden' }));

  celda(esc(row.puesto), COL.puesto, 'i');
  celda(esc(row.socio), COL.nombre, 'i');
  celda(num(row.anterior), COL.anterior, 'd');
  // La actual y el consumo solo salen si ya hay una lectura anotada: la hoja es para escribirla a mano.
  if (String(row.texto ?? '').trim() !== '') {
    celda(num(Number(row.texto)), COL.actual, 'd');
    celda(num(row.consumoPreview), COL.consumo, 'd');
  }
  return p.join('');
}

/**
 * @param {Array} filas - filas de la pantalla (puesto, socio, anterior, texto, consumoPreview)
 * @param {object} opciones - { galeria, usuario }
 */
export function lecturaLuz(filas, opciones = {}) {
  const ahora = new Date();
  const ctx = {
    galeria: opciones.galeria ?? '',
    usuario: opciones.usuario ?? '',
    hoy: ahora.toLocaleDateString('es-PE'),
    hora: ahora.toLocaleTimeString('es-PE', { hour12: false }),
  };
  const paginas = paginar({
    altoUtil: ALTO_UTIL - ALTO_PIE,
    inicioPrimera: INICIO,
    inicioResto: INICIO,
    altoFila: ALTO_FILA,
    total: filas.length,
  });

  const hojas = paginas.map((pag, i) => {
    const partes = [cabecera(ctx, i + 1)];
    for (let f = pag.desde; f < pag.hasta; f += 1) {
      partes.push(filaDetalle(pag.inicio + (f - pag.desde) * ALTO_FILA, filas[f]));
    }
    partes.push(campo(`Página ${i + 1}`, { v: ALTO_UTIL - ALTO_PIE + 0.08, h: 0.0729, an: 1.8125, al: 0.1875, f: 'arial', t: 10, c: 1 }));
    return partes.join('');
  });

  return documento({
    titulo: 'Lectura de Luz',
    archivo: `lectura_de_luz_${toLocalISODate(ahora)}`,
    orientacion: 'vertical',
    hojas,
  });
}
