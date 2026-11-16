import React, { useState, useCallback, useMemo } from 'react';
import mantenimientoService from '../../../api/services/mantenimientoService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { ButtonSpinner } from '../../../components/Spinner';

const fmt1 = (n) => (n || 0).toFixed(1);
// «Piso 2» antes que «Piso 10» (con sort() salía Piso 1, Piso 10, Piso 15, Piso 2…).
const ordenPiso = (a, b) => String(a).localeCompare(String(b), 'es', { numeric: true, sensitivity: 'base' });

const SITUACION_CONFIG = {
  ACTUAL:     { label: 'Activos',     color: 'bg-success',   text: 'text-success',  order: 1 },
  RENOVAR:    { label: 'Por Renovar', color: 'bg-warning',   text: 'text-warning',  order: 2 },
  RETIRADO:   { label: 'Retirados',   color: 'bg-secondary', text: 'text-secondary',order: 3 },
  LIBRE:      { label: 'Libres',      color: 'bg-info',      text: 'text-info',     order: 4 },
  BAJA:       { label: 'Baja',        color: 'bg-danger',    text: 'text-danger',   order: 5 },
};

function getSitConf(sit) {
  const key = (sit || '').toUpperCase().trim();
  return SITUACION_CONFIG[key] || { label: sit || 'Otro', color: 'bg-dark', text: 'text-dark', order: 99 };
}

export default function ReporteOcupacionView() {
  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [buscado, setBuscado] = useState(false);
  const [filtroPiso, setFiltroPiso] = useState('');

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await mantenimientoService.getPadron();
      setRows(Array.isArray(data) ? data : (data?.items ?? data?.data ?? []));
      setBuscado(true);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error al cargar el padrón.');
    } finally {
      setLoading(false);
    }
  }, []);

  const pisos = useMemo(() => {
    const set = new Set(rows.map(r => r.piso || r.pisoId || '').filter(Boolean));
    return [...set].sort(ordenPiso);
  }, [rows]);

  const filasFiltradas = useMemo(() => {
    if (!filtroPiso) return rows;
    return rows.filter(r => String(r.piso || r.pisoId || '') === filtroPiso);
  }, [rows, filtroPiso]);

  // Agrupación por situación
  const porSituacion = useMemo(() => {
    const map = {};
    for (const r of filasFiltradas) {
      const sit = (r.situacion || 'OTRO').toUpperCase().trim();
      map[sit] = (map[sit] || 0) + 1;
    }
    const total = filasFiltradas.length;
    return Object.entries(map)
      .map(([sit, cnt]) => ({
        sit,
        cnt,
        pct: total > 0 ? (cnt / total) * 100 : 0,
        ...getSitConf(sit),
      }))
      .sort((a, b) => a.order - b.order);
  }, [filasFiltradas]);

  // Agrupación por piso
  const porPiso = useMemo(() => {
    const map = {};
    for (const r of filasFiltradas) {
      const piso = String(r.piso || r.pisoId || r.pisoNombre || 'Sin piso');
      if (!map[piso]) map[piso] = { total: 0, actual: 0 };
      map[piso].total++;
      if ((r.situacion || '').toUpperCase() === 'ACTUAL') map[piso].actual++;
    }
    return Object.entries(map)
      .map(([piso, v]) => ({
        piso,
        ...v,
        pct: v.total > 0 ? (v.actual / v.total) * 100 : 0,
      }))
      .sort((a, b) => ordenPiso(a.piso, b.piso));
  }, [filasFiltradas]);

  const total     = filasFiltradas.length;
  const activos   = porSituacion.find(s => s.sit === 'ACTUAL')?.cnt || 0;
  const pctOcup   = total > 0 ? (activos / total) * 100 : 0;

  const handleExport = useCallback(() => {
    if (!filasFiltradas.length) return;
    exportXlsx([
      { label: 'Tienda',    value: r => r.puesto ?? r.tienda ?? '' },
      { label: 'Piso',      value: r => r.piso || r.pisoId || '' },
      { label: 'Inquilino', value: r => r.nombre ?? r.inquilino ?? '' },
      { label: 'Situación', value: r => r.situacion ?? '' },
    ], filasFiltradas, `OCUPACION${filtroPiso ? '_PISO_' + filtroPiso : ''}.csv`, { textColumns: [0] });
  }, [filasFiltradas, filtroPiso]);

  return (
    <>
      {/* Controles */}
      <div className="card shadow-sm mb-3">
        <div className="card-body py-2">
          <div className="d-flex flex-wrap align-items-end gap-3">
            <button className="btn btn-primary btn-sm px-4" onClick={cargar} disabled={loading}>
              {loading
                ? <><ButtonSpinner />Cargando...</>
                : <><i className="bi bi-building me-1" />Cargar Padrón</>}
            </button>

            {buscado && pisos.length > 1 && (
              <div>
                <label htmlFor="ocupacion-filtrar-por-piso" className="form-label small mb-1 fw-semibold">Filtrar por Piso</label>
                <select id="ocupacion-filtrar-por-piso" className="form-select form-select-sm" style={{ width: 160 }}
                  value={filtroPiso} onChange={e => setFiltroPiso(e.target.value)}>
                  <option value="">Todos los pisos</option>
                  {pisos.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            )}

            {buscado && (
              <div className="ms-auto d-flex align-items-center gap-3">
                <div className="text-center">
                  <div className="small text-muted">Total Tiendas</div>
                  <div className="fw-bold fs-5">{total}</div>
                </div>
                <div className="text-center">
                  <div className="small text-muted">Ocupación</div>
                  <div className={`fw-bold fs-5 ${pctOcup >= 80 ? 'text-success' : pctOcup >= 50 ? 'text-warning' : 'text-danger'}`}>
                    {fmt1(pctOcup)}%
                  </div>
                </div>
                {filasFiltradas.length > 0 && (
                  <button className="btn btn-outline-success btn-sm" onClick={handleExport}>
                    <i className="bi bi-file-earmark-excel me-1" />Excel
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      {!buscado && !loading && (
        <div className="text-center text-muted py-5">
          <i className="bi bi-building-check fs-1 d-block mb-2" />
          Presione <strong>Cargar Padrón</strong> para ver la ocupación actual.
        </div>
      )}

      {buscado && (
        <div className="row g-3">
          {/* KPIs */}
          <div className="col-12">
            <div className="row g-2">
              {porSituacion.map(({ sit, cnt, pct, label, color, text }) => (
                <div className="col-6 col-md-3 col-lg-2" key={sit}>
                  <div className="card text-center h-100 border-0 shadow-sm">
                    <div className="card-body py-3">
                      <div className={`fw-bold fs-3 ${text}`}>{cnt}</div>
                      <div className="small text-muted">{label}</div>
                      <div className={`badge ${color} mt-1`}>{fmt1(pct)}%</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Barra de ocupación general */}
          <div className="col-12">
            <div className="card shadow-sm">
              <div className="card-body py-2 px-3">
                <div className="d-flex justify-content-between small mb-1">
                  <span className="fw-semibold">Ocupación general</span>
                  <span className="fw-bold">{activos} / {total} tiendas activas</span>
                </div>
                <div className="progress" style={{ height: 20 }}>
                  {porSituacion.map(({ sit, pct, color }) => (
                    <div
                      key={sit}
                      className={`progress-bar ${color}`}
                      style={{ width: `${pct.toFixed(1)}%` }}
                      title={`${sit}: ${pct.toFixed(1)}%`}
                    />
                  ))}
                </div>
                <div className="d-flex flex-wrap gap-3 mt-2 small">
                  {porSituacion.map(({ sit, label, color }) => (
                    <span key={sit}>
                      <span className={`badge ${color} me-1`}>■</span>{label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Por piso */}
          {porPiso.length > 0 && (
            <div className="col-lg-6">
              <div className="card shadow-sm">
                <div className="card-header py-2 px-3">
                  <i className="bi bi-layers me-2" />
                  <span className="fw-semibold">Ocupación por Piso</span>
                </div>
                <div className="table-responsive">
                  <table className="table table-sm table-hover table-bordered mb-0" style={{ fontSize: '0.82rem' }}>
                    <thead className="table-light">
                      <tr>
                        <th>Piso</th>
                        <th className="text-center">Activos</th>
                        <th className="text-center">Total</th>
                        <th style={{ width: '40%' }}>Ocupación</th>
                      </tr>
                    </thead>
                    <tbody>
                      {porPiso.map(({ piso, actual, total: tot, pct }) => (
                        <tr key={piso}>
                          <td className="fw-semibold">{piso}</td>
                          <td className="text-center text-success">{actual}</td>
                          <td className="text-center">{tot}</td>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <div className="progress flex-grow-1" style={{ height: 8 }}>
                                <div
                                  className={`progress-bar ${pct >= 80 ? 'bg-success' : pct >= 50 ? 'bg-warning' : 'bg-danger'}`}
                                  style={{ width: `${pct.toFixed(1)}%` }}
                                />
                              </div>
                              <small className="fw-semibold" style={{ width: 40 }}>{fmt1(pct)}%</small>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Listado situación detalle */}
          <div className={porPiso.length > 0 ? 'col-lg-6' : 'col-12'}>
            <div className="card shadow-sm">
              <div className="card-header py-2 px-3">
                <i className="bi bi-list-check me-2" />
                <span className="fw-semibold">Resumen por Situación</span>
              </div>
              <div className="card-body">
                {porSituacion.map(({ sit, cnt, pct, label, color, text }) => (
                  <div key={sit} className="mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="fw-semibold">{label}</span>
                      <span className={`fw-bold ${text}`}>{cnt} tiendas ({fmt1(pct)}%)</span>
                    </div>
                    <div className="progress" style={{ height: 14 }}>
                      <div
                        className={`progress-bar ${color}`}
                        style={{ width: `${pct.toFixed(1)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
