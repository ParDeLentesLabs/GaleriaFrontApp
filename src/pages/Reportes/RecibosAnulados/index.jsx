import React, { useState, useCallback, useMemo } from 'react';
import reportesService from '../../../api/services/reportesService';
import { exportXlsx } from '../../../utils/exportXlsx';
import '../../../styles/pages/NuevosModulos.css';
import { ButtonSpinner } from '../../../components/Spinner';
import { toLocalISODate } from '../../../utils/formatters';

const hoy = toLocalISODate();
const primerDiaMes = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

const fmt  = (n) => (n || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtF = (d) => d ? new Date(d).toLocaleDateString('es-PE') : '';

export default function RecibosAnuladosView() {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [buscado, setBuscado] = useState(false);
  const [filters, setFilters] = useState({ fechaDesde: primerDiaMes, fechaHasta: hoy });

  const buscar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportesService.recibosAnulados(filters);
      setItems(Array.isArray(data) ? data : []);
      setBuscado(true);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const totalSoles = useMemo(() => items.reduce((s, i) => s + (i.montoS || 0), 0), [items]);

  const handleExport = useCallback(() => {
    if (!items.length) return;
    exportXlsx([
      { label: 'Recibo',    value: r => r.recibo },
      { label: 'Fecha',     value: r => r.fecha ? new Date(r.fecha).toLocaleDateString('es-PE') : '' },
      { label: 'Tienda',    value: r => r.tienda },
      { label: 'Afiliado',  value: r => r.afiliado },
      { label: 'Concepto',  value: r => r.concepto },
      { label: 'Monto S/',  value: r => (r.montoS || 0).toFixed(2) },
      { label: 'Motivo',    value: r => r.obs || 'ANULADO' },
      { label: 'Usuario',   value: r => r.usuario },
    ], items, 'RECIBOS_ANULADOS.csv');
  }, [items]);

  return (
    <>
      {/* Filtros */}
      <div className="nm-filters mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-6 col-md-4 col-lg-3">
            <label className="form-label form-label-sm fw-semibold mb-1">Desde</label>
            <input type="date" className="form-control form-control-sm"
              value={filters.fechaDesde}
              onChange={e => setFilters(f => ({ ...f, fechaDesde: e.target.value }))} />
          </div>
          <div className="col-6 col-md-4 col-lg-3">
            <label className="form-label form-label-sm fw-semibold mb-1">Hasta</label>
            <input type="date" className="form-control form-control-sm"
              value={filters.fechaHasta}
              onChange={e => setFilters(f => ({ ...f, fechaHasta: e.target.value }))} />
          </div>
          <div className="col-12 col-md-4 col-lg-3">
            <button className="btn btn-primary btn-sm w-100" onClick={buscar} disabled={loading}>
              {loading
                ? <><ButtonSpinner />Buscando...</>
                : <><i className="bi bi-search me-1" />Buscar anulados</>}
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
        <div className="nm-stats" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
          <div className="nm-stat nm-stat--danger">
            <div className="nm-stat-value">{items.length}</div>
            <div className="nm-stat-label">Recibos anulados</div>
          </div>
          <div className="nm-stat">
            <div className="nm-stat-value" style={{ fontSize: '1.05rem', color: '#dc3545' }}>S/ {fmt(totalSoles)}</div>
            <div className="nm-stat-label">Monto anulado</div>
          </div>
        </div>
      )}

      {/* Tabla */}
      <div className="nm-table-card">
        <div className="nm-table-header">
          <h6 className="nm-table-title">
            <i className="bi bi-x-circle me-2" style={{ color: '#dc3545' }} />Recibos Anulados
          </h6>
          <div className="d-flex align-items-center gap-2">
            {buscado && <span className="nm-table-count">{items.length} registro(s)</span>}
            {buscado && items.length > 0 && (
              <button className="btn btn-outline-success btn-sm" onClick={handleExport}>
                <i className="bi bi-file-earmark-excel me-1" />Excel
              </button>
            )}
          </div>
        </div>

        {/* Vista tabla ≥576px */}
        <div className="nm-table-scroll">
          <table className="nm-table">
            <thead>
              <tr>
                <th>Recibo</th>
                <th>Fecha</th>
                <th>Tienda</th>
                <th>Afiliado</th>
                <th>Concepto</th>
                <th className="text-end">Monto S/</th>
                <th>Motivo</th>
                <th>Usuario</th>
              </tr>
            </thead>
            <tbody>
              {!buscado ? (
                <tr><td colSpan={8}>
                  <div className="nm-empty">
                    <span className="nm-empty__icon"><i className="bi bi-funnel" /></span>
                    <p className="nm-empty__title">Aplica filtros y presiona Buscar</p>
                  </div>
                </td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={8}>
                  <div className="nm-empty">
                    <span className="nm-empty__icon"><i className="bi bi-check-circle" style={{ color: '#059669' }} /></span>
                    <p className="nm-empty__title">Sin recibos anulados</p>
                    <p className="nm-empty__sub">No hay anulaciones en el período seleccionado.</p>
                  </div>
                </td></tr>
              ) : items.map((r, i) => (
                <tr key={i} style={{ background: '#fff5f5' }}>
                  <td>
                    <code style={{ color: '#dc3545', textDecoration: 'line-through', fontSize: '.78rem' }}>
                      {r.recibo}
                    </code>
                  </td>
                  <td className="text-nowrap" style={{ fontSize: '.82rem' }}>{fmtF(r.fecha)}</td>
                  <td><span className="nm-badge nm-badge--tienda">{r.tienda}</span></td>
                  <td><small>{r.afiliado}</small></td>
                  <td><small style={{ color: '#6b7280' }}>{r.concepto}</small></td>
                  <td className="text-end fw-semibold" style={{ color: '#dc3545' }}>S/ {fmt(r.montoS)}</td>
                  <td><span className="nm-badge nm-badge--anulado">{r.obs || 'ANULADO'}</span></td>
                  <td><small style={{ color: '#9ca3af' }}>{r.usuario}</small></td>
                </tr>
              ))}
            </tbody>
            {buscado && items.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={5} className="text-end">TOTAL ANULADO:</td>
                  <td className="text-end" style={{ color: '#dc3545' }}>S/ {fmt(totalSoles)}</td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Vista cards móvil <576px */}
        <div className="nm-mobile-list">
          {!buscado ? (
            <div className="nm-empty">
              <span className="nm-empty__icon"><i className="bi bi-funnel" /></span>
              <p className="nm-empty__title">Aplica filtros y presiona Buscar</p>
            </div>
          ) : items.length === 0 ? (
            <div className="nm-empty">
              <span className="nm-empty__icon"><i className="bi bi-check-circle" style={{ color: '#059669' }} /></span>
              <p className="nm-empty__title">Sin anulaciones en el período</p>
            </div>
          ) : items.map((r, i) => (
            <div key={i} className="nm-mobile-card" style={{ borderLeft: '3px solid #dc3545' }}>
              <div className="nm-mobile-card__header">
                <span className="nm-mobile-card__title">
                  <code style={{ color: '#dc3545', textDecoration: 'line-through' }}>{r.recibo}</code>
                </span>
                <span className="nm-badge nm-badge--anulado">{r.obs || 'ANULADO'}</span>
              </div>
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Fecha</span>
                <span className="nm-mobile-card__val">{fmtF(r.fecha)}</span>
              </div>
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Tienda</span>
                <span className="nm-mobile-card__val">
                  <span className="nm-badge nm-badge--tienda">{r.tienda}</span>
                </span>
              </div>
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Afiliado</span>
                <span className="nm-mobile-card__val">{r.afiliado || '—'}</span>
              </div>
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Monto</span>
                <span className="nm-mobile-card__val" style={{ color: '#dc3545', fontWeight: 700 }}>
                  S/ {fmt(r.montoS)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
