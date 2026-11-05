/**
 * Recibo de egreso de caja (calco de salidas.FRX de FoxPro), en una ventana aparte que se imprime sola.
 *
 * Lo usan Egreso de Caja y Anulación de Recibos: antes la plantilla vivía en el hook de Egreso de Caja y Anulación
 * mandaba los egresos al reimpresor de cobros, que solo busca recibos de cobro y respondía «no encontrado». Un egreso
 * anulado lleva la marca ANULADO y una copia la marca REIMPRESIÓN, igual que el recibo de cobro: una copia o un egreso
 * sin efecto no pueden pasar por el original.
 */

const normalizeDate = (value) => {
  if (!value) return '';
  if (typeof value === 'string' && value.includes('T')) return value.split('T')[0];
  return String(value).slice(0, 10);
};

/** AAAA-MM-DD → DD/MM/AAAA (sin pasar por Date: con la fecha sola salía el día anterior en Lima). */
export const formatDateForReceipt = (value) => {
  const date = normalizeDate(value);
  const [year, month, day] = date.split('-');
  if (!year || !month || !day) return date;
  return `${day}/${month}/${year}`;
};

const capitaliseFirst = (value) => {
  const text = String(value ?? '').trim();
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

const convertIntegerToWords = (value) => {
  const units = ['Cero', 'Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve'];
  const specials = ['Diez', 'Once', 'Doce', 'Trece', 'Catorce', 'Quince', 'Dieciseis', 'Diecisiete', 'Dieciocho', 'Diecinueve'];
  const twenties = ['Veinte', 'Veintiuno', 'Veintidos', 'Veintitres', 'Veinticuatro', 'Veinticinco', 'Veintiseis', 'Veintisiete', 'Veintiocho', 'Veintinueve'];
  // El índice es la decena: tens[3] = treinta. Estaba corrido y 150 se imprimía «Ciento Sesenta».
  const tens = ['', 'Diez', 'Veinte', 'Treinta', 'Cuarenta', 'Cincuenta', 'Sesenta', 'Setenta', 'Ochenta', 'Noventa'];
  const hundreds = ['','Ciento', 'Doscientos', 'Trescientos', 'Cuatrocientos', 'Quinientos', 'Seiscientos', 'Setecientos', 'Ochocientos', 'Novecientos'];

  const number = Math.max(0, Math.trunc(Number(value) || 0));
  if (number < 10) return units[number];
  if (number < 20) return specials[number - 10];
  if (number < 30) return twenties[number - 20];
  if (number < 100) {
    const ten = Math.trunc(number / 10);
    const unit = number % 10;
    return unit === 0 ? tens[ten] : `${tens[ten]} y ${units[unit]}`;
  }
  if (number === 100) return 'Cien';
  if (number < 1000) {
    const hundred = Math.trunc(number / 100);
    const rest = number % 100;
    return rest === 0 ? hundreds[hundred] : `${hundreds[hundred]} ${convertIntegerToWords(rest)}`;
  }
  if (number < 2000) {
    const rest = number % 1000;
    return rest === 0 ? 'Mil' : `Mil ${convertIntegerToWords(rest)}`;
  }
  if (number < 1000000) {
    const thousands = Math.trunc(number / 1000);
    const rest = number % 1000;
    const thousandsText = thousands === 1 ? 'Mil' : `${convertIntegerToWords(thousands)} Mil`;
    return rest === 0 ? thousandsText : `${thousandsText} ${convertIntegerToWords(rest)}`;
  }
  return String(number);
};

export const amountToWords = (value, currency) => {
  // En céntimos enteros, como el monto impreso al lado (toFixed(2)): 10,999 salía «Diez y 100/100» (B-19 del CODIGO 123).
  const totalCents = Math.round(Number((Number(value) || 0).toFixed(2)) * 100);
  const integerPart = Math.trunc(totalCents / 100);
  const cents = totalCents % 100;
  const currencyLabel = String(currency ?? '').trim().toUpperCase() === 'DOLARES' ? 'Dólares Americanos' : 'Soles';
  return `${convertIntegerToWords(integerPart)} y ${String(cents).padStart(2, '0')}/100 ${currencyLabel}`;
};

const escapeHtml = (value) => {
  const text = String(value ?? '');
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
};

const esMonedaDolares = (value) => String(value ?? '').trim().toUpperCase().includes('DOL');

/**
 * El egreso tal como lo devuelve GET /api/egreso-caja/recibo/{recibo}, en la forma que imprime el recibo. Cada importe
 * está en la columna de su moneda (los egresos en dólares antiguos quedaron en MontoS: se toma la que tenga dato).
 */
export const egresoParaImprimir = (dto) => {
  const dolares = esMonedaDolares(dto?.moneda);
  const monto = dolares
    ? (Number(dto?.montoD ?? 0) || Number(dto?.montoS ?? 0))
    : (Number(dto?.montoS ?? 0) || Number(dto?.montoD ?? 0));
  return {
    recibo: dto?.recibo ?? '',
    fecha: normalizeDate(dto?.fecha),
    nombre: dto?.afiliado ?? '',
    dni: dto?.dni ?? '',
    concepto: dto?.concepto ?? '',
    obs: dto?.obs ?? '',
    monto,
    moneda: dolares ? 'DOLARES' : 'SOLES',
    anulado: dto?.estado === false,
    fechaAnu: dto?.fechaAnu ? normalizeDate(dto.fechaAnu) : '',
  };
};

/**
 * Abre la ventana del recibo y la manda a imprimir.
 *
 * @param {{recibo:string, fecha:string, nombre?:string, dni?:string, concepto?:string, obs?:string, monto:number|string,
 *          moneda:'SOLES'|'DOLARES', anulado?:boolean, fechaAnu?:string}} egreso
 * @param {{galeria?:string, reimpresion?:boolean}} [opciones]
 * @returns {boolean} false si el navegador bloqueó la ventana.
 */
export const imprimirReciboEgreso = (egreso, { galeria, reimpresion = false } = {}) => {
  const printWindow = window.open('', '_blank', 'width=900,height=700');
  if (!printWindow) return false;

  const receiptDate = formatDateForReceipt(egreso.fecha);
  const amount = Number.parseFloat(egreso.monto || 0) || 0;
  const dolares = esMonedaDolares(egreso.moneda);
  const amountLabel = dolares ? 'US$' : 'S/.';
  const amountWords = amountToWords(amount, dolares ? 'DOLARES' : 'SOLES');
  const safeGaleria = escapeHtml(String(galeria || 'Galería Exportadores').toUpperCase());
  const safeRecibo = escapeHtml(egreso.recibo || '');
  const safeName = escapeHtml(capitaliseFirst(egreso.nombre));
  const safeConcepto = escapeHtml(egreso.concepto || '');
  const safeObs = escapeHtml(egreso.obs || '');
  const safeDni = escapeHtml(egreso.dni || '');
  const marcas = [
    egreso.anulado
      ? `<span class="marca anulado">ANULADO${egreso.fechaAnu ? ` EL ${escapeHtml(formatDateForReceipt(egreso.fechaAnu))}` : ''}</span>`
      : '',
    reimpresion ? '<span class="marca">REIMPRESIÓN</span>' : '',
  ].filter(Boolean).join('');

  printWindow.document.write(`
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Recibo de Egreso ${safeRecibo}</title>
          <style>
            @page { size: A4; margin: 12mm; }
            body { font-family: Arial, Helvetica, sans-serif; color: #000; margin: 0; }
            .sheet { position: relative; width: 100%; border: 1px solid #222; min-height: 245px; box-sizing: border-box; padding: 12px 16px 16px; }
            .header-title { text-align: center; font-size: 24px; font-weight: 700; letter-spacing: 0.5px; margin: 0 0 8px; }
            .marcas { display: flex; gap: 8px; justify-content: flex-end; margin: -4px 0 6px; }
            .marca { border: 1px solid #000; font-weight: 700; font-size: 12px; padding: 1px 8px; }
            .marca.anulado { border: 2px solid #b00; color: #b00; font-size: 14px; letter-spacing: 1px; }
            .sello { position: absolute; top: 44%; left: 50%; transform: translate(-50%, -50%) rotate(-14deg); border: 4px solid rgba(176,0,0,.45);
                     color: rgba(176,0,0,.45); font-size: 54px; font-weight: 700; letter-spacing: 8px; padding: 2px 22px; pointer-events: none; }
            .top-row { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 10px; margin-bottom: 12px; }
            .box { border: 1px solid #222; min-height: 34px; display: flex; align-items: center; justify-content: space-between; padding: 4px 10px; font-size: 14px; font-weight: 700; }
            .box.right { justify-content: space-between; max-width: 185px; margin-left: auto; }
            .center-title { text-align: center; font-size: 18px; font-weight: 700; }
            .line { display: flex; align-items: baseline; gap: 8px; font-size: 15px; margin: 6px 0; }
            .line .label { min-width: 132px; text-align: right; font-weight: 700; }
            .line .value { flex: 1; border-bottom: 1px solid transparent; padding-bottom: 1px; }
            .signature-row { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-top: 26px; align-items: end; }
            .sig-block { text-align: center; }
            .sig-line { border-top: 1px solid #222; height: 1px; margin: 0 18px 6px; }
            .sig-name { font-size: 13px; margin-top: 6px; }
            .sig-doc { font-size: 13px; font-weight: 700; }
          </style>
        </head>
        <body>
          <div class="sheet">
            <div class="header-title">${safeGaleria}</div>
            ${marcas ? `<div class="marcas">${marcas}</div>` : ''}
            ${egreso.anulado ? '<div class="sello">ANULADO</div>' : ''}
            <div class="top-row">
              <div class="box"><span>Recibo N°:</span><span>${safeRecibo}</span></div>
              <div class="center-title">RECIBO DE EGRESO</div>
              <div class="box right"><span>${amountLabel}</span><span>${amount.toFixed(2)}</span></div>
            </div>
            <div class="line"><span class="label">Nombre y Apellido :</span><span class="value">${safeName}</span></div>
            <div class="line"><span class="label">La suma de :</span><span class="value">${amountWords}</span></div>
            <div class="line"><span class="label">Por Concepto :</span><span class="value">${safeConcepto}</span></div>
            <div class="line"><span class="label">Obs. :</span><span class="value">${safeObs}</span></div>
            <div class="line"><span class="label">Fecha :</span><span class="value">Lima, ${receiptDate}</span></div>
            <div class="signature-row">
              <div class="sig-block">
                <div style="text-align:left;font-weight:700;margin-left:34px;">V°B°</div>
                <div class="sig-line"></div>
              </div>
              <div class="sig-block">
                <div class="sig-line"></div>
                <div class="sig-name">${safeName}</div>
                <div class="sig-doc">DNI : ${safeDni}</div>
              </div>
            </div>
          </div>
          <script>
            window.onload = () => { window.focus(); window.print(); };
          </script>
        </body>
      </html>
    `);
  printWindow.document.close();
  return true;
};
