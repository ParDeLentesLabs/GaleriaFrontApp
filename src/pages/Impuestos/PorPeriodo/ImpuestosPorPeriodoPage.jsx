import React, { useState, useEffect, useCallback } from 'react';
import impuestosService from '../../../api/services/impuestosService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { formatNumber } from '../../../utils/formatters';
import '../../../styles/pages/NuevosModulos.css';
import { ButtonSpinner } from '../../../components/Spinner';

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

const fmt2 = (n) => formatNumber(n, 2);

export default function ImpuestosPorPeriodoPage() {
  const [periodos, setPeriodos]     = useState([]);
  const [periodoId, setPeriodoId]   = useState('');
  const [detalle, setDetalle]       = useState([]);
  const [resumen, setResumen]       = useState(null);
  const [loading, setLoading]       = useState(true);
  const [loadingDet, setLoadingDet] = useState(false);
  const [error, setError]           = useState(null);
  const [busqueda, setBusqueda]     = useState('');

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

  const verDetalle = async () => {
    if (!periodoId) return;
    setLoadingDet(true);
    setError(null);
    try {
      const res = await impuestosService.obtenerResumen(periodoId);
      setResumen(res);
      setDetalle(Array.isArray(res?.detalle) ? res.detalle : []);
      setBusqueda('');
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setLoadingDet(false);
    }
  };

  const filtrados = detalle.filter(d => {
    const q = busqueda.toLowerCase();
    return !q || d.tienda?.toLowerCase().includes(q) || d.nombre?.toLowerCase().includes(q);
  });

  const periodoSel = periodos.find(p => String(p.periodoId) === periodoId);
  const nombrePer  = periodoSel ? (periodoSel.descripcion || `${MESES[periodoSel.mes - 1]} ${periodoSel.anio}`) : '';

  const handleExport = useCallback(() => {
    if (!filtrados.length) return;
    exportXlsx([
      { label: 'Tienda',      value: d => d.tienda },
      { label: 'Arrendatario',value: d => d.nombre },
      { label: 'Piso',        value: d => d.piso ?? '' },
      { label: 'Bruto S/',    value: d => (d.montoBruto    || 0).toFixed(2) },
      { label: 'IGV S/',      value: d => (d.igv           || 0).toFixed(2) },
      { label: 'Neto S/',     value: d => (d.montoNeto     || 0).toFixed(2) },
      { label: 'Imp.Renta S/',value: d => (d.impuestoRenta || 0).toFixed(2) },
      { label: 'Estado',      value: d => d.estado ?? 'CALCULADO' },
    ], filtrados, `ARRENDAMIENTO_${nombrePer.replace(/\s+/g, '_')}.csv`);
  }, [filtrados, nombrePer]);

  return (
    <div className="nm-page">
      {/* Header */}
      <div className="nm-header mb-3">
        <h5 className="nm-header-title"><i className="bi bi-calendar2-range me-2 text-primary" />Arrendamiento por Período</h5>
        <p className="nm-header-subtitle">
          Detalle de ingresos y cálculo de impuesto por tienda para el período seleccionado.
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
          {/* Selector */}
          <div className="nm-form-section mb-3">
            <div className="nm-form-section__header">
              <i className="bi bi-calendar-check" />Seleccionar período
            </div>
            <div className="nm-form-section__body">
              <div className="row g-3 align-items-end">
                <div className="col-12 col-md-6">
                  <select className="form-select form-select-sm" value={periodoId}
                    onChange={e => { setPeriodoId(e.target.value); setDetalle([]); setResumen(null); }}>
                    <option value="">-- Selecciona un período --</option>
                    {[...periodos]
                      .sort((a, b) => b.anio - a.anio || b.mes - a.mes)
                      .map(p => (
                      <option key={p.periodoId} value={p.periodoId}>
                        {p.descripcion || `${MESES[p.mes - 1]} ${p.anio}`}
                        {p.estado === 'CERRADO' ? ' ✓' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-12 col-md-6">
                  <button className="btn btn-primary btn-sm" onClick={verDetalle}
                    disabled={!periodoId || loadingDet}>
                    {loadingDet
                      ? <><ButtonSpinner />Cargando...</>
                      : <><i className="bi bi-eye me-1" />Ver detalle</>
                    }
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* KPI resumen */}
          {resumen && (
            <div className="nm-stats mb-3">
              {[
                { l: 'Total Bruto', v: resumen.totalBruto,    c: '#0d6efd' },
                { l: 'IGV',         v: resumen.totalIGV,      c: '#d97706' },
                { l: 'Total Neto',  v: resumen.totalNeto,     c: '#0891b2' },
                { l: 'Imp. Renta',  v: resumen.totalImpuesto, c: '#dc3545' },
              ].map(({ l, v, c }) => (
                <div key={l} className="nm-stat">
                  <div className="nm-stat-value" style={{ fontSize: '.9rem', color: c }}>S/ {fmt2(v)}</div>
                  <div className="nm-stat-label">{l}</div>
                </div>
              ))}
            </div>
          )}

          {/* Tabla detalle */}
          {detalle.length > 0 && (
            <div className="nm-table-card">
              <div className="nm-table-header" style={{ flexWrap: 'wrap', gap: '.5rem' }}>
                <h6 className="nm-table-title">
                  <i className="bi bi-table me-2" />{nombrePer}
                </h6>
                <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', flexWrap: 'wrap' }}>
                  <span className="nm-table-count">{filtrados.length} de {detalle.length} tienda(s)</span>
                  {filtrados.length > 0 && (
                    <button className="btn btn-outline-success btn-sm" onClick={handleExport}>
                      <i className="bi bi-file-earmark-excel me-1" />Excel
                    </button>
                  )}
                  <div className="input-group input-group-sm" style={{ width: 200 }}>
                    <span className="input-group-text"><i className="bi bi-search" /></span>
                    <input type="text" className="form-control" placeholder="Filtrar tienda..."
                      value={busqueda} onChange={e => setBusqueda(e.target.value)} />
                    {busqueda && (
                      <button className="btn btn-outline-secondary" onClick={() => setBusqueda('')}>
                        <i className="bi bi-x" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Tabla ≥576px */}
              <div className="nm-table-scroll">
                <table className="nm-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Tienda</th>
                      <th>Arrendatario</th>
                      <th>Piso</th>
                      <th className="text-end">Bruto</th>
                      <th className="text-end">IGV</th>
                      <th className="text-end">Neto</th>
                      <th className="text-end" style={{ color: '#dc3545' }}>Imp. Renta</th>
                      <th className="text-center">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtrados.map((d, i) => (
                      <tr key={i}>
                        <td><small style={{ color: '#9ca3af' }}>{i + 1}</small></td>
                        <td><span className="nm-badge nm-badge--tienda">{d.tienda}</span></td>
                        <td><small>{d.nombre}</small></td>
                        <td><small style={{ color: '#6b7280' }}>{d.piso}</small></td>
                        <td className="text-end">S/ {fmt2(d.montoBruto)}</td>
                        <td className="text-end" style={{ color: '#d97706' }}>S/ {fmt2(d.igv)}</td>
                        <td className="text-end">S/ {fmt2(d.montoNeto)}</td>
                        <td className="text-end fw-bold" style={{ color: '#dc3545' }}>S/ {fmt2(d.impuestoRenta)}</td>
                        <td className="text-center">
                          <span className={`nm-badge nm-badge--${d.estado === 'CALCULADO' ? 'abierto' : 'cerrado'}`}>
                            {d.estado || 'CALCULADO'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={4} className="text-end">TOTALES:</td>
                      <td className="text-end">S/ {fmt2(filtrados.reduce((s, d) => s + (d.montoBruto || 0), 0))}</td>
                      <td className="text-end" style={{ color: '#d97706' }}>S/ {fmt2(filtrados.reduce((s, d) => s + (d.igv || 0), 0))}</td>
                      <td className="text-end">S/ {fmt2(filtrados.reduce((s, d) => s + (d.montoNeto || 0), 0))}</td>
                      <td className="text-end" style={{ color: '#dc3545' }}>S/ {fmt2(filtrados.reduce((s, d) => s + (d.impuestoRenta || 0), 0))}</td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Cards móvil <576px */}
              <div className="nm-mobile-list">
                {filtrados.map((d, i) => (
                  <div key={i} className="nm-mobile-card">
                    <div className="nm-mobile-card__header">
                      <span className="nm-mobile-card__title">{d.nombre}</span>
                      <span className="nm-badge nm-badge--tienda">{d.tienda}</span>
                    </div>
                    <div className="nm-mobile-card__row">
                      <span className="nm-mobile-card__key">Piso</span>
                      <span className="nm-mobile-card__val">{d.piso || '—'}</span>
                    </div>
                    <div className="nm-mobile-card__row">
                      <span className="nm-mobile-card__key">Bruto</span>
                      <span className="nm-mobile-card__val">S/ {fmt2(d.montoBruto)}</span>
                    </div>
                    <div className="nm-mobile-card__row">
                      <span className="nm-mobile-card__key">IGV</span>
                      <span className="nm-mobile-card__val" style={{ color: '#d97706' }}>S/ {fmt2(d.igv)}</span>
                    </div>
                    <div className="nm-mobile-card__row">
                      <span className="nm-mobile-card__key">Neto</span>
                      <span className="nm-mobile-card__val">S/ {fmt2(d.montoNeto)}</span>
                    </div>
                    <div className="nm-mobile-card__row">
                      <span className="nm-mobile-card__key">Imp. Renta</span>
                      <span className="nm-mobile-card__val" style={{ color: '#dc3545', fontWeight: 700 }}>S/ {fmt2(d.impuestoRenta)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
