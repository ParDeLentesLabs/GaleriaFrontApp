import XLSX from 'xlsx-js-style';

// ─── Palette ─────────────────────────────────────────────────────────────────
const C = {
  hdrBg:  '1A2340', hdrFg: 'FFFFFF',  // dark navy header
  titBg:  '1E40AF', titFg: 'FFFFFF',  // blue title bar
  altBg:  'EEF2FF',                   // alternating row
  evenBg: 'FFFFFF',
  totBg:  'D1D5DB', totFg: '111827',  // totals row
  bd:     'D1D5DB',                   // border
};

const side  = () => ({ style: 'thin', color: { rgb: C.bd } });
const bords = () => ({ top: side(), bottom: side(), left: side(), right: side() });

function mkCell(v, { bold = false, bg = C.evenBg, fg = '374151', align = 'left', numFmt = null, sz = 9 } = {}) {
  const isNum = typeof v === 'number';
  return {
    v,
    t: isNum ? 'n' : 's',
    ...(numFmt ? { z: numFmt } : {}),
    s: {
      font: { bold, sz, color: { rgb: fg }, name: 'Calibri' },
      fill: { fgColor: { rgb: bg }, patternType: 'solid' },
      alignment: { horizontal: align, vertical: 'center', wrapText: false },
      border: bords(),
    },
  };
}

// Solo es número lo que es un número: entero o decimal, con o sin comas de miles. Con parseFloat «02/09/2026» salía como 2 y «05:23» como 5,
// y toda columna de fechas u horas se exportaba como el número del día o de la hora.
const NUMERO = /^-?\d+(\.\d+)?$/;
const NUMERO_CON_MILES = /^-?\d{1,3}(,\d{3})+(\.\d+)?$/;

function parseNum(v) {
  const s = String(v ?? '').trim();
  if (NUMERO.test(s)) return parseFloat(s);
  if (NUMERO_CON_MILES.test(s)) return parseFloat(s.replace(/,/g, ''));
  return null;
}

function isNumericCol(col, rows) {
  const vals = rows.map(r => col.value(r)).filter(v => v != null && v !== '');
  return vals.length > 0 && vals.every(v => parseNum(v) !== null);
}

function enc(r, c) {
  return XLSX.utils.encode_cell({ r, c });
}

/** Arma una hoja con estilo (título opcional, encabezado oscuro, filas alternadas y columnas numéricas a la derecha). */
function construirHoja(columns, rows, opts = {}) {
  const { title, totalsLastRow = false, textColumns = [], integerColumns = [] } = opts;
  const nc      = columns.length;
  const numCols = new Set(
    columns.map((c, i) => (!textColumns.includes(i) && isNumericCol(c, rows)) ? i : -1).filter(i => i >= 0)
  );
  const ws     = {};
  const merges = [];
  let   rIdx   = 0;

  // ── Title row ───────────────────────────────────────────────────────────────
  if (title) {
    ws[enc(rIdx, 0)] = mkCell(title, { bold: true, bg: C.titBg, fg: C.titFg, align: 'center', sz: 12 });
    for (let c = 1; c < nc; c++) ws[enc(rIdx, c)] = mkCell('', { bg: C.titBg, fg: C.titFg });
    merges.push({ s: { r: rIdx, c: 0 }, e: { r: rIdx, c: nc - 1 } });
    rIdx++;
  }

  // ── Header row ──────────────────────────────────────────────────────────────
  columns.forEach((col, ci) => {
    ws[enc(rIdx, ci)] = mkCell(col.label, { bold: true, bg: C.hdrBg, fg: C.hdrFg, align: 'center', sz: 10 });
  });
  rIdx++;

  // ── Data rows ───────────────────────────────────────────────────────────────
  rows.forEach((row, ri) => {
    const isAlt = ri % 2 === 1;
    const isTot = totalsLastRow && ri === rows.length - 1;
    const bg    = isTot ? C.totBg : isAlt ? C.altBg : C.evenBg;

    columns.forEach((col, ci) => {
      const raw    = col.value(row);
      const isNum  = numCols.has(ci);
      const parsed = isNum ? parseNum(raw) : null;
      const v      = parsed !== null ? parsed : (raw ?? '');

      ws[enc(rIdx, ci)] = mkCell(v, {
        bold:   isTot,
        bg,
        fg:     isTot ? C.totFg : '374151',
        align:  parsed !== null ? 'right' : 'left',
        numFmt: parsed !== null ? (integerColumns.includes(ci) ? '#,##0' : '#,##0.00') : null,
      });
    });
    rIdx++;
  });

  // ── Sheet metadata ──────────────────────────────────────────────────────────
  ws['!ref']    = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: rIdx - 1, c: nc - 1 } });
  if (merges.length) ws['!merges'] = merges;

  ws['!cols'] = columns.map(col => {
    const maxLen = Math.max(
      col.label.length,
      ...rows.map(r => String(col.value(r) ?? '').length)
    );
    return { wch: Math.min(Math.max(maxLen + 2, 10), 50) };
  });

  return ws;
}

/**
 * Drop-in replacement for exportCsv.
 * Accepts the same { label, value } columns array and outputs a styled .xlsx.
 *
 * opts:
 *   title       — merged title row above headers (string)
 *   sheetName   — worksheet tab name (default 'Datos')
 *   totalsLastRow — make the last data row bold + gray (default false)
 *   textColumns — índices de columnas que van siempre como texto (códigos como «003» o «1101» no deben salir como número)
 *   integerColumns — índices de columnas numéricas que se muestran sin decimales (cantidades de recibos, de cuotas…)
 */
export function exportXlsx(columns, rows, filename, opts = {}) {
  const { sheetName = 'Datos' } = opts;
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, construirHoja(columns, rows, opts), sheetName);
  XLSX.writeFile(wb, filename.replace(/\.csv$/i, '.xlsx'));
}

// Excel no admite en el nombre de una hoja \ / ? * [ ] : ni más de 31 caracteres.
const nombreDeHoja = (nombre, usados) => {
  const base = String(nombre || 'Hoja').replace(/[\\/?*[\]:]/g, ' ').trim().slice(0, 31) || 'Hoja';
  let candidato = base;
  for (let i = 2; usados.has(candidato.toLowerCase()); i += 1) {
    candidato = `${base.slice(0, 31 - String(i).length - 1)} ${i}`;
  }
  usados.add(candidato.toLowerCase());
  return candidato;
};

/**
 * Un libro con varias hojas. hojas = [{ nombre, columns, rows, title?, totalsLastRow?, textColumns?, integerColumns? }]; cada hoja se arma
 * igual que en exportXlsx. Las hojas sin filas se omiten (Excel las deja vacías y confunde).
 */
export function exportXlsxHojas(hojas, filename) {
  const wb = XLSX.utils.book_new();
  const usados = new Set();
  hojas.filter((h) => Array.isArray(h.rows) && h.rows.length > 0).forEach((h) => {
    XLSX.utils.book_append_sheet(wb, construirHoja(h.columns, h.rows, h), nombreDeHoja(h.nombre, usados));
  });
  if (!wb.SheetNames.length) return;
  XLSX.writeFile(wb, filename.replace(/\.csv$/i, '.xlsx'));
}
