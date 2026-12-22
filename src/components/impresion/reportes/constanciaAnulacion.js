import { campo, documento, esc } from '../hoja';

/**
 * Constancia de anulación de un recibo de cobro (pedido del 05/11/2026, hecho el 10/12/2026): una hoja A4 que se saca al
 * anular y se puede volver a sacar desde Anulación de Recibos o desde «Ver anulados» de la Cobranza. Lleva el recibo, el
 * contrato, el inquilino, el importe, los meses que pagaba, cuándo se cobró; cuándo, quién y por qué se anuló; qué deuda
 * volvió a quedar pendiente; y las firmas de la administración y del inquilino.
 *
 * @param {object} a - el anulado (GET /api/cobranzas/anulados): recibo, grupo, reg, fecha, fechaAnulacion, anuladoEl,
 *                     anuladoPor, motivo, moneda, monto, cajero, periodo, cuotasReabiertas
 * @param {object|null} resumen - GET /api/cobranzas/recibo/{recibo}/anulacion: inquilino, tienda y las cuotas del recibo
 * @param {object} ctx - { galeria, usuario }
 */
const fecha = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '—';
};
const hora = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false });
};
const dinero = (moneda, n) => `${/^(D|US)/i.test(String(moneda ?? '')) ? 'US$' : 'S/'} ${(Number(n) || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function documentoConstanciaAnulacion(a, resumen, ctx = {}) {
  const tienda = resumen?.tienda || a.tienda || '';
  const cuotas = (resumen?.cuotas ?? []).filter((c) => Number(c.aplicado) > 0);
  const filaDato = (etiqueta, valor) => `<tr><td style="padding:1.2mm 3mm 1.2mm 0;font-weight:700;white-space:nowrap;vertical-align:top">${esc(etiqueta)}</td><td style="padding:1.2mm 0">${valor}</td></tr>`;

  const tablaCuotas = cuotas.length
    ? `<table style="width:100%;border-collapse:collapse;font-size:9.5pt;margin-top:2mm">
        <thead><tr>
          <th style="border:0.2mm solid #000;padding:1mm 2mm;text-align:left">Cuota (período)</th>
          <th style="border:0.2mm solid #000;padding:1mm 2mm;text-align:right">Importe de la cuota</th>
          <th style="border:0.2mm solid #000;padding:1mm 2mm;text-align:right">Lo que pagaba este recibo</th>
          <th style="border:0.2mm solid #000;padding:1mm 2mm;text-align:right">Otros pagos de la cuota</th>
        </tr></thead>
        <tbody>${cuotas.map((c) => `<tr>
          <td style="border:0.2mm solid #000;padding:1mm 2mm">${esc(c.periodo || '—')}</td>
          <td style="border:0.2mm solid #000;padding:1mm 2mm;text-align:right">${esc(dinero(c.moneda, c.importe))}</td>
          <td style="border:0.2mm solid #000;padding:1mm 2mm;text-align:right">${esc(dinero(c.moneda, c.aplicado))}</td>
          <td style="border:0.2mm solid #000;padding:1mm 2mm;text-align:right">${esc(dinero(c.moneda, c.otrosPagos))}</td>
        </tr>`).join('')}</tbody>
      </table>
      <div style="font-size:9pt;margin-top:1.5mm">Al anular el recibo, lo que pagaba de cada cuota volvió a quedar pendiente de cobro.</div>`
    : `<div style="font-size:9.5pt">${a.cuotasReabiertas
      ? `${esc(a.cuotasReabiertas)} cuota(s) volvieron a quedar pendientes${a.periodo ? ` (${esc(a.periodo)})` : ''}.`
      : 'El recibo no tenía cuotas aplicadas: no cambió la deuda por cuotas.'}</div>`;

  const cuerpo = `
    <div style="font-size:10.5pt;line-height:1.3">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:0.4mm solid #000;padding-bottom:2mm">
        <div><div style="font-size:15pt;font-weight:700">${esc(ctx.galeria || '')}</div>
          <div style="font-size:9pt">Emitida por ${esc(ctx.usuario || '')} el ${esc(new Date().toLocaleString('es-PE', { hour12: false }))}</div></div>
        <div style="border:0.4mm solid #000;padding:2mm 4mm;text-align:center">
          <div style="font-weight:700;font-size:12pt">CONSTANCIA DE ANULACIÓN</div>
          <div style="font-size:13pt;font-weight:700;letter-spacing:1px">${esc(a.recibo)}</div>
        </div>
      </div>

      <div style="font-weight:700;margin:4mm 0 1mm">El recibo anulado</div>
      <table style="border-collapse:collapse;font-size:10pt">
        ${filaDato('Recibo:', esc(a.recibo))}
        ${filaDato('Concepto:', esc(a.concepto || a.grupo || ''))}
        ${filaDato('Tienda / contrato:', `${esc(tienda)}${a.reg ? ` · Reg. ${esc(a.reg)}` : ''}`)}
        ${filaDato('Inquilino:', esc(resumen?.inquilino || ''))}
        ${filaDato('Importe:', esc(dinero(a.moneda, a.monto)))}
        ${filaDato('Meses que pagaba:', esc(a.periodo || '—'))}
        ${filaDato('Cobrado el:', `${esc(fecha(a.fecha))}${a.cajero ? ` por ${esc(a.cajero)}` : ''}`)}
      </table>

      <div style="font-weight:700;margin:4mm 0 1mm">La anulación</div>
      <table style="border-collapse:collapse;font-size:10pt">
        ${filaDato('Anulado el:', `${esc(fecha(a.fechaAnulacion || a.anuladoEl))} ${esc(hora(a.anuladoEl))}`)}
        ${filaDato('Anulado por:', esc(a.anuladoPor || '—'))}
        ${filaDato('Motivo:', esc(a.motivo || '—'))}
      </table>

      <div style="font-weight:700;margin:4mm 0 1mm">Qué deuda volvió a quedar pendiente</div>
      ${tablaCuotas}

      <div style="display:flex;justify-content:space-around;margin-top:28mm;font-size:9.5pt;text-align:center">
        <div style="width:65mm;border-top:0.3mm solid #000;padding-top:1.5mm">LA ADMINISTRACIÓN</div>
        <div style="width:65mm;border-top:0.3mm solid #000;padding-top:1.5mm">EL INQUILINO</div>
      </div>
    </div>`;

  return documento({
    titulo: `Constancia de anulación ${a.recibo}`,
    archivo: `constancia_anulacion_${String(a.recibo || '').replace(/\W+/g, '_')}`,
    orientacion: 'vertical',
    hojas: [campo(cuerpo, { v: 0.35, h: 0.45, an: 7.4, f: 'arial', t: 10.5, parrafo: true })],
  });
}
