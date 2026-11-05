import React, { useState, useEffect, useMemo } from 'react';
import impuestosService from '../../../api/services/impuestosService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { formatNumber, formatDate } from '../../../utils/formatters';
import '../../../styles/pages/NuevosModulos.css';
import { ButtonSpinner } from '../../../components/Spinner';

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Setiembre','Octubre','Noviembre','Diciembre'];

const fmt2 = (n) => formatNumber(n, 2);
// dd/mm/aaaa como en el resto de reportes (toLocaleDateString daba «4/9/2026»).
const fmtF = (d) => (d ? formatDate(String(d).slice(0, 10)) : '');
const suma = (lista, campo) => lista.reduce((s, d) => s + (d[campo] || 0), 0);
// Pagada = con fecha de pago o Nº de orden (el importe se rellena al recalcular, aunque no se haya pagado).
const pagada = (f) => Boolean(f.numeroOrden || f.fechaPago);

/**
 * Reporte de Impuestos del año, como cuadro4.scx / rimpuesto.FRX de FoxPro («PAGO DE IMPUESTOS DE
 * ARRENDAMIENTO»): por tienda, cada período con su fecha de pago, Nº de orden, monto, tributo,
 * interés y total, con subtotal por tienda y total general. Abajo, el resumen mes a mes.
 */
export default function ImpuestosReportePage() {
  const [anio, setAnio]         = useState(new Date().getFullYear());
  const [anios, setAnios]       = useState([new Date().getFullYear()]);
  const [reporte, setReporte]   = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError]       = useState(null);
  const [vista, setVista]       = useState('tienda');

  useEffect(() => {
    impuestosService.listarPeriodos()
      .then(ps => {
        const lista = [...new Set([new Date().getFullYear(), ...(ps ?? []).map(p => p.anio)])].sort((a, b) => b - a);
        setAnios(lista);
      })
      .catch(() => {});
  }, []);

  const ver = async () => {
    setCargando(true);
    setError(null);
    try {
      setReporte(await impuestosService.reporteAnual(anio));
    } catch (e) {
      setError(e?.message ?? 'Error inesperado.');
    } finally {
      setCargando(false);
    }
  };

  const filas = reporte?.filas ?? [];

  const porTienda = useMemo(() => {
    const grupos = new Map();
    filas.forEach(f => {
      if (!grupos.has(f.tienda)) grupos.set(f.tienda, { tienda: f.tienda, piso: f.piso, nombre: f.nombre, documento: f.documento, filas: [] });
      grupos.get(f.tienda).filas.push(f);
    });
    return [...grupos.values()];
  }, [filas]);

  const porMes = useMemo(() => MESES.map((nombre, i) => {
    const delMes = filas.filter(f => f.mes === i + 1);
    return {
      mes: i + 1,
      nombre,
      tiendas: delMes.length,
      alquiler: suma(delMes, 'montoBruto'),
      tributo: suma(delMes, 'impuestoRenta'),
      pagado: suma(delMes, 'importePagado'),
      pendientes: delMes.filter(f => !pagada(f)).length,
    };
  }).filter(m => m.tiendas > 0), [filas]);

  const maxTributo = Math.max(1, ...porMes.map(m => m.tributo));

  const exportarTiendas = () => exportXlsx([
    { label: 'Piso',       value: f => f.piso },
    { label: 'Tienda',     value: f => f.tienda },
    { label: 'Cliente',    value: f => f.nombre },
    { label: 'DNI/RUC',    value: f => f.documento },
    { label: 'Periodo',    value: f => f.periodo },
    { label: 'Fecha pago', value: f => fmtF(f.fechaPago) },
    { label: 'Nº orden',   value: f => f.numeroOrden },
    { label: 'Monto',      value: f => f.montoBruto },
    { label: 'Tributo',    value: f => f.impuestoRenta },
    { label: 'Interés',    value: f => f.interes },
    { label: 'Total',      value: f => f.importePagado },
  ], filas, `Pago_impuestos_arrendamiento_${anio}.xlsx`, { title: `Pago de impuestos de arrendamiento — ${anio}` });

  const exportarMeses = () => exportXlsx([
    { label: 'Mes',          value: m => m.nombre },
    { label: 'Tiendas',      value: m => m.tiendas },
    { label: 'Alquiler S/',  value: m => m.alquiler },
    { label: 'Tributo S/',   value: m => m.tributo },
    { label: 'Pagado S/',    value: m => m.pagado },
    { label: 'Sin pago',     value: m => m.pendientes },
  ], porMes, `Impuestos_por_mes_${anio}.xlsx`, { title: `Impuestos por mes — ${anio}` });

  return (
    <div className="nm-page">
      <div className="nm-header mb-3">
        <h5 className="nm-header-title"><i className="bi bi-bar-chart-line me-2 text-primary" />Reporte de Impuestos</h5>
        <p className="nm-header-subtitle">
          Pago de impuestos de arrendamiento del año, por tienda (como el reporte de FoxPro) y mes a mes.
        </p>
      </div>

      {error && (
        <div className="nm-alert-bar nm-alert-bar--danger mb-3">
          <span className="nm-alert-bar__icon"><i className="bi bi-exclamation-circle-fill" /></span>
          <div style={{ flex: 1 }}><p className="nm-alert-bar__title mb-0">{error}</p></div>
          <button className="btn-close" onClick={() => setError(null)} style={{ flexShrink: 0 }} />
        </div>
      )}

      <div className="nm-form-section mb-3">
        <div className="nm-form-section__header"><i className="bi bi-calendar3" />Año</div>
        <div className="nm-form-section__body">
          <div className="row g-3 align-items-end">
            <div className="col-6 col-md-2">
              <select className="form-select form-select-sm" value={anio} onChange={e => { setAnio(Number(e.target.value)); setReporte(null); }}>
                {anios.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div className="col-6 col-md-2">
              <button className="btn btn-primary btn-sm w-100" onClick={ver} disabled={cargando}>
                {cargando ? <><ButtonSpinner />Cargando...</> : <><i className="bi bi-search me-1" />Ver</>}
              </button>
            </div>
            {reporte && (
              <div className="col-12 col-md-8 d-flex gap-2 flex-wrap justify-content-md-end">
                <div className="btn-group btn-group-sm">
                  <button className={`btn ${vista === 'tienda' ? 'btn-secondary' : 'btn-outline-secondary'}`} onClick={() => setVista('tienda')}>Por tienda</button>
                  <button className={`btn ${vista === 'mes' ? 'btn-secondary' : 'btn-outline-secondary'}`} onClick={() => setVista('mes')}>Por mes</button>
                </div>
                <button className="btn btn-outline-success btn-sm" disabled={!filas.length}
                  onClick={vista === 'tienda' ? exportarTiendas : exportarMeses}>
                  <i className="bi bi-file-earmark-excel me-1" />Excel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {reporte && (
        <div className="nm-table-card">
          <div className="nm-table-header">
            <h6 className="nm-table-title">
              <i className="bi bi-receipt me-2" />Pago de impuestos de arrendamiento — {anio}
            </h6>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <span className="nm-badge" style={{ background: '#eef2ff', color: '#3730a3' }}>Alquiler S/ {fmt2(reporte.totalMontoBruto)}</span>
              <span className="nm-badge" style={{ background: '#fef2f2', color: '#b91c1c' }}>Tributo S/ {fmt2(reporte.totalImpuestoRenta)}</span>
              <span className="nm-badge" style={{ background: '#fffbeb', color: '#92400e' }}>Interés S/ {fmt2(reporte.totalInteres)}</span>
              <span className="nm-badge" style={{ background: '#ecfdf5', color: '#065f46' }}>Pagado S/ {fmt2(reporte.totalImportePagado)}</span>
            </div>
          </div>

          {filas.length === 0 ? (
            <div className="nm-empty">
              <span className="nm-empty__icon"><i className="bi bi-inbox" /></span>
              <p className="nm-empty__title">No hay impuestos grabados en {anio}</p>
            </div>
          ) : vista === 'tienda' ? (
            <div className="nm-table-scroll nm-table-scroll--movil">
              <table className="nm-table" style={{ fontSize: '.82rem' }}>
                <thead>
                  <tr>
                    <th>Piso</th><th>Tda.</th><th>Cliente</th><th>DNI / RUC</th><th>Período</th>
                    <th>Fecha pago</th><th>Nº orden</th><th className="text-end">Monto</th>
                    <th className="text-end">Tributo</th><th className="text-end">Interés</th><th className="text-end">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {porTienda.map(g => (
                    <React.Fragment key={g.tienda}>
                      {g.filas.map((f, i) => (
                        <tr key={`${g.tienda}-${f.mes}`}>
                          <td>{i === 0 ? <small style={{ color: '#6b7280' }}>{g.piso}</small> : ''}</td>
                          <td>{i === 0 ? <span className="nm-badge nm-badge--tienda">{g.tienda}</span> : ''}</td>
                          <td>{i === 0 ? <small>{g.nombre}</small> : ''}</td>
                          <td>{i === 0 ? <small>{g.documento}</small> : ''}</td>
                          <td>{f.periodo}</td>
                          <td><small>{fmtF(f.fechaPago)}</small></td>
                          <td><small>{f.numeroOrden}</small></td>
                          <td className="text-end">{fmt2(f.montoBruto)}</td>
                          <td className="text-end">{fmt2(f.impuestoRenta)}</td>
                          <td className="text-end">{f.interes ? fmt2(f.interes) : ''}</td>
                          <td className="text-end">{f.importePagado ? fmt2(f.importePagado) : ''}</td>
                        </tr>
                      ))}
                      <tr style={{ background: '#f8fafc', fontWeight: 600 }}>
                        <td colSpan={7} className="text-end"><small>Subtotal {g.tienda}</small></td>
                        <td className="text-end">{fmt2(suma(g.filas, 'montoBruto'))}</td>
                        <td className="text-end">{fmt2(suma(g.filas, 'impuestoRenta'))}</td>
                        <td className="text-end">{fmt2(suma(g.filas, 'interes'))}</td>
                        <td className="text-end">{fmt2(suma(g.filas, 'importePagado'))}</td>
                      </tr>
                    </React.Fragment>
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{ fontWeight: 800, background: '#eef2ff' }}>
                    <td colSpan={7} className="text-end">Total general</td>
                    <td className="text-end">{fmt2(reporte.totalMontoBruto)}</td>
                    <td className="text-end">{fmt2(reporte.totalImpuestoRenta)}</td>
                    <td className="text-end">{fmt2(reporte.totalInteres)}</td>
                    <td className="text-end">{fmt2(reporte.totalImportePagado)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <div className="nm-table-scroll nm-table-scroll--movil">
              <table className="nm-table">
                <thead>
                  <tr>
                    <th>Mes</th><th className="text-center">Tiendas</th><th className="text-end">Alquiler S/</th>
                    <th className="text-end">Tributo S/</th><th style={{ width: '25%' }}></th>
                    <th className="text-end">Pagado S/</th><th className="text-center">Sin pago</th>
                  </tr>
                </thead>
                <tbody>
                  {porMes.map(m => (
                    <tr key={m.mes}>
                      <td>{m.nombre}</td>
                      <td className="text-center">{m.tiendas}</td>
                      <td className="text-end">{fmt2(m.alquiler)}</td>
                      <td className="text-end fw-bold" style={{ color: '#dc3545' }}>{fmt2(m.tributo)}</td>
                      <td>
                        <div style={{ height: 8, borderRadius: 4, background: '#fee2e2' }}>
                          <div style={{ height: 8, borderRadius: 4, background: '#dc3545', width: `${(m.tributo / maxTributo) * 100}%` }} />
                        </div>
                      </td>
                      <td className="text-end">{fmt2(m.pagado)}</td>
                      <td className="text-center">{m.pendientes ? <span className="text-warning-emphasis">{m.pendientes}</span> : <span className="text-success">0</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
