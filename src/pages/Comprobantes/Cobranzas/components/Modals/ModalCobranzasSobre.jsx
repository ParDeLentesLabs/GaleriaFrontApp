import React, { useMemo } from 'react';

const fmt = (d) => {
  if (!d) return '—';
  const dt = new Date(d);
  return isNaN(dt) ? '—' : dt.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const fmtMonto = (n) => (n == null ? '—' : Number(n).toLocaleString('es-PE', { minimumFractionDigits: 2 }));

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

  const totalCobros = useMemo(
    () => cobros.reduce((s, r) => s + (parseFloat(r.monto) || 0), 0),
    [cobros]
  );

  if (!sobreModal) return null;

  const handlePrint = () => window.print();

  return (
    <div className="sobre-print-root">
      <style>{`
        @page { size: A4 portrait; margin: 12mm; }
        @media print {
          body * { visibility: hidden; }
          .sobre-print-area, .sobre-print-area * { visibility: visible; }
          .sobre-print-area { position: absolute; left: 0; top: 0; width: 100%; padding: 0 !important; }
          .sobre-no-print { display: none !important; }
          table { page-break-inside: auto; }
          tr { page-break-inside: avoid; }
          thead { display: table-header-group; }
        }
      `}</style>

      {/* ── Overlay ── */}
      <div
        className="modal-backdrop fade show sobre-no-print"
        style={{ zIndex: 1050 }}
        onClick={() => setSobreModal(false)}
      />

      {/* ── Modal ── */}
      <div
        className="modal d-block"
        style={{ zIndex: 1055 }}
        tabIndex="-1"
        role="dialog"
      >
        <div
          className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable"
          role="document"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-content">

            {/* Header */}
            <div className="modal-header sobre-no-print" style={{ background: '#6f42c1', color: '#fff' }}>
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
            <div className="modal-body p-3 sobre-print-area">
              {cargandoSobre ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status" />
                  <div className="mt-2 text-muted small">Cargando datos del sobre…</div>
                </div>
              ) : (
                <>
                  {/* ── Info del inquilino y contrato ── */}
                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <div className="card border-0 shadow-sm h-100">
                        <div className="card-header py-2 fw-semibold text-primary bg-light">
                          <i className="bi bi-person me-1" />Datos del Inquilino
                        </div>
                        <div className="card-body py-2">
                          <table className="table table-sm table-borderless mb-0" style={{ fontSize: '0.82rem' }}>
                            <tbody>
                              <tr>
                                <td className="text-muted fw-semibold" style={{ width: '40%' }}>Nombre</td>
                                <td className="fw-bold">{inquilino || '—'}</td>
                              </tr>
                              <tr>
                                <td className="text-muted fw-semibold">DNI</td>
                                <td>{sobreData?.dni || '—'}</td>
                              </tr>
                              <tr>
                                <td className="text-muted fw-semibold">RUC</td>
                                <td>{sobreData?.ruc || '—'}</td>
                              </tr>
                              <tr>
                                <td className="text-muted fw-semibold">Rep. Legal</td>
                                <td>{sobreData?.representanteLegal || '—'}</td>
                              </tr>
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
                                  {fmtMonto(sobreData?.pagoMensual)}
                                  {sobreData?.moneda ? ` ${sobreData.moneda}` : ''}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ── Tabla de cobros ── */}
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
                                <th>Fecha</th>
                                <th>Recibo</th>
                                <th>Concepto</th>
                                <th>Piso</th>
                                <th className="text-end">Monto</th>
                                <th>Moneda</th>
                              </tr>
                            </thead>
                            <tbody>
                              {cobros.map((c, i) => (
                                <tr key={i}>
                                  <td className="text-nowrap">{fmt(c.fecha)}</td>
                                  <td className="font-monospace">{c.recibo || '—'}</td>
                                  <td>{c.concepto || '—'}</td>
                                  <td>{c.piso || '—'}</td>
                                  <td className="text-end fw-semibold text-success">
                                    {fmtMonto(c.monto)}
                                  </td>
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
                          {fmtMonto(totalCobros)} {sobreData?.moneda || ''}
                        </span>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="modal-footer py-2 sobre-no-print">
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
