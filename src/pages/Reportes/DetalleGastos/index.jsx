import React, { useState, useCallback, useMemo } from 'react';
import reportesService from '../../../api/services/reportesService';
import { exportXlsx } from '../../../utils/exportXlsx';
import '../../../styles/pages/NuevosModulos.css';
import { ButtonSpinner } from '../../../components/Spinner';
import { toLocalISODate } from '../../../utils/formatters';

const hoy = toLocalISODate();
const ahora = new Date();
const primerDiaMes = toLocalISODate(new Date(ahora.getFullYear(), ahora.getMonth(), 1));

const fmt  = (n) => (n || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// Fechas sin zona: new Date('AAAA-MM-DD') las corría un día en Lima.
const fmtF = (d) => {
  const [y, m, dd] = String(d ?? '').slice(0, 10).split('-');
  return y && m && dd ? `${dd}/${m}/${y}` : '';
};

export default function DetalleGastosView() {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [buscado, setBuscado] = useState(false);
  const [filters, setFilters] = useState({ fechaDesde: primerDiaMes, fechaHasta: hoy, concepto: '' });

  const buscar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportesService.detalleGastos(filters);
      setItems(Array.isArray(data) ? data : []);
      setBuscado(true);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const filteredItems = useMemo(() => {
    const q = filters.concepto.trim().toUpperCase();
    if (!q) return items;
    return items.filter(r => (r.concepto || '').toUpperCase().includes(q));
  }, [items, filters.concepto]);

  const totalSoles   = useMemo(() => filteredItems.reduce((s, i) => s + (i.montoS || 0), 0), [filteredItems]);
  const totalDolares = useMemo(() => filteredItems.reduce((s, i) => s + (i.montoD || 0), 0), [filteredItems]);

  const porConcepto = useMemo(() => {
    const map = {};
    filteredItems.forEach(r => {
      const k = r.concepto || 'SIN CONCEPTO';
      if (!map[k]) map[k] = { concepto: k, cantidad: 0, totalS: 0, totalD: 0 };
      map[k].cantidad++;
      map[k].totalS += r.montoS || 0;
      map[k].totalD += r.montoD || 0;
    });
    return Object.values(map).sort((a, b) => b.totalS - a.totalS || b.totalD - a.totalD);
    // Dependía de `items`: al filtrar por concepto el panel seguía mostrando todo.
  }, [filteredItems]);

  const maxTotalS = useMemo(() => Math.max(...porConcepto.map(c => c.totalS), 1), [porConcepto]);

  const handleExport = useCallback(() => {
    if (!filteredItems.length) return;
    exportXlsx([
      { label: 'Recibo',    value: r => r.recibo },
      { label: 'Fecha',     value: r => r.fecha ? new Date(r.fecha).toLocaleDateString('es-PE') : '' },
      { label: 'Concepto',  value: r => r.concepto },
      { label: 'Caja',      value: r => r.grupo ?? '' },
      { label: 'Proveedor', value: r => r.afiliado || r.proveedor },
      { label: 'Descripción', value: r => r.obs ?? '' },
      { label: 'Monto S/',  value: r => Number(r.montoS) || 0 },
      { label: 'Monto $',   value: r => Number(r.montoD) || 0 },
      { label: 'Usuario',   value: r => r.usuario },
    ], filteredItems, 'DETALLE_GASTOS.xlsx');
  }, [filteredItems]);

  return (
    <>
      {/* Filtros */}
      <div className="nm-filters mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-6 col-sm-3 col-lg-2">
            <label htmlFor="detalle-gastos-desde" className="form-label form-label-sm fw-semibold mb-1">Desde</label>
            <input id="detalle-gastos-desde" type="date" className="form-control form-control-sm"
              value={filters.fechaDesde}
              onChange={e => setFilters(f => ({ ...f, fechaDesde: e.target.value }))} />
          </div>
          <div className="col-6 col-sm-3 col-lg-2">
            <label htmlFor="detalle-gastos-hasta" className="form-label form-label-sm fw-semibold mb-1">Hasta</label>
            <input id="detalle-gastos-hasta" type="date" className="form-control form-control-sm"
              value={filters.fechaHasta}
              onChange={e => setFilters(f => ({ ...f, fechaHasta: e.target.value }))} />
          </div>
          <div className="col-12 col-sm-3 col-lg-3">
            <label htmlFor="detalle-gastos-concepto-opcional" className="form-label form-label-sm fw-semibold mb-1">Concepto (opcional)</label>
            <input id="detalle-gastos-concepto-opcional" type="text" className="form-control form-control-sm"
              placeholder="Ej: LUZ, AGUA..."
              value={filters.concepto}
              onChange={e => setFilters(f => ({ ...f, concepto: e.target.value.toUpperCase() }))} />
          </div>
          <div className="col-12 col-sm-3 col-lg-3">
            <button className="btn btn-primary btn-sm w-100" onClick={buscar} disabled={loading}>
              {loading
                ? <><ButtonSpinner />Buscando...</>
                : <><i className="bi bi-search me-1" />Buscar gastos</>}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="nm-alert-bar nm-alert-bar--danger mb-3">
          <span className="nm-alert-bar__icon"><i className="bi bi-exclamation-circle-fill" /></span>
          <div><p className="nm-alert-bar__title mb-0">{error}</p></div>
        </div>
      )}

      {/* KPI */}
      {buscado && !loading && (
        <div className="nm-stats mb-3">
          <div className="nm-stat nm-stat--danger">
            <div className="nm-stat-value">{items.length}</div>
            <div className="nm-stat-label">Total egresos</div>
          </div>
          <div className="nm-stat">
            <div className="nm-stat-value" style={{ fontSize: '1.05rem', color: '#dc3545' }}>S/ {fmt(totalSoles)}</div>
            <div className="nm-stat-label">Total Soles</div>
          </div>
          {totalDolares > 0 && (
            <div className="nm-stat">
              <div className="nm-stat-value" style={{ fontSize: '1.05rem', color: '#6b7280' }}>US$ {fmt(totalDolares)}</div>
              <div className="nm-stat-label">Total Dólares</div>
            </div>
          )}
          {porConcepto.length > 0 && (
            <div className="nm-stat nm-stat--warning">
              <div className="nm-stat-value">{porConcepto.length}</div>
              <div className="nm-stat-label">Conceptos</div>
            </div>
          )}
        </div>
      )}

      {/* Layout dos columnas: resumen (lateral) + tabla */}
      <div className="row g-3">
        {/* Panel resumen por concepto */}
        {buscado && !loading && porConcepto.length > 0 && (
          <div className="col-12 col-lg-4">
            <div className="nm-table-card h-100">
              <div className="nm-table-header">
                <h6 className="nm-table-title"><i className="bi bi-pie-chart me-2 text-primary" />Por Concepto</h6>
              </div>
              <div style={{ padding: '.5rem .75rem' }}>
                {porConcepto.map((c, i) => (
                  <div key={i} style={{ padding: '.5rem 0', borderBottom: i < porConcepto.length - 1 ? '1px solid #f0f3f8' : 'none' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '.25rem' }}>
                      <span style={{ fontWeight: 600, fontSize: '.83rem', color: '#1a2340' }}>{c.concepto}</span>
                      <span style={{ fontSize: '.8rem', color: '#dc3545', fontWeight: 700 }}>
                        S/ {fmt(c.totalS)}{c.totalD > 0 && <> · US$ {fmt(c.totalD)}</>}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                      <div className="nm-deuda-bar" style={{ flex: 1 }}>
                        <div className="nm-deuda-bar__fill" style={{ width: `${(c.totalS / maxTotalS) * 100}%`, background: '#dc3545' }} />
                      </div>
                      <small style={{ color: '#9ca3af', fontSize: '.72rem', flexShrink: 0 }}>{c.cantidad} egreso(s)</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tabla detalle */}
        <div className={`col-12 ${buscado && porConcepto.length > 0 ? 'col-lg-8' : ''}`}>
          <div className="nm-table-card">
            <div className="nm-table-header">
              <h6 className="nm-table-title"><i className="bi bi-receipt me-2" style={{ color: '#dc3545' }} />Detalle de Gastos</h6>
              <div className="d-flex align-items-center gap-2">
                {buscado && <span className="nm-table-count">{filteredItems.length}{filteredItems.length !== items.length ? ` de ${items.length}` : ''} registro(s)</span>}
                {buscado && filteredItems.length > 0 && (
                  <button className="btn btn-outline-success btn-sm" onClick={handleExport}>
                    <i className="bi bi-file-earmark-excel me-1" />Excel
                  </button>
                )}
              </div>
            </div>

            {/* Tabla ≥576px */}
            <div className="nm-table-scroll">
              <table className="nm-table">
                <thead>
                  <tr>
                    <th>Recibo</th>
                    <th>Fecha</th>
                    <th>Concepto</th>
                    <th>Proveedor / Descripción</th>
                    <th className="text-end">Monto S/</th>
                    <th className="text-end">Monto $</th>
                    <th>Usuario</th>
                  </tr>
                </thead>
                <tbody>
                  {!buscado ? (
                    <tr><td colSpan={7}>
                      <div className="nm-empty">
                        <span className="nm-empty__icon"><i className="bi bi-funnel" /></span>
                        <p className="nm-empty__title">Aplica filtros y presiona Buscar</p>
                      </div>
                    </td></tr>
                  ) : items.length === 0 ? (
                    <tr><td colSpan={7}>
                      <div className="nm-empty">
                        <span className="nm-empty__icon"><i className="bi bi-inbox" /></span>
                        <p className="nm-empty__title">Sin gastos en el período</p>
                      </div>
                    </td></tr>
                  ) : filteredItems.map((r, i) => (
                    <tr key={i}>
                      <td><code style={{ color: '#dc3545', fontSize: '.78rem' }}>{r.recibo}</code></td>
                      <td className="text-nowrap" style={{ fontSize: '.82rem' }}>{fmtF(r.fecha)}</td>
                      <td>
                        <small style={{ fontWeight: 600 }}>{r.concepto}</small>
                        {r.grupo && <div className="small text-muted">{r.grupo}</div>}
                      </td>
                      <td>
                        <small style={{ color: '#6b7280' }}>{r.afiliado || r.proveedor || '—'}</small>
                        {r.obs && <div className="small text-muted">{r.obs}</div>}
                      </td>
                      <td className="text-end fw-semibold" style={{ color: '#dc3545' }}>
                        {r.montoS > 0 ? `S/ ${fmt(r.montoS)}` : <span style={{ color: '#9ca3af' }}>—</span>}
                      </td>
                      <td className="text-end" style={{ color: '#6b7280' }}>
                        {r.montoD > 0 ? `$ ${fmt(r.montoD)}` : <span style={{ color: '#9ca3af' }}>—</span>}
                      </td>
                      <td><small style={{ color: '#9ca3af' }}>{r.usuario}</small></td>
                    </tr>
                  ))}
                </tbody>
                {buscado && items.length > 0 && (
                  <tfoot>
                    <tr>
                      <td colSpan={4} className="text-end">TOTALES:</td>
                      <td className="text-end" style={{ color: '#dc3545' }}>S/ {fmt(totalSoles)}</td>
                      <td className="text-end" style={{ color: '#6b7280' }}>
                        {totalDolares > 0 ? `$ ${fmt(totalDolares)}` : '—'}
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            {/* Cards móvil <576px */}
            <div className="nm-mobile-list">
              {!buscado ? (
                <div className="nm-empty">
                  <span className="nm-empty__icon"><i className="bi bi-funnel" /></span>
                  <p className="nm-empty__title">Aplica filtros y presiona Buscar</p>
                </div>
              ) : items.length === 0 ? (
                <div className="nm-empty">
                  <span className="nm-empty__icon"><i className="bi bi-inbox" /></span>
                  <p className="nm-empty__title">Sin gastos en el período</p>
                </div>
              ) : items.map((r, i) => (
                <div key={i} className="nm-mobile-card" style={{ borderLeft: '3px solid #dc3545' }}>
                  <div className="nm-mobile-card__header">
                    <span className="nm-mobile-card__title">
                      <code style={{ color: '#dc3545' }}>{r.recibo}</code>
                    </span>
                    <small style={{ color: '#6b7280' }}>{fmtF(r.fecha)}</small>
                  </div>
                  <div className="nm-mobile-card__row">
                    <span className="nm-mobile-card__key">Concepto</span>
                    <span className="nm-mobile-card__val" style={{ fontWeight: 600 }}>{r.concepto}</span>
                  </div>
                  <div className="nm-mobile-card__row">
                    <span className="nm-mobile-card__key">Proveedor</span>
                    <span className="nm-mobile-card__val">{r.afiliado || '—'}</span>
                  </div>
                  <div className="nm-mobile-card__row">
                    <span className="nm-mobile-card__key">Monto S/</span>
                    <span className="nm-mobile-card__val" style={{ color: '#dc3545', fontWeight: 700 }}>
                      {r.montoS > 0 ? `S/ ${fmt(r.montoS)}` : '—'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
