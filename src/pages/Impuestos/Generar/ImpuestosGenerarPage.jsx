import React, { useState, useEffect, useCallback } from 'react';
import impuestosService from '../../../api/services/impuestosService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { formatNumber } from '../../../utils/formatters';
import '../../../styles/pages/NuevosModulos.css';
import ModalConfirmar from '../../../components/ModalConfirmar';
import { ButtonSpinner } from '../../../components/Spinner';
import QuickReportLink from '../../../components/QuickReportLink';

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

const fmt2 = (n) => formatNumber(n, 2);

export default function ImpuestosGenerarPage() {
  const [periodos, setPeriodos]   = useState([]);
  const [periodoId, setPeriodoId] = useState('');
  const [generando, setGenerando] = useState(false);
  const [resumen, setResumen]     = useState(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [success, setSuccess]     = useState('');
  const [confirmDlg, setConfirmDlg] = useState({ show: false, titulo: '', mensaje: '', onConfirm: null, danger: false });

  const cargarPeriodos = useCallback(async () => {
    setLoading(true);
    try {
      const data = await impuestosService.listarPeriodos();
      const abiertos = (Array.isArray(data) ? data : []).filter(p => p.estado === 'ABIERTO');
      setPeriodos(abiertos);
      if (abiertos.length === 1) setPeriodoId(String(abiertos[0].periodoId));
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargarPeriodos(); }, [cargarPeriodos]);

  const generar = () => {
    if (!periodoId) return;
    const per = periodos.find(p => String(p.periodoId) === periodoId);
    const nombre = per?.descripcion || `${MESES[per?.mes - 1]} ${per?.anio}`;
    setConfirmDlg({
      show: true,
      titulo: 'Generar arrendamiento',
      mensaje: `¿Generar/recalcular arrendamiento para "${nombre}"? Esto borrará y recalculará los datos actuales del período.`,
      danger: false,
      onConfirm: async () => {
        setConfirmDlg(d => ({ ...d, show: false }));
        setGenerando(true);
        setError(null);
        try {
          await impuestosService.generarArrendamiento(periodoId);
          const res = await impuestosService.obtenerResumen(periodoId);
          setResumen(res);
          setSuccess('Arrendamiento generado correctamente.');
          setTimeout(() => setSuccess(''), 4000);
        } catch (e) {
          setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
        } finally {
          setGenerando(false);
        }
      },
    });
  };

  const verResumen = async () => {
    if (!periodoId) return;
    try {
      const res = await impuestosService.obtenerResumen(periodoId);
      setResumen(res);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    }
  };

  const periodoSel = periodos.find(p => String(p.periodoId) === periodoId);
  const nombrePer  = periodoSel ? (periodoSel.descripcion || `${MESES[periodoSel.mes - 1]} ${periodoSel.anio}`) : '';

  return (
    <div className="nm-page">
      {/* Header */}
      <div className="nm-header mb-3">
        <h5 className="nm-header-title"><i className="bi bi-gear-wide-connected me-2 text-primary" />Generar Arrendamiento</h5>
        <p className="nm-header-subtitle">
          Calcula el impuesto de arrendamiento (renta 1ra categoría) a partir del alquiler <strong>devengado</strong> de cada
          tienda en el período (las cuotas del mes, cobradas o no). Los alquileres en dólares se convierten a soles con el
          tipo de cambio SUNAT; el IGV solo se descuenta si está configurado en Constantes.
        </p>
      </div>

      {error && (
        <div className="nm-alert-bar nm-alert-bar--danger mb-3">
          <span className="nm-alert-bar__icon"><i className="bi bi-exclamation-circle-fill" /></span>
          <div style={{ flex: 1 }}><p className="nm-alert-bar__title mb-0">{error}</p></div>
          <button className="btn-close" onClick={() => setError(null)} style={{ flexShrink: 0 }} />
        </div>
      )}
      {success && (
        <div className="nm-alert-bar mb-3" style={{ background: '#f0fdf4', border: '1px solid #86efac', color: '#065f46' }}>
          <span className="nm-alert-bar__icon"><i className="bi bi-check-circle-fill" /></span>
          <div><p className="nm-alert-bar__title mb-0">{success}</p></div>
        </div>
      )}

      {loading ? (
        <div className="nm-form-section">
          <div className="nm-form-section__body">
            {[1,2].map(n => <div key={n} className="nm-skeleton nm-skeleton-row" style={{ margin: '.6rem 0' }} />)}
          </div>
        </div>
      ) : periodos.length === 0 ? (
        <div className="nm-alert-bar nm-alert-bar--warning">
          <span className="nm-alert-bar__icon"><i className="bi bi-exclamation-triangle-fill" /></span>
          <div>
            <p className="nm-alert-bar__title">Sin períodos abiertos</p>
            <p className="nm-alert-bar__sub">
              Debes <a href="/impuestos/periodos" style={{ color: 'inherit', fontWeight: 700 }}>crear un período</a> antes de generar.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Selector de período + acciones */}
          <div className="nm-form-section mb-3">
            <div className="nm-form-section__header">
              <i className="bi bi-calendar-check" />Seleccionar período abierto
            </div>
            <div className="nm-form-section__body">
              <div className="row g-3 align-items-end">
                <div className="col-12 col-md-5">
                  <select className="form-select form-select-sm" value={periodoId}
                    onChange={e => { setPeriodoId(e.target.value); setResumen(null); }}>
                    <option value="">-- Selecciona un período --</option>
                    {periodos.map(p => (
                      <option key={p.periodoId} value={p.periodoId}>
                        {p.descripcion || `${MESES[p.mes - 1]} ${p.anio}`}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-12 col-md-7 d-flex gap-2 flex-wrap">
                  <button className="btn btn-primary btn-sm flex-grow-1" onClick={generar}
                    disabled={!periodoId || generando}>
                    {generando
                      ? <><ButtonSpinner />Generando...</>
                      : <><i className="bi bi-calculator me-1" />Generar / Recalcular</>
                    }
                  </button>
                  <button className="btn btn-outline-secondary btn-sm flex-grow-1" onClick={verResumen}
                    disabled={!periodoId || generando}>
                    <i className="bi bi-eye me-1" />Ver resumen
                  </button>
                  <QuickReportLink
                    to="/impuestos/reporte"
                    label="Ver reporte"
                    icon="bi-file-earmark-bar-graph"
                    variant="outline-info"
                  />
                </div>
              </div>
              {periodoId && (
                <div className="nm-alert-bar nm-alert-bar--warning mt-3" style={{ padding: '.625rem 1rem' }}>
                  <span className="nm-alert-bar__icon" style={{ fontSize: '1rem' }}><i className="bi bi-info-circle" /></span>
                  <p className="nm-alert-bar__sub mb-0">
                    Generar <strong>borra y recalcula</strong> todos los registros de arrendamiento del período seleccionado.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Resultados */}
          {resumen && (
            <div className="nm-table-card">
              <div className="nm-table-header">
                <h6 className="nm-table-title"><i className="bi bi-receipt me-2" />Resumen — {nombrePer}</h6>
                <div className="d-flex align-items-center gap-2">
                  <span className="nm-badge nm-badge--tienda">{resumen.totalTiendas || 0} tiendas</span>
                  {resumen?.detalle?.length > 0 && (
                    <button
                      className="btn btn-outline-success btn-sm"
                      onClick={() => exportXlsx([
                        { label: 'Tienda',       value: d => d.tienda },
                        { label: 'Nombre',       value: d => d.nombre },
                        { label: 'Piso',         value: d => d.piso },
                        { label: 'Monto Bruto',  value: d => d.montoBruto },
                        { label: 'IGV',          value: d => d.igv },
                        { label: 'Monto Neto',   value: d => d.montoNeto },
                        { label: 'Imp. Renta',   value: d => d.impuestoRenta },
                      ], resumen.detalle, `Arrendamiento_${nombrePer.replace(/\s+/g,'_')}.xlsx`, {
                        title: `Arrendamiento — ${nombrePer}`,
                        totalsLastRow: false,
                      })}
                      title="Exportar a Excel"
                    >
                      <i className="bi bi-file-earmark-excel me-1" />Excel
                    </button>
                  )}
                </div>
              </div>

              {/* KPI */}
              <div style={{ padding: '1rem', borderBottom: '1px solid #e4e9f0' }}>
                <div className="nm-stats" style={{ marginBottom: 0 }}>
                  {[
                    { label: 'Monto Bruto',   val: resumen.totalBruto,    color: '#0d6efd' },
                    { label: 'IGV',            val: resumen.totalIGV,      color: '#d97706' },
                    { label: 'Monto Neto',     val: resumen.totalNeto,     color: '#0891b2' },
                    { label: 'Imp. Renta',     val: resumen.totalImpuesto, color: '#dc3545' },
                  ].map(({ label, val, color }) => (
                    <div key={label} className="nm-stat">
                      <div className="nm-stat-value" style={{ fontSize: '.95rem', color }}>S/ {fmt2(val)}</div>
                      <div className="nm-stat-label">{label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tabla detalle ≥576px */}
              {resumen.detalle && resumen.detalle.length > 0 && (
                <>
                  <div className="nm-table-scroll">
                    <table className="nm-table">
                      <thead>
                        <tr>
                          <th>Tienda</th>
                          <th>Nombre</th>
                          <th>Piso</th>
                          <th className="text-end">Bruto</th>
                          <th className="text-end">IGV</th>
                          <th className="text-end">Neto</th>
                          <th className="text-end" style={{ color: '#dc3545' }}>Imp. Renta</th>
                        </tr>
                      </thead>
                      <tbody>
                        {resumen.detalle.map((d, i) => (
                          <tr key={i}>
                            <td><span className="nm-badge nm-badge--tienda">{d.tienda}</span></td>
                            <td><small>{d.nombre}</small></td>
                            <td><small style={{ color: '#6b7280' }}>{d.piso}</small></td>
                            <td className="text-end">S/ {fmt2(d.montoBruto)}</td>
                            <td className="text-end" style={{ color: '#d97706' }}>S/ {fmt2(d.igv)}</td>
                            <td className="text-end">S/ {fmt2(d.montoNeto)}</td>
                            <td className="text-end fw-bold" style={{ color: '#dc3545' }}>S/ {fmt2(d.impuestoRenta)}</td>
                          </tr>
                        ))}
                      </tbody>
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
                          <span className="nm-mobile-card__key">Piso</span>
                          <span className="nm-mobile-card__val">{d.piso || '—'}</span>
                        </div>
                        <div className="nm-mobile-card__row">
                          <span className="nm-mobile-card__key">Monto Bruto</span>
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
                </>
              )}
            </div>
          )}
        </>
      )}
      <ModalConfirmar
        show={confirmDlg.show}
        titulo={confirmDlg.titulo}
        mensaje={confirmDlg.mensaje}
        danger={confirmDlg.danger}
        onConfirm={confirmDlg.onConfirm}
        onCancel={() => setConfirmDlg(d => ({ ...d, show: false }))}
      />
    </div>
  );
}
