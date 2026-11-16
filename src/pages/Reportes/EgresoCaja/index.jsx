import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import reportesService from '../../../api/services/reportesService';
import { exportXlsx } from '../../../utils/exportXlsx';
import Breadcrumb from '../../../components/Breadcrumb';
import { ButtonSpinner } from '../../../components/Spinner';
import ModalAyuda from '../../../components/ModalAyuda';
import { AYUDA } from '../../../data/ayudaContent';
import '../../../styles/pages/NuevosModulos.css';
import { toLocalISODate, formatDate } from '../../../utils/formatters';

const hoy           = toLocalISODate();
const primerDiaMes  = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
const fmt  = (n) => (n || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// dd/mm/aaaa como en el resto de reportes (toLocaleDateString daba «4/9/2026»).
const fmtF = (d) => (d ? formatDate(String(d).slice(0, 10)) : '');

const breadcrumbItems = [
  { label: 'Comprobantes', path: '/comprobantes' },
  { label: 'Egreso de Caja', path: '/comprobantes/egreso-caja' },
  { label: 'Reporte', path: '/comprobantes/egreso-caja/reporte' },
];

export default function ReporteEgresoCajaView() {
  const navigate = useNavigate();
  const [showAyuda, setShowAyuda] = useState(false);
  const [items,    setItems]    = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);
  const [buscado,  setBuscado]  = useState(false);
  const [filters,  setFilters]  = useState({ fechaDesde: primerDiaMes, fechaHasta: hoy, concepto: '' });

  const buscar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportesService.egresoCaja(filters);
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
      { label: 'Recibo',      value: r => r.recibo },
      { label: 'Fecha',       value: r => fmtF(r.fecha) },
      { label: 'Concepto',    value: r => r.concepto },
      { label: 'Grupo',       value: r => r.grupo },
      { label: 'Monto S/',    value: r => (r.montoS || 0).toFixed(2) },
      { label: 'Monto $',     value: r => (r.montoD || 0).toFixed(2) },
      { label: 'Moneda',      value: r => r.moneda },
      { label: 'Beneficiario',value: r => r.afiliado },
      { label: 'Descripción', value: r => r.obs },
      { label: 'Usuario',     value: r => r.usuario },
    ], items, 'EGRESO_CAJA.csv', { textColumns: [0] });
  }, [items]);

  return (
    <div className="container-fluid">
      <Breadcrumb items={breadcrumbItems} />

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h4 mb-1">Reporte de Egreso de Caja</h1>
              <p className="text-muted mb-0">Historial de egresos registrados en caja</p>
            </div>
            <div className="d-flex gap-2">
              <button className="btn btn-outline-info btn-sm" onClick={() => setShowAyuda(true)} title="Manual del módulo">
                <i className="bi bi-question-circle me-1" />Ayuda
              </button>
              <button className="btn btn-outline-secondary" onClick={() => navigate('/comprobantes/egreso-caja')}>
                <i className="bi bi-arrow-left me-1" />Volver
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="nm-filters mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-6 col-sm-4 col-lg-3">
            <label htmlFor="egreso-caja-desde" className="form-label form-label-sm fw-semibold mb-1">Desde</label>
            <input id="egreso-caja-desde" type="date" className="form-control form-control-sm"
              value={filters.fechaDesde}
              onChange={e => setFilters(f => ({ ...f, fechaDesde: e.target.value }))} />
          </div>
          <div className="col-6 col-sm-4 col-lg-3">
            <label htmlFor="egreso-caja-hasta" className="form-label form-label-sm fw-semibold mb-1">Hasta</label>
            <input id="egreso-caja-hasta" type="date" className="form-control form-control-sm"
              value={filters.fechaHasta}
              onChange={e => setFilters(f => ({ ...f, fechaHasta: e.target.value }))} />
          </div>
          <div className="col-12 col-sm-4 col-lg-3">
            <label htmlFor="egreso-caja-concepto" className="form-label form-label-sm fw-semibold mb-1">Concepto</label>
            <input id="egreso-caja-concepto" type="text" className="form-control form-control-sm"
              placeholder="Filtrar por concepto..."
              value={filters.concepto}
              onChange={e => setFilters(f => ({ ...f, concepto: e.target.value }))} />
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

      {buscado && !loading && (
        <div className="nm-stats">
          <div className="nm-stat nm-stat--primary">
            <div className="nm-stat-value">{items.length}</div>
            <div className="nm-stat-label">Egresos</div>
          </div>
          <div className="nm-stat nm-stat--danger">
            <div className="nm-stat-value" style={{ fontSize: '1.05rem' }}>S/ {fmt(totalSoles)}</div>
            <div className="nm-stat-label">Total Soles</div>
          </div>
          {totalDolares > 0 && (
            <div className="nm-stat nm-stat--warning">
              <div className="nm-stat-value" style={{ fontSize: '1.05rem' }}>US$ {fmt(totalDolares)}</div>
              <div className="nm-stat-label">Total Dólares</div>
            </div>
          )}
        </div>
      )}

      <div className="nm-table-card">
        <div className="nm-table-header">
          <h6 className="nm-table-title"><i className="bi bi-box-arrow-up-left me-2 text-danger" />Egresos de Caja</h6>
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
          <table className="nm-table">
            <thead>
              <tr>
                <th>Recibo</th>
                <th>Fecha</th>
                <th>Concepto</th>
                <th>Grupo</th>
                <th className="text-end">Soles</th>
                <th className="text-end">Dólares</th>
                <th>Moneda</th>
                <th>Beneficiario</th>
                <th>Descripcion</th>
                <th>Usuario</th>
              </tr>
            </thead>
            <tbody>
              {!buscado ? (
                <tr><td colSpan={10}>
                  <div className="nm-empty">
                    <span className="nm-empty__icon"><i className="bi bi-funnel" /></span>
                    <p className="nm-empty__title">Aplica filtros y presiona Buscar</p>
                  </div>
                </td></tr>
              ) : loading ? (
                <tr><td colSpan={10}>
                  {[1,2,3,4,5].map(n => <div key={n} className="nm-skeleton nm-skeleton-row" />)}
                </td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={10}>
                  <div className="nm-empty">
                    <span className="nm-empty__icon"><i className="bi bi-inbox" /></span>
                    <p className="nm-empty__title">Sin resultados</p>
                    <p className="nm-empty__sub">No hay egresos para el período seleccionado.</p>
                  </div>
                </td></tr>
              ) : items.map((r, i) => (
                <tr key={i}>
                  <td><code style={{ color: '#dc2626', fontSize: '.78rem' }}>{r.recibo}</code></td>
                  <td className="text-nowrap" style={{ fontSize: '.82rem' }}>{fmtF(r.fecha)}</td>
                  <td><span className="nm-badge" style={{ background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca' }}>{r.concepto || '—'}</span></td>
                  <td><small style={{ color: '#6b7280' }}>{r.grupo || '—'}</small></td>
                  <td className="text-end fw-semibold" style={{ color: '#dc2626' }}>
                    {r.montoS > 0 ? `S/ ${fmt(r.montoS)}` : <span style={{ color: '#9ca3af' }}>—</span>}
                  </td>
                  <td className="text-end" style={{ color: '#d97706' }}>
                    {r.montoD > 0 ? `$ ${fmt(r.montoD)}` : <span style={{ color: '#9ca3af' }}>—</span>}
                  </td>
                  <td><small style={{ color: '#6b7280' }}>{r.moneda}</small></td>
                  <td><small>{r.afiliado || '—'}</small></td>
                  <td><small style={{ color: '#6b7280' }}>{r.obs || '—'}</small></td>
                  <td><small style={{ color: '#9ca3af' }}>{r.usuario}</small></td>
                </tr>
              ))}
            </tbody>
            {buscado && items.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={4} className="text-end">TOTALES:</td>
                  <td className="text-end" style={{ color: '#dc2626' }}>S/ {fmt(totalSoles)}</td>
                  <td className="text-end" style={{ color: '#d97706' }}>
                    {totalDolares > 0 ? `$ ${fmt(totalDolares)}` : '—'}
                  </td>
                  <td colSpan={4} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>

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
                  <code style={{ color: '#dc2626' }}>{r.recibo}</code>
                </span>
                <span className="nm-badge" style={{ background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca' }}>{r.concepto}</span>
              </div>
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Fecha</span>
                <span className="nm-mobile-card__val">{fmtF(r.fecha)}</span>
              </div>
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Beneficiario</span>
                <span className="nm-mobile-card__val">{r.afiliado || '—'}</span>
              </div>
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Monto S/</span>
                <span className="nm-mobile-card__val" style={{ color: '#dc2626', fontWeight: 700 }}>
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
            </div>
          ))}
        </div>
      </div>

      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['reporte-egreso-caja']} />
    </div>
  );
}
