import React, { useState, useCallback, useMemo, useEffect } from 'react';
import reportesService from '../../../api/services/reportesService';
import conceptoEgresoService from '../../../api/services/conceptoEgresoService';
import { exportXlsx } from '../../../utils/exportXlsx';
import '../../../styles/pages/NuevosModulos.css';
import { ButtonSpinner } from '../../../components/Spinner';
import { toLocalISODate } from '../../../utils/formatters';
import CierreCajaPanel from './CierreCajaPanel';
import BotonImprimirTabla from '../../../components/shared/BotonImprimirTabla';
import CuadroIngresosEgresos from './CuadroIngresosEgresos';

/**
 * Movimiento de Caja como FoxPro (saldos.scx / saldo.frx): ingresos y salidas de la caja
 * elegida, con saldo anterior y saldo corrido en soles y en dólares. Antes solo listaba
 * los recibos de cobranza, sin egresos ni saldos.
 */

const CAJAS = [
  { value: '', label: 'Ambas cajas' },
  { value: 'ALQUILER', label: 'Alquileres' },
  { value: 'MANTENIMIENTO', label: 'Mantenimiento' },
];

const hoy = toLocalISODate();
const ahora = new Date();
const primerDiaMes = toLocalISODate(new Date(ahora.getFullYear(), ahora.getMonth(), 1));

const fmt = (n) => (Number(n) || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtF = (d) => {
  const [y, m, dd] = String(d ?? '').slice(0, 10).split('-');
  return y && m && dd ? `${dd}/${m}/${y}` : '';
};
const conValor = (n) => (Number(n) > 0 ? fmt(n) : '');

export default function MovimientoCajaView() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [conceptos, setConceptos] = useState([]);
  const [filters, setFilters] = useState({
    fechaDesde: primerDiaMes,
    fechaHasta: hoy,
    grupo: '',
    concepto: '',
    saldoAnteriorEnCero: false,
    incluirAnulados: false,
  });

  useEffect(() => {
    conceptoEgresoService.getAll()
      .then((lista) => setConceptos(
        (lista || [])
          .filter((c) => c.activo && String(c.tc ?? 'S').toUpperCase() === 'S')
          .map((c) => c.cuenta)
          .filter(Boolean)
          .sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }))
      ))
      .catch(() => setConceptos([]));
  }, []);

  const buscar = useCallback(async () => {
    if (filters.fechaDesde && filters.fechaHasta && filters.fechaDesde > filters.fechaHasta) {
      setError('La fecha inicial no puede ser posterior a la final.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setData(await reportesService.caja(filters));
    } catch (e) {
      setError(e?.message ?? 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Saldo corrido por moneda, partiendo del saldo anterior.
  const filas = useMemo(() => {
    if (!data) return [];
    let saldoS = Number(data.saldoAnteriorSoles) || 0;
    let saldoD = Number(data.saldoAnteriorDolares) || 0;
    return (data.movimientos ?? []).map((m) => {
      saldoS += (Number(m.ingresoSoles) || 0) - (Number(m.salidaSoles) || 0);
      saldoD += (Number(m.ingresoDolares) || 0) - (Number(m.salidaDolares) || 0);
      return { ...m, saldoS, saldoD };
    });
  }, [data]);

  const resumen = useMemo(() => {
    const sum = (k) => filas.reduce((s, f) => s + (Number(f[k]) || 0), 0);
    const anteriorS = Number(data?.saldoAnteriorSoles) || 0;
    const anteriorD = Number(data?.saldoAnteriorDolares) || 0;
    const ingresoS = sum('ingresoSoles');
    const salidaS = sum('salidaSoles');
    const ingresoD = sum('ingresoDolares');
    const salidaD = sum('salidaDolares');
    const dolaresEnSoles = sum('dolaresEnSoles');
    const solesDeDolares = filas.filter((f) => Number(f.dolaresEnSoles) > 0)
      .reduce((s, f) => s + (Number(f.ingresoSoles) || 0), 0);
    return {
      anteriorS, anteriorD, ingresoS, salidaS, ingresoD, salidaD,
      finalS: anteriorS + ingresoS - salidaS,
      finalD: anteriorD + ingresoD - salidaD,
      dolaresEnSoles, solesDeDolares,
      anulados: filas.filter((f) => f.anulado).length,
    };
  }, [filas, data]);

  const handleExport = useCallback(() => {
    if (!filas.length) return;
    const caja = CAJAS.find((c) => c.value === filters.grupo)?.label ?? 'Ambas cajas';
    exportXlsx([
      { label: 'Fecha',        value: (r) => fmtF(r.fecha) },
      { label: 'Recibo',       value: (r) => r.recibo },
      { label: 'Tipo',         value: (r) => (r.anulado ? `${r.tipo} (ANULADO)` : r.tipo) },
      { label: 'Nombre',       value: (r) => r.nombre },
      { label: 'Descripción',  value: (r) => r.descripcion ?? '' },
      { label: 'Concepto',     value: (r) => r.concepto },
      { label: 'Caja',         value: (r) => r.grupo },
      { label: 'Tienda',       value: (r) => r.tienda },
      { label: 'T.C.',         value: (r) => (r.tipoCambio ? Number(r.tipoCambio) : '') },
      { label: 'US$ cobrados en soles', value: (r) => (Number(r.dolaresEnSoles) > 0 ? Number(r.dolaresEnSoles) : '') },
      { label: 'Ingreso S/',   value: (r) => Number(r.ingresoSoles) || 0 },
      { label: 'Salida S/',    value: (r) => Number(r.salidaSoles) || 0 },
      { label: 'Saldo S/',     value: (r) => Number(r.saldoS.toFixed(2)) },
      { label: 'Ingreso US$',  value: (r) => Number(r.ingresoDolares) || 0 },
      { label: 'Salida US$',   value: (r) => Number(r.salidaDolares) || 0 },
      { label: 'Saldo US$',    value: (r) => Number(r.saldoD.toFixed(2)) },
      { label: 'Usuario',      value: (r) => r.usuario },
    ], filas, `MOVIMIENTO_CAJA_${filters.fechaDesde}_${filters.fechaHasta}.xlsx`, {
      title: `Movimiento de Caja — ${caja} — ${fmtF(filters.fechaDesde)} al ${fmtF(filters.fechaHasta)} · `
        + `Saldo anterior S/ ${fmt(resumen.anteriorS)} · US$ ${fmt(resumen.anteriorD)}`,
    });
  }, [filas, filters, resumen]);

  const setF = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFilters((f) => ({ ...f, [k]: v }));
  };

  const buscado = data !== null;

  return (
    <>
      {/* Cierre de caja del día (manual o automático a las 00:00) */}
      <CierreCajaPanel />

      {/* Filtros */}
      <div className="nm-filters mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-6 col-md-3 col-lg-2">
            <label className="form-label form-label-sm fw-semibold mb-1" htmlFor="mc-desde">Desde</label>
            <input id="mc-desde" type="date" className="form-control form-control-sm"
              value={filters.fechaDesde} onChange={setF('fechaDesde')} />
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <label className="form-label form-label-sm fw-semibold mb-1" htmlFor="mc-hasta">Hasta</label>
            <input id="mc-hasta" type="date" className="form-control form-control-sm"
              value={filters.fechaHasta} onChange={setF('fechaHasta')} />
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <label className="form-label form-label-sm fw-semibold mb-1" htmlFor="mc-caja">Caja</label>
            <select id="mc-caja" className="form-select form-select-sm" value={filters.grupo} onChange={setF('grupo')}>
              {CAJAS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <label className="form-label form-label-sm fw-semibold mb-1" htmlFor="mc-concepto">Concepto de egreso</label>
            <select id="mc-concepto" className="form-select form-select-sm" value={filters.concepto} onChange={setF('concepto')}>
              <option value="">Todos</option>
              {conceptos.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="col-12 col-md-8 col-lg-2 d-flex flex-column gap-1">
            <div className="form-check mb-0">
              <input className="form-check-input" type="checkbox" id="mc-cero"
                checked={filters.saldoAnteriorEnCero} onChange={setF('saldoAnteriorEnCero')} />
              <label className="form-check-label small" htmlFor="mc-cero">Saldo anterior en 0</label>
            </div>
            <div className="form-check mb-0">
              <input className="form-check-input" type="checkbox" id="mc-anulados"
                checked={filters.incluirAnulados} onChange={setF('incluirAnulados')} />
              <label className="form-check-label small" htmlFor="mc-anulados">Mostrar anulados</label>
            </div>
          </div>
          <div className="col-12 col-md-4 col-lg-2">
            <button className="btn btn-primary btn-sm w-100" onClick={buscar} disabled={loading}>
              {loading ? <><ButtonSpinner />Buscando...</> : <><i className="bi bi-search me-1" />Buscar</>}
            </button>
          </div>
        </div>
        {filters.concepto && (
          <div className="form-text mt-1">Con un concepto elegido solo se listan los egresos de ese concepto.</div>
        )}
      </div>

      {error && (
        <div className="nm-alert-bar nm-alert-bar--danger mb-3">
          <span className="nm-alert-bar__icon"><i className="bi bi-exclamation-circle-fill" /></span>
          <div><p className="nm-alert-bar__title mb-0">{error}</p></div>
        </div>
      )}

      {/* Resumen por moneda */}
      {buscado && !loading && (
        <div className="row g-2 mb-3">
          {[
            { titulo: 'Caja en soles', s: 'S/', ant: resumen.anteriorS, ing: resumen.ingresoS, sal: resumen.salidaS, fin: resumen.finalS },
            { titulo: 'Caja en dólares', s: 'US$', ant: resumen.anteriorD, ing: resumen.ingresoD, sal: resumen.salidaD, fin: resumen.finalD },
          ].map((c) => (
            <div className="col-12 col-lg-6" key={c.titulo}>
              <div className="nm-table-card p-3 h-100">
                <div className="fw-semibold small text-secondary mb-2">{c.titulo}</div>
                <div className="d-flex flex-wrap gap-3 small" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  <div><div className="text-muted">Saldo anterior</div><div className="fw-semibold">{c.s} {fmt(c.ant)}</div></div>
                  <div><div className="text-muted">+ Ingresos</div><div className="fw-semibold text-success">{c.s} {fmt(c.ing)}</div></div>
                  <div><div className="text-muted">− Salidas</div><div className="fw-semibold text-danger">{c.s} {fmt(c.sal)}</div></div>
                  <div className="ms-auto text-end"><div className="text-muted">Saldo final</div><div className="fw-bold fs-6">{c.s} {fmt(c.fin)}</div></div>
                </div>
              </div>
            </div>
          ))}
          {resumen.dolaresEnSoles > 0 && (
            <div className="col-12">
              <div className="form-text">
                <i className="bi bi-info-circle me-1" />
                US$ {fmt(resumen.dolaresEnSoles)} de alquiler se cobraron en soles (S/ {fmt(resumen.solesDeDolares)}):
                entran a la caja en soles, como en FoxPro («soles dolarizados»).
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tabla */}
      <div className="nm-table-card">
        <div className="nm-table-header">
          <h6 className="nm-table-title"><i className="bi bi-cash-stack me-2 text-primary" />Movimiento de Caja</h6>
          <div className="d-flex align-items-center gap-2">
            {buscado && <span className="nm-table-count">{filas.length} movimiento(s){resumen.anulados ? ` · ${resumen.anulados} anulado(s)` : ''}</span>}
            {buscado && filas.length > 0 && (
              <button className="btn btn-outline-success btn-sm" onClick={handleExport}>
                <i className="bi bi-file-earmark-excel me-1" />Excel
              </button>
            )}
            {buscado && filas.length > 0 && (
              <BotonImprimirTabla
                titulo="Movimiento de Caja"
                subtitulo={`${CAJAS.find((c) => c.value === filters.grupo)?.label ?? 'Ambas cajas'} — del ${fmtF(filters.fechaDesde)} al ${fmtF(filters.fechaHasta)}`}
                lineas={[`Saldo anterior: S/ ${fmt(resumen.anteriorS)} · US$ ${fmt(resumen.anteriorD)}`]}
                horizontal
                filas={filas}
                columnas={[
                  { label: 'Fecha', value: (r) => fmtF(r.fecha) },
                  { label: 'Recibo', value: (r) => r.recibo },
                  { label: 'Tipo', value: (r) => (r.anulado ? `${r.tipo} (ANULADO)` : r.tipo) },
                  { label: 'Nombre', value: (r) => r.nombre },
                  { label: 'Concepto', value: (r) => r.concepto },
                  { label: 'Tienda', value: (r) => r.tienda },
                  { label: 'Ingreso S/', value: (r) => Number(r.ingresoSoles) || 0 },
                  { label: 'Salida S/', value: (r) => Number(r.salidaSoles) || 0 },
                  { label: 'Saldo S/', value: (r) => Number(r.saldoS) || 0 },
                  { label: 'Ingreso US$', value: (r) => Number(r.ingresoDolares) || 0 },
                  { label: 'Salida US$', value: (r) => Number(r.salidaDolares) || 0 },
                  { label: 'Saldo US$', value: (r) => Number(r.saldoD) || 0 },
                  { label: 'Usuario', value: (r) => r.usuario },
                ]}
              />
            )}
          </div>
        </div>

        <div className="nm-table-scroll">
          <table className="nm-table" style={{ fontVariantNumeric: 'tabular-nums' }}>
            <thead>
              <tr>
                <th rowSpan={2}>Fecha</th>
                <th rowSpan={2}>Recibo</th>
                <th rowSpan={2}>Nombre / Descripción</th>
                <th rowSpan={2}>Concepto</th>
                <th rowSpan={2}>Tienda</th>
                <th rowSpan={2} className="text-end">T.C.</th>
                <th colSpan={3} className="text-center">Soles</th>
                <th colSpan={3} className="text-center">Dólares</th>
              </tr>
              <tr>
                <th className="text-end">Ingreso</th>
                <th className="text-end">Salida</th>
                <th className="text-end">Saldo</th>
                <th className="text-end">Ingreso</th>
                <th className="text-end">Salida</th>
                <th className="text-end">Saldo</th>
              </tr>
            </thead>
            <tbody>
              {!buscado ? (
                <tr><td colSpan={12}>
                  <div className="nm-empty">
                    <span className="nm-empty__icon"><i className="bi bi-funnel" /></span>
                    <p className="nm-empty__title">Elige el periodo y la caja, y presiona Buscar</p>
                  </div>
                </td></tr>
              ) : loading ? (
                <tr><td colSpan={12}>
                  {[1, 2, 3, 4, 5].map((n) => <div key={n} className="nm-skeleton nm-skeleton-row" />)}
                </td></tr>
              ) : (
                <>
                  <tr className="table-light">
                    <td colSpan={6} className="fw-semibold">
                      {filters.saldoAnteriorEnCero ? 'Saldo anterior (en 0 a pedido)' : `Saldo anterior al ${fmtF(filters.fechaDesde)}`}
                    </td>
                    <td /><td />
                    <td className="text-end fw-semibold">{fmt(resumen.anteriorS)}</td>
                    <td /><td />
                    <td className="text-end fw-semibold">{fmt(resumen.anteriorD)}</td>
                  </tr>
                  {filas.length === 0 ? (
                    <tr><td colSpan={12}>
                      <div className="nm-empty">
                        <span className="nm-empty__icon"><i className="bi bi-inbox" /></span>
                        <p className="nm-empty__title">Sin movimientos en el periodo</p>
                      </div>
                    </td></tr>
                  ) : filas.map((r) => (
                    <tr key={r.movimientoId} className={r.anulado ? 'text-muted' : ''}>
                      <td className="text-nowrap">{fmtF(r.fecha)}</td>
                      <td className="text-nowrap">
                        <code style={{ color: r.tipo === 'INGRESO' ? '#1d4ed8' : '#b91c1c', fontSize: '.78rem' }}>{r.recibo || '—'}</code>
                        {r.anulado && <span className="badge text-bg-secondary ms-1">ANULADO</span>}
                      </td>
                      <td>
                        <div>{r.nombre || '—'}</div>
                        {r.descripcion && r.tipo === 'SALIDA' && <div className="small text-muted">{r.descripcion}</div>}
                      </td>
                      <td><small>{r.concepto}</small></td>
                      <td>{r.tienda && <span className="nm-badge nm-badge--tienda">{r.tienda}</span>}</td>
                      <td className="text-end">
                        {Number(r.dolaresEnSoles) > 0 ? (
                          <span title={`US$ ${fmt(r.dolaresEnSoles)} pagados en soles`}>{Number(r.tipoCambio || 0).toFixed(3)}</span>
                        ) : ''}
                      </td>
                      <td className="text-end" style={{ color: '#059669' }}>
                        {conValor(r.ingresoSoles)}
                        {Number(r.dolaresEnSoles) > 0 && (
                          <div className="small text-muted">US$ {fmt(r.dolaresEnSoles)}</div>
                        )}
                      </td>
                      <td className="text-end" style={{ color: '#b91c1c' }}>{conValor(r.salidaSoles)}</td>
                      <td className="text-end fw-semibold">{fmt(r.saldoS)}</td>
                      <td className="text-end" style={{ color: '#059669' }}>{conValor(r.ingresoDolares)}</td>
                      <td className="text-end" style={{ color: '#b91c1c' }}>{conValor(r.salidaDolares)}</td>
                      <td className="text-end fw-semibold">{fmt(r.saldoD)}</td>
                    </tr>
                  ))}
                </>
              )}
            </tbody>
            {buscado && !loading && filas.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={6} className="text-end">TOTALES:</td>
                  <td className="text-end" style={{ color: '#059669' }}>{fmt(resumen.ingresoS)}</td>
                  <td className="text-end" style={{ color: '#b91c1c' }}>{fmt(resumen.salidaS)}</td>
                  <td className="text-end">{fmt(resumen.finalS)}</td>
                  <td className="text-end" style={{ color: '#059669' }}>{fmt(resumen.ingresoD)}</td>
                  <td className="text-end" style={{ color: '#b91c1c' }}>{fmt(resumen.salidaD)}</td>
                  <td className="text-end">{fmt(resumen.finalD)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Vista cards (móvil) */}
        <div className="nm-mobile-list">
          {!buscado ? (
            <div className="nm-empty">
              <span className="nm-empty__icon"><i className="bi bi-funnel" /></span>
              <p className="nm-empty__title">Elige el periodo y presiona Buscar</p>
            </div>
          ) : filas.length === 0 ? (
            <div className="nm-empty">
              <span className="nm-empty__icon"><i className="bi bi-inbox" /></span>
              <p className="nm-empty__title">Sin movimientos</p>
            </div>
          ) : filas.map((r) => (
            <div key={r.movimientoId} className={`nm-mobile-card ${r.anulado ? 'opacity-50' : ''}`}>
              <div className="nm-mobile-card__header">
                <span className="nm-mobile-card__title"><code>{r.recibo || '—'}</code> · {fmtF(r.fecha)}</span>
                <span className={`badge ${r.tipo === 'INGRESO' ? 'text-bg-success' : 'text-bg-danger'}`}>
                  {r.anulado ? 'ANULADO' : r.tipo}
                </span>
              </div>
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Nombre</span>
                <span className="nm-mobile-card__val">{r.nombre || '—'}</span>
              </div>
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Importe</span>
                <span className="nm-mobile-card__val fw-bold">
                  {Number(r.ingresoSoles) > 0 && `+ S/ ${fmt(r.ingresoSoles)}`}
                  {Number(r.salidaSoles) > 0 && `− S/ ${fmt(r.salidaSoles)}`}
                  {Number(r.ingresoDolares) > 0 && `+ US$ ${fmt(r.ingresoDolares)}`}
                  {Number(r.salidaDolares) > 0 && `− US$ ${fmt(r.salidaDolares)}`}
                </span>
              </div>
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Saldo</span>
                <span className="nm-mobile-card__val">S/ {fmt(r.saldoS)} · US$ {fmt(r.saldoD)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* MC-4: ingresos y egresos lado a lado, con rangos propios */}
      <CuadroIngresosEgresos />
    </>
  );
}
