import React, { useState, useEffect, useCallback } from 'react';
import impuestosService from '../../../api/services/impuestosService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { formatNumber } from '../../../utils/formatters';
import '../../../styles/pages/NuevosModulos.css';
import { ButtonSpinner } from '../../../components/Spinner';

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

const fmt2 = (n) => formatNumber(n, 2);

export default function ImpuestosSunatPage() {
  const [periodos, setPeriodos]     = useState([]);
  const [periodoId, setPeriodoId]   = useState('');
  const [resumen, setResumen]       = useState(null);
  const [constantes, setConstantes] = useState(null);
  const [loading, setLoading]       = useState(true);
  const [loadingRes, setLoadingRes] = useState(false);
  const [error, setError]           = useState(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const [ps, cs] = await Promise.all([
        impuestosService.listarPeriodos(),
        impuestosService.obtenerConstantes(),
      ]);
      setPeriodos(Array.isArray(ps) ? ps : []);
      setConstantes(cs);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const verDatos = async () => {
    if (!periodoId) return;
    setLoadingRes(true);
    setError(null);
    try {
      const res = await impuestosService.obtenerResumen(periodoId);
      setResumen(res);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setLoadingRes(false);
    }
  };

  const periodoSel = periodos.find(p => String(p.periodoId) === periodoId);
  const nombrePer  = periodoSel ? (periodoSel.descripcion || `${MESES[periodoSel.mes - 1]} ${periodoSel.anio}`) : '';

  const handleExport = useCallback(() => {
    if (!resumen?.detalle?.length) return;
    exportXlsx([
      { label: 'Tienda',         value: d => d.tienda },
      { label: 'Arrendatario',   value: d => d.nombre },
      { label: 'Piso',           value: d => d.piso ?? '' },
      { label: 'Base Imponible', value: d => (d.montoBruto    || 0).toFixed(2) },
      { label: 'IGV S/',         value: d => (d.igv           || 0).toFixed(2) },
      { label: 'Imp.Renta S/',   value: d => (d.impuestoRenta || 0).toFixed(2) },
    ], resumen.detalle, `PDT616_${nombrePer.replace(/\s+/g, '_')}.csv`);
  }, [resumen, nombrePer]);

  return (
    <div className="nm-page">
      {/* Header */}
      <div className="nm-header mb-3">
        <h5 className="nm-header-title"><i className="bi bi-building-check me-2 text-primary" />Datos SUNAT — PDT 616</h5>
        <p className="nm-header-subtitle">
          Vista consolidada para la declaración PDT 616 Arrendamiento — equivale al reporte <code>cuadro2.SCX</code>.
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
          {/* Tasas configuradas */}
          {constantes && (
            <div className="nm-form-section mb-3">
              <div className="nm-form-section__header">
                <i className="bi bi-sliders" />Tasas configuradas
              </div>
              <div className="nm-form-section__body">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem' }}>
                  {[
                    { label: 'Renta 1ra Cat.', value: `${constantes.porcentajeRenta}%` },
                    { label: 'IGV',             value: `${constantes.porcentajeIGV}%` },
                    { label: 'UIT',             value: `S/ ${fmt2(constantes.uit)}` },
                    { label: 'Retención',       value: `${constantes.tasaRetencion}%` },
                  ].map(({ label, value }) => (
                    <div key={label} style={{ textAlign: 'center', minWidth: 80 }}>
                      <div style={{ fontSize: '.72rem', color: '#6b7280', textTransform: 'uppercase', fontWeight: 600 }}>{label}</div>
                      <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#1a2340' }}>{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Selector período */}
          <div className="nm-form-section mb-3">
            <div className="nm-form-section__header">
              <i className="bi bi-calendar-check" />Seleccionar período
            </div>
            <div className="nm-form-section__body">
              <div className="row g-3 align-items-end">
                <div className="col-12 col-md-6">
                  <select className="form-select form-select-sm" value={periodoId}
                    onChange={e => { setPeriodoId(e.target.value); setResumen(null); }}>
                    <option value="">-- Selecciona un período --</option>
                    {[...periodos]
                      .sort((a, b) => b.anio - a.anio || b.mes - a.mes)
                      .map(p => (
                      <option key={p.periodoId} value={p.periodoId}>
                        {p.descripcion || `${MESES[p.mes - 1]} ${p.anio}`}
                        {p.estado === 'CERRADO' ? ' ✓' : ' (abierto)'}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-12 col-md-6">
                  <button className="btn btn-primary btn-sm w-100 w-md-auto" onClick={verDatos}
                    disabled={!periodoId || loadingRes}>
                    {loadingRes
                      ? <><ButtonSpinner />Cargando...</>
                      : <><i className="bi bi-table me-1" />Ver datos SUNAT</>
                    }
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Resultados PDT */}
          {resumen && (
            <div className="nm-table-card">
              <div className="nm-table-header">
                <h6 className="nm-table-title">
                  <i className="bi bi-file-earmark-text me-2" />PDT 616 — {nombrePer}
                </h6>
                <div className="d-flex align-items-center gap-2">
                  <span className={`nm-badge nm-badge--${periodoSel?.estado === 'CERRADO' ? 'cerrado' : 'abierto'}`}>
                    {periodoSel?.estado}
                  </span>
                  {resumen?.detalle?.length > 0 && (
                    <button className="btn btn-outline-success btn-sm" onClick={handleExport}>
                      <i className="bi bi-file-earmark-excel me-1" />Excel
                    </button>
                  )}
                </div>
              </div>

              {/* KPI Casillas PDT */}
              <div style={{ padding: '1rem', borderBottom: '1px solid #e4e9f0' }}>
                <div className="nm-stats" style={{ marginBottom: 0 }}>
                  <div className="nm-stat nm-stat--primary">
                    <div className="nm-stat-value" style={{ fontSize: '.9rem' }}>S/ {fmt2(resumen.totalBruto)}</div>
                    <div className="nm-stat-label">Casilla 100 — Ingresos</div>
                  </div>
                  <div className="nm-stat nm-stat--danger">
                    <div className="nm-stat-value" style={{ fontSize: '.9rem' }}>S/ {fmt2(resumen.totalImpuesto)}</div>
                    <div className="nm-stat-label">Casilla 301 — Imp. Renta</div>
                  </div>
                  <div className="nm-stat nm-stat--info">
                    <div className="nm-stat-value">{resumen.totalTiendas || 0}</div>
                    <div className="nm-stat-label">Tiendas declaradas</div>
                  </div>
                </div>
              </div>

              {/* Tabla detalle ≥576px */}
              {resumen.detalle && resumen.detalle.length > 0 && (
                <>
                  <div style={{ padding: '.625rem 1.25rem .375rem', borderBottom: '1px solid #e4e9f0' }}>
                    <span style={{ fontSize: '.83rem', fontWeight: 700, color: '#3a4560' }}>
                      <i className="bi bi-list-ul me-1" />Detalle por arrendatario
                    </span>
                  </div>
                  <div className="nm-table-scroll">
                    <table className="nm-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Tienda</th>
                          <th>Arrendatario</th>
                          <th>Piso</th>
                          <th className="text-end">Base Imponible</th>
                          <th className="text-end">IGV</th>
                          <th className="text-end" style={{ color: '#dc3545' }}>Imp. Renta</th>
                        </tr>
                      </thead>
                      <tbody>
                        {resumen.detalle.map((d, i) => (
                          <tr key={i}>
                            <td><small style={{ color: '#9ca3af' }}>{i + 1}</small></td>
                            <td><strong>{d.tienda}</strong></td>
                            <td>{d.nombre}</td>
                            <td><small style={{ color: '#6b7280' }}>{d.piso}</small></td>
                            <td className="text-end">S/ {fmt2(d.montoBruto)}</td>
                            <td className="text-end" style={{ color: '#d97706' }}>S/ {fmt2(d.igv)}</td>
                            <td className="text-end fw-bold" style={{ color: '#dc3545' }}>S/ {fmt2(d.impuestoRenta)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td colSpan={4} className="text-end">TOTALES:</td>
                          <td className="text-end">S/ {fmt2(resumen.totalBruto)}</td>
                          <td className="text-end" style={{ color: '#d97706' }}>S/ {fmt2(resumen.totalIGV)}</td>
                          <td className="text-end" style={{ color: '#dc3545' }}>S/ {fmt2(resumen.totalImpuesto)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  {/* Cards móvil <576px */}
                  <div className="nm-mobile-list">
                    {resumen.detalle.map((d, i) => (
                      <div key={i} className="nm-mobile-card">
                        <div className="nm-mobile-card__header">
                          <span className="nm-mobile-card__title">{d.nombre}</span>
                          <span className="nm-badge nm-badge--tienda">{d.tienda}</span>
                        </div>
                        <div className="nm-mobile-card__row">
                          <span className="nm-mobile-card__key">Base Imponible</span>
                          <span className="nm-mobile-card__val">S/ {fmt2(d.montoBruto)}</span>
                        </div>
                        <div className="nm-mobile-card__row">
                          <span className="nm-mobile-card__key">IGV</span>
                          <span className="nm-mobile-card__val" style={{ color: '#d97706' }}>S/ {fmt2(d.igv)}</span>
                        </div>
                        <div className="nm-mobile-card__row">
                          <span className="nm-mobile-card__key">Imp. Renta</span>
                          <span className="nm-mobile-card__val" style={{ color: '#dc3545', fontWeight: 700 }}>S/ {fmt2(d.impuestoRenta)}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ padding: '1rem 1.25rem 1rem' }}>
                    <div className="nm-alert-bar nm-alert-bar--info" style={{ padding: '.625rem 1rem' }}>
                      <span className="nm-alert-bar__icon" style={{ fontSize: '1rem' }}><i className="bi bi-info-circle" /></span>
                      <p className="nm-alert-bar__sub mb-0">
                        Datos para el <strong>PDT 616 — Arrendamiento</strong>. Declarar en{' '}
                        <strong>SUNAT Operaciones en Línea (SOL)</strong> antes del vencimiento del período.
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
