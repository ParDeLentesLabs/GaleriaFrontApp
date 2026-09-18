import React, { useState, useCallback, useMemo } from 'react';
import reportesService from '../../../api/services/reportesService';
import { exportXlsx } from '../../../utils/exportXlsx';
import '../../../styles/pages/NuevosModulos.css';
import { ButtonSpinner } from '../../../components/Spinner';
import { toLocalISODate, esDolares } from '../../../utils/formatters';

/**
 * Recibos anulados en el periodo, por FECHA DE ANULACIÓN (como FoxPro anulados.scx): un recibo
 * del 30/08 anulado el 02/09 es una anulación de septiembre.
 */

const hoy = toLocalISODate();
const ahora = new Date();
const primerDiaMes = toLocalISODate(new Date(ahora.getFullYear(), ahora.getMonth(), 1));

const fmt  = (n) => (Number(n) || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// Las fechas llegan sin zona: new Date('AAAA-MM-DD') las corría un día en Lima.
const fmtF = (d) => {
  const [y, m, dd] = String(d ?? '').slice(0, 10).split('-');
  return y && m && dd ? `${dd}/${m}/${y}` : '';
};
const monto = (r) => (esDolares(r.moneda) ? Number(r.montoD) || 0 : Number(r.montoS) || 0);
const importe = (r) => `${esDolares(r.moneda) ? 'US$' : 'S/'} ${fmt(monto(r))}`;
const tipo = (r) => (String(r.op).toUpperCase() === 'EC' ? 'Egreso' : 'Cobro');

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

  // Antes solo se sumaban soles: un recibo en dólares salía como «S/ 0.00».
  const totales = useMemo(() => ({
    soles:   items.filter((r) => !esDolares(r.moneda)).reduce((s, r) => s + monto(r), 0),
    dolares: items.filter((r) => esDolares(r.moneda)).reduce((s, r) => s + monto(r), 0),
  }), [items]);

  const handleExport = useCallback(() => {
    if (!items.length) return;
    exportXlsx([
      { label: 'Anulado el', value: (r) => fmtF(r.fechaAnulacion) },
      { label: 'Recibo',     value: (r) => r.recibo },
      { label: 'Fecha del recibo', value: (r) => fmtF(r.fecha) },
      { label: 'Tipo',       value: (r) => tipo(r) },
      { label: 'Tienda',     value: (r) => r.tienda },
      { label: 'Reg',        value: (r) => r.reg ?? '' },
      { label: 'Nombre',     value: (r) => r.afiliado },
      { label: 'Concepto',   value: (r) => r.concepto },
      { label: 'Caja',       value: (r) => r.grupo },
      { label: 'Moneda',     value: (r) => (esDolares(r.moneda) ? 'US$' : 'S/') },
      { label: 'Monto',      value: (r) => monto(r) },
      { label: 'Usuario',    value: (r) => r.usuario },
    ], items, `RECIBOS_ANULADOS_${filters.fechaDesde}_${filters.fechaHasta}.xlsx`, {
      title: `Recibos anulados del ${fmtF(filters.fechaDesde)} al ${fmtF(filters.fechaHasta)} (por fecha de anulación)`,
    });
  }, [items, filters]);

  return (
    <>
      {/* Filtros */}
      <div className="nm-filters mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-6 col-md-4 col-lg-3">
            <label className="form-label form-label-sm fw-semibold mb-1" htmlFor="ra-desde">Anulados desde</label>
            <input id="ra-desde" type="date" className="form-control form-control-sm"
              value={filters.fechaDesde}
              onChange={(e) => setFilters((f) => ({ ...f, fechaDesde: e.target.value }))} />
          </div>
          <div className="col-6 col-md-4 col-lg-3">
            <label className="form-label form-label-sm fw-semibold mb-1" htmlFor="ra-hasta">Hasta</label>
            <input id="ra-hasta" type="date" className="form-control form-control-sm"
              value={filters.fechaHasta}
              onChange={(e) => setFilters((f) => ({ ...f, fechaHasta: e.target.value }))} />
          </div>
          <div className="col-12 col-md-4 col-lg-3">
            <button className="btn btn-primary btn-sm w-100" onClick={buscar} disabled={loading}>
              {loading ? <><ButtonSpinner />Buscando...</> : <><i className="bi bi-search me-1" />Buscar anulados</>}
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
        <div className="nm-stats" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <div className="nm-stat nm-stat--danger">
            <div className="nm-stat-value">{items.length}</div>
            <div className="nm-stat-label">Recibos anulados</div>
          </div>
          <div className="nm-stat">
            <div className="nm-stat-value" style={{ fontSize: '1.05rem', color: '#dc3545' }}>S/ {fmt(totales.soles)}</div>
            <div className="nm-stat-label">Anulado en soles</div>
          </div>
          <div className="nm-stat">
            <div className="nm-stat-value" style={{ fontSize: '1.05rem', color: '#dc3545' }}>US$ {fmt(totales.dolares)}</div>
            <div className="nm-stat-label">Anulado en dólares</div>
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

        <div className="nm-table-scroll">
          <table className="nm-table" style={{ fontVariantNumeric: 'tabular-nums' }}>
            <thead>
              <tr>
                <th>Anulado el</th>
                <th>Recibo</th>
                <th>Fecha del recibo</th>
                <th>Tipo</th>
                <th>Tienda</th>
                <th>Reg</th>
                <th>Nombre</th>
                <th>Concepto</th>
                <th>Caja</th>
                <th className="text-end">Monto</th>
                <th>Usuario</th>
              </tr>
            </thead>
            <tbody>
              {!buscado ? (
                <tr><td colSpan={11}>
                  <div className="nm-empty">
                    <span className="nm-empty__icon"><i className="bi bi-funnel" /></span>
                    <p className="nm-empty__title">Elige el periodo y presiona Buscar</p>
                  </div>
                </td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={11}>
                  <div className="nm-empty">
                    <span className="nm-empty__icon"><i className="bi bi-check-circle" style={{ color: '#059669' }} /></span>
                    <p className="nm-empty__title">Sin recibos anulados</p>
                    <p className="nm-empty__sub">No se anuló ningún recibo en el período.</p>
                  </div>
                </td></tr>
              ) : items.map((r, i) => (
                <tr key={`${r.recibo}-${i}`} style={{ background: '#fff5f5' }}>
                  <td className="text-nowrap fw-semibold">{fmtF(r.fechaAnulacion) || '—'}</td>
                  <td>
                    <code style={{ color: '#dc3545', textDecoration: 'line-through', fontSize: '.78rem' }}>{r.recibo}</code>
                  </td>
                  <td className="text-nowrap" style={{ fontSize: '.82rem' }}>{fmtF(r.fecha)}</td>
                  <td><small>{tipo(r)}</small></td>
                  <td>{r.tienda && <span className="nm-badge nm-badge--tienda">{r.tienda}</span>}</td>
                  <td><small>{r.reg ?? ''}</small></td>
                  <td><small>{r.afiliado}</small></td>
                  <td><small style={{ color: '#6b7280' }}>{r.concepto}</small></td>
                  <td><small>{r.grupo}</small></td>
                  <td className="text-end fw-semibold text-nowrap" style={{ color: '#dc3545' }}>{importe(r)}</td>
                  <td><small style={{ color: '#9ca3af' }}>{r.usuario}</small></td>
                </tr>
              ))}
            </tbody>
            {buscado && items.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={9} className="text-end">TOTAL ANULADO:</td>
                  <td className="text-end text-nowrap" style={{ color: '#dc3545' }}>
                    S/ {fmt(totales.soles)}{totales.dolares > 0 && <div>US$ {fmt(totales.dolares)}</div>}
                  </td>
                  <td />
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Vista cards móvil */}
        <div className="nm-mobile-list">
          {!buscado ? (
            <div className="nm-empty">
              <span className="nm-empty__icon"><i className="bi bi-funnel" /></span>
              <p className="nm-empty__title">Elige el periodo y presiona Buscar</p>
            </div>
          ) : items.length === 0 ? (
            <div className="nm-empty">
              <span className="nm-empty__icon"><i className="bi bi-check-circle" style={{ color: '#059669' }} /></span>
              <p className="nm-empty__title">Sin anulaciones en el período</p>
            </div>
          ) : items.map((r, i) => (
            <div key={`${r.recibo}-${i}`} className="nm-mobile-card" style={{ borderLeft: '3px solid #dc3545' }}>
              <div className="nm-mobile-card__header">
                <span className="nm-mobile-card__title">
                  <code style={{ color: '#dc3545', textDecoration: 'line-through' }}>{r.recibo}</code>
                </span>
                <span className="nm-badge nm-badge--anulado">{tipo(r)}</span>
              </div>
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Anulado el</span>
                <span className="nm-mobile-card__val">{fmtF(r.fechaAnulacion) || '—'}</span>
              </div>
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Nombre</span>
                <span className="nm-mobile-card__val">{r.afiliado || '—'}</span>
              </div>
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Monto</span>
                <span className="nm-mobile-card__val" style={{ color: '#dc3545', fontWeight: 700 }}>{importe(r)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
