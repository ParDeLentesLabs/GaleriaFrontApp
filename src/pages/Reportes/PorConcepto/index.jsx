import React, { useState, useCallback } from 'react';
import cobranzasService from '../../../api/services/cobranzasService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { ButtonSpinner } from '../../../components/Spinner';
import { toLocalISODate } from '../../../utils/formatters';

function fmt2(n) {
  return Number(n ?? 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function fmtDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
function hoy() { return toLocalISODate(); }
function primerDiaMes() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10);
}

const GRUPOS_OPS = ['I', 'EC', 'E'];

const OP_LABEL = { I: 'Ingreso', EC: 'Egreso Caja', E: 'Gasto' };

export default function ReportePorConceptoView() {
  const [fechaDesde, setFechaDesde] = useState(primerDiaMes());
  const [fechaHasta, setFechaHasta] = useState(hoy());
  const [datos,      setDatos]      = useState([]);
  const [cargando,   setCargando]   = useState(false);
  const [consultado, setConsultado] = useState(false);
  const [error,      setError]      = useState('');

  async function handleConsultar() {
    setError('');
    setCargando(true);
    setConsultado(false);
    try {
      const historial = await cobranzasService.getHistorial({ fechaDesde, fechaHasta });
      setDatos(historial);
      setConsultado(true);
    } catch (e) {
      setError(e?.response?.data?.message ?? 'Error al cargar el historial.');
    } finally {
      setCargando(false);
    }
  }

  // Agrupar por Grupo (concepto operativo). Soles y dólares son los que entraron a la caja, con la
  // regla única de ingresos de la API (la de Movimiento de Caja): el recibo en dólares pagado en soles
  // suma sus soles. Antes se contaba en dólares y «DÓLARES» con tilde caía en soles.
  const agrupado = datos.reduce((acc, mov) => {
    const key = mov.grupo?.toUpperCase() || 'SIN GRUPO';
    if (!acc[key]) acc[key] = { total: 0, soles: 0, dolares: 0, count: 0, movimientos: [] };
    const soles   = Number(mov.ingresoSoles) || 0;
    const dolares = Number(mov.ingresoDolares) || 0;
    acc[key].total   += soles + dolares;
    acc[key].count   += 1;
    acc[key].soles   += soles;
    acc[key].dolares += dolares;
    acc[key].movimientos.push(mov);
    return acc;
  }, {});

  const grupos = Object.entries(agrupado).sort((a, b) => b[1].total - a[1].total);
  const grandTotalSoles   = grupos.reduce((s, [, g]) => s + g.soles,   0);
  const grandTotalDolares = grupos.reduce((s, [, g]) => s + g.dolares, 0);

  const handleExport = useCallback(() => {
    if (!datos.length) return;
    exportXlsx([
      { label: 'Fecha',    value: m => fmtDate(m.fecha) },
      { label: 'Grupo',    value: m => m.grupo ?? '' },
      { label: 'Tienda',   value: m => m.tienda ?? '' },
      { label: 'Piso',     value: m => m.piso ?? '' },
      { label: 'Inquilino',value: m => m.inquilino ?? '' },
      { label: 'Recibo',   value: m => m.recibo ?? '' },
      { label: 'Monto',    value: m => (m.monto ?? 0).toFixed(2) },
      { label: 'Moneda',   value: m => m.moneda ?? '' },
    ], datos, `POR_CONCEPTO_${fechaDesde}_${fechaHasta}.csv`, { textColumns: [2, 5] });
  }, [datos, fechaDesde, fechaHasta]);

  const COLORES = {
    ALQUILER:      'bg-primary',
    MANTENIMIENTO: 'bg-info',
    ARBITRIO:      'bg-warning',
    VARIOS:        'bg-secondary',
  };

  return (
    <div className="card shadow-sm">
      <div className="card-body p-4">
        {/* Filtros */}
        <div className="bg-light rounded p-3 mb-3 border">
          <div className="row g-3 align-items-end">
            <div className="col-md-3">
              <label htmlFor="por-concepto-desde" className="form-label fw-semibold" style={{ fontSize: '0.82rem' }}>Desde</label>
              <input id="por-concepto-desde" type="date" className="form-control form-control-sm"
                value={fechaDesde} onChange={e => { setFechaDesde(e.target.value); setConsultado(false); }} />
            </div>
            <div className="col-md-3">
              <label htmlFor="por-concepto-hasta" className="form-label fw-semibold" style={{ fontSize: '0.82rem' }}>Hasta</label>
              <input id="por-concepto-hasta" type="date" className="form-control form-control-sm"
                value={fechaHasta} onChange={e => { setFechaHasta(e.target.value); setConsultado(false); }} />
            </div>
            <div className="col-auto">
              <button className="btn btn-primary btn-sm"
                style={{ whiteSpace: 'nowrap' }}
                onClick={handleConsultar} disabled={cargando}>
                {cargando
                  ? <><ButtonSpinner />Cargando…</>
                  : <><i className="bi bi-bar-chart me-1" />Consultar</>
                }
              </button>
            </div>
            {consultado && (
              <div className="col-md-4 d-flex gap-3 justify-content-end align-items-center small flex-wrap">
                <span className="text-muted">{datos.length} mov.</span>
                <span className="fw-semibold">S/ {fmt2(grandTotalSoles)}</span>
                {grandTotalDolares > 0 && <span className="fw-semibold text-warning-emphasis">US$ {fmt2(grandTotalDolares)}</span>}
                {datos.length > 0 && (
                  <button className="btn btn-outline-success btn-sm" onClick={handleExport}>
                    <i className="bi bi-file-earmark-excel me-1" />Excel
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="alert alert-danger py-2 px-3 mb-3 small">
            <i className="bi bi-exclamation-circle me-2" />{error}
          </div>
        )}

        {consultado && grupos.length === 0 && (
          <div className="text-center text-muted py-5">
            <i className="bi bi-inbox display-4 d-block mb-3" />
            <p>Sin movimientos en el rango seleccionado.</p>
          </div>
        )}

        {consultado && grupos.length > 0 && (
          <>
            {/* Resumen por concepto */}
            <div className="row g-3 mb-4">
              {grupos.map(([key, g]) => {
                const pctSoles   = grandTotalSoles   > 0 ? (g.soles   / grandTotalSoles)   * 100 : 0;
                const pctDolares = grandTotalDolares > 0 ? (g.dolares / grandTotalDolares) * 100 : 0;
                const badgeCls   = COLORES[key] ?? 'bg-dark';
                return (
                  <div className="col-md-4 col-lg-3" key={key}>
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body p-3">
                        <div className="d-flex align-items-center mb-2">
                          <span className={`badge ${badgeCls} me-2`} style={{ fontSize: '0.70rem' }}>{key}</span>
                          <span className="text-muted small ms-auto">{g.count} mov.</span>
                        </div>
                        {g.soles > 0 && (
                          <>
                            <div className="d-flex justify-content-between small mb-1">
                              <span className="text-muted">Soles</span>
                              <strong>S/ {fmt2(g.soles)}</strong>
                            </div>
                            <div className="progress mb-2" style={{ height: 5 }}>
                              <div className="progress-bar" style={{ width: `${pctSoles}%` }} />
                            </div>
                          </>
                        )}
                        {g.dolares > 0 && (
                          <>
                            <div className="d-flex justify-content-between small mb-1">
                              <span className="text-muted">Dólares</span>
                              <strong className="text-warning-emphasis">US$ {fmt2(g.dolares)}</strong>
                            </div>
                            <div className="progress" style={{ height: 5 }}>
                              <div className="progress-bar bg-warning" style={{ width: `${pctDolares}%` }} />
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Tabla detalle agrupada */}
            {grupos.map(([key, g]) => (
              <div className="mb-4" key={key}>
                <div className="d-flex align-items-center mb-2">
                  <span className={`badge ${COLORES[key] ?? 'bg-dark'} me-2`}>{key}</span>
                  <span className="fw-semibold me-3">{g.count} movimiento(s)</span>
                  {g.soles   > 0 && <span className="text-muted small me-2">S/ {fmt2(g.soles)}</span>}
                  {g.dolares > 0 && <span className="text-warning-emphasis small">US$ {fmt2(g.dolares)}</span>}
                </div>
                <div className="table-responsive">
                  <table className="table table-sm table-hover mb-0 border" style={{ fontSize: '0.78rem' }}>
                    <thead className="table-light">
                      <tr>
                        <th>Fecha</th>
                        <th>Tienda</th>
                        <th>Piso</th>
                        <th>Inquilino</th>
                        <th>Recibo</th>
                        <th className="text-end">Monto</th>
                        <th className="ps-3">Moneda</th>
                      </tr>
                    </thead>
                    <tbody>
                      {g.movimientos.slice(0, 50).map((m, i) => (
                        <tr key={i}>
                          <td>{fmtDate(m.fecha)}</td>
                          <td className="fw-semibold">{m.tienda ?? '—'}</td>
                          <td>{m.piso ?? '—'}</td>
                          <td>{m.inquilino ?? '—'}</td>
                          <td>{m.recibo ?? '—'}</td>
                          <td className="text-end">{fmt2(m.monto)}</td>
                          <td className="ps-3">{m.moneda ?? '—'}</td>
                        </tr>
                      ))}
                      {g.movimientos.length > 50 && (
                        <tr className="table-warning">
                          <td colSpan={7} className="text-center small">
                            <i className="bi bi-info-circle me-1" />
                            Se muestran 50 de {g.movimientos.length} — usa el botón <strong>Excel</strong> para exportar todos.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </>
        )}

        {!consultado && !cargando && (
          <div className="text-center text-muted py-5">
            <i className="bi bi-pie-chart display-4 d-block mb-3 text-secondary" />
            <p>Seleccione un rango de fechas y haga clic en <strong>Consultar</strong>.</p>
          </div>
        )}
      </div>
    </div>
  );
}
