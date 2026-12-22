import React, { useState, useEffect, useCallback, useMemo } from 'react';
import reportesService from '../../../api/services/reportesService';
import { exportXlsx } from '../../../utils/exportXlsx';
import '../../../styles/pages/NuevosModulos.css';

const fmt = (n) => (n || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function DeudasMantenimientoView() {
  const [items, setItems]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [soloDeudores, setSoloDeudores] = useState(true);
  // Solo lo vencido (pasó la fecha de vencimiento de la cuota, P-02), como Deudores; marcado suma lo que aún no vence.
  const [porVencer, setPorVencer] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportesService.deudasMantenimiento({ incluirPorVencer: porVencer });
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, [porVencer]);

  useEffect(() => { cargar(); }, [cargar]);

  const filtrados = useMemo(() => items.filter(r => {
    if (soloDeudores && !((r.saldoSoles || 0) > 0)) return false;
    const q = busqueda.toLowerCase();
    return !q || r.tienda?.toLowerCase().includes(q) || r.nombre?.toLowerCase().includes(q);
  }).sort((a, b) => (b.saldoSoles || 0) - (a.saldoSoles || 0)),
  [items, busqueda, soloDeudores]);

  const totalDeudaFiltrado = useMemo(() => filtrados.reduce((s, r) => s + (r.saldoSoles || 0), 0), [filtrados]);
  const cantDeudores       = useMemo(() => items.filter(r => (r.saldoSoles || 0) > 0).length, [items]);
  const totalDeudaGral     = useMemo(() => items.filter(r => (r.saldoSoles || 0) > 0).reduce((s, r) => s + (r.saldoSoles || 0), 0), [items]);
  const maxDeuda           = useMemo(() => Math.max(...items.map(r => r.saldoSoles || 0), 1), [items]);

  const handleExport = useCallback(() => {
    if (!filtrados.length) return;
    exportXlsx([
      { label: 'Tienda',       value: r => r.tienda },
      { label: 'Nombre',       value: r => r.nombre },
      { label: 'Piso',         value: r => r.piso },
      { label: 'Saldo S/',     value: r => (r.saldoSoles || 0).toFixed(2) },
      { label: 'Saldo $',      value: r => (r.saldoDolares || 0).toFixed(2) },
      { label: 'Estado Mant.', value: r => r.concepto },
      { label: 'Estado',       value: r => (r.saldoSoles || 0) > 0 ? 'Debe' : 'Al día' },
    ], filtrados, 'DEUDAS_MANTENIMIENTO.csv', { textColumns: [0] });
  }, [filtrados]);

  return (
    <>
      {/* KPI */}
      {!loading && (
        <div className="nm-stats mb-3">
          <div className="nm-stat nm-stat--danger">
            <div className="nm-stat-value">{cantDeudores}</div>
            <div className="nm-stat-label">Deudores activos</div>
          </div>
          <div className="nm-stat">
            <div className="nm-stat-value" style={{ fontSize: '1rem', color: '#dc3545' }}>S/ {fmt(totalDeudaGral)}</div>
            <div className="nm-stat-label">Deuda total</div>
          </div>
          <div className="nm-stat nm-stat--primary">
            <div className="nm-stat-value">{items.length}</div>
            <div className="nm-stat-label">Total tiendas</div>
          </div>
          {filtrados.length !== items.length && (
            <div className="nm-stat nm-stat--warning">
              <div className="nm-stat-value" style={{ fontSize: '1rem' }}>S/ {fmt(totalDeudaFiltrado)}</div>
              <div className="nm-stat-label">Deuda mostrada</div>
            </div>
          )}
        </div>
      )}

      {/* Filtros */}
      <div className="nm-filters mb-3">
        <div className="row g-2 align-items-center">
          <div className="col-12 col-sm-6 col-lg-5">
            <div className="input-group input-group-sm">
              <span className="input-group-text"><i className="bi bi-search" /></span>
              <input type="text" className="form-control"
                placeholder="Buscar por tienda o nombre..."
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)} />
              {busqueda && (
                <button className="btn btn-outline-secondary" onClick={() => setBusqueda('')}>
                  <i className="bi bi-x" />
                </button>
              )}
            </div>
          </div>
          <div className="col-auto">
            <div className="form-check form-switch mb-0">
              <input className="form-check-input" type="checkbox" id="soloDeudores"
                checked={soloDeudores} onChange={e => setSoloDeudores(e.target.checked)} />
              <label className="form-check-label small" htmlFor="soloDeudores">Solo con deuda</label>
            </div>
          </div>
          <div className="col-auto">
            <div className="form-check form-switch mb-0">
              <input className="form-check-input" type="checkbox" id="porVencerMant"
                checked={porVencer} disabled={loading} onChange={e => setPorVencer(e.target.checked)} />
              <label className="form-check-label small" htmlFor="porVencerMant"
                title="Sin marcar, solo cuenta lo vencido, como el sistema anterior">
                Incluir lo que aún no vence
              </label>
            </div>
          </div>
          <div className="col-auto ms-auto">
            <button className="btn btn-outline-secondary btn-sm" onClick={cargar} disabled={loading}>
              <i className="bi bi-arrow-clockwise me-1" />Actualizar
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

      {/* Tabla */}
      <div className="nm-table-card">
        <div className="nm-table-header">
          <h6 className="nm-table-title">
            <i className="bi bi-tools me-2" style={{ color: '#d97706' }} />{porVencer ? 'Saldos Pendientes' : 'Saldos Vencidos'} — Mantenimiento
          </h6>
          <div className="d-flex align-items-center gap-2">
            {!loading && <span className="nm-table-count">{filtrados.length} registro(s)</span>}
            {!loading && filtrados.length > 0 && (
              <button className="btn btn-outline-success btn-sm" onClick={handleExport}>
                <i className="bi bi-file-earmark-excel me-1" />Excel
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '1rem' }}>
            {[1,2,3,4,5].map(n => <div key={n} className="nm-skeleton nm-skeleton-row" style={{ margin: '.6rem .85rem' }} />)}
          </div>
        ) : (
          <>
            {/* Tabla ≥576px */}
            <div className="nm-table-scroll">
              <table className="nm-table">
                <thead>
                  <tr>
                    <th>Tienda</th>
                    <th>Nombre</th>
                    <th>Piso</th>
                    <th className="text-end">Saldo S/</th>
                    <th className="text-end">Saldo $</th>
                    <th>Estado Mant.</th>
                    <th className="text-center">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.length === 0 ? (
                    <tr><td colSpan={7}>
                      <div className="nm-empty">
                        <span className="nm-empty__icon"><i className="bi bi-check-circle" style={{ color: '#059669' }} /></span>
                        <p className="nm-empty__title">
                          {soloDeudores ? 'Sin saldos pendientes' : 'Sin resultados'}
                        </p>
                        <p className="nm-empty__sub">Todos los mantenimientos están al día.</p>
                      </div>
                    </td></tr>
                  ) : filtrados.map((r, i) => {
                    const deuda = (r.saldoSoles || 0) > 0;
                    return (
                      <tr key={i} style={{ background: deuda ? '#fff9f0' : undefined }}>
                        <td><span className="nm-badge nm-badge--tienda">{r.tienda}</span></td>
                        <td>{r.nombre}</td>
                        <td><small style={{ color: '#6b7280' }}>{r.piso}</small></td>
                        <td className="text-end fw-bold" style={{ color: deuda ? '#dc3545' : '#059669' }}>
                          S/ {fmt(r.saldoSoles)}
                          {deuda && (
                            <div className="nm-deuda-bar" style={{ width: '80px', marginLeft: 'auto' }}>
                              <div className="nm-deuda-bar__fill"
                                style={{ width: `${Math.min((r.saldoSoles / maxDeuda) * 100, 100)}%` }} />
                            </div>
                          )}
                        </td>
                        <td className="text-end">
                          {(r.saldoDolares || 0) > 0
                            ? <span style={{ color: '#d97706', fontWeight: 600 }}>US$ {fmt(r.saldoDolares)}</span>
                            : <span style={{ color: '#d1d5db' }}>—</span>
                          }
                        </td>
                        <td><small style={{ color: '#6b7280' }}>{r.concepto}</small></td>
                        <td className="text-center">
                          <span className={`nm-badge nm-badge--${deuda ? 'debe' : 'aldia'}`}>
                            {deuda ? 'Debe' : 'Al día'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                {filtrados.length > 0 && (
                  <tfoot>
                    <tr>
                      <td colSpan={3} className="text-end">TOTAL (mostrados):</td>
                      <td className="text-end" style={{ color: '#dc3545' }}>S/ {fmt(totalDeudaFiltrado)}</td>
                      <td colSpan={3} />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            {/* Cards móvil <576px */}
            <div className="nm-mobile-list">
              {filtrados.length === 0 ? (
                <div className="nm-empty">
                  <span className="nm-empty__icon"><i className="bi bi-check-circle" style={{ color: '#059669' }} /></span>
                  <p className="nm-empty__title">Sin saldos pendientes</p>
                </div>
              ) : filtrados.map((r, i) => {
                const deuda = (r.saldoSoles || 0) > 0;
                return (
                  <div key={i} className="nm-mobile-card"
                    style={{ borderLeft: `3px solid ${deuda ? '#dc3545' : '#059669'}` }}>
                    <div className="nm-mobile-card__header">
                      <span className="nm-mobile-card__title">{r.nombre}</span>
                      <span className={`nm-badge nm-badge--${deuda ? 'debe' : 'aldia'}`}>
                        {deuda ? 'Debe' : 'Al día'}
                      </span>
                    </div>
                    <div className="nm-mobile-card__row">
                      <span className="nm-mobile-card__key">Tienda</span>
                      <span className="nm-mobile-card__val">
                        <span className="nm-badge nm-badge--tienda">{r.tienda}</span>
                      </span>
                    </div>
                    {r.piso && (
                      <div className="nm-mobile-card__row">
                        <span className="nm-mobile-card__key">Piso</span>
                        <span className="nm-mobile-card__val">{r.piso}</span>
                      </div>
                    )}
                    <div className="nm-mobile-card__row">
                      <span className="nm-mobile-card__key">Saldo S/</span>
                      <span className="nm-mobile-card__val" style={{ color: deuda ? '#dc3545' : '#059669', fontWeight: 700 }}>
                        S/ {fmt(r.saldoSoles)}
                      </span>
                    </div>
                    {(r.saldoDolares || 0) > 0 && (
                      <div className="nm-mobile-card__row">
                        <span className="nm-mobile-card__key">Saldo $</span>
                        <span className="nm-mobile-card__val" style={{ color: '#d97706', fontWeight: 700 }}>
                          $ {fmt(r.saldoDolares)}
                        </span>
                      </div>
                    )}
                    <div className="nm-mobile-card__row">
                      <span className="nm-mobile-card__key">Estado Mant.</span>
                      <span className="nm-mobile-card__val">{r.concepto}</span>
                    </div>
                    {deuda && (
                      <div className="nm-deuda-bar" style={{ marginTop: '.5rem' }}>
                        <div className="nm-deuda-bar__fill"
                          style={{ width: `${Math.min((r.saldoSoles / maxDeuda) * 100, 100)}%` }} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </>
  );
}
