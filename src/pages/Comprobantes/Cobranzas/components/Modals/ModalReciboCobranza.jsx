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

// ── Estilos inline para los recibos (html2canvas necesita inline styles) ──────
const S = {
  wrap: {
    fontFamily: 'Arial, Helvetica, sans-serif',
    fontSize: '9pt',
    color: '#000',
    backgroundColor: '#fff',
    border: '1.5px solid #000',
    padding: '8px 10px',
    width: 480,
    boxSizing: 'border-box',
  },
  headerTable: { width: '100%', borderCollapse: 'collapse', borderBottom: '1px solid #666', marginBottom: 5 },
  galariaName: { fontWeight: 'bold', fontSize: '14pt', letterSpacing: 0.5 },
  ciBox: { border: '1px solid #000', textAlign: 'center', padding: '2px 8px', verticalAlign: 'top' },
  ciLabel: { fontWeight: 'bold', fontSize: '7.5pt' },
  ciNum: { fontWeight: 'bold', fontSize: '12pt', letterSpacing: 1 },
  ciConcepto: { fontWeight: 'bold', fontSize: '9pt' },
  row: { display: 'flex', gap: 6 },
  label: { fontWeight: 'bold', fontSize: '8pt', color: '#333', minWidth: 80 },
  value: { fontSize: '8.5pt' },
  sectionHeader: { display: 'flex', borderTop: '1px solid #000', borderBottom: '1px solid #000', marginTop: 5, marginBottom: 0 },
  colDesc: { flex: 1, fontWeight: 'bold', fontSize: '8pt', padding: '2px 0', borderRight: '1px solid #666' },
  colMonto: { width: 90, fontWeight: 'bold', fontSize: '8pt', padding: '2px 4px', textAlign: 'right' },
  contentRow: { display: 'flex', borderBottom: '1px solid #eee' },
  descContent: { flex: 1, fontSize: '8.5pt', padding: '3px 0', borderRight: '1px solid #666', paddingRight: 4 },
  montoContent: { width: 90, fontSize: '8.5pt', fontWeight: 'bold', padding: '3px 4px', textAlign: 'right' },
  footer: { display: 'flex', borderTop: '1px solid #000', marginTop: 3, paddingTop: 3, fontSize: '8pt' },
  histTable: { width: '100%', borderCollapse: 'collapse', marginTop: 5, fontSize: '8pt' },
  histTh: { border: '1px solid #666', padding: '2px 4px', textAlign: 'center', fontWeight: 'bold', backgroundColor: '#f5f5f5' },
  histTd: { border: '1px solid #ccc', padding: '2px 4px', textAlign: 'right' },
  histTdL: { border: '1px solid #ccc', padding: '2px 4px', textAlign: 'left' },
};

// ── Recibo Interno (talonario para la galería) ─────────────────────────────
function ReciboInterno({ recibo, galeria, usuario, letras }) {
  const hora = fmtHora(recibo.fecha);
  const simbolo = recibo.moneda === 'DOLARES' ? 'US$.' : 'S/.';
  const grupo = recibo.grupo || 'ALQUILERES';
  const descripcion = `PAGO RECIBIDO ${grupo}`;

  return (
    <div style={S.wrap}>
      {/* Cabecera */}
      <table style={S.headerTable}>
        <tbody>
          <tr>
            <td style={{ verticalAlign: 'top', paddingRight: 8 }}>
              <div style={S.galariaName}>{galeria}</div>
            </td>
            <td style={S.ciBox}>
              <div style={S.ciLabel}>CONTROL INTERNO</div>
              <div style={S.ciNum}>{recibo.numero}</div>
              <div style={S.ciConcepto}>{grupo}</div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Datos de tienda/inquilino */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 3, fontSize: '8.5pt' }}>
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
            <td style={S.label}>RUC :</td>
            <td>{recibo.ruc || ''}</td>
          </tr>
          <tr>
            <td style={S.label}>Rep. Legal :</td>
            <td>{recibo.repLegal || ''}</td>
          </tr>
          <tr>
            <td style={S.label}>Concepto :</td>
            <td style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{grupo}</span>
              <span style={{ fontSize: '8pt', color: '#333' }}>Fecha Emision : {fmtFecha(recibo.fecha)}</span>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Descripción / Monto */}
      <div style={S.sectionHeader}>
        <div style={S.colDesc}>DESCRIPCION</div>
        <div style={S.colMonto}>MONTO</div>
      </div>
      <div style={S.contentRow}>
        <div style={S.descContent}>
          <div style={{ fontWeight: 'bold', marginBottom: 3 }}>{descripcion}</div>
          {(recibo.fInicio || recibo.fFinal) && (
            <div style={{ fontSize: '8pt', marginBottom: 2 }}>
              Fecha de Contrato : {fmtFecha(recibo.fInicio)} - {fmtFecha(recibo.fFinal)}
            </div>
          )}
          {letras && <div style={{ fontSize: '8pt', marginBottom: 2 }}>Son : {letras}</div>}
          <div style={{ fontSize: '8pt' }}>Obs.: {recibo.obs || ''}</div>
        </div>
        <div style={S.montoContent}>
          {simbolo} {fmt2(recibo.monto)}
        </div>
      </div>

      {/* Footer */}
      <div style={S.footer}>
        <div style={{ flex: 1 }}>
          <div>Usuario : {usuario}</div>
          <div>Hora : {hora}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontWeight: 'bold', fontSize: '9pt' }}>{simbolo} {fmt2(recibo.monto)}</div>
          <div style={{ fontWeight: 'bold', fontSize: '9pt' }}>CONTROL INTERNO</div>
        </div>
      </div>
    </div>
  );
}

const MESES_CORTOS = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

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
  const descripcion = `PAGO RECIBIDO ${grupo}`;

  // Calcular saldo corrido a partir de cobros
  const cobros = historial
    .filter(h => h.recibo && Number(h.monto) > 0)
    .sort((a, b) =>
      (new Date(a.fecha) - new Date(b.fecha)) || ((a.movimientoId ?? 0) - (b.movimientoId ?? 0))
    );

  // El total del contrato sale de las cuotas generadas (refleja lo realmente cobrable);
  // si aún no hay cuotas se cae al cálculo meses x pago mensual.
  const totalCuotas = cuotas.reduce((sum, c) => sum + (Number(c.monto) || 0), 0);
  const totalContrato = totalCuotas > 0
    ? totalCuotas
    : (recibo.nMeses && recibo.pagoMensual ? recibo.nMeses * recibo.pagoMensual : null);

  let saldoCorrido = totalContrato ?? 0;
  const cobrosConSaldo = cobros.map(c => {
    saldoCorrido = Math.max(0, saldoCorrido - (Number(c.monto) || 0));
    return { ...c, saldoDisplay: saldoCorrido };
  });

  const monedaLabel = recibo.moneda === 'DOLARES' ? 'DOLARES' : 'SOLES';

  return (
    <div style={S.wrap}>
      {/* Cabecera compacta 2 columnas */}
      <table style={{ width: '100%', borderCollapse: 'collapse', borderBottom: '1px solid #666', marginBottom: 4, fontSize: '8.5pt' }}>
        <tbody>
          <tr>
            <td style={{ verticalAlign: 'top', paddingRight: 8, width: '55%' }}>
              <div style={S.galariaName}>{galeria}</div>
              {recibo.tienda && <div>Tienda : {recibo.tienda}{recibo.piso ? ` - ${recibo.piso}` : ''}</div>}
              {recibo.inquilino && <div style={{ fontWeight: 'bold' }}>Nombre : {recibo.inquilino}</div>}
              <div>Rep. Legal : {recibo.repLegal || ''}</div>
            </td>
            <td style={{ verticalAlign: 'top', fontSize: '8pt' }}>
              <div style={{ display: 'flex', gap: 4, marginBottom: 2 }}>
                <span style={{ fontWeight: 'bold' }}>CONTROL INTERNO N°:</span>
                <span style={{ fontWeight: 'bold' }}>{recibo.numero}</span>
              </div>
              <div>Fecha Emision : {fmtFecha(recibo.fecha)}</div>
              <div>RUC : {recibo.ruc || ''}</div>
              <div>Concepto : {grupo}</div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Descripción / Monto */}
      <div style={S.sectionHeader}>
        <div style={S.colDesc}>DESCRIPCION</div>
        <div style={S.colMonto}>MONTO</div>
      </div>
      <div style={S.contentRow}>
        <div style={S.descContent}>
          <div style={{ fontWeight: 'bold', marginBottom: 3 }}>{descripcion}</div>
          {(recibo.fInicio || recibo.fFinal) && (
            <div style={{ fontSize: '8pt', marginBottom: 2 }}>
              Fecha de Contrato : {fmtFecha(recibo.fInicio)} - {fmtFecha(recibo.fFinal)}
            </div>
          )}
          {letras && <div style={{ fontSize: '8pt', marginBottom: 2 }}>Son : {letras}</div>}
          <div style={{ fontSize: '8pt' }}>Obs.: {recibo.obs || ''}</div>
        </div>
        <div style={S.montoContent}>
          {simbolo} {fmt2(recibo.monto)}
        </div>
      </div>

      {/* Footer con usuario */}
      <div style={{ ...S.footer, borderBottom: '1px solid #000', paddingBottom: 3, marginBottom: 4 }}>
        <div style={{ flex: 1 }}>
          Usuario : {usuario} &nbsp;&nbsp; Hora : {hora}
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontWeight: 'bold' }}>CONTROL INTERNO</span> &nbsp;
          <span style={{ fontWeight: 'bold' }}>{simbolo} {fmt2(recibo.monto)}</span>
        </div>
      </div>

      {/* Tabla de contrato */}
      {(recibo.nMeses || recibo.fInicio) && (
        <table style={S.histTable}>
          <thead>
            <tr>
              <th style={S.histTh}>Inicio</th>
              <th style={S.histTh}>Final</th>
              <th style={S.histTh}>Meses</th>
              <th style={S.histTh}>Pago x Mes</th>
              <th style={S.histTh}>Total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={S.histTdL}>{fmtFecha(recibo.fInicio)}</td>
              <td style={S.histTdL}>{fmtFecha(recibo.fFinal)}</td>
              <td style={{ ...S.histTd, textAlign: 'center' }}>{recibo.nMeses ?? ''}</td>
              <td style={S.histTd}>{recibo.pagoMensual != null ? fmt2(recibo.pagoMensual) : ''}</td>
              <td style={S.histTd}>{totalContrato != null ? fmt2(totalContrato) : ''}</td>
            </tr>
          </tbody>
        </table>
      )}

      {/* Historial de pagos */}
      {cobrosConSaldo.length > 0 && (
        <table style={{ ...S.histTable, marginTop: 3 }}>
          <thead>
            <tr>
              <th style={S.histTh}>Fecha Pago</th>
              <th style={S.histTh}>Recibo</th>
              <th style={S.histTh}>Monto</th>
              <th style={S.histTh}>Saldo</th>
            </tr>
          </thead>
          <tbody>
            {cobrosConSaldo.map((c, i) => (
              <tr key={i}>
                <td style={S.histTdL}>{fmtFecha(c.fecha)}</td>
                <td style={S.histTdL}>{c.recibo || '—'}</td>
                <td style={S.histTd}>{fmt2(c.monto)}</td>
                <td style={S.histTd}>{fmt2(c.saldoDisplay)}</td>
              </tr>
            ))}
            <tr>
              <td style={{ ...S.histTdL, fontWeight: 'bold' }}>{monedaLabel}</td>
              <td style={S.histTdL}>{fmtFecha(recibo.fecha)}</td>
              <td style={{ ...S.histTd, fontWeight: 'bold' }}>0.00</td>
              <td style={{ ...S.histTd, fontWeight: 'bold' }}>
                {cobrosConSaldo.length ? fmt2(cobrosConSaldo[cobrosConSaldo.length - 1].saldoDisplay) : fmt2(totalContrato ?? 0)}
              </td>
            </tr>
          </tbody>
        </table>
      )}

      {/* Detalle por cuota con cada pago: una cuota de 1,000 cobrada en dos veces
          se imprime como 500 y 500 con su fecha y recibo, no como un solo 1,000. */}
      {cuotas.length > 0 && (
        <table style={{ ...S.histTable, marginTop: 3 }}>
          <thead>
            <tr>
              <th style={S.histTh}>Cuota / pagos</th>
              <th style={S.histTh}>Recibo</th>
              <th style={S.histTh}>Importe</th>
              <th style={S.histTh}>Pagado</th>
              <th style={S.histTh}>Saldo</th>
            </tr>
          </thead>
          <tbody>
            {cuotas.map((c, i) => {
              const pagos = Array.isArray(c.pagos) ? c.pagos : [];
              const estado = c.cancelada ? 'CANCELADA' : c.esParcial ? 'PARCIAL' : 'PENDIENTE';
              return (
                <Fragment key={c.movimientoId ?? i}>
                  <tr>
                    <td style={{ ...S.histTdL, fontWeight: 'bold' }}>
                      {periodoCuota(c)}
                      <span style={{ fontWeight: 'normal', fontSize: '7pt', marginLeft: 4 }}>({estado})</span>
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
                        <td style={{ ...S.histTdL, paddingLeft: 12, fontWeight: esEste ? 'bold' : 'normal' }}>
                          {esEste ? '\u25b8 ' : ''}{fmtFecha(pg.fecha)}
                        </td>
                        <td style={{ ...S.histTdL, fontWeight: esEste ? 'bold' : 'normal' }}>{pg.recibo || '\u2014'}</td>
                        <td style={S.histTd} />
                        <td style={{ ...S.histTd, fontWeight: esEste ? 'bold' : 'normal' }}>{fmt2(pg.monto)}</td>
                        <td style={S.histTd} />
                      </tr>
                    );
                  })}
                  {pagos.length === 0 && (
                    <tr>
                      <td style={{ ...S.histTdL, paddingLeft: 12, fontStyle: 'italic', color: '#555' }}>
                        sin pagos
                      </td>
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
                {fmt2(cuotas.reduce((sum, c) => sum + (Number(c.pagado) || 0), 0))}
              </td>
              <td style={{ ...S.histTd, fontWeight: 'bold' }}>
                {fmt2(cuotas.reduce((sum, c) => sum + (Number(c.saldo) || 0), 0))}
              </td>
            </tr>
          </tbody>
        </table>
      )}

      {/* Pie de página */}
      <div style={{ marginTop: 4, fontSize: '7.5pt', display: 'flex', justifyContent: 'space-between' }}>
        <span>REG.: {recibo.reg ?? ''}</span>
        <span>{fmtFecha(recibo.fecha)}</span>
        <span>{hora}</span>
        <span>Pag.: 1</span>
      </div>
    </div>
  );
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
  const [loadingHist, setLoadingHist] = useState(false);
  const [loadingImg, setLoadingImg] = useState({ completo: false, cliente: false });
  const [printError, setPrintError] = useState('');

  const refInterno = useRef(null);
  const refCliente = useRef(null);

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
          (regNum == null || h.reg == null || Number(h.reg) === regNum)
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

  const capturar = (el) => html2canvas(el, { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false });

  /**
   * PDF en A4 con el mismo formato que el talonario FoxPro:
   *  - 'completo': recuadro CONTROL INTERNO arriba + copia para el cliente (con historial) abajo
   *  - 'cliente' : solo la copia para el cliente
   */
  const handleDescargar = async (tipo) => {
    if (!refInterno.current || !refCliente.current) return;
    setLoadingImg(prev => ({ ...prev, [tipo]: true }));
    try {
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 36;
      const imgW = 480 * 0.75;               // recibo de 480px CSS → puntos
      const x = (pageW - imgW) / 2;
      let y = margin;
      const bloques = tipo === 'cliente' ? [refCliente.current] : [refInterno.current, refCliente.current];
      for (const el of bloques) {
        const canvas = await capturar(el);
        const imgH = (canvas.height / canvas.width) * imgW;
        if (y + imgH > pageH - margin) { pdf.addPage(); y = margin; }
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', x, y, imgW, imgH);
        y += imgH + 18;
      }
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
    const win = window.open('', '_blank', 'width=760,height=900');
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
  .hoja { width: 480px; margin: 0 auto; }
  .corte { border-top: 1px dashed #999; margin: 14px 0; }
</style></head><body>
<div class="hoja">${interno}<div class="corte"></div>${cliente}</div>
<script>window.onload=()=>{window.print();}<\/script></body></html>`);
    win.document.close();
  };

  if (!show || !recibo) return null;

  const props = { recibo, galeria, usuario, letras };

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
          <ReciboCliente {...props} historial={historial} cuotas={cuotas} />
        </div>
      </div>

      {/* Modal */}
      <div
        className="modal show d-block"
        tabIndex="-1"
        style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
      >
        <div className="modal-dialog modal-lg" style={{ maxWidth: 700 }}>
          <div className="modal-content">
            {/* Toolbar */}
            <div className="modal-header py-2">
              <h6 className="modal-title">
                <i className="bi bi-receipt me-2" />
                Recibo {recibo.numero}
              </h6>
              <div className="d-flex gap-2 align-items-center flex-wrap">
                <button
                  className="btn btn-primary btn-sm d-flex align-items-center gap-1"
                  onClick={() => handleDescargar('completo')}
                  disabled={loadingImg.completo || loadingHist}
                  title="PDF con los dos recuadros: control interno y copia para el cliente (con historial)"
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
              {/* Vista previa en el mismo orden que la impresión: interno arriba, cliente abajo */}
              <div className="d-flex flex-column align-items-center gap-3">
                <div className="d-flex flex-column align-items-center">
                  <div className="small text-muted mb-1"><i className="bi bi-building me-1" />Control interno (para la galería)</div>
                  <ReciboInterno {...props} />
                </div>
                <div className="d-flex flex-column align-items-center">
                  <div className="small text-muted mb-1">
                    <i className="bi bi-person me-1" />Copia para el cliente (con historial)
                    {loadingHist && <span className="spinner-border spinner-border-sm ms-2" />}
                  </div>
                  <ReciboCliente {...props} historial={historial} cuotas={cuotas} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
