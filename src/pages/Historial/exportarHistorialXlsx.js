import { exportXlsxHojas } from '../../utils/exportXlsx';
import { esDolares, formatDate } from '../../utils/formatters';

/**
 * P-04 (10/12/2026): el Historial de una persona o de una tienda en Excel, una hoja por pestaña (Contratos, Cobros,
 * Cuotas, Descuentos, Memorándums, Por año). Lleva lo mismo que se ve en la ficha, sin filtros: todo lo que hay.
 */
const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

const num = (v) => (v === null || v === undefined || v === '' ? '' : Number(v) || 0);
const fecha = (v) => (v ? formatDate(v) : '');
const moneda = (m) => (esDolares(m) ? 'US$' : 'S/');
const periodo = (mes, anno) => (mes && anno ? `${MESES[Number(mes) - 1] || mes} ${anno}` : anno || '');
const siNo = (v) => (v ? 'Sí' : 'No');

export function exportarHistorialXlsx(tipo, datos) {
  const persona = tipo === 'persona';
  const quien = persona ? (datos.nombre || '').trim() : `Tienda ${datos.codigo || ''}`.trim();
  const titulo = (hoja) => `Historial de ${quien} — ${hoja}`;
  const lugar = (x) => (persona ? x.tienda || '' : x.reg ? `Reg. ${x.reg}` : '');
  const etiquetaLugar = persona ? 'Tienda' : 'Contrato';

  const hojas = [
    {
      nombre: 'Contratos',
      title: titulo('Contratos'),
      textColumns: [0, 1],
      rows: datos.contratos || [],
      columns: [
        { label: persona ? 'Tienda' : 'Inquilino', value: (c) => (persona ? c.tienda : c.inquilino) || '' },
        { label: 'Reg.', value: (c) => c.reg ?? '' },
        { label: 'Estado', value: (c) => c.estado || '' },
        { label: 'Desde', value: (c) => fecha(c.inicio) },
        { label: 'Hasta', value: (c) => fecha(c.fin) },
        { label: 'Meses', value: (c) => num(c.meses) },
        { label: 'Moneda', value: (c) => moneda(c.moneda) },
        { label: 'Alquiler mensual', value: (c) => num(c.pagoMensual) },
        { label: 'Cobrado S/', value: (c) => num(c.cobradoSoles) },
        { label: 'Cobrado US$', value: (c) => num(c.cobradoDolares) },
        { label: 'Pendiente S/', value: (c) => num(c.pendienteSoles) },
        { label: 'Pendiente US$', value: (c) => num(c.pendienteDolares) },
        { label: 'Anulado el', value: (c) => fecha(c.anuladoEl) },
        { label: 'Motivo de la anulación', value: (c) => c.motivoAnulacion || '' },
      ],
    },
    {
      nombre: 'Cobros',
      title: titulo('Cobros'),
      textColumns: [1, 2],
      rows: datos.recibos || [],
      columns: [
        { label: 'Fecha', value: (r) => fecha(r.fecha) },
        { label: 'Recibo', value: (r) => r.numero || '' },
        { label: etiquetaLugar, value: lugar },
        { label: 'Concepto', value: (r) => r.concepto || r.grupo || '' },
        { label: 'Moneda', value: (r) => moneda(r.moneda) },
        { label: 'Importe', value: (r) => num(r.monto) },
        { label: 'Cobrado por', value: (r) => r.cajero || '' },
        { label: 'Estado', value: (r) => (r.anulado ? 'ANULADO' : 'Válido') },
        { label: 'Anulado el', value: (r) => fecha(r.anuladoEl || r.fechaAnulacion) },
        { label: 'Anulado por', value: (r) => r.anuladoPor || '' },
        { label: 'Motivo', value: (r) => r.motivoAnulacion || '' },
      ],
    },
    {
      nombre: 'Cuotas',
      title: titulo('Cuotas'),
      textColumns: [1],
      rows: datos.cuotas || [],
      columns: [
        { label: 'Período', value: (c) => periodo(c.mes, c.anno) },
        { label: etiquetaLugar, value: lugar },
        { label: 'Concepto', value: (c) => c.grupo || '' },
        { label: 'Vence', value: (c) => fecha(c.vence) },
        { label: 'Moneda', value: (c) => moneda(c.moneda) },
        { label: 'Importe', value: (c) => num(c.importe) },
        { label: 'A cuenta', value: (c) => num(c.pagado) },
        { label: 'Descuento', value: (c) => num(c.descontado) },
        { label: 'Saldo', value: (c) => num(c.saldo) },
        { label: 'Estado', value: (c) => c.estado || '' },
        { label: 'Vencida', value: (c) => siNo(c.vencida) },
      ],
    },
    {
      nombre: 'Descuentos',
      title: titulo('Descuentos'),
      textColumns: [0],
      rows: datos.descuentos || [],
      columns: [
        { label: etiquetaLugar, value: lugar },
        { label: 'Inicio del contrato', value: (d) => fecha(d.fechaInicio) },
        { label: 'Período', value: (d) => periodo(d.mes, d.anno) },
        { label: 'Mantenimiento', value: (d) => num(d.descuentoMantenimiento) },
        { label: 'Arbitrios', value: (d) => num(d.descuentoArbitrios) },
        { label: 'Total', value: (d) => num(d.total) },
        { label: 'Vigente', value: (d) => siNo(d.vigente) },
        { label: 'Aplicado', value: (d) => (d.aplicado ? fecha(d.fechaAplicacion) || 'Sí' : 'No') },
        { label: 'Usuario', value: (d) => d.usuario || '' },
      ],
    },
    {
      nombre: 'Memorándums',
      title: titulo('Memorándums'),
      textColumns: [0],
      rows: datos.memorandums || [],
      columns: [
        { label: 'Memorándum', value: (m) => m.numero ?? '' },
        { label: 'Tipo', value: (m) => m.tipo || '' },
        { label: 'Fecha', value: (m) => fecha(m.fecha) },
        { label: 'Período', value: (m) => m.periodo || '' },
        { label: 'Tiendas', value: (m) => (Array.isArray(m.tiendas) ? m.tiendas.join(', ') : m.tiendas || '') },
        { label: 'Reclamó S/', value: (m) => num(m.totalSoles) },
        { label: 'Reclamó US$', value: (m) => num(m.totalDolares) },
      ],
    },
    {
      nombre: 'Por año',
      title: titulo('Cobrado por año'),
      integerColumns: [0, 1],
      rows: datos.porAnno || [],
      columns: [
        { label: 'Año', value: (a) => a.anno ?? '' },
        { label: 'Recibos', value: (a) => num(a.recibos) },
        { label: 'Cobrado en soles', value: (a) => num(a.soles) },
        { label: 'Cobrado en dólares', value: (a) => num(a.dolares) },
      ],
    },
  ];

  const archivo = `Historial ${quien}`.replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim();
  exportXlsxHojas(hojas, `${archivo}.xlsx`);
}
