import React, { useState } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { useTipoCambio } from './hooks/useTipoCambio';
import TipoCambioDiaCard from './components/TipoCambioDiaCard';
import ModalAyuda from '../../../components/ModalAyuda';
import ModalConfirmar from '../../../components/ModalConfirmar';
import { AYUDA } from '../../../data/ayudaContent';
import { exportXlsx } from '../../../utils/exportXlsx';
import '../../../styles/pages/TipoCambio.css';
import { SectionSpinner, ButtonSpinner } from '../../../components/Spinner';
import { toLocalISODate } from '../../../utils/formatters';
import useAuth from '../../../hooks/useAuth';
import { esSoloConsulta, MOTIVO_SOLO_CONSULTA } from '../../../utils/roleUtils';

const MESES = [
  { v: 1, l: 'Enero' }, { v: 2, l: 'Febrero' }, { v: 3, l: 'Marzo' },
  { v: 4, l: 'Abril' }, { v: 5, l: 'Mayo' }, { v: 6, l: 'Junio' },
  { v: 7, l: 'Julio' }, { v: 8, l: 'Agosto' }, { v: 9, l: 'Setiembre' },
  { v: 10, l: 'Octubre' }, { v: 11, l: 'Noviembre' }, { v: 12, l: 'Diciembre' },
];

function formatFecha(isoDate) {
  if (!isoDate) return '-';
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

export default function TipoCambioPage() {
  const h = useTipoCambio();
  const { user } = useAuth();
  // Consulta (Lector): ve el histórico, no carga ni corrige (la API lo frena igual).
  const soloConsulta = esSoloConsulta(user);
  const motivo = soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined;
  const [showAyuda, setShowAyuda] = useState(false);
  const [porEliminar, setPorEliminar] = useState(null);

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Tipo de Cambio', path: '/mantenimiento/tipo-cambio' },
  ];

  const hasFilters = h.filters.anio || h.filters.mes || h.filters.fechaDesde || h.filters.fechaHasta;

  return (
    <div className="tipo-cambio-container">
      <Breadcrumb items={breadcrumbItems} />

      {/* ── TC de Hoy ─────────────────────────────── */}
      <div className="card tc-hoy-card mb-4">
        <div className="card-body p-4">
          <div className="row align-items-center g-3">
            <div className="col-auto">
              <i className="bi bi-currency-exchange" style={{ fontSize: '2.5rem', opacity: 0.9 }}></i>
            </div>
            <div className="col">
              <div className="tc-label mb-1">Tipo de cambio SUNAT — hoy</div>
              {h.loadingHoy ? (
                <div className="d-flex align-items-center gap-2">
                  <ButtonSpinner />
                  <span className="small opacity-75">Consultando SUNAT…</span>
                </div>
              ) : h.errorHoy ? (
                <div className="small opacity-75">
                  <i className="bi bi-exclamation-triangle me-1"></i>{h.errorHoy}
                </div>
              ) : h.tcHoy ? (
                <div className="row g-3 align-items-center">
                  <div className="col-auto">
                    <div className="tc-label">Compra</div>
                    <div className="tc-rate">S/ {Number(h.tcHoy.compra).toFixed(4)}</div>
                  </div>
                  <div className="col-auto px-3 opacity-50 d-none d-sm-block">
                    <i className="bi bi-arrow-left-right fs-4"></i>
                  </div>
                  <div className="col-auto">
                    <div className="tc-label">Venta</div>
                    <div className="tc-rate">S/ {Number(h.tcHoy.venta).toFixed(4)}</div>
                  </div>
                  <div className="col-auto">
                    <span className="tc-badge">{h.tcHoy.moneda ?? 'USD'}</span>
                    <span className="tc-badge ms-2">{h.tcHoy.fuente ?? 'SUNAT'}</span>
                  </div>
                </div>
              ) : (
                <div className="small opacity-75">Sin datos para hoy.</div>
              )}
            </div>
            <div className="col-auto">
              <div className="d-flex gap-2">
                <button
                  className="btn btn-outline-info btn-sm"
                  onClick={() => setShowAyuda(true)}
                  title="Manual del módulo"
                >
                  <i className="bi bi-question-circle me-1"></i>Ayuda
                </button>
                <button
                  className="btn btn-light btn-sm fw-semibold"
                  onClick={h.cargarHoy}
                  disabled={h.loadingHoy}
                  title="Refrescar TC de hoy"
                >
                  <i className="bi bi-arrow-clockwise me-1"></i>Refrescar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── El que escribe la oficina y usan los cobros en dólares ── */}
      <TipoCambioDiaCard soloConsulta={soloConsulta} />

      {/* ── Sincronización ───────────────────────── */}
      <div className="card tc-filters-card mb-4">
        <div className="card-body p-3">
          <div className="row g-3">
            {/* Sincronizar una fecha */}
            <div className="col-md-6">
              <h6 className="mb-2 fw-bold text-secondary">
                <i className="bi bi-cloud-download me-2"></i>Sincronizar una fecha
              </h6>
              <div className="row g-2 align-items-end">
                <div className="col-auto">
                  <label htmlFor="tipo-cambio-fecha" className="form-label small mb-1">Fecha</label>
                  <input id="tipo-cambio-fecha"
                    type="date"
                    className="form-control form-control-sm"
                    value={h.fechaSinc}
                    onChange={(e) => h.setFechaSinc(e.target.value)}
                    max={toLocalISODate()}
                  />
                </div>
                <div className="col-auto">
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={h.handleSincronizar}
                    disabled={soloConsulta || !h.fechaSinc || h.loadingSinc || h.loadingRango}
                    title={motivo}
                  >
                    {h.loadingSinc
                      ? <><ButtonSpinner />Sincronizando…</>
                      : <><i className="bi bi-cloud-arrow-down me-1"></i>Sincronizar</>}
                  </button>
                </div>
                {h.mensajeSinc && (
                  <div className="col-12">
                    <div className="alert alert-success py-1 mb-0 small">
                      <i className="bi bi-check-circle me-1"></i>{h.mensajeSinc}
                    </div>
                  </div>
                )}
                {h.errorSinc && (
                  <div className="col-12">
                    <div className="alert alert-danger py-1 mb-0 small">
                      <i className="bi bi-exclamation-triangle me-1"></i>{h.errorSinc}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Sincronizar rango */}
            <div className="col-md-6 border-start ps-3">
              <h6 className="mb-2 fw-bold text-secondary">
                <i className="bi bi-calendar-range me-2"></i>Sincronizar rango de fechas
              </h6>
              <div className="row g-2 align-items-end">
                <div className="col-auto">
                  <label htmlFor="tipo-cambio-desde" className="form-label small mb-1">Desde</label>
                  <input id="tipo-cambio-desde"
                    type="date"
                    className="form-control form-control-sm"
                    value={h.rangoDesde}
                    onChange={(e) => h.setRangoDesde(e.target.value)}
                    max={toLocalISODate()}
                  />
                </div>
                <div className="col-auto">
                  <label htmlFor="tipo-cambio-hasta" className="form-label small mb-1">Hasta</label>
                  <input id="tipo-cambio-hasta"
                    type="date"
                    className="form-control form-control-sm"
                    value={h.rangoHasta}
                    onChange={(e) => h.setRangoHasta(e.target.value)}
                    max={toLocalISODate()}
                  />
                </div>
                <div className="col-auto">
                  <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={h.handleSincronizarRango}
                    disabled={soloConsulta || !h.rangoDesde || !h.rangoHasta || h.rangoDesde > h.rangoHasta || h.loadingRango || h.loadingSinc}
                    title={motivo}
                  >
                    {h.loadingRango
                      ? <><ButtonSpinner />Procesando…</>
                      : <><i className="bi bi-cloud-arrow-down me-1"></i>Sincronizar rango</>}
                  </button>
                </div>
                {h.loadingRango && h.progresoRango && (
                  <div className="col-12">
                    <div className="progress" style={{ height: 6 }}>
                      <div
                        className="progress-bar bg-primary"
                        style={{ width: `${(h.progresoRango.procesados / h.progresoRango.total) * 100}%` }}
                      />
                    </div>
                    <small className="text-muted">
                      {h.progresoRango.procesados} / {h.progresoRango.total} días
                      {h.progresoRango.fail > 0 && <span className="text-danger ms-2">{h.progresoRango.fail} error(es)</span>}
                    </small>
                  </div>
                )}
                {!h.loadingRango && h.progresoRango && (
                  <div className="col-12">
                    <div className="alert alert-success py-1 mb-0 small">
                      <i className="bi bi-check-circle me-1"></i>
                      {h.progresoRango.ok} día(s) sincronizado(s)
                      {h.progresoRango.fail > 0 && <span className="text-danger ms-2">— {h.progresoRango.fail} sin datos</span>}
                    </div>
                  </div>
                )}
                {h.errorRango && (
                  <div className="col-12">
                    <div className="alert alert-danger py-1 mb-0 small">
                      <i className="bi bi-exclamation-triangle me-1"></i>{h.errorRango}
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-2 small text-muted">
                Útil para sincronizar un mes completo de una sola vez. Días sin datos en SUNAT se omiten.
              </div>
            </div>
          </div>

          <div className="mt-2 small text-muted border-top pt-2">
            Si la fecha ya existe en la base de datos, se devuelve el valor guardado sin llamar a la API.
          </div>
        </div>
      </div>

      {/* ── Escribir o corregir a mano ───────────── */}
      <div className="card tc-filters-card mb-4">
        <div className="card-body p-3">
          {/* El nombre dice SUNAT a propósito: quien se equivoca cargando el valor del día busca
              dónde «corregir» y termina aquí, que es el de los impuestos y no el de los cobros. */}
          <h6 className="mb-2 fw-bold text-secondary">
            <i className="bi bi-pencil-square me-2"></i>Escribir o corregir el tipo de cambio de SUNAT
          </h6>
          <div className="small text-muted mb-2">
            Este no es el que usan los cobros en dólares. Ese se carga arriba, en «Tipo de cambio del día».
          </div>
          <div className="row g-2 align-items-end">
            <div className="col-auto">
              <label className="form-label small mb-1" htmlFor="tc-man-fecha">Fecha</label>
              <input id="tc-man-fecha" type="date" className="form-control form-control-sm"
                     value={h.manual.fecha} onChange={(e) => h.cambiarManual('fecha', e.target.value)} />
            </div>
            <div className="col-auto">
              <label className="form-label small mb-1" htmlFor="tc-man-compra">Compra</label>
              <input id="tc-man-compra" type="number" step="0.0001" min="0" className="form-control form-control-sm"
                     style={{ width: 120 }} value={h.manual.compra}
                     onChange={(e) => h.cambiarManual('compra', e.target.value)} />
            </div>
            <div className="col-auto">
              <label className="form-label small mb-1" htmlFor="tc-man-venta">Venta</label>
              <input id="tc-man-venta" type="number" step="0.0001" min="0" className="form-control form-control-sm"
                     style={{ width: 120 }} value={h.manual.venta}
                     onChange={(e) => h.cambiarManual('venta', e.target.value)} />
            </div>
            <div className="col-auto">
              <button className="btn btn-success btn-sm" onClick={h.guardarManual} disabled={soloConsulta || h.guardandoManual} title={motivo}>
                {h.guardandoManual
                  ? <><ButtonSpinner />Guardando…</>
                  : <><i className="bi bi-save me-1"></i>Guardar</>}
              </button>
            </div>
          </div>
          <div className="mt-2 small text-muted">
            Para los días que SUNAT no publica (feriados) o para corregir un valor cargado mal. Si la fecha
            ya tenía tipo de cambio, se reemplaza y queda marcada como MANUAL.
          </div>
        </div>
      </div>

      {/* ── Alertas globales ──────────────────────── */}
      {h.error && (
        <div className="alert alert-danger alert-dismissible fade show mb-3" role="alert">
          {h.error}
          <button type="button" className="btn-close" onClick={h.clearAlerts}></button>
        </div>
      )}

      {/* ── Filtros de tabla ─────────────────────── */}
      <div className="card tc-filters-card mb-3">
        <div className="card-body p-3">
          <div className="row g-2 align-items-end">
            <div className="col-sm-3 col-6">
              <label htmlFor="tipo-cambio-ano" className="form-label small mb-1">Año</label>
              <select id="tipo-cambio-ano"
                className="form-select form-select-sm"
                value={h.filters.anio}
                onChange={(e) => h.handleFilterChange('anio', e.target.value)}
              >
                <option value="">Todos</option>
                {h.ANIOS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div className="col-sm-3 col-6">
              <label htmlFor="tipo-cambio-mes" className="form-label small mb-1">Mes</label>
              <select id="tipo-cambio-mes"
                className="form-select form-select-sm"
                value={h.filters.mes}
                onChange={(e) => h.handleFilterChange('mes', e.target.value)}
              >
                <option value="">Todos</option>
                {MESES.map((m) => <option key={m.v} value={m.v}>{m.l}</option>)}
              </select>
            </div>
            <div className="col-sm-3 col-6">
              <label htmlFor="tipo-cambio-desde-2" className="form-label small mb-1">Desde</label>
              <input id="tipo-cambio-desde-2"
                type="date"
                className="form-control form-control-sm"
                value={h.filters.fechaDesde}
                onChange={(e) => h.handleFilterChange('fechaDesde', e.target.value)}
              />
            </div>
            <div className="col-sm-3 col-6">
              <label htmlFor="tipo-cambio-hasta-2" className="form-label small mb-1">Hasta</label>
              <input id="tipo-cambio-hasta-2"
                type="date"
                className="form-control form-control-sm"
                value={h.filters.fechaHasta}
                onChange={(e) => h.handleFilterChange('fechaHasta', e.target.value)}
              />
            </div>
            <div className="col-sm-2 col-6">
              <label htmlFor="tipo-cambio-por-pagina" className="form-label small mb-1">Por página</label>
              <select id="tipo-cambio-por-pagina"
                className="form-select form-select-sm"
                value={h.filters.porPagina}
                onChange={(e) => h.handleFilterChange('porPagina', Number(e.target.value))}
              >
                {[10, 20, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            {hasFilters && (
              <div className="col-sm-auto col-6 d-flex align-items-end">
                <button className="btn btn-outline-secondary btn-sm" onClick={h.limpiarFiltros}>
                  <i className="bi bi-x-circle me-1"></i>Limpiar
                </button>
              </div>
            )}
            <div className="col-auto ms-auto d-flex align-items-end gap-2">
              <span className="badge bg-secondary rounded-pill">{h.total} registro(s)</span>
              {h.items.length > 0 && (
                <button
                  className="btn btn-outline-success btn-sm"
                  onClick={() => exportXlsx([
                    { label: 'Fecha',      value: r => formatFecha(r.fecha) },
                    { label: 'Compra S/',  value: r => r.compra },
                    { label: 'Venta S/',   value: r => r.venta },
                    { label: 'Moneda',     value: r => r.moneda },
                    { label: 'Fuente',     value: r => r.fuente },
                  ], h.items, 'TipoCambio.xlsx', { title: 'Historial Tipo de Cambio' })}
                  title="Exportar página actual a Excel"
                >
                  <i className="bi bi-file-earmark-excel me-1" />Excel
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Tabla ────────────────────────────────── */}
      <div className="tc-table-wrapper">
        {h.loadingLista ? (
          <SectionSpinner message="Cargando historial…" />
        ) : (
          <div className="table-responsive">
            <table className="table table-striped table-hover tc-table mb-0">
              <thead className="table-dark">
                <tr>
                  <th>#</th>
                  <th>Fecha</th>
                  <th className="text-end">Compra (S/)</th>
                  <th className="text-end">Venta (S/)</th>
                  <th>Moneda</th>
                  <th>Fuente</th>
                  <th>Registrado</th>
                  <th className="col-acciones text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {h.items.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center text-muted py-5">
                      <i className="bi bi-inbox fs-3 d-block mb-2"></i>
                      Sin datos para los filtros seleccionados.
                    </td>
                  </tr>
                ) : (
                  h.items.map((row, idx) => (
                    <tr key={row.tipoCambioId}>
                      <td className="text-muted small">
                        {(h.pagina - 1) * h.filters.porPagina + idx + 1}
                      </td>
                      <td className="fw-semibold">{formatFecha(row.fecha)}</td>
                      <td className="text-end">
                        <span className="tc-compra-badge">{Number(row.compra).toFixed(4)}</span>
                      </td>
                      <td className="text-end">
                        <span className="tc-venta-badge">{Number(row.venta).toFixed(4)}</span>
                      </td>
                      <td><span className="badge bg-light text-dark border">{row.moneda}</span></td>
                      <td><span className="badge bg-light text-dark border">{row.fuente}</span></td>
                      <td className="text-muted small">
                        {row.fechaRegistro
                          ? new Date(row.fechaRegistro).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' })
                          : '-'}
                      </td>
                      <td className="text-center text-nowrap">
                        <button className="btn btn-outline-secondary btn-sm py-0 px-2 me-1" title={motivo || 'Corregir'}
                                aria-label="Corregir" disabled={soloConsulta} onClick={() => h.editarManual(row)}>
                          <i className="bi bi-pencil" />
                        </button>
                        <button className="btn btn-outline-danger btn-sm py-0 px-2" title={motivo || 'Eliminar'}
                                aria-label="Eliminar" disabled={soloConsulta} onClick={() => setPorEliminar(row)}>
                          <i className="bi bi-trash" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Paginación ───────────────────────────── */}
      {h.totalPaginas > 1 && (
        <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
          <span className="small text-muted">
            Página {h.pagina} de {h.totalPaginas} — {h.total} registro(s) total
          </span>
          <nav>
            <ul className="pagination pagination-sm mb-0">
              <li className={`page-item${h.pagina === 1 ? ' disabled' : ''}`}>
                <button className="page-link" onClick={() => h.setPagina(1)} disabled={h.pagina === 1}>«</button>
              </li>
              <li className={`page-item${h.pagina === 1 ? ' disabled' : ''}`}>
                <button className="page-link" onClick={() => h.setPagina((p) => Math.max(1, p - 1))} disabled={h.pagina === 1}>‹</button>
              </li>
              {Array.from({ length: Math.min(5, h.totalPaginas) }, (_, i) => {
                const start = Math.max(1, Math.min(h.pagina - 2, h.totalPaginas - 4));
                const num = start + i;
                return num <= h.totalPaginas ? (
                  <li key={num} className={`page-item${h.pagina === num ? ' active' : ''}`}>
                    <button className="page-link" onClick={() => h.setPagina(num)}>{num}</button>
                  </li>
                ) : null;
              })}
              <li className={`page-item${h.pagina === h.totalPaginas ? ' disabled' : ''}`}>
                <button className="page-link" onClick={() => h.setPagina((p) => Math.min(h.totalPaginas, p + 1))} disabled={h.pagina === h.totalPaginas}>›</button>
              </li>
              <li className={`page-item${h.pagina === h.totalPaginas ? ' disabled' : ''}`}>
                <button className="page-link" onClick={() => h.setPagina(h.totalPaginas)} disabled={h.pagina === h.totalPaginas}>»</button>
              </li>
            </ul>
          </nav>
        </div>
      )}

      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['tipo-cambio']} />

      <ModalConfirmar
        show={!!porEliminar}
        titulo="Eliminar tipo de cambio"
        mensaje={porEliminar ? `¿Eliminar el tipo de cambio del ${formatFecha(porEliminar.fecha)}?` : ''}
        confirmLabel="Eliminar"
        danger
        onConfirm={async () => { const f = porEliminar.fecha; setPorEliminar(null); await h.eliminarTipoCambio(f); }}
        onCancel={() => setPorEliminar(null)}
      />
    </div>
  );
}
