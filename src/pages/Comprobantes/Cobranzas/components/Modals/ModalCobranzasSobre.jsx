import React, { useMemo, useState } from 'react';
import { formatNumber } from '../../../../../utils/formatters';
import { SectionSpinner } from '../../../../../components/Spinner';

const fmt = (d) => {
  if (!d) return '—';
  const dt = new Date(d);
  return isNaN(dt) ? '—' : dt.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const fmtM = (n) => (n == null ? '—' : formatNumber(n, 2));

const escHtml = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export default function ModalCobranzasSobre({
  sobreModal,
  setSobreModal,
  tienda,
  inquilino,
  reg,
  piso,
  sobreData,
  cargandoSobre,
}) {
  const cobros = sobreData?.cobros ?? [];
  const [printError, setPrintError] = useState('');
  const totalCobros = useMemo(
    () => cobros.reduce((s, r) => s + (parseFloat(r.monto) || 0), 0),
    [cobros]
  );

  if (!sobreModal) return null;

  const handlePrint = () => {
    setPrintError('');
    const win = window.open('', '_blank', 'width=1000,height=750');
    if (!win) {
      setPrintError('El navegador bloqueó la ventana emergente. Habilite ventanas emergentes para este sitio.');
      return;
    }

    const infoTienda = [tienda, reg ? `REG ${reg}` : null, piso ? `Piso: ${piso}` : null]
      .filter(Boolean)
      .join(' · ');

    const datosContrato = sobreData ? [
      ['Inicio',        fmt(sobreData.fechaInicio)],
      ['Fin',           fmt(sobreData.fechaFin)],
      ['Moneda',        sobreData.moneda || '—'],
      ['Meses',         sobreData.numeroMeses ?? '—'],
      ['Pago mensual',  `${fmtM(sobreData.pagoMensual)} ${sobreData.moneda || ''}`],
    ] : [];

    const datosInquilino = sobreData ? [
      ['Nombre',      inquilino || '—'],
      ['DNI',         sobreData.dni || '—'],
      ['RUC',         sobreData.ruc || '—'],
      ['Rep. Legal',  sobreData.representanteLegal || '—'],
    ] : [];

    const filasCobros = cobros.map(c => `
      <tr>
        <td>${escHtml(fmt(c.fecha))}</td>
        <td class="mono">${escHtml(c.recibo || '—')}</td>
        <td>${escHtml(c.concepto || '—')}</td>
        <td>${escHtml(c.piso || '—')}</td>
        <td class="num">${escHtml(fmtM(c.monto))}</td>
        <td>${escHtml(c.moneda || '—')}</td>
      </tr>`).join('');

    win.document.write(`<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8"/>
<title>Sobre Alquileres — ${escHtml(tienda || '')}</title>
<style>
  @page { size: A4 portrait; margin: 12mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 9pt; color: #000; background: #fff; }

  /* ── Encabezado ── */
  .hdr { border-bottom: 1.5pt solid #000; padding-bottom: 3mm; margin-bottom: 5mm; }
  .hdr-title { font-size: 13pt; font-weight: 700; font-style: italic; text-transform: uppercase; }
  .hdr-sub   { font-size: 9pt; color: #444; margin-top: 1mm; }

  /* ── Secciones info ── */
  .info-grid { display: flex; gap: 6mm; margin-bottom: 5mm; }
  .info-card { flex: 1; border: .6pt solid #999; border-radius: 2pt; overflow: hidden; }
  .info-card-title {
    background: #e8eaf0; font-size: 8pt; font-weight: 700;
    padding: 1.5mm 3mm; border-bottom: .6pt solid #999; text-transform: uppercase; letter-spacing: .3pt;
  }
  .info-card-body { padding: 2mm 3mm; }
  .info-row { display: flex; gap: 2mm; padding: 1mm 0; font-size: 8.5pt; border-bottom: .3pt solid #eee; }
  .info-row:last-child { border-bottom: none; }
  .info-label { width: 28mm; color: #555; font-weight: 600; flex-shrink: 0; }
  .info-value { flex: 1; }

  /* ── Tabla de cobros ── */
  .cobros-title {
    font-size: 9pt; font-weight: 700; text-transform: uppercase; letter-spacing: .3pt;
    margin-bottom: 2mm; padding-bottom: 1.5mm; border-bottom: 1pt solid #000;
  }
  table { width: 100%; border-collapse: collapse; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  th { background: #2d3748; color: #fff; font-size: 7.5pt; font-weight: 700; text-align: center; padding: 2mm 3mm; }
  td { border: .4pt solid #bbb; font-size: 8.5pt; padding: 1.8mm 3mm; vertical-align: middle; }
  tbody tr:nth-child(even) { background: #f7f7f9; }
  .num  { text-align: right; font-family: 'Courier New', monospace; }
  .mono { font-family: 'Courier New', monospace; }

  /* ── Total ── */
  .total-row { margin-top: 2mm; text-align: right; font-size: 10pt; font-weight: 700; }
  .total-label { color: #555; font-size: 8.5pt; font-weight: 400; margin-right: 3mm; }

  /* ── Sin cobros ── */
  .sin-cobros { text-align: center; color: #777; padding: 6mm; font-style: italic; }
</style>
</head>
<body>
  <div class="hdr">
    <div class="hdr-title">Sobre de Alquileres</div>
    <div class="hdr-sub">${escHtml(infoTienda)}${inquilino ? ' · ' + escHtml(inquilino) : ''}</div>
  </div>

  <div class="info-grid">
    <div class="info-card">
      <div class="info-card-title">Datos del Inquilino</div>
      <div class="info-card-body">
        ${datosInquilino.map(([l, v]) => `
          <div class="info-row">
            <div class="info-label">${escHtml(l)}</div>
            <div class="info-value">${escHtml(v)}</div>
          </div>`).join('')}
      </div>
    </div>
    <div class="info-card">
      <div class="info-card-title">Datos del Contrato</div>
      <div class="info-card-body">
        ${datosContrato.map(([l, v]) => `
          <div class="info-row">
            <div class="info-label">${escHtml(l)}</div>
            <div class="info-value">${escHtml(String(v))}</div>
          </div>`).join('')}
      </div>
    </div>
  </div>

  <div class="cobros-title">Historial de Pagos (${cobros.length} registro${cobros.length !== 1 ? 's' : ''})</div>

  ${cobros.length === 0
    ? '<div class="sin-cobros">No hay cobros registrados para esta tienda / REG.</div>'
    : `<table>
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Recibo</th>
            <th>Concepto</th>
            <th>Piso</th>
            <th>Monto</th>
            <th>Moneda</th>
          </tr>
        </thead>
        <tbody>${filasCobros}</tbody>
      </table>
      <div class="total-row">
        <span class="total-label">Total Cobrado:</span>
        ${escHtml(fmtM(totalCobros))} ${escHtml(sobreData?.moneda || '')}
      </div>`
  }

  <script>window.onload = () => { window.focus(); window.print(); };<\/script>
</body>
</html>`);
    win.document.close();
  };

  return (
    <div className="sobre-print-root">
      {/* Overlay */}
      <div
        className="modal-backdrop fade show"
        style={{ zIndex: 1050 }}
        onClick={() => setSobreModal(false)}
      />

      {/* Modal */}
      <div className="modal d-block" style={{ zIndex: 1055 }} tabIndex="-1" role="dialog">
        <div
          className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable"
          role="document"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-content">
            {/* Header */}
            <div className="modal-header" style={{ background: '#6f42c1', color: '#fff' }}>
              <div>
                <h5 className="modal-title fw-bold mb-0">
                  <i className="bi bi-envelope-paper me-2" />
                  IMPRESIÓN DE SOBRE — ALQUILERES
                </h5>
                <small className="opacity-75">
                  Tienda: <strong>{tienda}</strong>
                  {reg ? ` · REG ${reg}` : ''}
                  {piso ? ` · Piso: ${piso}` : ''}
                </small>
              </div>
              <div className="d-flex gap-2">
                <button className="btn btn-light btn-sm fw-semibold" onClick={handlePrint}>
                  <i className="bi bi-printer me-1" />Imprimir
                </button>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setSobreModal(false)}
                  aria-label="Cerrar"
                />
              </div>
            </div>

            {/* Body */}
            <div className="modal-body p-3">
              {printError && (
                <div className="alert alert-warning alert-dismissible py-2 mb-3" role="alert">
                  <i className="bi bi-exclamation-triangle-fill me-1" />{printError}
                  <button type="button" className="btn-close" onClick={() => setPrintError('')} aria-label="Cerrar" />
                </div>
              )}
              {cargandoSobre ? (
                <SectionSpinner message="Cargando datos del sobre…" />
              ) : (
                <>
                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <div className="card border-0 shadow-sm h-100">
                        <div className="card-header py-2 fw-semibold text-primary bg-light">
                          <i className="bi bi-person me-1" />Datos del Inquilino
                        </div>
                        <div className="card-body py-2">
                          <table className="table table-sm table-borderless mb-0" style={{ fontSize: '0.82rem' }}>
                            <tbody>
                              <tr><td className="text-muted fw-semibold" style={{ width: '40%' }}>Nombre</td><td className="fw-bold">{inquilino || '—'}</td></tr>
                              <tr><td className="text-muted fw-semibold">DNI</td><td>{sobreData?.dni || '—'}</td></tr>
                              <tr><td className="text-muted fw-semibold">RUC</td><td>{sobreData?.ruc || '—'}</td></tr>
                              <tr><td className="text-muted fw-semibold">Rep. Legal</td><td>{sobreData?.representanteLegal || '—'}</td></tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="card border-0 shadow-sm h-100">
                        <div className="card-header py-2 fw-semibold text-primary bg-light">
                          <i className="bi bi-file-earmark-text me-1" />Datos del Contrato
                        </div>
                        <div className="card-body py-2">
                          <table className="table table-sm table-borderless mb-0" style={{ fontSize: '0.82rem' }}>
                            <tbody>
                              <tr>
                                <td className="text-muted fw-semibold" style={{ width: '40%' }}>Inicio</td>
                                <td>{fmt(sobreData?.fechaInicio)}</td>
                                <td className="text-muted fw-semibold">Fin</td>
                                <td>{fmt(sobreData?.fechaFin)}</td>
                              </tr>
                              <tr>
                                <td className="text-muted fw-semibold">Moneda</td>
                                <td>{sobreData?.moneda || '—'}</td>
                                <td className="text-muted fw-semibold">Meses</td>
                                <td>{sobreData?.numeroMeses ?? '—'}</td>
                              </tr>
                              <tr>
                                <td className="text-muted fw-semibold">Pago Mensual</td>
                                <td colSpan="3" className="fw-bold">
                                  {fmtM(sobreData?.pagoMensual)}{sobreData?.moneda ? ` ${sobreData.moneda}` : ''}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="card border-0 shadow-sm">
                    <div className="card-header py-2 fw-semibold text-success bg-light d-flex justify-content-between align-items-center">
                      <span><i className="bi bi-cash-stack me-1" />Historial de Pagos</span>
                      <span className="badge bg-success">{cobros.length} cobro{cobros.length !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="card-body p-0">
                      {cobros.length === 0 ? (
                        <div className="text-center text-muted py-4 small">
                          No hay cobros registrados para esta tienda / REG.
                        </div>
                      ) : (
                        <div className="table-responsive">
                          <table className="table table-sm table-striped table-hover mb-0" style={{ fontSize: '0.8rem' }}>
                            <thead className="table-dark">
                              <tr>
                                <th>Fecha</th><th>Recibo</th><th>Concepto</th>
                                <th>Piso</th><th className="text-end">Monto</th><th>Moneda</th>
                              </tr>
                            </thead>
                            <tbody>
                              {cobros.map((c, i) => (
                                <tr key={i}>
                                  <td className="text-nowrap">{fmt(c.fecha)}</td>
                                  <td className="font-monospace">{c.recibo || '—'}</td>
                                  <td>{c.concepto || '—'}</td>
                                  <td>{c.piso || '—'}</td>
                                  <td className="text-end fw-semibold text-success">{fmtM(c.monto)}</td>
                                  <td>{c.moneda || '—'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                    {cobros.length > 0 && (
                      <div className="card-footer d-flex justify-content-end align-items-center gap-4 py-2">
                        <span className="text-muted small">Total Cobrado:</span>
                        <span className="fw-bold fs-6 text-success">
                          {fmtM(totalCobros)} {sobreData?.moneda || ''}
                        </span>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="modal-footer py-2">
              <button className="btn btn-outline-secondary btn-sm" onClick={() => setSobreModal(false)}>
                <i className="bi bi-x-circle me-1" />Cerrar
              </button>
              <button className="btn btn-primary btn-sm fw-semibold" onClick={handlePrint}>
                <i className="bi bi-printer me-1" />Imprimir
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
