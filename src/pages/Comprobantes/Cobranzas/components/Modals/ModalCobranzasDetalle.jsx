import React, { useMemo } from 'react';

const FMT_FECHA = (val) => {
  if (!val) return '—';
  const d = typeof val === 'string' ? val.split('T')[0] : String(val);
  return d;
};

const FMT_MONTO = (val) => (val != null ? Number(val).toFixed(2) : '0.00');

// ─────────────────────────────────────────────────────────────────────────────
// GraficoPagos: equivalente al REPORT FORM GRAFICO del sistema FoxPro legacy
//   - Ordena cargos cronológicamente
//   - Asigna el pago disponible (aCuenta) de más reciente a más antiguo
//   - Muestra 4 semanas por período marcando la semana actual (como chr(151) en FoxPro)
// ─────────────────────────────────────────────────────────────────────────────
function GraficoPagos({ cargos, aCuenta }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Ordenar ascendente (cronológico, igual que el gráfico FoxPro de abajo a arriba)
  const sorted = [...cargos].sort((a, b) => {
    const da = a.fInicio ? new Date(a.fInicio) : new Date(a.fecha || 0);
    const db = b.fInicio ? new Date(b.fInicio) : new Date(b.fecha || 0);
    return da - db;
  });

  // FoxPro: "go botto ... skip -1" — asigna el pagado de más reciente a más antiguo
  let remaining = Number(aCuenta) || 0;
  const withPay = [...sorted].reverse().map(c => {
    const monto = Number(c.monto) || 0;
    const paid = Math.max(0, Math.min(remaining, monto));
    remaining = Math.max(0, remaining - monto);
    return { ...c, monto, paid, pct: monto > 0 ? Math.round((paid / monto) * 100) : 0 };
  }).reverse();

  // FoxPro: marca la semana actual dentro del período (k=1..4, zf2-8, zf2-16, zf2-24, zf1)
  const getWeek = (fInicio, fFinal) => {
    if (!fInicio || !fFinal) return null;
    const zf1 = new Date(fInicio); zf1.setHours(0, 0, 0, 0);
    const zf2 = new Date(fFinal);  zf2.setHours(0, 0, 0, 0);
    const zf2m1 = new Date(zf2.getTime() - 86400000); // zf2 - 1 día
    if (today >= new Date(zf2m1.getTime() - 8  * 86400000) && today <= zf2m1)                                             return 4;
    if (today >= new Date(zf2m1.getTime() - 16 * 86400000) && today < new Date(zf2m1.getTime() - 8  * 86400000)) return 3;
    if (today >= new Date(zf2m1.getTime() - 24 * 86400000) && today < new Date(zf2m1.getTime() - 16 * 86400000)) return 2;
    if (today >= zf1                                        && today < new Date(zf2m1.getTime() - 24 * 86400000)) return 1;
    return null;
  };

  if (!withPay.length)
    return <div className="text-muted small text-center py-3">No hay cargos para mostrar en el gráfico.</div>;

  const monedaLabel = withPay[0]?.moneda === 'SOLES' ? 'S/' : 'US$';

  return (
    <div>
      <h6 className="fw-bold text-secondary mb-2 small text-uppercase letter-spacing-1">
        <i className="bi bi-bar-chart-line me-2" />Gráfico de Pagos por Período
      </h6>
      <div style={{ overflowX: 'auto' }}>
        <table className="table table-sm small mb-0" style={{ minWidth: '520px' }}>
          <thead className="table-secondary">
            <tr>
              <th style={{ width: '105px' }}>Desde</th>
              <th style={{ width: '105px' }}>Hasta</th>
              <th className="text-end" style={{ width: '90px' }}>Monto</th>
              <th className="text-center" style={{ width: '100px' }}>Semanas</th>
              <th>Estado de pago</th>
            </tr>
          </thead>
          <tbody>
            {withPay.map((c, i) => {
              const currentWeek = getWeek(c.fInicio, c.fFinal);
              const statusCls  = c.pct === 100 ? 'table-success' : c.pct > 0 ? 'table-warning' : '';
              const barCls     = c.pct === 100 ? 'bg-success'    : c.pct > 0 ? 'bg-warning'    : 'bg-danger';
              return (
                <tr key={i} className={statusCls}>
                  <td className="text-nowrap">{FMT_FECHA(c.fInicio)}</td>
                  <td className="text-nowrap">{FMT_FECHA(c.fFinal)}</td>
                  <td className="text-end fw-semibold">{monedaLabel} {FMT_MONTO(c.monto)}</td>
                  <td className="text-center">
                    {[1, 2, 3, 4].map(w => (
                      <span
                        key={w}
                        className={`badge me-1 ${currentWeek === w ? 'bg-primary' : 'bg-light text-secondary border'}`}
                        style={{ fontSize: '0.6rem', cursor: 'default' }}
                        title={currentWeek === w ? `Hoy — Sem. ${w}` : `Sem. ${w}`}
                      >
                        {w}{currentWeek === w ? '◀' : ''}
                      </span>
                    ))}
                  </td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <div className="progress flex-grow-1" style={{ height: '14px' }}>
                        <div className={`progress-bar ${barCls}`} style={{ width: `${c.pct}%` }} />
                      </div>
                      <span className="fw-bold" style={{ minWidth: '36px', fontSize: '0.75rem' }}>{c.pct}%</span>
                      {c.pct === 100 && <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '0.8rem' }} />}
                      {c.pct === 0   && <i className="bi bi-x-circle-fill text-danger"       style={{ fontSize: '0.8rem' }} />}
                      {c.pct > 0 && c.pct < 100 && <i className="bi bi-clock-fill text-warning" style={{ fontSize: '0.8rem' }} />}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="table-light fw-bold small">
            <tr>
              <td colSpan={3} className="text-end">Total pagado (A Cuenta):</td>
              <td colSpan={2} className="text-success">
                {monedaLabel} {FMT_MONTO(Math.min(Number(aCuenta), withPay.reduce((s, c) => s + c.monto, 0)))}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

function ModalCobranzasDetalle({ detalleModal, setDetalleModal, tienda, inquilino, reg, rows, movimientos = [], cargandoMovimientos = false }) {
  if (!detalleModal) return null;

  const isMantenimiento = detalleModal === 'mantenimiento';
  const isGrafico       = detalleModal === 'grafico';
  const monedaLabel = isMantenimiento ? 'S/' : (rows[0].moneda === 'DOLARES' ? 'US$' : 'S/');

  // Totales (FoxPro: XTE y XTS)
  const { totalCargos, totalCobros, cargos } = useMemo(() => {
    let te = 0, ts = 0;
    const cargs = [];
    for (const l of movimientos) {
      if (l.op === 'E') { te += Number(l.monto) || 0; cargs.push(l); }
      else if (l.op === 'S') ts += Number(l.monto) || 0;
    }
    return { totalCargos: te, totalCobros: ts, cargos: cargs };
  }, [movimientos]);

  const saldoFinal = totalCargos - totalCobros;

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ background: 'rgba(0,0,0,0.45)', zIndex: 1055 }}
      onClick={e => { if (e.target === e.currentTarget) setDetalleModal(null); }}
    >
      <div className="modal-dialog modal-xl modal-dialog-scrollable">
        <div className="modal-content">

          {/* Header */}
          <div className="modal-header py-2 bg-primary text-white">
            <h6 className="modal-title fw-bold mb-0">
              {detalleModal === 'alquileres' && 'Estado de Cuenta — Alquileres'}
              {detalleModal === 'mantenimiento' && 'Estado de Cuenta — Mantenimiento'}
              {detalleModal === 'grafico' && 'Ver Detalle con Gráfico — Alquileres'}
            </h6>
            <button type="button" className="btn-close btn-close-white" onClick={() => setDetalleModal(null)} />
          </div>

          <div className="modal-body pb-2">
            {/* Info tienda */}
            <div className="d-flex gap-3 mb-3 small text-muted">
              <span><strong>Tienda:</strong> {tienda || '—'}</span>
              <span><strong>Inquilino:</strong> {inquilino || '—'}</span>
              <span><strong>Reg:</strong> {reg || '—'}</span>
            </div>

            {/* Resumen de saldos */}
            <div className="row g-2 mb-3">
              {!isMantenimiento ? (
                <>
                  <div className="col-md-3">
                    <div className="card card-body py-2 text-center bg-light border-0">
                      <div className="text-muted small">Total Alquileres</div>
                      <div className="fw-bold">{monedaLabel} {FMT_MONTO(rows[0].total)}</div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="card card-body py-2 text-center bg-light border-0">
                      <div className="text-muted small">A Cuenta</div>
                      <div className="fw-bold text-success">{monedaLabel} {FMT_MONTO(rows[0].aCta)}</div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="card card-body py-2 text-center bg-light border-0">
                      <div className="text-muted small">Saldo</div>
                      <div className={`fw-bold ${Number(rows[0].saldo) > 0 ? 'text-danger' : 'text-success'}`}>
                        {monedaLabel} {FMT_MONTO(rows[0].saldo)}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="col-md-4">
                    <div className="card card-body py-2 text-center bg-light border-0">
                      <div className="text-muted small">Total Mantenimiento</div>
                      <div className="fw-bold">S/ {FMT_MONTO(rows[1].total)}</div>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card card-body py-2 text-center bg-light border-0">
                      <div className="text-muted small">Saldo</div>
                      <div className={`fw-bold ${Number(rows[1].saldo) > 0 ? 'text-danger' : 'text-success'}`}>
                        S/ {FMT_MONTO(rows[1].saldo)}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Tabla estado de cuenta */}
            {cargandoMovimientos ? (
              <div className="text-center py-4 text-muted small">
                <div className="spinner-border spinner-border-sm me-2" role="status" />
                Cargando estado de cuenta…
              </div>
            ) : movimientos.length === 0 ? (
              <div className="alert alert-light text-center small">No hay movimientos registrados para esta tienda.</div>
            ) : (
              <>
                <div style={{ maxHeight: isGrafico ? '35vh' : '45vh', overflowY: 'auto' }}>
                  <table className="table table-bordered table-sm small mb-0">
                    <thead className="table-secondary sticky-top">
                      <tr>
                        <th style={{ width: '40px' }}>Op</th>
                        <th style={{ width: '95px' }}>Fecha</th>
                        <th style={{ width: '110px' }}>Recibo</th>
                        <th>Concepto</th>
                        {!isMantenimiento && <th style={{ width: '55px' }}>Mes</th>}
                        <th className="text-end" style={{ width: '100px' }}>Monto</th>
                        <th style={{ width: '70px' }}>Moneda</th>
                      </tr>
                    </thead>
                    <tbody>
                      {movimientos.map((l, idx) => (
                        <tr key={idx} className={l.op === 'E' ? '' : 'table-success'}>
                          <td className="text-center fw-bold">
                            <span className={`badge ${l.op === 'E' ? 'bg-danger' : 'bg-success'}`}>
                              {l.op === 'E' ? 'Cargo' : 'Pago'}
                            </span>
                          </td>
                          <td className="text-nowrap">{FMT_FECHA(l.fecha)}</td>
                          <td className="text-nowrap">{l.recibo || '—'}</td>
                          <td>{l.concepto || '—'}</td>
                          {!isMantenimiento && <td className="text-center">{l.mes ?? '—'}</td>}
                          <td className="text-end fw-semibold">
                            {monedaLabel} {FMT_MONTO(l.monto)}
                          </td>
                          <td className="small text-muted">{l.moneda || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="table-light fw-bold">
                      <tr>
                        <td colSpan={isMantenimiento ? 3 : 4} className="text-end">Total Cargos:</td>
                        <td className="text-end text-danger">{monedaLabel} {FMT_MONTO(totalCargos)}</td>
                        <td />
                      </tr>
                      <tr>
                        <td colSpan={isMantenimiento ? 3 : 4} className="text-end">Total Cobros:</td>
                        <td className="text-end text-success">{monedaLabel} {FMT_MONTO(totalCobros)}</td>
                        <td />
                      </tr>
                      <tr className={saldoFinal > 0 ? 'table-danger' : 'table-success'}>
                        <td colSpan={isMantenimiento ? 3 : 4} className="text-end">Saldo:</td>
                        <td className="text-end">{monedaLabel} {FMT_MONTO(saldoFinal)}</td>
                        <td />
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* Sección gráfico — equivalente a REPORT FORM GRAFICO de FoxPro */}
                {isGrafico && (
                  <div className="border-top pt-3 mt-2">
                    <GraficoPagos cargos={cargos} aCuenta={Number(rows[0].aCta) || 0} />
                  </div>
                )}
              </>
            )}
          </div>

          <div className="modal-footer py-2">
            <span className="text-muted small me-auto">
              {!cargandoMovimientos && movimientos.length > 0 &&
                `${movimientos.filter(l => l.op === 'E').length} cargos · ${movimientos.filter(l => l.op === 'S').length} cobros`}
            </span>
            <button className="btn btn-secondary btn-sm" onClick={() => setDetalleModal(null)}>Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalCobranzasDetalle;
