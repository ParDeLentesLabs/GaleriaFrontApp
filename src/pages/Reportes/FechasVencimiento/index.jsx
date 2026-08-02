import React, { useState, useEffect, useCallback, useMemo } from 'react';
import reportesService from '../../../api/services/reportesService';
import { exportXlsx } from '../../../utils/exportXlsx';
import '../../../styles/pages/NuevosModulos.css';

const diasClass = (dias) => {
  if (dias === null || dias === undefined) return 'inactivo';
  if (dias < 0)   return 'vencido';
  if (dias === 0) return 'hoy';
  if (dias <= 30) return 'proximo';
  if (dias <= 90) return 'vigente';
  return 'vigente';
};

const diasLabel = (dias) => {
  if (dias === null || dias === undefined) return 'Sin fecha';
  if (dias < 0)   return `Vencido hace ${Math.abs(dias)}d`;
  if (dias === 0) return 'Vence hoy';
  if (dias <= 30) return `${dias}d restantes`;
  return `${dias}d`;
};

const fmtF = (d) => d ? new Date(d).toLocaleDateString('es-PE') : '—';

export default function FechasVencimientoView() {
  const [items, setItems]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [soloVigentes, setSoloVigentes] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportesService.fechasVencimiento({});
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error al cargar los vencimientos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const filtrados = useMemo(() => items
    .filter(r => {
      if (soloVigentes && r.diasRestantes < 0) return false;
      const q = busqueda.toLowerCase();
      return !q || r.tienda?.toLowerCase().includes(q) || r.nombre?.toLowerCase().includes(q);
    })
    .sort((a, b) => (a.diasRestantes ?? 9999) - (b.diasRestantes ?? 9999)),
  [items, busqueda, soloVigentes]);

  const vencidos   = useMemo(() => items.filter(r => r.diasRestantes < 0).length, [items]);
  const proximos30 = useMemo(() => items.filter(r => r.diasRestantes >= 0 && r.diasRestantes <= 30).length, [items]);

  const handleExport = useCallback(() => {
    if (!filtrados.length) return;
    exportXlsx([
      { label: 'Tienda',         value: r => r.tienda },
      { label: 'Piso',           value: r => r.piso },
      { label: 'Nombre',         value: r => r.nombre },
      { label: 'F. Vencimiento', value: r => r.fechaVencimiento ? new Date(r.fechaVencimiento).toLocaleDateString('es-PE') : '' },
      { label: 'Días Restantes', value: r => r.diasRestantes ?? '' },
      { label: 'Estado',         value: r => diasLabel(r.diasRestantes) },
    ], filtrados, 'FECHAS_VENCIMIENTO.csv');
  }, [filtrados]);

  return (
    <>
      {/* Alertas urgentes */}
      {!loading && (vencidos > 0 || proximos30 > 0) && (
        <div className="mb-3">
          {vencidos > 0 && (
            <div className="nm-alert-bar nm-alert-bar--danger mb-2">
              <span className="nm-alert-bar__icon"><i className="bi bi-exclamation-circle-fill" /></span>
              <div>
                <p className="nm-alert-bar__title">{vencidos} contrato(s) vencido(s)</p>
                <p className="nm-alert-bar__sub">Requieren atención inmediata.</p>
              </div>
            </div>
          )}
          {proximos30 > 0 && (
            <div className="nm-alert-bar nm-alert-bar--warning mb-2">
              <span className="nm-alert-bar__icon"><i className="bi bi-clock-fill" /></span>
              <div>
                <p className="nm-alert-bar__title">{proximos30} contrato(s) vencen en 30 días</p>
                <p className="nm-alert-bar__sub">Pendientes de renovación.</p>
              </div>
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
              <input className="form-check-input" type="checkbox" id="soloVigentes"
                checked={soloVigentes} onChange={e => setSoloVigentes(e.target.checked)} />
              <label className="form-check-label small" htmlFor="soloVigentes">Solo vigentes</label>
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
          <h6 className="nm-table-title"><i className="bi bi-calendar-event me-2 text-primary" />Vencimientos de Contratos</h6>
          <div className="d-flex align-items-center gap-2">
            {!loading && <span className="nm-table-count">{filtrados.length} de {items.length}</span>}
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
                    <th>Piso</th>
                    <th>Nombre / Inquilino</th>
                    <th>F. Vencimiento</th>
                    <th className="text-center">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.length === 0 ? (
                    <tr><td colSpan={5}>
                      <div className="nm-empty">
                        <span className="nm-empty__icon"><i className="bi bi-calendar-check" /></span>
                        <p className="nm-empty__title">Sin resultados</p>
                        <p className="nm-empty__sub">No hay contratos que coincidan con los filtros.</p>
                      </div>
                    </td></tr>
                  ) : filtrados.map((r, i) => (
                    <tr key={i} style={{
                      background: r.diasRestantes < 0 ? '#fff5f5'
                        : r.diasRestantes <= 30 ? '#fffbeb' : undefined
                    }}>
                      <td><span className="nm-badge nm-badge--tienda">{r.tienda}</span></td>
                      <td><small style={{ color: '#6b7280' }}>{r.piso}</small></td>
                      <td>{r.nombre}</td>
                      <td className="text-nowrap fw-semibold" style={{ fontSize: '.84rem' }}>{fmtF(r.fechaVencimiento)}</td>
                      <td className="text-center">
                        <span className={`nm-badge nm-badge--${diasClass(r.diasRestantes)}`}>
                          {diasLabel(r.diasRestantes)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cards móvil <576px */}
            <div className="nm-mobile-list">
              {filtrados.length === 0 ? (
                <div className="nm-empty">
                  <span className="nm-empty__icon"><i className="bi bi-calendar-check" /></span>
                  <p className="nm-empty__title">Sin resultados</p>
                </div>
              ) : filtrados.map((r, i) => {
                const dc = diasClass(r.diasRestantes);
                const borderColor = dc === 'vencido' ? '#dc3545'
                  : dc === 'hoy' ? '#9d174d'
                  : dc === 'proximo' ? '#d97706'
                  : '#059669';
                return (
                  <div key={i} className="nm-mobile-card" style={{ borderLeft: `3px solid ${borderColor}` }}>
                    <div className="nm-mobile-card__header">
                      <span className="nm-mobile-card__title">{r.nombre}</span>
                      <span className={`nm-badge nm-badge--${dc}`}>{diasLabel(r.diasRestantes)}</span>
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
                      <span className="nm-mobile-card__key">Vencimiento</span>
                      <span className="nm-mobile-card__val" style={{ fontWeight: 700 }}>
                        {fmtF(r.fechaVencimiento)}
                      </span>
                    </div>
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
