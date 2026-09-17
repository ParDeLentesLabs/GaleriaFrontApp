import React, { useState, useCallback, useMemo } from 'react';
import reportesService from '../../../api/services/reportesService';
import { exportXlsx } from '../../../utils/exportXlsx';
import '../../../styles/pages/NuevosModulos.css';
import { ButtonSpinner } from '../../../components/Spinner';
import { toLocalISODate } from '../../../utils/formatters';

const GRUPOS = ['ALQUILER', 'MANTENIMIENTO', 'OTROS'];
const hoy = toLocalISODate();
const primerDiaMes = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

const GRUPO_COLOR = { ALQUILER: '#1d4ed8', MANTENIMIENTO: '#065f46', OTROS: '#6b21a8' };
const fmt  = (n) => (n || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtF = (d) => d ? new Date(d).toLocaleDateString('es-PE') : '';

export default function MovimientoCajaView() {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [buscado, setBuscado] = useState(false);
  const [filters, setFilters] = useState({ fechaDesde: primerDiaMes, fechaHasta: hoy, grupo: '' });

  const buscar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportesService.movimientoCaja(filters);
      setItems(Array.isArray(data) ? data : []);
      setBuscado(true);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const totalSoles   = useMemo(() => items.reduce((s, i) => s + (i.montoS || 0), 0), [items]);
  const totalDolares = useMemo(() => items.reduce((s, i) => s + (i.montoD || 0), 0), [items]);

  const handleExport = useCallback(() => {
    if (!items.length) return;
    exportXlsx([
      { label: 'Recibo',   value: r => r.recibo },
      { label: 'Fecha',    value: r => r.fecha ? new Date(r.fecha).toLocaleDateString('es-PE') : '' },
      { label: 'Tienda',   value: r => r.tienda },
      { label: 'Grupo',    value: r => r.grupo },
      { label: 'Monto S/', value: r => (r.montoS || 0).toFixed(2) },
      { label: 'Monto $',  value: r => (r.montoD || 0).toFixed(2) },
      { label: 'Moneda',   value: r => r.moneda },
      { label: 'Afiliado', value: r => r.afiliado },
      { label: 'Usuario',  value: r => r.usuario },
    ], items, 'MOVIMIENTO_CAJA.csv');
  }, [items]);

  return (
    <>
      {/* Filtros */}
      <div className="nm-filters mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-6 col-sm-4 col-lg-3">
            <label className="form-label form-label-sm fw-semibold mb-1">Desde</label>
            <input type="date" className="form-control form-control-sm"
              value={filters.fechaDesde}
              onChange={e => setFilters(f => ({ ...f, fechaDesde: e.target.value }))} />
          </div>
          <div className="col-6 col-sm-4 col-lg-3">
            <label className="form-label form-label-sm fw-semibold mb-1">Hasta</label>
            <input type="date" className="form-control form-control-sm"
              value={filters.fechaHasta}
              onChange={e => setFilters(f => ({ ...f, fechaHasta: e.target.value }))} />
          </div>
          <div className="col-12 col-sm-4 col-lg-3">
            <label className="form-label form-label-sm fw-semibold mb-1">Concepto</label>
            <select className="form-select form-select-sm" value={filters.grupo}
              onChange={e => setFilters(f => ({ ...f, grupo: e.target.value }))}>
              <option value="">Todos los conceptos</option>
              {GRUPOS.map(g => <option key={g}>{g}</option>)}
            </select>
          </div>
          <div className="col-12 col-sm-12 col-lg-3">
            <button className="btn btn-primary btn-sm w-100" onClick={buscar} disabled={loading}>
              {loading
                ? <><ButtonSpinner />Buscando...</>
                : <><i className="bi bi-search me-1" />Buscar</>}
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

      {/* KPI cards */}
      {buscado && !loading && (
        <div className="nm-stats">
          <div className="nm-stat nm-stat--primary">
            <div className="nm-stat-value">{items.length}</div>
            <div className="nm-stat-label">Movimientos</div>
          </div>
          <div className="nm-stat nm-stat--success">
            <div className="nm-stat-value" style={{ fontSize: '1.05rem' }}>S/ {fmt(totalSoles)}</div>
            <div className="nm-stat-label">Total Soles</div>
          </div>
          {totalDolares > 0 && (
            <div className="nm-stat nm-stat--warning">
              <div className="nm-stat-value" style={{ fontSize: '1.05rem' }}>$ {fmt(totalDolares)}</div>
              <div className="nm-stat-label">Total Dólares</div>
            </div>
          )}
        </div>
      )}

      {/* Tabla + Mobile list */}
      <div className="nm-table-card">
        <div className="nm-table-header">
          <h6 className="nm-table-title"><i className="bi bi-cash-stack me-2 text-primary" />Movimientos de Caja</h6>
          <div className="d-flex align-items-center gap-2">
            {buscado && <span className="nm-table-count">{items.length} registro(s)</span>}
            {buscado && items.length > 0 && (
              <button className="btn btn-outline-success btn-sm" onClick={handleExport}>
                <i className="bi bi-file-earmark-excel me-1" />Excel
              </button>
            )}
          </div>
        </div>

        {/* Vista tabla (≥576px) */}
        <div className="nm-table-scroll">
          <table className="nm-table">
            <thead>
              <tr>
                <th>Recibo</th>
                <th>Fecha</th>
                <th>Tienda</th>
                <th>Concepto/Grupo</th>
                <th className="text-end">Soles</th>
                <th className="text-end">Dólares</th>
                <th>Moneda</th>
                <th>Afiliado</th>
                <th>Usuario</th>
              </tr>
            </thead>
            <tbody>
              {!buscado ? (
                <tr><td colSpan={9}>
                  <div className="nm-empty">
                    <span className="nm-empty__icon"><i className="bi bi-funnel" /></span>
                    <p className="nm-empty__title">Aplica filtros y presiona Buscar</p>
                  </div>
                </td></tr>
              ) : loading ? (
                <tr><td colSpan={9}>
                  {[1,2,3,4,5].map(n => <div key={n} className="nm-skeleton nm-skeleton-row" />)}
                </td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={9}>
                  <div className="nm-empty">
                    <span className="nm-empty__icon"><i className="bi bi-inbox" /></span>
                    <p className="nm-empty__title">Sin resultados</p>
                    <p className="nm-empty__sub">No hay movimientos para el período seleccionado.</p>
                  </div>
                </td></tr>
              ) : items.map((r, i) => (
                <tr key={i}>
                  <td><code style={{ color: '#1d4ed8', fontSize: '.78rem' }}>{r.recibo}</code></td>
                  <td className="text-nowrap" style={{ fontSize: '.82rem' }}>{fmtF(r.fecha)}</td>
                  <td>
                    <span className="nm-badge nm-badge--tienda">{r.tienda}</span>
                  </td>
                  <td>
                    <span className="nm-badge" style={{
                      background: '#f0f4ff',
                      color: GRUPO_COLOR[r.grupo] || '#374151',
                      border: `1px solid ${GRUPO_COLOR[r.grupo] || '#d1d5db'}30`
                    }}>
                      {r.grupo || '—'}
                    </span>
                  </td>
                  <td className="text-end fw-semibold" style={{ color: '#059669' }}>
                    {r.montoS > 0 ? `S/ ${fmt(r.montoS)}` : <span style={{ color: '#9ca3af' }}>—</span>}
                  </td>
                  <td className="text-end" style={{ color: '#d97706' }}>
                    {r.montoD > 0 ? `$ ${fmt(r.montoD)}` : <span style={{ color: '#9ca3af' }}>—</span>}
                  </td>
                  <td><small style={{ color: '#6b7280' }}>{r.moneda}</small></td>
                  <td><small>{r.afiliado}</small></td>
                  <td><small style={{ color: '#9ca3af' }}>{r.usuario}</small></td>
                </tr>
              ))}
            </tbody>
            {buscado && items.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={4} className="text-end">TOTALES:</td>
                  <td className="text-end" style={{ color: '#059669' }}>S/ {fmt(totalSoles)}</td>
                  <td className="text-end" style={{ color: '#d97706' }}>
                    {totalDolares > 0 ? `$ ${fmt(totalDolares)}` : '—'}
                  </td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Vista cards (móvil <576px) */}
        <div className="nm-mobile-list">
          {!buscado ? (
            <div className="nm-empty">
              <span className="nm-empty__icon"><i className="bi bi-funnel" /></span>
              <p className="nm-empty__title">Aplica filtros y presiona Buscar</p>
            </div>
          ) : items.length === 0 ? (
            <div className="nm-empty">
              <span className="nm-empty__icon"><i className="bi bi-inbox" /></span>
              <p className="nm-empty__title">Sin resultados</p>
            </div>
          ) : items.map((r, i) => (
            <div key={i} className="nm-mobile-card">
              <div className="nm-mobile-card__header">
                <span className="nm-mobile-card__title">
                  <code style={{ color: '#1d4ed8' }}>{r.recibo}</code>
                </span>
                <span className="nm-badge nm-badge--tienda">{r.tienda}</span>
              </div>
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Fecha</span>
                <span className="nm-mobile-card__val">{fmtF(r.fecha)}</span>
              </div>
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Concepto</span>
                <span className="nm-mobile-card__val">{r.grupo}</span>
              </div>
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Monto S/</span>
                <span className="nm-mobile-card__val" style={{ color: '#059669', fontWeight: 700 }}>
                  {r.montoS > 0 ? `S/ ${fmt(r.montoS)}` : '—'}
                </span>
              </div>
              {r.montoD > 0 && (
                <div className="nm-mobile-card__row">
                  <span className="nm-mobile-card__key">Monto $</span>
                  <span className="nm-mobile-card__val" style={{ color: '#d97706', fontWeight: 700 }}>
                    $ {fmt(r.montoD)}
                  </span>
                </div>
              )}
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Afiliado</span>
                <span className="nm-mobile-card__val">{r.afiliado || '—'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
