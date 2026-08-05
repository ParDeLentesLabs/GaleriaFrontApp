import React, { useMemo } from 'react';
import { ButtonSpinner } from '../../../../../components/Spinner';
import { formatNumber } from '../../../../../utils/formatters';

const FMT_FECHA = (val) => {
  if (!val) return '—';
  const d = typeof val === 'string' ? val.split('T')[0] : String(val);
  return d;
};

const FMT_MONTO = (val) => formatNumber(val, 2);

// ─────────────────────────────────────────────────────────────────────────────
// GraficoPagos: equivalente al REPORT FORM GRAFICO del sistema FoxPro legacy
//   - Ordena cargos cronológicamente (1=más antiguo en la base, N=más reciente en la cima)
//   - Asigna el pago disponible de más reciente a más antiguo (FoxPro: go bott skip -1)
//   - Muestra barras horizontales con trama, anotaciones de total contrato y total pagos
// ─────────────────────────────────────────────────────────────────────────────
function GraficoPagos({ cargos, aCuenta, inquilino, tienda, moneda, nMeses, pagoMensual, fInicio, fFinal }) {
  // Nombre de galería desde localStorage
  const galeriaNombre = (() => {
    try { return JSON.parse(localStorage.getItem('selectedGaleria'))?.nombre || 'Galería'; } catch { return 'Galería'; }
  })();

  const fechaActual = new Date().toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });

  const fmtDate = (d) => {
    if (!d) return '—';
    const s = (typeof d === 'string' && d.includes('T')) ? d.split('T')[0] : d;
    const parts = String(s).split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return s;
  };

  // Ordenar ascendente (cronológico: 1=más antiguo → N=más reciente)
  const sorted = [...cargos].sort((a, b) => {
    const da = a.fInicio ? new Date(a.fInicio) : new Date(a.fecha || 0);
    const db = b.fInicio ? new Date(b.fInicio) : new Date(b.fecha || 0);
    return da - db;
  });

  // FoxPro: "go botto ... skip -1" — asigna el pagado de más reciente a más antiguo
  const withPay = (() => {
    const { rows } = [...sorted].reverse().reduce((acc, c) => {
      const monto = Number(c.monto) || 0;
      const paid  = Math.max(0, Math.min(acc.remaining, monto));
      return {
        remaining: Math.max(0, acc.remaining - monto),
        rows: [...acc.rows, { ...c, monto, paid, pct: monto > 0 ? Math.round((paid / monto) * 100) : 0 }],
      };
    }, { remaining: Number(aCuenta) || 0, rows: [] });
    return rows.reverse();
  })(); // volver a orden cronológico

  if (!withPay.length)
    return <div className="text-muted small text-center py-3">No hay cargos para mostrar en el gráfico.</div>;

  const totalContrato = withPay.reduce((s, c) => s + c.monto, 0);
  const totalPagos    = Math.min(Number(aCuenta), totalContrato);
  const monedaLabel   = (moneda === 'DOLARES' || withPay[0]?.moneda === 'DOLARES') ? 'US$' : 'S/';
  const monedaDisplay = moneda === 'DOLARES' ? 'DOLARE' : (moneda || '—');
  const maxMonto      = Math.max(...withPay.map(c => c.monto), 1);

  // Mostrar de arriba a abajo: período N en la cima, período 1 en la base
  const displayRows = [...withPay].reverse();

  // Índice (dentro de displayRows, de arriba hacia abajo) en que cambia de pagado a no-pagado
  // Usamos para anotar "Total pagos" entre la última barra pagada y la primera sin pagar
  const lastPaidDisplayIdx = displayRows.findIndex(c => c.pct < 100);

  return (
    <div style={{
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '0.78rem',
      background: '#fff',
      padding: '14px 16px',
      border: '1px solid #bbb',
      borderRadius: '4px',
    }}>
      {/* ── Cabecera (galería + fecha actual) ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 'bold' }}>
        <span>{galeriaNombre}</span>
        <span>FECHA ACTUAL : {fechaActual}</span>
      </div>

      {/* ── Caja de período de contrato ── */}
      <div style={{
        textAlign: 'center', border: '1px solid #555',
        padding: '4px 10px', marginBottom: '12px',
        display: 'inline-block', width: '100%', boxSizing: 'border-box',
      }}>
        Contrato desde&nbsp; <strong>{fmtDate(fInicio)}</strong> &nbsp;hasta&nbsp; <strong>{fmtDate(fFinal)}</strong>
      </div>

      {/* ── Tabla resumen (Inquilino / Tienda / Moneda / Meses / Pago Mensual / Total) ── */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '16px' }}>
        <thead>
          <tr style={{ background: '#d8d8d8' }}>
            {['Inquilino', 'Tienda', 'Moneda', 'Meses', 'Pago Mensual', 'Total'].map(h => (
              <th key={h} style={{ border: '1px solid #999', padding: '3px 6px',
                textAlign: h === 'Inquilino' ? 'left' : 'center' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ border: '1px solid #999', padding: '3px 6px' }}>{inquilino || '—'}</td>
            <td style={{ border: '1px solid #999', padding: '3px 6px', textAlign: 'center' }}>{tienda || '—'}</td>
            <td style={{ border: '1px solid #999', padding: '3px 6px', textAlign: 'center' }}>{monedaDisplay}</td>
            <td style={{ border: '1px solid #999', padding: '3px 6px', textAlign: 'center' }}>{nMeses || withPay.length}</td>
            <td style={{ border: '1px solid #999', padding: '3px 6px', textAlign: 'right' }}>{FMT_MONTO(pagoMensual)}</td>
            <td style={{ border: '1px solid #999', padding: '3px 6px', textAlign: 'right', fontWeight: 'bold' }}>{FMT_MONTO(totalContrato)}</td>
          </tr>
        </tbody>
      </table>

      {/* ── Gráfico de barras horizontales ── */}
      <div style={{ position: 'relative' }}>
        {/* Anotación: Total contrato — encima de la primera barra (la más reciente) */}
        <div style={{
          display: 'flex', alignItems: 'center',
          marginBottom: '2px', paddingLeft: '148px', gap: '4px',
          color: '#333', fontSize: '0.72rem',
        }}>
          <span style={{ borderLeft: '2px solid #1d4ed8', paddingLeft: '6px', fontStyle: 'italic' }}>
            Total contrato {monedaLabel} {FMT_MONTO(totalContrato)}
          </span>
        </div>

        {displayRows.map((c, i) => {
          const periodNum   = displayRows.length - i; // 1 en la base, N en la cima
          const barPct      = maxMonto > 0 ? (c.monto / maxMonto) * 100 : 0;
          const isPaid      = c.pct >= 99;
          const isPartial   = c.pct > 0 && !isPaid;

          const barBg = isPaid
            ? 'repeating-linear-gradient(135deg,#1d4ed8 0px,#1d4ed8 4px,#93c5fd 4px,#93c5fd 12px)'
            : isPartial
              ? 'repeating-linear-gradient(135deg,#b45309 0px,#b45309 4px,#fde68a 4px,#fde68a 12px)'
              : 'repeating-linear-gradient(135deg,#9ca3af 0px,#9ca3af 3px,#e5e7eb 3px,#e5e7eb 9px)';

          return (
            <React.Fragment key={i}>
              {/* Separador "Total pagos" justo antes de la primera barra SIN pagar */}
              {i === lastPaidDisplayIdx && lastPaidDisplayIdx > 0 && (
                <div style={{
                  display: 'flex', alignItems: 'center',
                  paddingLeft: '148px', marginBottom: '2px', marginTop: '2px',
                  fontSize: '0.72rem', color: '#555', gap: '6px',
                }}>
                  <span style={{ borderLeft: '2px dashed #6b7280', paddingLeft: '6px', fontStyle: 'italic' }}>
                    Total pagos {monedaLabel} {FMT_MONTO(totalPagos)}
                  </span>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px', gap: '0' }}>
                {/* Etiqueta del período */}
                <div style={{
                  minWidth: '126px', maxWidth: '126px',
                  fontSize: '0.68rem', textAlign: 'right',
                  color: '#555', whiteSpace: 'nowrap', paddingRight: '4px',
                }}>
                  ({fmtDate(c.fInicio)}-{fmtDate(c.fFinal)})
                </div>

                {/* Número de período */}
                <div style={{
                  minWidth: '16px', textAlign: 'center',
                  fontWeight: 'bold', fontSize: '0.78rem', color: '#222',
                }}>
                  {periodNum}
                </div>

                {/* Eje (separador visual) */}
                <div style={{ color: '#555', margin: '0 2px', fontSize: '0.75rem', userSelect: 'none' }}>─┤</div>

                {/* Barra */}
                <div style={{ flex: 1, height: '26px', position: 'relative', background: '#f0f0f0', border: '1px solid #ccc', borderRadius: '2px' }}>
                  <div style={{
                    position: 'absolute', left: 0, top: 0, bottom: 0,
                    width: `${barPct}%`,
                    background: barBg,
                    borderRadius: '2px 0 0 2px',
                    minWidth: barPct > 0 ? '4px' : '0',
                  }} />
                </div>

                {/* Monto a la derecha (solo si pagado) */}
                <div style={{
                  minWidth: '58px', textAlign: 'right',
                  fontSize: '0.72rem', paddingLeft: '6px',
                  fontWeight: isPaid ? 'bold' : 'normal',
                  color: isPaid ? '#111' : isPartial ? '#92400e' : '#ccc',
                }}>
                  {isPaid ? FMT_MONTO(c.monto)
                    : isPartial ? FMT_MONTO(c.paid)
                    : ''}
                </div>
              </div>
            </React.Fragment>
          );
        })}

        {/* Cuando todos los períodos están pagados, mostrar "Total pagos" al final */}
        {lastPaidDisplayIdx === -1 && (
          <div style={{
            display: 'flex', alignItems: 'center',
            paddingLeft: '148px', marginTop: '4px',
            fontSize: '0.72rem', color: '#555',
          }}>
            <span style={{ borderTop: '1px dashed #6b7280', paddingTop: '4px', fontStyle: 'italic' }}>
              Total pagos {monedaLabel} {FMT_MONTO(totalPagos)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

function ModalCobranzasDetalle({ detalleModal, setDetalleModal, tienda, inquilino, reg, rows, movimientos = [], cargandoMovimientos = false, nMeses, pagoMensual, fInicio, fFinal }) {
  const isMantenimiento = detalleModal === 'mantenimiento';
  const isGrafico       = detalleModal === 'grafico';
  const monedaLabel = isMantenimiento ? 'S/' : (rows?.[0]?.moneda === 'DOLARES' ? 'US$' : 'S/');

  // Totales (FoxPro: XTE y XTS)
  const orderedMovimientos = useMemo(() => {
    return [...movimientos].sort((a, b) => {
      const fa = new Date(a.fecha || a.fInicio || 0).getTime();
      const fb = new Date(b.fecha || b.fInicio || 0).getTime();
      return fb - fa;
    });
  }, [movimientos]);

  const { totalCargos, totalCobros, cargos } = useMemo(() => {
    let te = 0, ts = 0;
    const cargs = [];
    for (const l of orderedMovimientos) {
      if (l.op === 'E') { te += Number(l.monto) || 0; cargs.push(l); }
      else if (l.op === 'S') ts += Number(l.monto) || 0;
    }
    return { totalCargos: te, totalCobros: ts, cargos: cargs };
  }, [orderedMovimientos]);

  const saldoFinal = totalCargos - totalCobros;

  if (!detalleModal) return null;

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
              <div className="alert alert-info py-2 mb-3 small">
                Movimientos ordenados por fecha, más recientes primero. Usa los botones de detalle para ver estado o gráfico.
              </div>
              <div className="row g-3 mb-3">
                {isMantenimiento ? (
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
                <ButtonSpinner />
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
                      {orderedMovimientos.map((l, idx) => (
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
                    <GraficoPagos
                      cargos={cargos}
                      aCuenta={Number(rows[0].aCta) || 0}
                      inquilino={inquilino}
                      tienda={tienda}
                      moneda={rows[0].moneda}
                      nMeses={nMeses}
                      pagoMensual={pagoMensual}
                      fInicio={fInicio}
                      fFinal={fFinal}
                    />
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
