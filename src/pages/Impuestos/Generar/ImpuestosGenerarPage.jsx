import React, { useState, useEffect, useCallback, useMemo } from 'react';
import impuestosService from '../../../api/services/impuestosService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { formatNumber, formatDate } from '../../../utils/formatters';
import '../../../styles/pages/NuevosModulos.css';
import ModalConfirmar from '../../../components/ModalConfirmar';
import { ButtonSpinner } from '../../../components/Spinner';
import QuickReportLink from '../../../components/QuickReportLink';
import BotonQueGraba from '../../../components/BotonQueGraba';

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Setiembre','Octubre','Noviembre','Diciembre'];

const fmt2 = (n) => formatNumber(n, 2);
const fmt0 = (n) => formatNumber(n, 0);
// dd/mm/aaaa como en el resto de reportes (toLocaleDateString daba «4/9/2026»).
const fmtF = (d) => (d ? formatDate(String(d).slice(0, 10)) : '—');
const aInput = (d) => (d ? String(d).slice(0, 10) : '');
const nombrePeriodo = (p) => (p ? (p.descripcion || `${MESES[p.mes - 1]} ${p.anio}`) : '');
const monedaCorta = (m) => (String(m).toUpperCase().startsWith('DOL') ? 'US$' : 'S/');

/**
 * Generar Impuesto, como arren.scx de FoxPro: parte de los contratos vigentes (padrón en ACTUAL),
 * todos marcados; el tipo de cambio del período se puede cambiar y «Generar» recalcula; «Grabar»
 * guarda solo los marcados como la declaración del período. Soles e impuesto suben al sol entero.
 */
export default function ImpuestosGenerarPage() {
  const [periodos, setPeriodos]     = useState([]);
  const [periodoId, setPeriodoId]   = useState('');
  const [propuesta, setPropuesta]   = useState(null);
  const [marcas, setMarcas]         = useState(new Set());
  const [tc, setTc]                 = useState('');
  const [fechaEmision, setFechaEmision] = useState('');
  const [grabado, setGrabado]       = useState(null); // resumen de lo ya grabado («VER»)
  const [loading, setLoading]       = useState(true);
  const [calculando, setCalculando] = useState(false);
  const [grabando, setGrabando]     = useState(false);
  const [error, setError]           = useState(null);
  const [success, setSuccess]       = useState('');
  const [confirmDlg, setConfirmDlg] = useState({ show: false, titulo: '', mensaje: '', onConfirm: null, danger: false });

  const cargarPeriodos = useCallback(async () => {
    setLoading(true);
    try {
      const data = await impuestosService.listarPeriodos();
      const abiertos = (Array.isArray(data) ? data : []).filter(p => p.estado === 'ABIERTO');
      setPeriodos(abiertos);
      if (abiertos.length === 1) setPeriodoId(String(abiertos[0].periodoId));
    } catch (e) {
      setError(e?.message ?? 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargarPeriodos(); }, [cargarPeriodos]);

  const generar = useCallback(async (tipoCambio) => {
    if (!periodoId) return;
    setCalculando(true);
    setError(null);
    setGrabado(null);
    try {
      const data = await impuestosService.obtenerPropuesta(periodoId, tipoCambio);
      setPropuesta(data);
      setMarcas(new Set((data?.filas ?? []).filter(f => f.marcada).map(f => f.reg)));
      setTc(data?.tipoCambio ? String(data.tipoCambio) : '');
      setFechaEmision(aInput(data?.fechaEmision));
    } catch (e) {
      setError(e?.message ?? 'Error inesperado.');
      setPropuesta(null);
    } finally {
      setCalculando(false);
    }
  }, [periodoId]);

  // Al elegir el período se cargan los contratos con su tipo de cambio (el del período o SUNAT).
  useEffect(() => {
    setPropuesta(null);
    setGrabado(null);
    if (periodoId) generar();
  }, [periodoId, generar]);

  const filas = propuesta?.filas ?? [];
  // Contratos que terminaron antes del mes y siguen «ACTUAL»: entran igual (regla de FoxPro), pero se avisa.
  const vencidos = filas.filter(f => f.vencidoSinRenovar);
  const hayDolares = filas.some(f => String(f.moneda).toUpperCase().startsWith('DOL'));
  const conIgv = (propuesta?.porcentajeIGV ?? 0) > 0;
  const marcadas = filas.filter(f => marcas.has(f.reg));
  const totales = useMemo(() => ({
    soles: marcadas.reduce((s, f) => s + (f.baseSoles || 0), 0),
    impuesto: marcadas.reduce((s, f) => s + (f.tributo || 0), 0),
  }), [marcadas]);

  const alternar = (reg) => setMarcas(prev => {
    const s = new Set(prev);
    if (s.has(reg)) s.delete(reg); else s.add(reg);
    return s;
  });

  const tcCambiado = propuesta && Number(tc || 0) !== Number(propuesta.tipoCambio || 0);

  const grabar = () => {
    if (!propuesta || marcadas.length === 0) return;
    if (tcCambiado) {
      setError('Cambiaste el tipo de cambio: pulsa «Generar» para recalcular antes de grabar.');
      return;
    }
    const per = nombrePeriodo(propuesta.periodo);
    const reemplaza = propuesta.filasGrabadas > 0
      ? ` Reemplazará las ${propuesta.filasGrabadas} fila(s) grabadas antes.` : '';
    setConfirmDlg({
      show: true,
      titulo: 'Grabar impuesto',
      mensaje: `¿Grabar ${marcadas.length} contrato(s) en "${per}" con TC ${formatNumber(tc || 0, 3)}? `
        + `Impuesto total S/ ${fmt0(totales.impuesto)}.${reemplaza}`,
      danger: propuesta.filasGrabadas > 0,
      onConfirm: async () => {
        setConfirmDlg(d => ({ ...d, show: false }));
        setGrabando(true);
        setError(null);
        try {
          const res = await impuestosService.grabar(periodoId, {
            tipoCambio: Number(tc || 0),
            fechaEmision: fechaEmision || null,
            regs: marcadas.map(f => f.reg),
          });
          setGrabado(res);
          setPropuesta(p => (p ? { ...p, filasGrabadas: res.totalTiendas } : p));
          setSuccess(`Grabado: ${res.totalTiendas} tienda(s), impuesto S/ ${fmt0(res.totalImpuesto)}.`);
          setTimeout(() => setSuccess(''), 5000);
        } catch (e) {
          setError(e?.message ?? 'Error inesperado.');
        } finally {
          setGrabando(false);
        }
      },
    });
  };

  const verGrabado = async () => {
    if (!periodoId) return;
    try {
      setGrabado(await impuestosService.obtenerResumen(periodoId));
    } catch (e) {
      setError(e?.message ?? 'Error inesperado.');
    }
  };

  const exportar = (lista, titulo) => exportXlsx([
    { label: 'Tienda',   value: d => d.tienda },
    { label: 'Piso',     value: d => d.piso },
    { label: 'Socio',    value: d => d.nombre },
    { label: 'RUC/DNI',  value: d => d.documento },
    { label: 'Moneda',   value: d => d.moneda },
    { label: 'Monto',    value: d => d.monto },
    { label: 'T.C.',     value: d => d.tipoCambio || '' },
    { label: 'Soles',    value: d => d.baseSoles ?? d.montoBruto },
    { label: 'Impuesto', value: d => d.tributo ?? d.impuestoRenta },
  ], lista, `Impuesto_${nombrePeriodo(propuesta?.periodo).replace(/\s+/g, '_')}.xlsx`, { title: titulo, totalsLastRow: false });

  return (
    <div className="nm-page">
      <div className="nm-header mb-3">
        <h5 className="nm-header-title"><i className="bi bi-gear-wide-connected me-2 text-primary" />Generar Impuesto</h5>
        <p className="nm-header-subtitle">
          Como en FoxPro: salen los contratos vigentes con su pago mensual, todos marcados. Los alquileres en dólares se
          pasan a soles con el tipo de cambio del período; soles e impuesto se redondean <strong>al sol entero hacia
          arriba</strong>. Desmarca lo que no se declara y graba.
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
        <div className="nm-form-section"><div className="nm-form-section__body">
          {[1, 2].map(n => <div key={n} className="nm-skeleton nm-skeleton-row" style={{ margin: '.6rem 0' }} />)}
        </div></div>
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
          <div className="nm-form-section mb-3">
            <div className="nm-form-section__header"><i className="bi bi-calendar-check" />Período y tipo de cambio</div>
            <div className="nm-form-section__body">
              <div className="row g-3 align-items-end">
                <div className="col-12 col-md-3">
                  <label htmlFor="impuestos-generar-periodo" className="form-label form-label-sm fw-semibold">Período</label>
                  <select id="impuestos-generar-periodo" className="form-select form-select-sm" value={periodoId} onChange={e => setPeriodoId(e.target.value)}>
                    <option value="">-- Selecciona --</option>
                    {periodos.map(p => (
                      <option key={p.periodoId} value={p.periodoId}>{p.periodo} · {nombrePeriodo(p)}</option>
                    ))}
                  </select>
                </div>
                <div className="col-6 col-md-2">
                  <label htmlFor="impuestos-generar-emision" className="form-label form-label-sm fw-semibold">Emisión</label>
                  <input id="impuestos-generar-emision" type="date" className="form-control form-control-sm" value={fechaEmision}
                    onChange={e => setFechaEmision(e.target.value)} disabled={!propuesta} />
                </div>
                <div className="col-6 col-md-2">
                  <label htmlFor="impuestos-generar-t-cambio" className="form-label form-label-sm fw-semibold">T. cambio</label>
                  <input id="impuestos-generar-t-cambio" type="number" step="0.001" min="0" className={`form-control form-control-sm text-end ${tcCambiado ? 'border-warning' : ''}`}
                    value={tc} onChange={e => setTc(e.target.value)} disabled={!propuesta}
                    onKeyDown={e => { if (e.key === 'Enter') generar(tc); }} />
                </div>
                <div className="col-12 col-md-5 d-flex gap-2 flex-wrap">
                  <button className="btn btn-primary btn-sm flex-grow-1" onClick={() => generar(tc)} disabled={!periodoId || calculando}>
                    {calculando ? <><ButtonSpinner />Calculando...</> : <><i className="bi bi-calculator me-1" />Generar</>}
                  </button>
                  <BotonQueGraba className="btn btn-success btn-sm flex-grow-1" onClick={grabar}
                    disabled={!propuesta || grabando || marcadas.length === 0 || propuesta.filasPagadas > 0}>
                    {grabando ? <><ButtonSpinner />Grabando...</> : <><i className="bi bi-save me-1" />Grabar ({marcadas.length})</>}
                  </BotonQueGraba>
                  <button className="btn btn-outline-secondary btn-sm" onClick={verGrabado} disabled={!periodoId}>
                    <i className="bi bi-eye me-1" />Ver grabado
                  </button>
                  <QuickReportLink to="/impuestos/sunat" label="Datos SUNAT" icon="bi-bank" variant="outline-info" />
                </div>
              </div>

              {propuesta && (
                <div className="d-flex flex-wrap gap-3 mt-3" style={{ fontSize: '.82rem', color: '#374151' }}>
                  <span><i className="bi bi-calendar-event me-1" />Vence: <strong>{fmtF(propuesta.periodo?.fechaVencimiento)}</strong></span>
                  <span><i className="bi bi-percent me-1" />Renta: <strong>{formatNumber(propuesta.porcentajeRenta, 2)} %</strong>
                    {conIgv && <> · IGV <strong>{formatNumber(propuesta.porcentajeIGV, 2)} %</strong></>}</span>
                  <span><i className="bi bi-currency-exchange me-1" />Compra SUNAT al cierre:{' '}
                    <strong>{propuesta.tipoCambioSunat ? formatNumber(propuesta.tipoCambioSunat, 3) : 'sin dato'}</strong></span>
                  {propuesta.filasGrabadas > 0 && (
                    <span className="text-warning-emphasis"><i className="bi bi-exclamation-triangle me-1" />
                      Ya hay {propuesta.filasGrabadas} fila(s) grabada(s): grabar las reemplaza.</span>
                  )}
                </div>
              )}
              {propuesta?.filasPagadas > 0 && (
                <div className="nm-alert-bar nm-alert-bar--warning mt-3" style={{ padding: '.625rem 1rem' }}>
                  <span className="nm-alert-bar__icon" style={{ fontSize: '1rem' }}><i className="bi bi-lock" /></span>
                  <p className="nm-alert-bar__sub mb-0">
                    Este período ya tiene {propuesta.filasPagadas} pago(s) a SUNAT registrado(s): no se vuelve a grabar entero.
                    Corrige las filas en <a href="/impuestos/sunat" style={{ color: 'inherit', fontWeight: 700 }}>Datos de SUNAT</a>.
                  </p>
                </div>
              )}
              {propuesta && vencidos.length > 0 && (
                <div className="nm-alert-bar nm-alert-bar--warning mt-3" style={{ padding: '.625rem 1rem' }} role="status">
                  <span className="nm-alert-bar__icon" style={{ fontSize: '1rem' }}><i className="bi bi-hourglass-bottom" /></span>
                  <p className="nm-alert-bar__sub mb-0">
                    {vencidos.length === 1 ? '1 contrato terminó' : `${vencidos.length} contratos terminaron`} antes de este mes y
                    nadie {vencidos.length === 1 ? 'lo renovó ni lo cerró' : 'los renovó ni los cerró'}: entra{vencidos.length === 1 ? '' : 'n'} en
                    la declaración como si siguiera{vencidos.length === 1 ? '' : 'n'} vigente{vencidos.length === 1 ? '' : 's'}.{' '}
                    <strong>{vencidos.slice(0, 8).map(f => `${f.tienda} (fin ${fmtF(f.fechaFin)})`).join(', ')}{vencidos.length > 8 ? '…' : ''}</strong>.
                    {' '}Si ya no sigue{vencidos.length === 1 ? '' : 'n'}, desmárcalo{vencidos.length === 1 ? '' : 's'} aquí y ciérralo{vencidos.length === 1 ? '' : 's'} o renuévalo{vencidos.length === 1 ? '' : 's'} en{' '}
                    <a href="/mantenimiento/padron-tiendas/ver-padron" style={{ color: 'inherit', fontWeight: 700 }}>Ver Padrón</a>.
                  </p>
                </div>
              )}
              {propuesta && hayDolares && !(Number(tc) > 0) && (
                <div className="nm-alert-bar nm-alert-bar--danger mt-3" style={{ padding: '.625rem 1rem' }}>
                  <span className="nm-alert-bar__icon" style={{ fontSize: '1rem' }}><i className="bi bi-currency-dollar" /></span>
                  <p className="nm-alert-bar__sub mb-0">
                    Hay contratos en dólares y no hay tipo de cambio: escríbelo y pulsa «Generar», o regístralo en Tipo de Cambio.
                  </p>
                </div>
              )}
            </div>
          </div>

          {propuesta && !grabado && (
            <div className="nm-table-card">
              <div className="nm-table-header">
                <h6 className="nm-table-title"><i className="bi bi-list-check me-2" />Contratos vigentes — {nombrePeriodo(propuesta.periodo)}</h6>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <span className="nm-badge nm-badge--tienda">{marcadas.length} de {filas.length} marcadas</span>
                  <span className="nm-badge" style={{ background: '#eef2ff', color: '#3730a3' }}>Soles S/ {fmt0(totales.soles)}</span>
                  <span className="nm-badge" style={{ background: '#fef2f2', color: '#b91c1c' }}>Impuesto S/ {fmt0(totales.impuesto)}</span>
                  <button className="btn btn-outline-secondary btn-sm py-0" onClick={() => setMarcas(new Set(filas.map(f => f.reg)))}>Marcar todo</button>
                  <button className="btn btn-outline-secondary btn-sm py-0" onClick={() => setMarcas(new Set())}>Desmarcar todo</button>
                  {filas.length > 0 && (
                    <button className="btn btn-outline-success btn-sm py-0" onClick={() => exportar(marcadas, `Impuesto — ${nombrePeriodo(propuesta.periodo)}`)}>
                      <i className="bi bi-file-earmark-excel me-1" />Excel
                    </button>
                  )}
                </div>
              </div>
              {filas.length === 0 ? (
                <div className="nm-empty">
                  <span className="nm-empty__icon"><i className="bi bi-shop" /></span>
                  <p className="nm-empty__title">No hay contratos vigentes</p>
                  <p className="nm-empty__sub">Solo entran los contratos en situación ACTUAL del Padrón de Tiendas.</p>
                </div>
              ) : (
                <div className="nm-table-scroll nm-table-scroll--movil">
                  <table className="nm-table">
                    <thead>
                      <tr>
                        <th style={{ width: 34 }}></th>
                        <th>Tienda</th>
                        <th>Piso</th>
                        <th>Inquilino</th>
                        <th>RUC / DNI</th>
                        <th className="text-center">Moneda</th>
                        <th className="text-end">Monto</th>
                        <th className="text-end">T.C.</th>
                        <th className="text-end">Soles</th>
                        {conIgv && <th className="text-end">Neto</th>}
                        <th className="text-end" style={{ color: '#dc3545' }}>Impuesto</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filas.map(f => {
                        const marcada = marcas.has(f.reg);
                        return (
                          <tr key={f.reg} onClick={() => alternar(f.reg)} style={{ cursor: 'pointer', opacity: marcada ? 1 : 0.5 }}>
                            <td onClick={e => e.stopPropagation()}>
                              <input type="checkbox" className="form-check-input" checked={marcada} onChange={() => alternar(f.reg)} />
                            </td>
                            <td><span className="nm-badge nm-badge--tienda">{f.tienda}</span></td>
                            <td><small style={{ color: '#6b7280' }}>{f.piso}</small></td>
                            <td><small>{f.nombre}</small></td>
                            <td><small>{f.documento || '—'}</small></td>
                            <td className="text-center"><small>{monedaCorta(f.moneda)}</small></td>
                            <td className="text-end">{fmt2(f.monto)}</td>
                            <td className="text-end"><small>{f.tipoCambio ? formatNumber(f.tipoCambio, 3) : ''}</small></td>
                            <td className="text-end">{fmt0(f.baseSoles)}</td>
                            {conIgv && <td className="text-end">{fmt2(f.neto)}</td>}
                            <td className="text-end fw-bold" style={{ color: '#dc3545' }}>{fmt0(f.tributo)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {grabado && (
            <div className="nm-table-card">
              <div className="nm-table-header">
                <h6 className="nm-table-title"><i className="bi bi-archive me-2" />Grabado — {nombrePeriodo(grabado.periodo)}</h6>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <span className="nm-badge nm-badge--tienda">{grabado.totalTiendas} tiendas</span>
                  <span className="nm-badge" style={{ background: '#eef2ff', color: '#3730a3' }}>Soles S/ {fmt0(grabado.totalBruto)}</span>
                  <span className="nm-badge" style={{ background: '#fef2f2', color: '#b91c1c' }}>Impuesto S/ {fmt0(grabado.totalImpuesto)}</span>
                  {grabado.detalle?.length > 0 && (
                    <button className="btn btn-outline-success btn-sm py-0" onClick={() => exportar(grabado.detalle, `Impuesto grabado — ${nombrePeriodo(grabado.periodo)}`)}>
                      <i className="bi bi-file-earmark-excel me-1" />Excel
                    </button>
                  )}
                  <button className="btn btn-outline-secondary btn-sm py-0" onClick={() => setGrabado(null)}>
                    <i className="bi bi-arrow-left me-1" />Volver a los contratos
                  </button>
                </div>
              </div>
              {grabado.detalle?.length ? (
                <div className="nm-table-scroll nm-table-scroll--movil">
                  <table className="nm-table">
                    <thead>
                      <tr>
                        <th>Tienda</th><th>Piso</th><th>Inquilino</th><th>RUC / DNI</th>
                        <th className="text-center">Moneda</th><th className="text-end">Monto</th><th className="text-end">T.C.</th>
                        <th className="text-end">Soles</th><th className="text-end" style={{ color: '#dc3545' }}>Impuesto</th>
                        <th className="text-center">Pago SUNAT</th>
                      </tr>
                    </thead>
                    <tbody>
                      {grabado.detalle.map(d => (
                        <tr key={d.arrendamientoId}>
                          <td><span className="nm-badge nm-badge--tienda">{d.tienda}</span></td>
                          <td><small style={{ color: '#6b7280' }}>{d.piso}</small></td>
                          <td><small>{d.nombre}</small></td>
                          <td><small>{d.documento || '—'}</small></td>
                          <td className="text-center"><small>{monedaCorta(d.moneda)}</small></td>
                          <td className="text-end">{fmt2(d.monto)}</td>
                          <td className="text-end"><small>{d.tipoCambio ? formatNumber(d.tipoCambio, 3) : ''}</small></td>
                          <td className="text-end">{fmt0(d.montoBruto)}</td>
                          <td className="text-end fw-bold" style={{ color: '#dc3545' }}>{fmt0(d.impuestoRenta)}</td>
                          <td className="text-center">
                            {d.tienePago
                              ? <small className="text-success"><i className="bi bi-check-circle me-1" />{d.numeroOrden || fmtF(d.fechaPago)}</small>
                              : <small className="text-muted">pendiente</small>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="nm-empty">
                  <span className="nm-empty__icon"><i className="bi bi-inbox" /></span>
                  <p className="nm-empty__title">Todavía no se grabó este período</p>
                </div>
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
