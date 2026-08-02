import React, { useState, useEffect, useCallback, useMemo } from 'react';
import impuestosService from '../../../api/services/impuestosService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { formatNumber } from '../../../utils/formatters';
import '../../../styles/pages/NuevosModulos.css';
import { ButtonSpinner } from '../../../components/Spinner';

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const MESES_SHORT = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

const fmt2 = (n) => formatNumber(n, 2);

export default function ImpuestosReportePage() {
  const [periodos, setPeriodos]       = useState([]);
  const [resumenes, setResumenes]     = useState([]);
  const [loading, setLoading]         = useState(true);
  const [loadingAll, setLoadingAll]   = useState(false);
  const [error, setError]             = useState(null);
  const [anioFiltro, setAnioFiltro]   = useState(new Date().getFullYear());

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const data = await impuestosService.listarPeriodos();
      setPeriodos(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const cargarResumenes = async () => {
    const periodosAnio = periodos.filter(p => p.anio === Number(anioFiltro));
    if (periodosAnio.length === 0) return;
    setLoadingAll(true);
    setError(null);
    try {
      const resultados = await Promise.all(
        periodosAnio.map(p =>
          impuestosService.obtenerResumen(p.periodoId)
            .then(res => ({ ...res, periodoId: p.periodoId, descripcion: p.descripcion, mes: p.mes, anio: p.anio, estado: p.estado }))
            .catch(() => ({ periodoId: p.periodoId, descripcion: p.descripcion, mes: p.mes, anio: p.anio, estado: p.estado, error: true }))
        )
      );
      setResumenes(resultados.sort((a, b) => a.mes - b.mes));
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setLoadingAll(false);
    }
  };

  const anios = useMemo(() => [...new Set(periodos.map(p => p.anio))].sort((a, b) => b - a), [periodos]);

  const totalAnual = useMemo(() => resumenes.reduce((s, r) => ({
    bruto:    (s.bruto    || 0) + (r.totalBruto    || 0),
    impuesto: (s.impuesto || 0) + (r.totalImpuesto || 0),
    igv:      (s.igv      || 0) + (r.totalIGV      || 0),
    neto:     (s.neto     || 0) + (r.totalNeto     || 0),
    tiendas:  Math.max(s.tiendas || 0, r.totalTiendas || 0),
  }), {}), [resumenes]);

  const maxBruto = useMemo(() => Math.max(...resumenes.map(r => r.totalBruto || 0), 1), [resumenes]);

  const handleExport = useCallback(() => {
    const validos = resumenes.filter(r => !r.error);
    if (!validos.length) return;
    exportXlsx([
      { label: 'Período',     value: r => r.descripcion || `${MESES[r.mes - 1]} ${r.anio}` },
      { label: 'Tiendas',     value: r => r.totalTiendas ?? 0 },
      { label: 'Bruto S/',    value: r => (r.totalBruto    || 0).toFixed(2) },
      { label: 'IGV S/',      value: r => (r.totalIGV      || 0).toFixed(2) },
      { label: 'Neto S/',     value: r => (r.totalNeto     || 0).toFixed(2) },
      { label: 'Imp.Renta S/',value: r => (r.totalImpuesto || 0).toFixed(2) },
      { label: 'Estado',      value: r => r.estado },
    ], validos, `IMPUESTO_ANUAL_${anioFiltro}.csv`);
  }, [resumenes, anioFiltro]);

  return (
    <div className="nm-page">
      {/* Header */}
      <div className="nm-header mb-3">
        <h5 className="nm-header-title"><i className="bi bi-bar-chart-line me-2 text-primary" />Reporte Anual de Impuestos</h5>
        <p className="nm-header-subtitle">
          Comparativo mensual de arrendamiento e impuesto a la renta — equivale al reporte <code>cuadro4.SCX</code>.
        </p>
      </div>

      {error && (
        <div className="nm-alert-bar nm-alert-bar--danger mb-3">
          <span className="nm-alert-bar__icon"><i className="bi bi-exclamation-circle-fill" /></span>
          <div style={{ flex: 1 }}><p className="nm-alert-bar__title mb-0">{error}</p></div>
          <button className="btn-close" onClick={() => setError(null)} style={{ flexShrink: 0 }} />
        </div>
      )}

      {loading ? (
        <div className="nm-form-section">
          <div className="nm-form-section__body">
            {[1,2].map(n => <div key={n} className="nm-skeleton nm-skeleton-row" style={{ margin: '.6rem 0' }} />)}
          </div>
        </div>
      ) : (
        <>
          {/* Selector año */}
          <div className="nm-form-section mb-3">
            <div className="nm-form-section__header">
              <i className="bi bi-calendar3" />Seleccionar año
            </div>
            <div className="nm-form-section__body">
              <div className="row g-3 align-items-end">
                <div className="col-6 col-sm-4 col-md-3">
                  <select className="form-select form-select-sm" value={anioFiltro}
                    onChange={e => { setAnioFiltro(Number(e.target.value)); setResumenes([]); }}>
                    {anios.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
                <div className="col-6 col-sm-4 col-md-3">
                  <button className="btn btn-primary btn-sm w-100" onClick={cargarResumenes} disabled={loadingAll}>
                    {loadingAll
                      ? <><ButtonSpinner />Cargando...</>
                      : <><i className="bi bi-bar-chart me-1" />Generar reporte</>
                    }
                  </button>
                </div>
              </div>
            </div>
          </div>

          {resumenes.length > 0 && (
            <>
              {/* KPI anuales */}
              <div className="nm-stats mb-3">
                <div className="nm-stat nm-stat--primary">
                  <div className="nm-stat-value" style={{ fontSize: '.9rem' }}>S/ {fmt2(totalAnual.bruto)}</div>
                  <div className="nm-stat-label">Ingresos {anioFiltro}</div>
                </div>
                <div className="nm-stat nm-stat--danger">
                  <div className="nm-stat-value" style={{ fontSize: '.9rem' }}>S/ {fmt2(totalAnual.impuesto)}</div>
                  <div className="nm-stat-label">Impuesto {anioFiltro}</div>
                </div>
                <div className="nm-stat nm-stat--success">
                  <div className="nm-stat-value">{resumenes.filter(r => !r.error).length}</div>
                  <div className="nm-stat-label">Períodos declarados</div>
                </div>
                <div className="nm-stat nm-stat--info">
                  <div className="nm-stat-value">{totalAnual.tiendas || 0}</div>
                  <div className="nm-stat-label">Tiendas máx./mes</div>
                </div>
              </div>

              {/* Visualización mini barras por mes */}
              <div className="nm-form-section mb-3">
                <div className="nm-form-section__header">
                  <i className="bi bi-bar-chart" />Ingresos mensuales — {anioFiltro}
                </div>
                <div className="nm-form-section__body">
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '.375rem', height: 60 }}>
                    {Array.from({ length: 12 }, (_, i) => {
                      const r = resumenes.find(x => x.mes === i + 1);
                      const pct = r && !r.error ? (r.totalBruto / maxBruto) * 100 : 0;
                      const hasDato = r && !r.error;
                      return (
                        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '.15rem' }}
                          title={hasDato ? `${MESES[i]}: S/ ${fmt2(r.totalBruto)}` : `${MESES[i]}: sin datos`}>
                          <div style={{
                            height: `${pct}%`,
                            minHeight: hasDato ? 4 : 0,
                            background: hasDato
                              ? (r.estado === 'CERRADO' ? '#6366f1' : '#0d6efd')
                              : '#e4e9f0',
                            borderRadius: '3px 3px 0 0',
                            width: '100%',
                            transition: 'height .4s ease',
                          }} />
                          <span style={{ fontSize: '.6rem', color: '#9ca3af', textAlign: 'center', lineHeight: 1 }}>
                            {MESES_SHORT[i]}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ display: 'flex', gap: '.75rem', marginTop: '.5rem', fontSize: '.72rem', color: '#6b7280' }}>
                    <span><span style={{ display: 'inline-block', width: 10, height: 10, background: '#6366f1', borderRadius: 2, marginRight: 4 }} />Cerrado</span>
                    <span><span style={{ display: 'inline-block', width: 10, height: 10, background: '#0d6efd', borderRadius: 2, marginRight: 4 }} />Abierto</span>
                    <span><span style={{ display: 'inline-block', width: 10, height: 10, background: '#e4e9f0', borderRadius: 2, marginRight: 4 }} />Sin datos</span>
                  </div>
                </div>
              </div>

              {/* Tabla comparativa */}
              <div className="nm-table-card">
                <div className="nm-table-header">
                  <h6 className="nm-table-title"><i className="bi bi-table me-2" />Detalle mensual — {anioFiltro}</h6>
                  <div className="d-flex align-items-center gap-2">
                    <span className="nm-table-count">{resumenes.length} período(s)</span>
                    {resumenes.some(r => !r.error) && (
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
                        <th>Período</th>
                        <th className="text-center">Tiendas</th>
                        <th className="text-end">Bruto</th>
                        <th className="text-end">IGV</th>
                        <th className="text-end">Neto</th>
                        <th className="text-end" style={{ color: '#dc3545' }}>Imp. Renta</th>
                        <th className="text-center">Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {resumenes.map(r => (
                        <tr key={r.periodoId} style={{ opacity: r.error ? .55 : 1 }}>
                          <td><strong style={{ fontSize: '.88rem' }}>{r.descripcion || `${MESES[r.mes - 1]} ${r.anio}`}</strong></td>
                          <td className="text-center">{r.error ? '—' : (r.totalTiendas || 0)}</td>
                          <td className="text-end">{r.error ? '—' : `S/ ${fmt2(r.totalBruto)}`}</td>
                          <td className="text-end" style={{ color: '#d97706' }}>{r.error ? '—' : `S/ ${fmt2(r.totalIGV)}`}</td>
                          <td className="text-end">{r.error ? '—' : `S/ ${fmt2(r.totalNeto)}`}</td>
                          <td className="text-end fw-bold" style={{ color: '#dc3545' }}>{r.error ? '—' : `S/ ${fmt2(r.totalImpuesto)}`}</td>
                          <td className="text-center">
                            {r.error
                              ? <span className="nm-badge nm-badge--inactivo">Sin datos</span>
                              : <span className={`nm-badge nm-badge--${r.estado === 'CERRADO' ? 'cerrado' : 'abierto'}`}>
                                  {r.estado}
                                </span>
                            }
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td>TOTAL ANUAL</td>
                        <td className="text-center">—</td>
                        <td className="text-end">S/ {fmt2(totalAnual.bruto)}</td>
                        <td className="text-end" style={{ color: '#d97706' }}>S/ {fmt2(totalAnual.igv)}</td>
                        <td className="text-end">S/ {fmt2(totalAnual.neto)}</td>
                        <td className="text-end" style={{ color: '#dc3545' }}>S/ {fmt2(totalAnual.impuesto)}</td>
                        <td />
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* Cards móvil <576px */}
                <div className="nm-mobile-list">
                  {resumenes.map(r => (
                    <div key={r.periodoId} className="nm-mobile-card"
                      style={{ borderLeft: `3px solid ${r.error ? '#9ca3af' : r.estado === 'CERRADO' ? '#6366f1' : '#0d6efd'}` }}>
                      <div className="nm-mobile-card__header">
                        <span className="nm-mobile-card__title">
                          {r.descripcion || `${MESES[r.mes - 1]} ${r.anio}`}
                        </span>
                        {r.error
                          ? <span className="nm-badge nm-badge--inactivo">Sin datos</span>
                          : <span className={`nm-badge nm-badge--${r.estado === 'CERRADO' ? 'cerrado' : 'abierto'}`}>{r.estado}</span>
                        }
                      </div>
                      {!r.error && (
                        <>
                          <div className="nm-mobile-card__row">
                            <span className="nm-mobile-card__key">Bruto</span>
                            <span className="nm-mobile-card__val">S/ {fmt2(r.totalBruto)}</span>
                          </div>
                          <div className="nm-mobile-card__row">
                            <span className="nm-mobile-card__key">IGV</span>
                            <span className="nm-mobile-card__val" style={{ color: '#d97706' }}>S/ {fmt2(r.totalIGV)}</span>
                          </div>
                          <div className="nm-mobile-card__row">
                            <span className="nm-mobile-card__key">Imp. Renta</span>
                            <span className="nm-mobile-card__val" style={{ color: '#dc3545', fontWeight: 700 }}>S/ {fmt2(r.totalImpuesto)}</span>
                          </div>
                          <div className="nm-mobile-card__row">
                            <span className="nm-mobile-card__key">Tiendas</span>
                            <span className="nm-mobile-card__val">{r.totalTiendas || 0}</span>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
