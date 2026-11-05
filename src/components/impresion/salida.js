import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { CSS_HOJA, PAPEL } from './hoja';

/** Documento completo listo para imprimir: una hoja por página. */
export function htmlDocumento(doc) {
  const papel = PAPEL[doc.orientacion] ?? PAPEL.vertical;
  const hojas = doc.hojas.length ? doc.hojas : ['<div class="obj" style="top:20mm;left:20mm">No hay nada para imprimir.</div>'];
  return `<!doctype html><html><head><meta charset="utf-8"/><title>${doc.titulo ?? 'Reporte'}</title>
<style>
  @page { size: ${doc.orientacion === 'horizontal' ? 'A4 landscape' : 'A4 portrait'}; margin: 0; }
  html, body { margin: 0; padding: 0; background: #fff; }
  ${CSS_HOJA}
  .hoja { width: ${papel.ancho}mm; height: ${papel.alto}mm; page-break-after: always; break-after: page; }
  .hoja:last-child { page-break-after: auto; break-after: auto; }
  @media print { .hoja { box-shadow: none; } }
</style></head><body>${hojas.map((h) => `<div class="hoja">${h}</div>`).join('')}</body></html>`;
}

/**
 * Imprime el documento en un iframe oculto: no lo bloquea el navegador como a las ventanas
 * emergentes y el texto sale vectorial (no una imagen), que es como salía de FoxPro.
 */
export function imprimirDocumento(doc) {
  const marco = document.createElement('iframe');
  marco.setAttribute('aria-hidden', 'true');
  marco.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  document.body.appendChild(marco);
  const ventana = marco.contentWindow;
  ventana.document.open();
  ventana.document.write(htmlDocumento(doc));
  ventana.document.close();

  const lanzar = () => {
    ventana.focus();
    ventana.print();
    setTimeout(() => marco.remove(), 1000);
  };
  if (ventana.document.readyState === 'complete') setTimeout(lanzar, 60);
  else ventana.onload = () => setTimeout(lanzar, 60);
  return true;
}

/** Nombre de archivo sin caracteres raros. */
const limpiar = (nombre) => String(nombre || 'reporte')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^\w\-. ]+/g, ' ').trim().replace(/\s+/g, '_');

/**
 * PDF con una página por hoja. Las hojas se pintan fuera de la pantalla a tamaño real y se
 * capturan de una en una, así un reporte de cientos de avisos no llena la memoria del
 * navegador ni obliga a tener todas las hojas montadas en la pantalla.
 * @param {(hecho:number, total:number) => void} [avance]
 */
export async function descargarPdf(doc, avance) {
  const papel = PAPEL[doc.orientacion] ?? PAPEL.vertical;
  const horizontal = doc.orientacion === 'horizontal';
  const pdf = new jsPDF({ orientation: horizontal ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });

  const caja = document.createElement('div');
  caja.style.cssText = 'position:fixed;left:-10000px;top:0;background:#fff;z-index:-1';
  const estilo = document.createElement('style');
  estilo.textContent = CSS_HOJA;
  caja.appendChild(estilo);
  document.body.appendChild(caja);

  const hoja = document.createElement('div');
  hoja.className = 'hoja';
  hoja.style.cssText = `width:${papel.ancho}mm;height:${papel.alto}mm`;
  caja.appendChild(hoja);

  try {
    for (let i = 0; i < doc.hojas.length; i += 1) {
      hoja.innerHTML = doc.hojas[i];
      const lienzo = await html2canvas(hoja, { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false });
      if (i > 0) pdf.addPage('a4', horizontal ? 'landscape' : 'portrait');
      pdf.addImage(lienzo.toDataURL('image/jpeg', 0.94), 'JPEG', 0, 0, papel.ancho, papel.alto);
      avance?.(i + 1, doc.hojas.length);
    }
    pdf.save(`${limpiar(doc.archivo ?? doc.titulo)}.pdf`);
  } finally {
    caja.remove();
  }
}

/**
 * PDF de un reporte que ya está en pantalla (la vista previa genérica): se captura el nodo y se
 * reparte en páginas A4 del alto que corresponda, sin cortar el contenido a lo ancho.
 */
export async function descargarPdfNodo(nodo, titulo, horizontal = false) {
  const papel = horizontal ? PAPEL.horizontal : PAPEL.vertical;
  const margen = 8;
  const escala = 2;
  // En la copia que se captura, la tabla se despliega entera: en pantalla vive en una caja de
  // 60vh con barra de desplazamiento y html2canvas recorta lo que no se ve (el PDF traía solo las
  // primeras filas). De paso se anota dónde termina cada fila para no cortar ninguna entre páginas.
  let finesDeFila = [];
  const lienzo = await html2canvas(nodo, {
    scale: escala, useCORS: true, backgroundColor: '#ffffff', logging: false,
    onclone: (_doc, copia) => {
      // El PDF lleva lo mismo que la hoja impresa: la tabla de impresión (si la pantalla trae otra).
      if (copia.querySelector('.print-only')) {
        copia.querySelectorAll('.screen-only').forEach((el) => { el.style.display = 'none'; });
        copia.querySelectorAll('.print-only').forEach((el) => { el.style.display = 'block'; });
      }
      copia.querySelectorAll('.print-table-wrapper, .print-only').forEach((caja) => {
        caja.style.maxHeight = 'none';
        caja.style.overflow = 'visible';
      });
      const arriba = copia.getBoundingClientRect().top;
      finesDeFila = [...copia.querySelectorAll('tr')]
        .map((fila) => fila.getBoundingClientRect())
        .filter((r) => r.height > 0)
        .map((r) => Math.round((r.bottom - arriba) * escala))
        .sort((a, b) => a - b);
    },
  });
  const pdf = new jsPDF({ orientation: horizontal ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });
  const anchoUtil = papel.ancho - margen * 2;
  const altoUtil = papel.alto - margen * 2 - 4; // 4 mm para el número de página
  const pxPorMm = lienzo.width / anchoUtil;
  const altoTira = Math.floor(altoUtil * pxPorMm);

  // Tiras del alto de una hoja, cortadas al final de la última fila que entra entera.
  const tiras = [];
  for (let y = 0; y < lienzo.height;) {
    let fin = Math.min(y + altoTira, lienzo.height);
    if (fin < lienzo.height) {
      const corte = finesDeFila.filter((f) => f > y + altoTira * 0.5 && f <= y + altoTira).pop();
      if (corte) fin = corte;
    }
    tiras.push([y, fin]);
    y = fin;
  }

  tiras.forEach(([y, fin], pagina) => {
    const alto = fin - y;
    const trozo = document.createElement('canvas');
    trozo.width = lienzo.width;
    trozo.height = alto;
    trozo.getContext('2d').drawImage(lienzo, 0, y, lienzo.width, alto, 0, 0, lienzo.width, alto);
    if (pagina > 0) pdf.addPage('a4', horizontal ? 'landscape' : 'portrait');
    pdf.addImage(trozo.toDataURL('image/jpeg', 0.94), 'JPEG', margen, margen, anchoUtil, alto / pxPorMm);
    pdf.setFontSize(8);
    pdf.setTextColor(90);
    pdf.text(`Pág. ${pagina + 1} de ${tiras.length}`, papel.ancho - margen, papel.alto - margen / 2, { align: 'right' });
  });
  pdf.save(`${limpiar(titulo)}.pdf`);
}
