/**
 * Calco de los reportes de FoxPro (.frx) en la web.
 *
 * En el .frx cada objeto guarda VPOS/HPOS/WIDTH/HEIGHT en 1/10000 de pulgada, medidos desde la
 * esquina imprimible de la hoja. Aquí se escriben esas mismas medidas en pulgadas y el módulo
 * las convierte a milímetros, así el código de cada reporte se puede comparar línea por línea
 * con el volcado del .frx original.
 */

/** Pulgadas → milímetros. */
export const mm = (pulgadas) => Math.round(pulgadas * 2540) / 100;

/** Las impresoras no imprimen el borde del papel; FoxPro mide desde donde sí imprime. */
export const ORIGEN = 5;

export const PAPEL = {
  vertical: { ancho: 210, alto: 297 },
  horizontal: { ancho: 297, alto: 210 },
};

const FUENTES = {
  courier: "'Courier New', 'Consolas', monospace",
  arial: "Arial, Helvetica, sans-serif",
  narrow: "'Arial Narrow', 'Liberation Sans Narrow', 'Nimbus Sans Narrow', Arial, sans-serif",
  tahoma: "Tahoma, Verdana, sans-serif",
  times: "'Times New Roman', Times, serif",
};

const ALINEACION = { i: 'left', c: 'center', d: 'right' };

export const esc = (valor) => String(valor ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

/**
 * Un objeto de texto del reporte (ETIQUETA o CAMPO del .frx).
 * @param {string} contenido - HTML ya escapado
 * @param {object} o - v/h/an/al en pulgadas; f fuente, t tamaño en puntos, n negrita,
 *                     c cursiva, u subrayado, x alineación (i|c|d), parrafo para varias líneas
 */
export function campo(contenido, o) {
  const alto = o.al ?? 0.2;
  const estilos = [
    `top:${mm((o.v ?? 0)) + ORIGEN}mm`,
    `left:${mm((o.h ?? 0)) + ORIGEN}mm`,
    o.an != null ? `width:${mm(o.an)}mm` : '',
    `font-family:${FUENTES[o.f ?? 'courier']}`,
    `font-size:${o.t ?? 12}pt`,
    o.n ? 'font-weight:700' : '',
    o.c ? 'font-style:italic' : '',
    o.u ? 'text-decoration:underline' : '',
    `text-align:${ALINEACION[o.x ?? 'i']}`,
    o.vcentro
      // Cabeceras de columna: el texto se parte y queda centrado dentro del alto de la banda.
      ? `height:${mm(alto)}mm;line-height:${o.interlinea ?? 1.05};white-space:normal;`
        + 'display:flex;align-items:center;justify-content:center;overflow:hidden;overflow-wrap:anywhere'
      : o.parrafo
        ? `line-height:${o.interlinea ?? 1.15};white-space:normal`
        : `height:${mm(alto)}mm;line-height:${mm(alto)}mm;white-space:nowrap`,
    o.extra ?? '',
  ].filter(Boolean).join(';');
  return `<div class="obj" style="${estilos}">${contenido}</div>`;
}

/** LINEA del .frx: un rectángulo negro de 0.01" en el lado que corresponda. */
export function linea(o) {
  const an = Math.max(mm(o.an ?? 0.01), 0.18);
  const al = Math.max(mm(o.al ?? 0.01), 0.18);
  return `<div class="obj" style="top:${mm(o.v) + ORIGEN}mm;left:${mm(o.h) + ORIGEN}mm;width:${an}mm;height:${al}mm;background:#000"></div>`;
}

/** CUADRO del .frx: un rectángulo con borde. */
export function cuadro(o) {
  return `<div class="obj" style="top:${mm(o.v) + ORIGEN}mm;left:${mm(o.h) + ORIGEN}mm;width:${mm(o.an)}mm;height:${mm(o.al)}mm;border:0.2mm solid #000"></div>`;
}

/** Marca de agua diagonal para las vistas previas que todavía no se emitieron. */
export function marcaAgua(texto) {
  return `<div class="marca-agua">${esc(texto)}</div>`;
}

/**
 * Arma el documento que consume el visor.
 * @param {object} o - titulo, archivo, orientacion ('vertical'|'horizontal'), hojas (HTML de cada hoja)
 */
export function documento({ titulo, archivo, orientacion = 'vertical', hojas }) {
  return { titulo, archivo, orientacion, hojas: hojas.filter(Boolean) };
}

/** CSS común a todas las hojas: la hoja es del tamaño real del papel y todo se posiciona encima. */
export const CSS_HOJA = `
  .hoja { position: relative; background: #fff; color: #000; overflow: hidden; }
  .hoja * { box-sizing: border-box; }
  .obj { position: absolute; }
  .marca-agua {
    position: absolute; top: 40%; left: 0; width: 100%; text-align: center;
    font-family: Arial, Helvetica, sans-serif; font-size: 42pt; font-weight: 700;
    color: rgba(190, 30, 45, 0.16); transform: rotate(-24deg); letter-spacing: 3px;
    pointer-events: none;
  }
`;

/** 'AAAA-MM-DD…' → 'DD/MM/AAAA' sin pasar por la zona horaria del navegador. */
export const fechaCorta = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
};

/** Suma días a una fecha ISO y la devuelve como 'DD/MM/AAAA'. */
export const fechaMas = (iso, dias) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''));
  if (!m) return '';
  const f = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + dias);
  return `${String(f.getDate()).padStart(2, '0')}/${String(f.getMonth() + 1).padStart(2, '0')}/${f.getFullYear()}`;
};

export const MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO',
  'AGOSTO', 'SETIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];

/** Número con dos decimales y separador de miles; vacío si es cero (picture @Z de FoxPro). */
export const z = (valor, decimales = 2) => {
  const n = Number(valor) || 0;
  return Math.abs(n) < 0.005 ? '' : n.toLocaleString('es-PE', {
    minimumFractionDigits: decimales, maximumFractionDigits: decimales,
  });
};

/** Número con dos decimales, siempre visible (aunque sea 0.00). */
export const num = (valor, decimales = 2) => (Number(valor) || 0)
  .toLocaleString('es-PE', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });

/**
 * Reparte las filas de un listado en páginas, como hace FoxPro al imprimir la banda de detalle.
 * Todas las medidas van en pulgadas.
 * @returns {Array<{inicio:number, desde:number, hasta:number, resumen:boolean}>}
 */
export function paginar({ altoUtil, inicioPrimera, inicioResto, altoFila, total, altoResumen = 0 }) {
  const paginas = [];
  let desde = 0;
  do {
    const inicio = paginas.length === 0 ? inicioPrimera : inicioResto;
    const caben = Math.max(1, Math.floor((altoUtil - inicio) / altoFila));
    const hasta = Math.min(total, desde + caben);
    const sobra = altoUtil - (inicio + (hasta - desde) * altoFila);
    paginas.push({ inicio, desde, hasta, resumen: hasta >= total && sobra >= altoResumen });
    desde = hasta;
  } while (desde < total);
  if (altoResumen > 0 && !paginas[paginas.length - 1].resumen) {
    paginas.push({ inicio: inicioResto, desde: total, hasta: total, resumen: true });
  }
  return paginas;
}
