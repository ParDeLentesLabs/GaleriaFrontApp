import { Fragment, useState, useEffect, useRef, useContext } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { AuthContext } from '../../../../../context/AuthContext';
import cobranzasService from '../../../../../api/services/cobranzasService';
import utilService from '../../../../../api/services/utilService';
import { formatNumber } from '../../../../../utils/formatters';

const fmt2 = (n) => formatNumber(n, 2);

const fmtFecha = (iso) => {
  if (!iso) return '';
  const d = typeof iso === 'string' ? iso.split('T')[0] : String(iso);
  const [y, m, day] = d.split('-');
  return `${day}/${m}/${y}`;
};

const fmtHora = (iso) => {
  if (!iso) return new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  try {
    return new Date(iso).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  } catch { return ''; }
};

const num = (v) => Number(v) || 0;

const MESES_CORTOS = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

/**
 * Ancho útil de una hoja A4 a 96 dpi: 210 mm menos 12 mm de margen a cada lado.
 * Los recibos se maquetan a este ancho para que la impresión y el PDF ocupen la
 * hoja completa; antes se dibujaban a 480 px y quedaba media hoja en blanco.
 */
const HOJA = 703;

// ── Estilos inline para los recibos (html2canvas necesita inline styles) ──────
const S = {
  wrap: {
    fontFamily: 'Arial, Helvetica, sans-serif',
    fontSize: '9.5pt',
    color: '#000',
    backgroundColor: '#fff',
    border: '1.5px solid #000',
    padding: '12px 14px',
    width: HOJA,
    boxSizing: 'border-box',
  },
  headerTable: { width: '100%', borderCollapse: 'collapse', borderBottom: '1.5px solid #000', marginBottom: 8, paddingBottom: 4 },
  galariaName: { fontWeight: 'bold', fontSize: '19pt', letterSpacing: 0.3, lineHeight: 1.1 },
  ciBox: { border: '1.5px solid #000', textAlign: 'center', padding: '4px 14px', verticalAlign: 'top', width: 210 },
  ciLabel: { fontWeight: 'bold', fontSize: '8.5pt', letterSpacing: 0.3 },
  ciNum: { fontWeight: 'bold', fontSize: '16pt', letterSpacing: 1.5, lineHeight: 1.2 },
  ciConcepto: { fontWeight: 'bold', fontSize: '10pt' },
  label: { fontWeight: 'bold', fontSize: '9pt', color: '#000', minWidth: 96, whiteSpace: 'nowrap', padding: '1px 0' },
  sectionHeader: { display: 'flex', borderTop: '1.5px solid #000', borderBottom: '1px solid #000', marginTop: 8 },
  colDesc: { flex: 1, fontWeight: 'bold', fontSize: '9pt', padding: '3px 0', borderRight: '1px solid #000', letterSpacing: 0.3 },
  colMonto: { width: 130, fontWeight: 'bold', fontSize: '9pt', padding: '3px 6px', textAlign: 'right', letterSpacing: 0.3 },
  contentRow: { display: 'flex' },
  descContent: { flex: 1, fontSize: '9pt', padding: '5px 6px 5px 0', borderRight: '1px solid #000', minHeight: 62 },
  montoContent: { width: 130, fontSize: '10pt', fontWeight: 'bold', padding: '5px 6px', textAlign: 'right' },
  footer: { display: 'flex', borderTop: '1.5px solid #000', marginTop: 0, paddingTop: 4, fontSize: '9pt' },
  histTable: { width: '100%', borderCollapse: 'collapse', marginTop: 7, fontSize: '8.5pt' },
  histTh: { border: '1px solid #000', padding: '3px 6px', textAlign: 'center', fontWeight: 'bold', backgroundColor: '#e9e9e9' },
  histTd: { border: '1px solid #bbb', padding: '2px 6px', textAlign: 'right' },
  histTdL: { border: '1px solid #bbb', padding: '2px 6px', textAlign: 'left' },
  seccion: { fontWeight: 'bold', fontSize: '8.5pt', letterSpacing: 0.4, marginTop: 9, marginBottom: 1, color: '#000' },
};

/** Etiqueta del documento: mantenimiento se entrega como recibo, alquiler como control interno. */
const tituloDocumento = (grupo) =>
  String(grupo || '').toUpperCase().startsWith('MANT') ? 'RECIBO N° :' : 'CONTROL INTERNO';

const esMantenimiento = (grupo) => String(grupo || '').toUpperCase().startsWith('MANT');

/** Reimpresión y anulado se ven en los dos recuadros: una copia no puede pasar por el original. */
function Marcas({ recibo }) {
  if (!recibo.reimpresion && !recibo.anulado) return null;
  return (
    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginBottom: 4 }}>
      {recibo.anulado && (
        <span style={{ border: '2px solid #b00', color: '#b00', fontWeight: 'bold', padding: '1px 8px', letterSpacing: 1 }}>
          ANULADO{recibo.fechaAnulacion ? ` EL ${fmtFecha(recibo.fechaAnulacion)}` : ''}
        </span>
      )}
      {recibo.reimpresion && (
        <span style={{ border: '1px solid #000', fontWeight: 'bold', padding: '1px 8px', fontSize: '8.5pt' }}>REIMPRESIÓN</span>
      )}
    </div>
  );
}

/** Identificación del inquilino: RUC si lo tiene, si no el DNI (igual que el talonario). */
const identificacion = (recibo) =>
  recibo.ruc ? { etiqueta: 'RUC', valor: recibo.ruc } : { etiqueta: 'DNI', valor: recibo.dni || '' };

// ── Bloque de descripción, común a los dos recuadros ────────────────────────
function Descripcion({ recibo, letras, simbolo }) {
  const grupo = recibo.grupo || 'ALQUILERES';
  return (
    <div style={S.contentRow}>
      <div style={S.descContent}>
        <div style={{ fontWeight: 'bold', marginBottom: 3 }}>PAGO RECIBIDO {grupo}</div>
        {esMantenimiento(grupo) && (
          <>
            {recibo.lecturaHasta && <div style={{ fontSize: '8.5pt', marginBottom: 2 }}>Lectura Hasta : {fmtFecha(recibo.lecturaHasta)}</div>}
            {recibo.periodo && <div style={{ fontSize: '8.5pt', marginBottom: 2 }}>Periodo : {recibo.periodo}</div>}
          </>
        )}
        {/* P-03: lo que pagó, cuota por cuota (mes, concepto e importe), en las dos copias. */}
        {Array.isArray(recibo.detalle) && recibo.detalle.length > 0 && (
          <table style={{ borderCollapse: 'collapse', fontSize: '8.5pt', margin: '2px 0 3px' }}>
            <tbody>
              {recibo.detalle.map((d, i) => (
                <tr key={i}>
                  <td style={{ paddingRight: 10 }}>{d.mes && d.anno ? `${MESES_CORTOS[d.mes - 1]} ${d.anno}` : '—'}</td>
                  <td style={{ paddingRight: 10 }}>{d.concepto}</td>
                  <td style={{ textAlign: 'right' }}>{fmt2(d.monto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {(recibo.fInicio || recibo.fFinal) && (
          <div style={{ fontSize: '8.5pt', marginBottom: 2 }}>
            Fecha de Contrato : {fmtFecha(recibo.fInicio)} - {fmtFecha(recibo.fFinal)}
          </div>
        )}
        {letras && <div style={{ fontSize: '8.5pt', marginBottom: 2 }}>Son : {letras}</div>}
        <div style={{ fontSize: '8.5pt' }}>Obs.: {recibo.obs || ''}</div>
        {recibo.nota && <div style={{ fontSize: '8.5pt' }}>Nota : {recibo.nota}</div>}
      </div>
      <div style={S.montoContent}>
        {simbolo} {fmt2(recibo.monto)}
        {/* P-03: como FoxPro, CANCELADO cuando el cobro deja el concepto sin deuda. */}
        {recibo.cancelado === true && (
          <div style={{ marginTop: 6, border: '1.5px solid #000', padding: '1px 4px', textAlign: 'center', fontSize: '9pt', letterSpacing: 1 }}>CANCELADO</div>
        )}
      </div>
    </div>
  );
}

// ── Recibo Interno (talonario para la galería) ─────────────────────────────
function ReciboInterno({ recibo, galeria, usuario, letras }) {
  const hora = fmtHora(recibo.fecha);
  const simbolo = recibo.moneda === 'DOLARES' ? 'US$.' : 'S/.';
  const grupo = recibo.grupo || 'ALQUILERES';
  const ident = identificacion(recibo);

  return (
    <div style={S.wrap}>
      <Marcas recibo={recibo} />
      <table style={S.headerTable}>
        <tbody>
          <tr>
            <td style={{ verticalAlign: 'top', paddingRight: 10 }}>
              <div style={S.galariaName}>{galeria}</div>
            </td>
            <td style={S.ciBox}>
              <div style={S.ciLabel}>{tituloDocumento(grupo)}</div>
              <div style={S.ciNum}>{recibo.numero}</div>
              <div style={S.ciConcepto}>{grupo}</div>
            </td>
          </tr>
        </tbody>
      </table>

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9pt' }}>
        <tbody>
          {recibo.tienda && (
            <tr>
              <td style={S.label}>Tienda :</td>
              <td>{recibo.tienda}{recibo.piso ? ` - ${recibo.piso}` : ''}</td>
            </tr>
          )}
          {recibo.inquilino && (
            <tr>
              <td style={S.label}>Nombre :</td>
              <td style={{ fontWeight: 'bold' }}>{recibo.inquilino}</td>
            </tr>
          )}
          <tr>
            <td style={S.label}>{ident.etiqueta} :</td>
            <td>{ident.valor}</td>
          </tr>
          <tr>
            <td style={S.label}>Rep. Legal :</td>
            <td>{recibo.repLegal || ''}</td>
          </tr>
          <tr>
            <td style={S.label}>Concepto :</td>
            <td style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{grupo}</span>
              <span style={{ fontSize: '9pt' }}>Fecha Emision : {fmtFecha(recibo.fecha)}</span>
            </td>
          </tr>
        </tbody>
      </table>

      <div style={S.sectionHeader}>
        <div style={S.colDesc}>DESCRIPCION</div>
        <div style={S.colMonto}>MONTO</div>
      </div>
      <Descripcion recibo={recibo} letras={letras} simbolo={simbolo} />

      <div style={S.footer}>
        <div style={{ flex: 1 }}>
          <div>Usuario : {usuario}</div>
          <div>Hora : {hora}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontWeight: 'bold', fontSize: '10pt' }}>{simbolo} {fmt2(recibo.monto)}</div>
          <div style={{ fontWeight: 'bold', fontSize: '10pt' }}>{tituloDocumento(grupo).replace(' N° :', '')}</div>
        </div>
      </div>
    </div>
  );
}


/** Etiqueta del mes que cubre una cuota (Set 2026). */
const periodoCuota = (c) => {
  if (c?.mes && c?.anno) return `${MESES_CORTOS[c.mes - 1]} ${c.anno}`;
  const base = c?.fInicio || c?.fecha;
  if (!base) return '—';
  const d = new Date(base);
  return isNaN(d) ? '—' : `${MESES_CORTOS[d.getMonth()]} ${d.getFullYear()}`;
};

// ── Recibo Cliente (con historial de pagos) ────────────────────────────────
function ReciboCliente({ recibo, galeria, usuario, letras, historial, cuotas = [] }) {
  const hora = fmtHora(recibo.fecha);
  const simbolo = recibo.moneda === 'DOLARES' ? 'US$.' : 'S/.';
  const grupo = recibo.grupo || 'ALQUILERES';
  const mant = esMantenimiento(grupo);
  const ident = identificacion(recibo);

  const cobros = historial
    .filter(h => h.recibo && num(h.monto) > 0)
    .sort((a, b) =>
      (new Date(a.fecha) - new Date(b.fecha)) || ((a.movimientoId ?? 0) - (b.movimientoId ?? 0))
    );

  const totalCuotas = cuotas.reduce((sum, c) => sum + num(c.monto), 0);

  // El contrato manda: el total es plazo x pago mensual, igual que en el talonario.
  // Si se toma la suma de cuotas, un contrato de 3 meses a 600 imprimía 3,600 junto a
  // "Meses 3" y la fila se contradecía sola. En mantenimiento no hay pago mensual
  // pactado: el talonario muestra la deuda total acumulada.
  const totalContrato = mant
    ? totalCuotas
    : (recibo.nMeses && recibo.pagoMensual ? num(recibo.nMeses) * num(recibo.pagoMensual) : totalCuotas);

  // Saldo corrido: cada recibo descuenta del total del contrato.
  const cobrosConSaldo = cobros.reduce((acc, c) => {
    const previo = acc.length ? acc[acc.length - 1].saldoDisplay : (totalContrato ?? 0);
    acc.push({ ...c, saldoDisplay: Math.max(0, previo - num(c.monto)) });
    return acc;
  }, []);

  const monedaLabel = recibo.moneda === 'DOLARES' ? 'DOLARES' : 'SOLES';
  const saldoFinal = cobrosConSaldo.length
    ? cobrosConSaldo[cobrosConSaldo.length - 1].saldoDisplay
    : (totalContrato ?? 0);

  return (
    <div style={S.wrap}>
      <Marcas recibo={recibo} />
      {/* Cabecera compacta 2 columnas */}
      <table style={{ ...S.headerTable, marginBottom: 6 }}>
        <tbody>
          <tr>
            <td style={{ verticalAlign: 'top', paddingRight: 10, width: '56%' }}>
              <div style={S.galariaName}>{galeria}</div>
              {recibo.tienda && <div style={{ fontSize: '9pt' }}>Tienda : {recibo.tienda}{recibo.piso ? ` - ${recibo.piso}` : ''}</div>}
              {recibo.inquilino && <div style={{ fontWeight: 'bold', fontSize: '9pt' }}>Nombre : {recibo.inquilino}</div>}
              <div style={{ fontSize: '9pt' }}>Rep. Legal : {recibo.repLegal || ''}</div>
            </td>
            <td style={{ verticalAlign: 'top', fontSize: '9pt' }}>
              <div style={{ border: '1.5px solid #000', padding: '3px 8px', marginBottom: 3, textAlign: 'center' }}>
                <span style={{ fontWeight: 'bold' }}>CONTROL INTERNO N°: </span>
                <span style={{ fontWeight: 'bold', fontSize: '11pt', letterSpacing: 1 }}>{recibo.numero}</span>
              </div>
              <div>Fecha Emision : {fmtFecha(recibo.fecha)}</div>
              <div>{ident.etiqueta} : {ident.valor}</div>
              <div>Concepto : {grupo}</div>
            </td>
          </tr>
        </tbody>
      </table>

      <div style={S.sectionHeader}>
        <div style={S.colDesc}>DESCRIPCION</div>
        <div style={S.colMonto}>MONTO</div>
      </div>
      <Descripcion recibo={recibo} letras={letras} simbolo={simbolo} />

      <div style={{ ...S.footer, borderBottom: '1.5px solid #000', paddingBottom: 4 }}>
        <div style={{ flex: 1 }}>Usuario : {usuario} &nbsp;&nbsp; Hora : {hora}</div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontWeight: 'bold' }}>CONTROL INTERNO</span> &nbsp;
          <span style={{ fontWeight: 'bold' }}>{simbolo} {fmt2(recibo.monto)}</span>
        </div>
      </div>

      {/* Contrato: lo que el inquilino firmó */}
      {(recibo.nMeses || recibo.fInicio) && (
        <>
          <div style={S.seccion}>CONTRATO</div>
          <table style={{ ...S.histTable, marginTop: 0 }}>
            <thead>
              <tr>
                <th style={S.histTh}>Inicio</th>
                <th style={S.histTh}>Final</th>
                <th style={S.histTh}>Meses</th>
                {mant
                  ? <th style={S.histTh}>Deuda total Mantenimiento</th>
                  : <>
                      <th style={S.histTh}>Pago x Mes</th>
                      <th style={S.histTh}>Total</th>
                    </>}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={S.histTdL}>{fmtFecha(recibo.fInicio)}</td>
                <td style={S.histTdL}>{fmtFecha(recibo.fFinal)}</td>
                <td style={{ ...S.histTd, textAlign: 'center' }}>{recibo.nMeses ?? ''}</td>
                {mant
                  ? <td style={{ ...S.histTd, fontWeight: 'bold' }}>{fmt2(totalContrato)}</td>
                  : <>
                      <td style={S.histTd}>{recibo.pagoMensual != null ? fmt2(recibo.pagoMensual) : ''}</td>
                      <td style={{ ...S.histTd, fontWeight: 'bold' }}>{fmt2(totalContrato)}</td>
                    </>}
              </tr>
            </tbody>
          </table>
        </>
      )}

      {/* Historial de recibos del contrato */}
      {cobrosConSaldo.length > 0 && (
        <>
          <div style={S.seccion}>PAGOS DEL CONTRATO</div>
          <table style={{ ...S.histTable, marginTop: 0 }}>
            <thead>
              <tr>
                <th style={{ ...S.histTh, width: '25%' }}>Fecha Pago</th>
                <th style={{ ...S.histTh, width: '25%' }}>Recibo</th>
                <th style={{ ...S.histTh, width: '25%' }}>Monto</th>
                <th style={{ ...S.histTh, width: '25%' }}>Saldo</th>
              </tr>
            </thead>
            <tbody>
              {cobrosConSaldo.map((c, i) => {
                const esEste = c.recibo && recibo.numero && c.recibo === recibo.numero;
                return (
                  <tr key={i} style={i % 2 ? { backgroundColor: '#fafafa' } : undefined}>
                    <td style={{ ...S.histTdL, fontWeight: esEste ? 'bold' : 'normal' }}>{fmtFecha(c.fecha)}</td>
                    <td style={{ ...S.histTdL, fontWeight: esEste ? 'bold' : 'normal' }}>{c.recibo || '—'}</td>
                    <td style={{ ...S.histTd, fontWeight: esEste ? 'bold' : 'normal' }}>{fmt2(c.monto)}</td>
                    <td style={{ ...S.histTd, fontWeight: esEste ? 'bold' : 'normal' }}>{fmt2(c.saldoDisplay)}</td>
                  </tr>
                );
              })}
              <tr>
                <td style={{ ...S.histTdL, fontWeight: 'bold' }}>{monedaLabel}</td>
                <td style={S.histTdL}>{fmtFecha(recibo.fecha)}</td>
                <td style={{ ...S.histTd, fontWeight: 'bold' }}>0.00</td>
                <td style={{ ...S.histTd, fontWeight: 'bold' }}>{fmt2(saldoFinal)}</td>
              </tr>
            </tbody>
          </table>
        </>
      )}

      {/* Detalle por cuota con cada pago: una cuota de 1,000 cobrada en dos veces
          se imprime como 500 y 500 con su fecha y recibo, no como un solo 1,000. */}
      {cuotas.length > 0 && (
        <>
          <div style={S.seccion}>DETALLE POR CUOTA</div>
          <table style={{ ...S.histTable, marginTop: 0 }}>
            <thead>
              <tr>
                <th style={{ ...S.histTh, width: '32%' }}>Cuota / pagos</th>
                <th style={{ ...S.histTh, width: '17%' }}>Recibo</th>
                <th style={{ ...S.histTh, width: '17%' }}>Importe</th>
                <th style={{ ...S.histTh, width: '17%' }}>Pagado</th>
                <th style={{ ...S.histTh, width: '17%' }}>Saldo</th>
              </tr>
            </thead>
            <tbody>
              {cuotas.map((c, i) => {
                const pagos = Array.isArray(c.pagos) ? c.pagos : [];
                const estado = c.cancelada ? 'CANCELADA' : c.esParcial ? 'PARCIAL' : 'PENDIENTE';
                return (
                  <Fragment key={c.movimientoId ?? i}>
                    <tr style={{ backgroundColor: '#f2f2f2' }}>
                      <td style={{ ...S.histTdL, fontWeight: 'bold' }}>
                        {periodoCuota(c)}
                        <span style={{ fontWeight: 'normal', fontSize: '7.5pt', marginLeft: 5 }}>({estado})</span>
                      </td>
                      <td style={S.histTdL} />
                      <td style={{ ...S.histTd, fontWeight: 'bold' }}>{fmt2(c.monto)}</td>
                      <td style={{ ...S.histTd, fontWeight: 'bold' }}>{fmt2(c.pagado)}</td>
                      <td style={{ ...S.histTd, fontWeight: 'bold' }}>{fmt2(c.saldo)}</td>
                    </tr>
                    {pagos.map((pg, j) => {
                      const esEste = pg.recibo && recibo.numero && pg.recibo === recibo.numero;
                      return (
                        <tr key={`${c.movimientoId}-${j}`}>
                          <td style={{ ...S.histTdL, paddingLeft: 18, fontWeight: esEste ? 'bold' : 'normal' }}>
                            {esEste ? '▸ ' : ''}{fmtFecha(pg.fecha)}
                          </td>
                          <td style={{ ...S.histTdL, fontWeight: esEste ? 'bold' : 'normal' }}>{pg.recibo || '—'}</td>
                          <td style={S.histTd} />
                          <td style={{ ...S.histTd, fontWeight: esEste ? 'bold' : 'normal' }}>{fmt2(pg.monto)}</td>
                          <td style={S.histTd} />
                        </tr>
                      );
                    })}
                    {pagos.length === 0 && (
                      <tr>
                        <td style={{ ...S.histTdL, paddingLeft: 18, fontStyle: 'italic', color: '#555' }}>sin pagos</td>
                        <td style={S.histTdL} />
                        <td style={S.histTd} />
                        <td style={S.histTd} />
                        <td style={S.histTd} />
                      </tr>
                    )}
                  </Fragment>
                );
              })}
              <tr>
                <td style={{ ...S.histTdL, fontWeight: 'bold' }}>TOTAL</td>
                <td style={S.histTdL} />
                <td style={{ ...S.histTd, fontWeight: 'bold' }}>{fmt2(totalCuotas)}</td>
                <td style={{ ...S.histTd, fontWeight: 'bold' }}>
                  {fmt2(cuotas.reduce((sum, c) => sum + num(c.pagado), 0))}
                </td>
                <td style={{ ...S.histTd, fontWeight: 'bold' }}>
                  {fmt2(cuotas.reduce((sum, c) => sum + num(c.saldo), 0))}
                </td>
              </tr>
            </tbody>
          </table>
        </>
      )}

      {/* Pie de página */}
      <div style={{ marginTop: 6, paddingTop: 3, borderTop: '1px solid #000', fontSize: '8pt', display: 'flex', justifyContent: 'space-between' }}>
        <span>REG.: {recibo.reg ?? ''}</span>
        <span>{fmtFecha(recibo.fecha)}</span>
        <span>{hora}</span>
        <span>Pag.: 1</span>
      </div>
    </div>
  );
}

/**
 * Las cuotas como estaban cuando se emitió el recibo: solo cuentan los pagos aplicados hasta ese
 * momento. Sin la fecha del pago (recibos antiguos) se muestran como están hoy.
 */
function cuotasHasta(cuotas, fechaPago) {
  if (!fechaPago) return cuotas;
  const limite = new Date(fechaPago).getTime();
  if (Number.isNaN(limite)) return cuotas;
  return cuotas.map((c) => {
    const pagos = (Array.isArray(c.pagos) ? c.pagos : []).filter((pg) => new Date(pg.fecha).getTime() <= limite);
    const pagado = pagos.reduce((s, pg) => s + num(pg.monto), 0);
    const saldo = Math.max(0, num(c.monto) - pagado);
    return { ...c, pagos, pagado, saldo, cancelada: saldo <= 0.005, esParcial: pagado > 0.005 && saldo > 0.005 };
  });
}

// ── Modal principal ────────────────────────────────────────────────────────
export default function ModalReciboCobranza({ show, onClose, recibo }) {
  const authCtx = useContext(AuthContext);
  const galeria =
    authCtx?.selectedGaleria?.nombreComercial ||
    authCtx?.selectedGaleria?.razonSocial ||
    authCtx?.user?.empresa?.nombreComercial ||
    authCtx?.user?.empresa?.razonSocial ||
    'Galería';
  const usuario =
    authCtx?.user?.nombre ||
    authCtx?.user?.username ||
    authCtx?.user?.email?.split('@')[0] ||
    'Usuario';

  const [letras, setLetras] = useState('');
  const [historial, setHistorial] = useState([]);
  const [cuotas, setCuotas] = useState([]);
  // Período y lectura del recibo de mantenimiento recién cobrado: salen de las cuotas que pagó.
  const [complemento, setComplemento] = useState(null);
  const [loadingHist, setLoadingHist] = useState(false);
  const [loadingImg, setLoadingImg] = useState({ completo: false, cliente: false });
  const [printError, setPrintError] = useState('');

  const refInterno = useRef(null);
  const refCliente = useRef(null);

  useEffect(() => {
    if (!show || !recibo?.numero || recibo.reimpresion) return;
    let activo = true;
    // El recibo recién grabado: lo que solo sabe la API (período, lectura, nota, CANCELADO y el detalle por cuota, P-03).
    cobranzasService.getReciboImpresion(recibo.numero)
      .then((lista) => {
        const r = (Array.isArray(lista) ? lista : []).find((x) => x.numero === recibo.numero);
        if (activo && r) {
          setComplemento({
            numero: recibo.numero, periodo: r.periodo, lecturaHasta: r.lecturaHasta,
            nota: r.nota, cancelado: r.cancelado, saldoQueda: r.saldoQueda, detalle: r.detalle,
          });
        }
      })
      .catch(() => {});
    return () => { activo = false; };
  }, [show, recibo]);

  // Monto en letras
  useEffect(() => {
    if (!show || !recibo?.monto) { setLetras(''); return; }
    const moneda = recibo.moneda === 'DOLARES' ? 'USD' : 'S/.';
    utilService.numeroALetras(recibo.monto, moneda).then(setLetras).catch(() => setLetras(''));
  }, [show, recibo]);

  // Historial de pagos del contrato: recibos válidos de la tienda (mismo grupo y Reg).
  // No se usa el estado de cuenta porque filtra por DNI y excluye contratos CANCELADOS,
  // con lo que el último recibo (el que cancela) salía sin historial.
  useEffect(() => {
    if (!show || !recibo?.tienda) { setHistorial([]); return; }
    setLoadingHist(true);
    cobranzasService
      .getHistorial({ tienda: recibo.tienda, grupo: recibo.grupo || 'ALQUILER' })
      .then(data => {
        const lista = Array.isArray(data) ? data : [];
        const regNum = recibo.reg ? Number(recibo.reg) : null;
        setHistorial(lista.filter(h =>
          h.estado !== false &&
          h.recibo &&
          (regNum == null || h.reg == null || Number(h.reg) === regNum) &&
          // Reimpresión: los recibos posteriores no estaban cuando se emitió.
          (!recibo.reimpresion || !recibo.movimientoId || !h.movimientoId || h.movimientoId <= recibo.movimientoId)
        ));
      })
      .catch(() => setHistorial([]))
      .finally(() => setLoadingHist(false));
  }, [show, recibo]);

  // Cuotas del contrato con su saldo: es lo que permite mostrar los pagos parciales
  useEffect(() => {
    if (!show || !recibo?.tienda) { setCuotas([]); return; }
    cobranzasService
      .getCuotas(recibo.tienda, recibo.reg ?? null, recibo.grupo || 'ALQUILER')
      .then(data => setCuotas(Array.isArray(data) ? data : []))
      .catch(() => setCuotas([]));
  }, [show, recibo?.tienda, recibo?.reg, recibo?.grupo]);

  // Escala 1.6: suficiente para que el texto salga nítido sin inflar el archivo.
  const capturar = (el) => html2canvas(el, { scale: 1.6, useCORS: true, backgroundColor: '#ffffff', logging: false });

  /**
   * PDF en A4 con el mismo formato que el talonario FoxPro: recuadro CONTROL INTERNO
   * arriba y copia para el cliente (con historial) abajo, los dos en la misma hoja.
   * Si el historial crece tanto que no entra, se reduce todo por igual en lugar de
   * partirlo en dos páginas con media hoja en blanco.
   */
  const handleDescargar = async (tipo) => {
    if (!refInterno.current || !refCliente.current) return;
    setLoadingImg(prev => ({ ...prev, [tipo]: true }));
    try {
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 34;
      const anchoUtil = pageW - margin * 2;
      const altoUtil = pageH - margin * 2;
      const separacion = 16;

      const bloques = tipo === 'cliente' ? [refCliente.current] : [refInterno.current, refCliente.current];
      const canvases = [];
      for (const el of bloques) canvases.push(await capturar(el));

      const alturas = canvases.map(c => (c.height / c.width) * anchoUtil);
      const altoTotal = alturas.reduce((a, b) => a + b, 0) + separacion * (canvases.length - 1);
      const escala = altoTotal > altoUtil ? altoUtil / altoTotal : 1;

      const imgW = anchoUtil * escala;
      const x = (pageW - imgW) / 2;
      let y = margin;
      canvases.forEach((canvas, i) => {
        const imgH = alturas[i] * escala;
        // JPEG en vez de PNG: el recibo es texto sobre blanco y el PNG de html2canvas
        // pesaba varios MB, demasiado para enviarlo por correo o archivarlo.
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', x, y, imgW, imgH);
        y += imgH + separacion * escala;
      });

      pdf.save(`recibo_${recibo.numero}${tipo === 'cliente' ? '_cliente' : ''}.pdf`);
    } catch {
      setPrintError('Error al generar el PDF. Intente de nuevo.');
    } finally {
      setLoadingImg(prev => ({ ...prev, [tipo]: false }));
    }
  };

  /**
   * Impresión con el mismo formato que el talonario FoxPro: recuadro CONTROL INTERNO
   * arriba y copia para el cliente (con historial) abajo, separados por una línea de corte.
   * Se reutiliza el HTML ya renderizado (estilos inline) para que impresión, PDF y
   * vista previa sean idénticos.
   */
  const handlePrint = () => {
    setPrintError('');
    const win = window.open('', '_blank', 'width=900,height=1000');
    if (!win) {
      setPrintError('El navegador bloqueó la ventana emergente.');
      return;
    }
    const interno = refInterno.current?.innerHTML ?? '';
    const cliente = refCliente.current?.innerHTML ?? '';
    win.document.write(`<!doctype html><html><head><meta charset="utf-8"/>
<title>Recibo ${recibo.numero}</title>
<style>
  @page { size: A4 portrait; margin: 12mm; }
  body { font-family: Arial, Helvetica, sans-serif; margin: 0; background: #fff; }
  .hoja { width: ${HOJA}px; margin: 0 auto; }
  .corte { border-top: 1px dashed #999; margin: 16px 0; }
  @media print { .hoja { width: 100%; } }
</style></head><body>
<div class="hoja">${interno}<div class="corte"></div>${cliente}</div>
<script>
  // Igual que el PDF: si el control interno y la copia del cliente (con su historial) no entran en
  // una hoja A4, se reduce todo por igual en vez de partir la copia del cliente entre dos hojas.
  window.onload = () => {
    const hoja = document.querySelector('.hoja');
    const util = (297 - 24) * 96 / 25.4 - 6;
    if (hoja && hoja.scrollHeight > util) hoja.style.zoom = String(Math.max(0.45, util / hoja.scrollHeight));
    window.print();
  };
</script></body></html>`);
    win.document.close();
  };

  if (!show || !recibo) return null;

  const reciboVisto = complemento?.numero === recibo.numero
    ? {
        ...recibo,
        periodo: recibo.periodo || complemento.periodo,
        lecturaHasta: recibo.lecturaHasta || complemento.lecturaHasta,
        nota: recibo.nota || complemento.nota,
        cancelado: recibo.cancelado ?? complemento.cancelado,
        saldoQueda: recibo.saldoQueda ?? complemento.saldoQueda,
        detalle: recibo.detalle || complemento.detalle,
      }
    : recibo;
  // La reimpresión lleva el usuario que cobró, no el que reimprime.
  const props = { recibo: reciboVisto, galeria, usuario: recibo.usuarioEmisor || usuario, letras };
  const cuotasVistas = recibo.reimpresion ? cuotasHasta(cuotas, recibo.fechaPago) : cuotas;

  return (
    <>
      {/* Recibos off-screen para captura con html2canvas */}
      <div style={{ position: 'fixed', left: -9999, top: 0, zIndex: -1 }}>
        <div ref={refInterno}>
          <ReciboInterno {...props} />
        </div>
      </div>
      <div style={{ position: 'fixed', left: -9999, top: 0, zIndex: -1 }}>
        <div ref={refCliente}>
          <ReciboCliente {...props} historial={historial} cuotas={cuotasVistas} />
        </div>
      </div>

      {/* Modal */}
      <div
        className="modal show d-block"
        tabIndex="-1"
        style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
      >
        <div className="modal-dialog modal-xl" style={{ maxWidth: 820 }}>
          <div className="modal-content">
            {/* Toolbar */}
            <div className="modal-header py-2">
              <h6 className="modal-title">
                <i className="bi bi-receipt me-2" />
                Recibo {recibo.numero}
                {recibo.reimpresion && <span className="badge bg-secondary ms-2">Reimpresión</span>}
                {recibo.anulado && <span className="badge bg-danger ms-2">Anulado</span>}
              </h6>
              <div className="d-flex gap-2 align-items-center flex-wrap">
                <button
                  className="btn btn-primary btn-sm d-flex align-items-center gap-1"
                  onClick={() => handleDescargar('completo')}
                  disabled={loadingImg.completo || loadingHist}
                  title="PDF con los dos recuadros en una hoja A4: control interno y copia para el cliente"
                >
                  {(loadingImg.completo || loadingHist)
                    ? <span className="spinner-border spinner-border-sm" />
                    : <i className="bi bi-file-earmark-pdf" />}
                  <span>PDF</span>
                </button>
                <button
                  className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1"
                  onClick={() => handleDescargar('cliente')}
                  disabled={loadingImg.cliente || loadingHist}
                  title="PDF solo con la copia para el cliente (con historial de pagos)"
                >
                  {loadingImg.cliente
                    ? <span className="spinner-border spinner-border-sm" />
                    : <i className="bi bi-person" />}
                  <span>Solo cliente</span>
                </button>
                <button
                  className="btn btn-success btn-sm d-flex align-items-center gap-1"
                  onClick={handlePrint}
                  disabled={loadingHist}
                  title="Imprimir los dos recuadros (interno arriba, cliente abajo)"
                >
                  <i className="bi bi-printer" /><span>Imprimir</span>
                </button>
                <button className="btn btn-outline-secondary btn-sm" onClick={onClose}>
                  <i className="bi bi-x" />
                </button>
              </div>
            </div>

            {/* Vista previa */}
            <div className="modal-body p-3" style={{ maxHeight: '78vh', overflowY: 'auto' }}>
              {printError && (
                <div className="alert alert-warning alert-dismissible py-2 mb-3">
                  <i className="bi bi-exclamation-triangle-fill me-1" />{printError}
                  <button type="button" className="btn-close" onClick={() => setPrintError('')} />
                </div>
              )}
              {/* Vista previa en el mismo orden que la impresión: interno arriba, cliente abajo.
                  Se reduce al ancho del modal sin deformar, para ver la hoja A4 completa. */}
              <div className="d-flex flex-column align-items-center gap-3">
                <div className="small text-muted"><i className="bi bi-building me-1" />Control interno (para la galería)</div>
                <div style={{ transform: 'scale(0.98)', transformOrigin: 'top center' }}>
                  <ReciboInterno {...props} />
                </div>
                <div className="small text-muted">
                  <i className="bi bi-person me-1" />Copia para el cliente (con historial)
                  {loadingHist && <span className="spinner-border spinner-border-sm ms-2" />}
                </div>
                <div style={{ transform: 'scale(0.98)', transformOrigin: 'top center' }}>
                  <ReciboCliente {...props} historial={historial} cuotas={cuotasVistas} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
