import { useState, useEffect, useRef, useContext } from 'react';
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

// ── Recibo Cliente (con historial de pagos) ────────────────────────────────
function ReciboCliente({ recibo, galeria, usuario, letras, historial }) {
  const hora = fmtHora(recibo.fecha);
  const simbolo = recibo.moneda === 'DOLARES' ? 'US$.' : 'S/.';
  const grupo = recibo.grupo || 'ALQUILERES';
  const descripcion = `PAGO RECIBIDO ${grupo}`;

  // Calcular saldo corrido a partir de cobros
  const cobros = historial
    .filter(h => h.op === 'COBRO' || h.op === 'PAGO' || (h.monto > 0 && h.recibo))
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

  const totalContrato = recibo.nMeses && recibo.pagoMensual
    ? recibo.nMeses * recibo.pagoMensual
    : null;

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
  const [loadingHist, setLoadingHist] = useState(false);
  const [loadingImg, setLoadingImg] = useState({ interno: false, cliente: false });
  const [printError, setPrintError] = useState('');

  const refInterno = useRef(null);
  const refCliente = useRef(null);

  // Monto en letras
  useEffect(() => {
    if (!show || !recibo?.monto) { setLetras(''); return; }
    const moneda = recibo.moneda === 'DOLARES' ? 'USD' : 'S/.';
    utilService.numeroALetras(recibo.monto, moneda).then(setLetras).catch(() => setLetras(''));
  }, [show, recibo]);

  // Historial de pagos para el recibo cliente
  useEffect(() => {
    if (!show || !recibo?.tienda) { setHistorial([]); return; }
    setLoadingHist(true);
    cobranzasService
      .getEstadoCuenta(recibo.tienda, recibo.reg ?? 0, recibo.grupo || 'ALQUILER')
      .then(res => setHistorial(Array.isArray(res.data) ? res.data : []))
      .catch(() => setHistorial([]))
      .finally(() => setLoadingHist(false));
  }, [show, recibo]);

  const handleDescargar = async (tipo) => {
    const ref = tipo === 'interno' ? refInterno : refCliente;
    if (!ref.current) return;
    setLoadingImg(prev => ({ ...prev, [tipo]: true }));
    try {
      const canvas = await html2canvas(ref.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });
      const imgData = canvas.toDataURL('image/png');
      const pxW = canvas.width / 2;
      const pxH = canvas.height / 2;
      const pdf = new jsPDF({
        orientation: pxH >= pxW ? 'portrait' : 'landscape',
        unit: 'px',
        format: [pxW, pxH],
      });
      pdf.addImage(imgData, 'PNG', 0, 0, pxW, pxH);
      pdf.save(`recibo_${recibo.numero}_${tipo === 'interno' ? 'interno' : 'cliente'}.pdf`);
    } catch {
      setPrintError('Error al generar el PDF. Intente de nuevo.');
    } finally {
      setLoadingImg(prev => ({ ...prev, [tipo]: false }));
    }
  };

  const handlePrint = () => {
    setPrintError('');
    const win = window.open('', '_blank', 'width=760,height=620');
    if (!win) {
      setPrintError('El navegador bloqueó la ventana emergente.');
      return;
    }
    const simbolo = recibo.moneda === 'DOLARES' ? 'US$.' : 'S/.';
    const grupo = recibo.grupo || 'ALQUILERES';
    win.document.write(`<!doctype html><html><head><meta charset="utf-8"/>
<title>Recibo ${recibo.numero}</title>
<style>
  body{font-family:Arial,sans-serif;font-size:9pt;margin:20px}
  .r{border:1.5px solid #000;padding:8px 10px;max-width:480px;margin:0 auto}
  table{width:100%;border-collapse:collapse}
  .fn{font-weight:bold;font-size:14pt}
  .ci{border:1px solid #000;text-align:center;padding:2px 8px;vertical-align:top}
  .sec{border-top:1px solid #000;border-bottom:1px solid #000;display:flex}
  .cd{flex:1;font-weight:bold;font-size:8pt;padding:2px 0;border-right:1px solid #666}
  .cm{width:90px;font-weight:bold;font-size:8pt;padding:2px 4px;text-align:right}
  .cr{display:flex;border-bottom:1px solid #eee}
  .cv{flex:1;font-size:8.5pt;padding:3px 0;border-right:1px solid #666;padding-right:4px}
  .cv2{width:90px;font-size:8.5pt;font-weight:bold;padding:3px 4px;text-align:right}
  .ft{display:flex;border-top:1px solid #000;margin-top:3px;padding-top:3px;font-size:8pt}
</style></head><body>
<div class="r">
<table style="border-bottom:1px solid #666;margin-bottom:5px"><tr>
<td style="vertical-align:top;padding-right:8px"><div class="fn">${galeria}</div></td>
<td class="ci"><div style="font-weight:bold;font-size:7.5pt">CONTROL INTERNO</div>
<div style="font-weight:bold;font-size:12pt">${recibo.numero}</div>
<div style="font-weight:bold;font-size:9pt">${grupo}</div></td>
</tr></table>
<table style="font-size:8.5pt;margin-bottom:3px">
${recibo.tienda ? `<tr><td style="font-weight:bold;min-width:80px">Tienda :</td><td>${recibo.tienda}${recibo.piso ? ' - ' + recibo.piso : ''}</td></tr>` : ''}
${recibo.inquilino ? `<tr><td style="font-weight:bold">Nombre :</td><td style="font-weight:bold">${recibo.inquilino}</td></tr>` : ''}
<tr><td style="font-weight:bold">RUC :</td><td>${recibo.ruc || ''}</td></tr>
<tr><td style="font-weight:bold">Rep. Legal :</td><td>${recibo.repLegal || ''}</td></tr>
<tr><td style="font-weight:bold">Concepto :</td><td>${grupo} &nbsp;&nbsp; Fecha Emision : ${recibo.fecha ? recibo.fecha.split('T')[0].split('-').reverse().join('/') : ''}</td></tr>
</table>
<div class="sec"><div class="cd">DESCRIPCION</div><div class="cm">MONTO</div></div>
<div class="cr">
<div class="cv">
<div style="font-weight:bold;margin-bottom:3px">PAGO RECIBIDO ${grupo}</div>
${recibo.fInicio || recibo.fFinal ? `<div style="font-size:8pt">Fecha de Contrato : ${recibo.fInicio?.split('T')[0].split('-').reverse().join('/')} - ${recibo.fFinal?.split('T')[0].split('-').reverse().join('/')}</div>` : ''}
${letras ? `<div style="font-size:8pt">Son : ${letras}</div>` : ''}
<div style="font-size:8pt">Obs.: ${recibo.obs || ''}</div>
</div>
<div class="cv2">${simbolo} ${fmt2(recibo.monto)}</div>
</div>
<div class="ft">
<div style="flex:1"><div>Usuario : ${usuario}</div><div>Hora : ${new Date(recibo.fecha || Date.now()).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}</div></div>
<div style="text-align:right"><div style="font-weight:bold">${simbolo} ${fmt2(recibo.monto)}</div><div style="font-weight:bold">CONTROL INTERNO</div></div>
</div>
</div>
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
          <ReciboCliente {...props} historial={historial} />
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
                  className="btn btn-outline-dark btn-sm d-flex align-items-center gap-1"
                  onClick={() => handleDescargar('interno')}
                  disabled={loadingImg.interno}
                  title="Descargar PDF para uso interno (Control Interno)"
                >
                  {loadingImg.interno
                    ? <span className="spinner-border spinner-border-sm" />
                    : <i className="bi bi-download" />}
                  <span>Interno</span>
                </button>
                <button
                  className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1"
                  onClick={() => handleDescargar('cliente')}
                  disabled={loadingImg.cliente || loadingHist}
                  title="Descargar PDF para el cliente (con historial de pagos)"
                >
                  {loadingImg.cliente
                    ? <span className="spinner-border spinner-border-sm" />
                    : loadingHist
                      ? <span className="spinner-border spinner-border-sm text-secondary" />
                      : <i className="bi bi-download" />}
                  <span>Cliente</span>
                </button>
                <button className="btn btn-success btn-sm d-flex align-items-center gap-1" onClick={handlePrint}>
                  <i className="bi bi-printer" /><span>Imprimir</span>
                </button>
                <button className="btn btn-outline-secondary btn-sm" onClick={onClose}>
                  <i className="bi bi-x" />
                </button>
              </div>
            </div>

            {/* Vista previa */}
            <div className="modal-body p-3">
              {printError && (
                <div className="alert alert-warning alert-dismissible py-2 mb-3">
                  <i className="bi bi-exclamation-triangle-fill me-1" />{printError}
                  <button type="button" className="btn-close" onClick={() => setPrintError('')} />
                </div>
              )}
              {/* Preview del recibo interno */}
              <div className="d-flex justify-content-center">
                <ReciboInterno {...props} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
