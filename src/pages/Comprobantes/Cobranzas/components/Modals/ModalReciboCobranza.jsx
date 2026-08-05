import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../../../../../context/AuthContext';
import utilService from '../../../../../api/services/utilService';
import { formatNumber } from '../../../../../utils/formatters';

const fmtDate = (iso) => {
  const d = iso ? new Date(iso) : new Date();
  return d.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const fmt2 = (n) => formatNumber(n, 2);

const escHtml = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export default function ModalReciboCobranza({ show, onClose, recibo }) {
  const authCtx = useContext(AuthContext);
  const galeria =
    authCtx?.selectedGaleria?.nombreComercial ||
    authCtx?.selectedGaleria?.razonSocial ||
    authCtx?.user?.empresa?.nombreComercial ||
    authCtx?.user?.empresa?.razonSocial ||
    'Galería';

  const [letras, setLetras] = useState('');
  const [printError, setPrintError] = useState('');

  useEffect(() => {
    if (!show || !recibo?.monto) { setLetras(''); return; }
    const moneda = recibo.moneda === 'DOLARES' ? 'USD' : 'S/.';
    utilService.numeroALetras(recibo.monto, moneda).then(setLetras).catch(() => setLetras(''));
  }, [show, recibo]);

  if (!show || !recibo) return null;

  const simbolo = recibo.moneda === 'DOLARES' ? '$' : 'S/';
  const monedaLabel = recibo.moneda === 'DOLARES' ? 'DÓLARES' : 'SOLES';

  const handlePrint = () => {
    setPrintError('');
    const win = window.open('', '_blank', 'width=760,height=620');
    if (!win) {
      setPrintError('El navegador bloqueó la ventana emergente. Habilite ventanas emergentes para este sitio.');
      return;
    }

    const fecha = fmtDate(recibo.fecha);

    const filas = [
      recibo.tienda    && ['Tienda',      escHtml(recibo.tienda)],
      recibo.inquilino && ['Inquilino',   escHtml(recibo.inquilino)],
      recibo.piso      && ['Piso',        escHtml(recibo.piso)],
                          ['Concepto',    escHtml(recibo.grupo || 'ALQUILER')],
      recibo.periodo   && ['Período',     escHtml(recibo.periodo)],
      recibo.obs       && ['Observación', escHtml(recibo.obs)],
    ].filter(Boolean);

    win.document.write(`<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8"/>
<title>Recibo ${escHtml(recibo.numero)}</title>
<style>
  @page { size: A4 portrait; margin: 20mm 18mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 10pt; color: #000; background: #fff; }

  .recibo {
    border: 1.5pt solid #000;
    border-radius: 3pt;
    padding: 8mm 10mm 10mm;
    max-width: 170mm;
    margin: 0 auto;
  }

  /* Cabecera */
  .rec-header { text-align: center; margin-bottom: 6mm; padding-bottom: 4mm; border-bottom: 1pt solid #ccc; }
  .rec-galeria { font-size: 14pt; font-weight: 700; text-transform: uppercase; letter-spacing: .5pt; }
  .rec-subtitulo { font-size: 9pt; color: #555; margin-top: 1mm; }

  /* Número y fecha */
  .rec-meta { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 5mm; }
  .rec-numero-label { font-size: 8pt; color: #555; }
  .rec-numero { font-size: 14pt; font-weight: 700; font-family: 'Courier New', monospace; }
  .rec-fecha { font-size: 9pt; text-align: right; }

  /* Tabla de datos */
  .rec-tabla { width: 100%; border-collapse: collapse; margin-bottom: 5mm; }
  .rec-tabla td { padding: 2.5mm 0; vertical-align: top; font-size: 9.5pt; border-bottom: .3pt solid #e0e0e0; }
  .rec-tabla td:first-child { width: 32mm; font-weight: 600; color: #444; font-size: 8.5pt; padding-right: 3mm; }

  /* Monto */
  .rec-monto-box {
    border: 1.2pt solid #000;
    border-radius: 2pt;
    padding: 4mm 6mm;
    margin-bottom: 4mm;
  }
  .rec-monto-row { display: flex; justify-content: space-between; align-items: center; }
  .rec-monto-label { font-size: 8.5pt; font-weight: 700; text-transform: uppercase; color: #444; }
  .rec-monto-valor { font-size: 16pt; font-weight: 700; font-family: 'Courier New', monospace; }
  .rec-letras {
    margin-top: 2.5mm;
    padding-top: 2.5mm;
    border-top: .5pt solid #ccc;
    font-size: 8pt;
    font-style: italic;
    color: #333;
  }
  .rec-letras span { font-weight: 700; font-style: normal; text-transform: uppercase; }

  /* Firmas */
  .rec-firmas { display: flex; gap: 12mm; margin-top: 14mm; }
  .rec-firma { flex: 1; text-align: center; }
  .rec-firma-linea { border-top: 1pt solid #000; padding-top: 2mm; font-size: 8pt; color: #555; }

  /* Pie */
  .rec-pie { margin-top: 5mm; text-align: center; font-size: 7.5pt; color: #777; border-top: .5pt solid #ddd; padding-top: 2.5mm; }
</style>
</head>
<body>
<div class="recibo">
  <div class="rec-header">
    <div class="rec-galeria">${escHtml(galeria)}</div>
    <div class="rec-subtitulo">RECIBO DE PAGO</div>
  </div>

  <div class="rec-meta">
    <div>
      <div class="rec-numero-label">Recibo N°</div>
      <div class="rec-numero">${escHtml(recibo.numero)}</div>
    </div>
    <div class="rec-fecha">
      <div>${fecha}</div>
    </div>
  </div>

  <table class="rec-tabla">
    <tbody>
      ${filas.map(([label, val]) => `<tr><td>${label}:</td><td>${val}</td></tr>`).join('')}
    </tbody>
  </table>

  <div class="rec-monto-box">
    <div class="rec-monto-row">
      <div class="rec-monto-label">Importe recibido (${monedaLabel})</div>
      <div class="rec-monto-valor">${simbolo}&nbsp;${fmt2(recibo.monto)}</div>
    </div>
    ${letras ? `<div class="rec-letras">Son: <span>${escHtml(letras)}</span></div>` : ''}
  </div>

  <div class="rec-firmas">
    <div class="rec-firma">
      <div class="rec-firma-linea">V°B° Administración</div>
    </div>
    <div class="rec-firma">
      <div class="rec-firma-linea">Firma del Cajero</div>
    </div>
  </div>

  <div class="rec-pie">Este documento es válido como comprobante de pago.</div>
</div>
<script>window.onload = () => { window.focus(); window.print(); };<\/script>
</body>
</html>`);
    win.document.close();
  };

  return (
    <div
      className="modal fade show d-block recibo-print-root"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
    >
      <div className="modal-dialog modal-lg" style={{ maxWidth: 680 }}>
        <div className="modal-content">
          {/* Toolbar */}
          <div className="modal-header py-2">
            <h6 className="modal-title">
              <i className="bi bi-receipt me-2" />Vista Previa — Recibo {recibo.numero}
            </h6>
            <div className="d-flex gap-2">
              <button className="btn btn-success btn-sm" onClick={handlePrint}>
                <i className="bi bi-printer me-1" />Imprimir
              </button>
              <button className="btn btn-outline-secondary btn-sm" onClick={onClose}>
                <i className="bi bi-x" />
              </button>
            </div>
          </div>

          {/* Vista previa en pantalla */}
          <div className="modal-body p-4">
            {printError && (
              <div className="alert alert-warning alert-dismissible py-2 mb-3" role="alert">
                <i className="bi bi-exclamation-triangle-fill me-1" />{printError}
                <button type="button" className="btn-close" onClick={() => setPrintError('')} aria-label="Cerrar" />
              </div>
            )}
            <div
              className="recibo-documento border rounded p-4"
              style={{ fontFamily: 'Courier New, monospace' }}
            >
              <div className="text-center mb-3">
                <div className="fw-bold fs-5">{galeria}</div>
                <div className="small text-muted">RECIBO DE PAGO</div>
              </div>
              <hr />
              <div className="d-flex justify-content-between mb-3">
                <div>
                  <span className="text-muted small">Recibo N°:</span>
                  <span className="fw-bold ms-2 fs-6">{recibo.numero}</span>
                </div>
                <div>
                  <span className="text-muted small">Fecha:</span>
                  <span className="ms-2">{fmtDate(recibo.fecha)}</span>
                </div>
              </div>
              <table className="table table-borderless table-sm mb-3" style={{ fontSize: '0.9rem' }}>
                <tbody>
                  {recibo.tienda    && <tr><td className="text-muted fw-semibold" style={{ width: 130 }}>Tienda:</td><td className="fw-bold">{recibo.tienda}</td></tr>}
                  {recibo.inquilino && <tr><td className="text-muted fw-semibold">Inquilino:</td><td>{recibo.inquilino}</td></tr>}
                  {recibo.piso      && <tr><td className="text-muted fw-semibold">Piso:</td><td>{recibo.piso}</td></tr>}
                  <tr><td className="text-muted fw-semibold">Concepto:</td><td>{recibo.grupo || 'ALQUILER'}</td></tr>
                  {recibo.periodo   && <tr><td className="text-muted fw-semibold">Período:</td><td>{recibo.periodo}</td></tr>}
                  {recibo.obs       && <tr><td className="text-muted fw-semibold">Observación:</td><td>{recibo.obs}</td></tr>}
                </tbody>
              </table>
              <hr />
              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="text-muted fw-semibold">IMPORTE RECIBIDO:</span>
                  <span className="fw-bold fs-5">
                    {simbolo} {fmt2(recibo.monto)}
                  </span>
                </div>
                {letras && (
                  <div className="border rounded px-3 py-2 bg-light" style={{ fontSize: '0.85rem', fontStyle: 'italic' }}>
                    <span className="text-muted me-1">SON:</span>
                    <span className="fw-semibold text-uppercase">{letras}</span>
                  </div>
                )}
              </div>
              <hr />
              <div className="row mt-4 pt-2">
                <div className="col-6 text-center">
                  <div style={{ borderTop: '1px solid #333', paddingTop: 4 }} className="small text-muted">
                    V°B° Administración
                  </div>
                </div>
                <div className="col-6 text-center">
                  <div style={{ borderTop: '1px solid #333', paddingTop: 4 }} className="small text-muted">
                    Firma del Cajero
                  </div>
                </div>
              </div>
              <div className="text-center mt-3 text-muted" style={{ fontSize: '0.75rem' }}>
                Este documento es válido como comprobante de pago.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
