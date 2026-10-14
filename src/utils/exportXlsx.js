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

function parseNum(v) {
  const s = String(v ?? '').trim();
  if (!s || /[a-zA-Z]/.test(s)) return null;
  const n = parseFloat(s);
  return isFinite(n) ? n : null;
}

function isNumericCol(col, rows) {
  const vals = rows.map(r => col.value(r)).filter(v => v != null && v !== '');
  return vals.length > 0 && vals.every(v => parseNum(v) !== null);
}

function enc(r, c) {
  return XLSX.utils.encode_cell({ r, c });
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
 */
export function exportXlsx(columns, rows, filename, opts = {}) {
  const { title, sheetName = 'Datos', totalsLastRow = false, textColumns = [] } = opts;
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
        numFmt: parsed !== null ? '#,##0.00' : null,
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

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, filename.replace(/\.csv$/i, '.xlsx'));
}
