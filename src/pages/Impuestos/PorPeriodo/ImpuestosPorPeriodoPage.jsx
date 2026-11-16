import React, { useState, useEffect, useCallback } from 'react';
import impuestosService from '../../../api/services/impuestosService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { formatNumber, formatDate } from '../../../utils/formatters';
import '../../../styles/pages/NuevosModulos.css';
import { ButtonSpinner } from '../../../components/Spinner';

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Setiembre','Octubre','Noviembre','Diciembre'];

const fmt2 = (n) => formatNumber(n, 2);
// dd/mm/aaaa como en el resto de reportes (toLocaleDateString daba «4/9/2026»).
const fmtF = (d) => (d ? formatDate(String(d).slice(0, 10)) : '');
const monedaCorta = (m) => (String(m).toUpperCase().startsWith('DOL') ? 'US$' : 'S/');
const suma = (lista, campo) => lista.reduce((s, d) => s + (d[campo] || 0), 0);

/** Lo declarado en un período, tienda por tienda, con el pago a SUNAT de cada una. */
export default function ImpuestosPorPeriodoPage() {
  const [periodos, setPeriodos]     = useState([]);
  const [periodoId, setPeriodoId]   = useState('');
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
      setError(e?.message ?? 'Error inesperado.');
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
      setResumen(await impuestosService.obtenerResumen(periodoId));
      setBusqueda('');
    } catch (e) {
      setError(e?.message ?? 'Error inesperado.');
    } finally {
      setLoadingDet(false);
    }
  };

  const detalle = Array.isArray(resumen?.detalle) ? resumen.detalle : [];
  const q = busqueda.toLowerCase();
  const filtrados = detalle.filter(d => !q
    || d.tienda?.toLowerCase().includes(q) || d.nombre?.toLowerCase().includes(q) || d.documento?.toLowerCase().includes(q));
  const conIgv = detalle.some(d => (d.igv || 0) > 0);
  const periodo = resumen?.periodo;
  const nombrePer = periodo ? (periodo.descripcion || `${MESES[periodo.mes - 1]} ${periodo.anio}`) : '';

  const exportar = () => exportXlsx([
    { label: 'Tienda',       value: d => d.tienda },
    { label: 'Arrendatario', value: d => d.nombre },
    { label: 'RUC/DNI',      value: d => d.documento },
    { label: 'Piso',         value: d => d.piso ?? '' },
    { label: 'Moneda',       value: d => d.moneda },
    { label: 'Monto',        value: d => d.monto },
    { label: 'T.C.',         value: d => d.tipoCambio || '' },
    { label: 'Alquiler S/',  value: d => d.montoBruto },
    ...(conIgv ? [{ label: 'IGV', value: d => d.igv }, { label: 'Neto', value: d => d.montoNeto }] : []),
    { label: 'Tributo',      value: d => d.impuestoRenta },
    { label: 'Interés',      value: d => d.interes },
    { label: 'Importe',      value: d => d.importePagado },
    { label: 'Fecha pago',   value: d => fmtF(d.fechaPago) },
    { label: 'Nº orden',     value: d => d.numeroOrden },
  ], filtrados, `Impuesto_${(periodo?.periodo ?? '').replace('/', '-')}.xlsx`, { title: `Impuesto — ${nombrePer}` });

  return (
    <div className="nm-page">
      <div className="nm-header mb-3">
        <h5 className="nm-header-title"><i className="bi bi-calendar2-range me-2 text-primary" />Consulta por Período</h5>
        <p className="nm-header-subtitle">Lo declarado en el período, tienda por tienda, y el pago a SUNAT de cada una.</p>
      </div>

      {error && (
        <div className="nm-alert-bar nm-alert-bar--danger mb-3">
          <span className="nm-alert-bar__icon"><i className="bi bi-exclamation-circle-fill" /></span>
          <div style={{ flex: 1 }}><p className="nm-alert-bar__title mb-0">{error}</p></div>
          <button className="btn-close" onClick={() => setError(null)} style={{ flexShrink: 0 }} />
        </div>
      )}

      <div className="nm-form-section mb-3">
        <div className="nm-form-section__header"><i className="bi bi-calendar3" />Período</div>
        <div className="nm-form-section__body">
          <div className="row g-3 align-items-end">
            <div className="col-12 col-md-5">
              <select className="form-select form-select-sm" value={periodoId} disabled={loading}
                onChange={e => { setPeriodoId(e.target.value); setResumen(null); }}>
                <option value="">-- Selecciona un período --</option>
                {periodos.map(p => (
                  <option key={p.periodoId} value={p.periodoId}>
                    {p.periodo} · {p.descripcion || `${MESES[p.mes - 1]} ${p.anio}`}{p.estado === 'CERRADO' ? ' (cerrado)' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-12 col-md-3">
              <button className="btn btn-primary btn-sm w-100" onClick={verDetalle} disabled={!periodoId || loadingDet}>
                {loadingDet ? <><ButtonSpinner />Cargando...</> : <><i className="bi bi-search me-1" />Ver</>}
              </button>
            </div>
          </div>
        </div>
      </div>

      {resumen && (
        <div className="nm-table-card">
          <div className="nm-table-header">
            <h6 className="nm-table-title"><i className="bi bi-table me-2" />{periodo?.periodo} — {nombrePer}</h6>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <input className="form-control form-control-sm" style={{ width: 200 }} placeholder="Tienda, nombre o RUC..."
                value={busqueda} onChange={e => setBusqueda(e.target.value)} />
              <span className="nm-badge nm-badge--tienda">{resumen.totalTiendas} tiendas · {resumen.totalPagadas} pagadas</span>
              {filtrados.length > 0 && (
                <button className="btn btn-outline-success btn-sm py-0" onClick={exportar}>
                  <i className="bi bi-file-earmark-excel me-1" />Excel
                </button>
              )}
            </div>
          </div>
          {filtrados.length === 0 ? (
            <div className="nm-empty">
              <span className="nm-empty__icon"><i className="bi bi-inbox" /></span>
              <p className="nm-empty__title">{detalle.length ? 'Nada coincide con la búsqueda' : 'El período no tiene filas grabadas'}</p>
            </div>
          ) : (
            <div className="nm-table-scroll nm-table-scroll--movil">
              <table className="nm-table">
                <thead>
                  <tr>
                    <th>#</th><th>Tienda</th><th>Arrendatario</th><th>RUC / DNI</th><th>Piso</th>
                    <th className="text-center">Moneda</th><th className="text-end">Monto</th><th className="text-end">T.C.</th>
                    <th className="text-end">Alquiler S/</th>
                    {conIgv && <><th className="text-end">IGV</th><th className="text-end">Neto</th></>}
                    <th className="text-end" style={{ color: '#dc3545' }}>Tributo</th>
                    <th className="text-end">Interés</th><th className="text-end">Importe</th>
                    <th>Fecha pago</th><th>Nº orden</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((d, i) => (
                    <tr key={d.arrendamientoId}>
                      <td><small className="text-muted">{i + 1}</small></td>
                      <td><span className="nm-badge nm-badge--tienda">{d.tienda}</span></td>
                      <td><small>{d.nombre}</small>{d.estado === 'MANUAL' && <small className="text-muted"> (manual)</small>}</td>
                      <td><small>{d.documento || '—'}</small></td>
                      <td><small style={{ color: '#6b7280' }}>{d.piso}</small></td>
                      <td className="text-center"><small>{monedaCorta(d.moneda)}</small></td>
                      <td className="text-end">{fmt2(d.monto)}</td>
                      <td className="text-end"><small>{d.tipoCambio ? formatNumber(d.tipoCambio, 3) : ''}</small></td>
                      <td className="text-end">{fmt2(d.montoBruto)}</td>
                      {conIgv && <><td className="text-end">{fmt2(d.igv)}</td><td className="text-end">{fmt2(d.montoNeto)}</td></>}
                      <td className="text-end fw-bold" style={{ color: '#dc3545' }}>{fmt2(d.impuestoRenta)}</td>
                      <td className="text-end">{d.interes ? fmt2(d.interes) : ''}</td>
                      <td className="text-end">{d.importePagado ? fmt2(d.importePagado) : ''}</td>
                      <td><small>{fmtF(d.fechaPago)}</small></td>
                      <td><small>{d.numeroOrden}</small></td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{ fontWeight: 700, background: '#f8fafc' }}>
                    <td colSpan={8} className="text-end">Total</td>
                    <td className="text-end">S/ {fmt2(suma(filtrados, 'montoBruto'))}</td>
                    {conIgv && <><td className="text-end">{fmt2(suma(filtrados, 'igv'))}</td><td className="text-end">{fmt2(suma(filtrados, 'montoNeto'))}</td></>}
                    <td className="text-end" style={{ color: '#dc3545' }}>S/ {fmt2(suma(filtrados, 'impuestoRenta'))}</td>
                    <td className="text-end">{fmt2(suma(filtrados, 'interes'))}</td>
                    <td className="text-end">S/ {fmt2(suma(filtrados, 'importePagado'))}</td>
                    <td colSpan={2}></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
