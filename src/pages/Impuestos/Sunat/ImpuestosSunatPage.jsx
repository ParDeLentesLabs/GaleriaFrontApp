import React, { useState, useEffect, useCallback, useMemo } from 'react';
import impuestosService from '../../../api/services/impuestosService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { formatNumber } from '../../../utils/formatters';
import '../../../styles/pages/NuevosModulos.css';
import ModalConfirmar from '../../../components/ModalConfirmar';
import { ButtonSpinner } from '../../../components/Spinner';
import useAuth from '../../../hooks/useAuth';
import { esSoloConsulta, MOTIVO_SOLO_CONSULTA } from '../../../utils/roleUtils';
import { importeManual, normalizarMoneda, recalcularDesdeMonto } from '../calculoFoxpro';

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Setiembre','Octubre','Noviembre','Diciembre'];

const fmt2 = (n) => formatNumber(n, 2);
const aInput = (d) => (d ? String(d).slice(0, 10) : '');
const nombrePeriodo = (p) => (p ? (p.descripcion || `${MESES[p.mes - 1]} ${p.anio}`) : '');
const num = (v) => (v === '' || v === null || v === undefined ? 0 : Number(v));

let secuencia = 0;
const aFila = (d) => ({
  _key: `f${d.arrendamientoId}`,
  _sucia: false,
  arrendamientoId: d.arrendamientoId,
  tienda: d.tienda ?? '',
  piso: d.piso ?? '',
  nombre: d.nombre ?? '',
  documento: d.documento ?? '',
  moneda: normalizarMoneda(d.moneda),
  monto: d.monto ?? 0,
  tipoCambio: d.tipoCambio ?? 0,
  porcentaje: d.porcentaje ?? 0,
  montoBruto: d.montoBruto ?? 0,
  impuestoRenta: d.impuestoRenta ?? 0,
  interes: d.interes ?? 0,
  importePagado: d.importePagado ?? 0,
  fechaPago: aInput(d.fechaPago),
  numeroOrden: d.numeroOrden ?? '',
  metraje: d.metraje,
  upe: d.upe ?? '',
});

/**
 * Datos de SUNAT, como cuadro2.scx de FoxPro: la declaración grabada del período en una grilla
 * editable para registrar el pago de cada tienda (Nº de orden, fecha, interés moratorio e importe
 * pagado), corregir filas, agregar o quitar líneas. Se recalcula con las reglas de FoxPro.
 */
export default function ImpuestosSunatPage() {
  const { user } = useAuth();
  // Consulta (Lector): ve y exporta la declaración; no graba, no agrega ni quita líneas (la API lo frena igual).
  const soloConsulta = esSoloConsulta(user);
  const motivo = soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined;
  const [periodos, setPeriodos]     = useState([]);
  const [periodoId, setPeriodoId]   = useState('');
  const [resumen, setResumen]       = useState(null);
  const [filas, setFilas]           = useState([]);
  const [constantes, setConstantes] = useState(null);
  const [loading, setLoading]       = useState(true);
  const [cargandoFilas, setCargandoFilas] = useState(false);
  const [guardando, setGuardando]   = useState(false);
  const [error, setError]           = useState(null);
  const [success, setSuccess]       = useState('');
  const [confirmDlg, setConfirmDlg] = useState({ show: false, titulo: '', mensaje: '', onConfirm: null, danger: false });

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [ps, cs] = await Promise.all([impuestosService.listarPeriodos(), impuestosService.obtenerConstantes()]);
        const lista = Array.isArray(ps) ? ps : [];
        setPeriodos(lista);
        setConstantes(cs);
        const abierto = lista.find(p => p.estado === 'ABIERTO' && p.filas > 0);
        if (abierto) setPeriodoId(String(abierto.periodoId));
      } catch (e) {
        setError(e?.message ?? 'Error inesperado.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const aplicarResumen = (res) => {
    setResumen(res);
    setFilas((res?.detalle ?? []).map(aFila));
  };

  const ver = useCallback(async () => {
    if (!periodoId) return;
    setCargandoFilas(true);
    setError(null);
    try {
      aplicarResumen(await impuestosService.obtenerResumen(periodoId));
    } catch (e) {
      setError(e?.message ?? 'Error inesperado.');
    } finally {
      setCargandoFilas(false);
    }
  }, [periodoId]);

  useEffect(() => { if (periodoId) ver(); else { setResumen(null); setFilas([]); } }, [periodoId, ver]);

  const periodo = resumen?.periodo;
  const editable = periodo?.estado === 'ABIERTO';
  const sucias = filas.filter(f => f._sucia);
  const tasas = (f) => ({
    porcentajeRenta: f.porcentaje > 0 ? f.porcentaje : constantes?.porcentajeRenta ?? 0,
    porcentajeIgv: constantes?.porcentajeIGV ?? 0,
  });

  // Reglas de cuadro2.scx: el monto, la moneda o el TC recalculan soles, tributo e importe; el
  // tributo o el interés solo el importe (suma sin redondeo); lo demás se guarda como se escribe.
  const cambiar = (key, campo, valor) => setFilas(prev => prev.map(f => {
    if (f._key !== key) return f;
    let nueva = { ...f, [campo]: valor, _sucia: true };
    // Como en Generar: en soles el TC no aplica (0); al pasar a dólares se propone el del período.
    if (campo === 'moneda') {
      const tcPeriodo = num(nueva.tipoCambio) > 0 ? nueva.tipoCambio : (periodo?.tipoCambio ?? 0);
      nueva.tipoCambio = valor === 'DOLARES' ? tcPeriodo : 0;
    }
    if (['monto', 'tipoCambio', 'moneda'].includes(campo)) {
      nueva = recalcularDesdeMonto({ ...nueva, monto: num(nueva.monto), tipoCambio: num(nueva.tipoCambio), interes: num(nueva.interes) }, tasas(nueva));
      nueva = { ...nueva, [campo]: valor };
    } else if (campo === 'impuestoRenta' || campo === 'interes') {
      nueva.importePagado = importeManual(num(nueva.impuestoRenta), num(nueva.interes));
    }
    return nueva;
  }));

  const agregarLinea = () => {
    secuencia += 1;
    setFilas(prev => [...prev, {
      ...aFila({ arrendamientoId: 0, moneda: 'SOLES', porcentaje: constantes?.porcentajeRenta ?? 0 }),
      _key: `n${secuencia}`,
      _sucia: true,
      tipoCambio: 0,
    }]);
  };

  const quitarLinea = (f) => {
    if (f.arrendamientoId <= 0) {
      setFilas(prev => prev.filter(x => x._key !== f._key));
      return;
    }
    setConfirmDlg({
      show: true,
      titulo: 'Eliminar línea',
      mensaje: `¿Eliminar la tienda ${f.tienda} de la declaración de ${nombrePeriodo(periodo)}?`
        + (f.numeroOrden || f.fechaPago ? ' Tiene un pago registrado.' : ''),
      danger: true,
      onConfirm: async () => {
        setConfirmDlg(d => ({ ...d, show: false }));
        setError(null);
        try {
          const pendientes = filas.filter(x => x._sucia && x._key !== f._key);
          const res = await impuestosService.eliminarFila(periodoId, f.arrendamientoId);
          aplicarResumen(res);
          // Lo que se estaba editando en otras filas no se pierde.
          if (pendientes.length) {
            setFilas(prev => prev.map(x => pendientes.find(p => p._key === x._key) ?? x)
              .concat(pendientes.filter(p => p.arrendamientoId <= 0)));
          }
          setSuccess(`Tienda ${f.tienda} eliminada de la declaración.`);
          setTimeout(() => setSuccess(''), 4000);
        } catch (e) {
          setError(e?.message ?? 'Error inesperado.');
        }
      },
    });
  };

  const grabar = async () => {
    if (!sucias.length) return;
    setGuardando(true);
    setError(null);
    try {
      const res = await impuestosService.guardarSunat(periodoId, sucias.map(f => ({
        arrendamientoId: f.arrendamientoId,
        tienda: f.tienda,
        piso: f.piso,
        nombre: f.nombre,
        documento: f.documento,
        moneda: f.moneda,
        monto: num(f.monto),
        tipoCambio: num(f.tipoCambio),
        montoBruto: num(f.montoBruto),
        impuestoRenta: num(f.impuestoRenta),
        interes: num(f.interes),
        importePagado: num(f.importePagado),
        fechaPago: f.fechaPago || null,
        numeroOrden: f.numeroOrden,
      })));
      aplicarResumen(res);
      setSuccess(`Grabado: ${sucias.length} línea(s).`);
      setTimeout(() => setSuccess(''), 4000);
    } catch (e) {
      setError(e?.message ?? 'Error inesperado.');
    } finally {
      setGuardando(false);
    }
  };

  const totales = useMemo(() => ({
    base: filas.reduce((s, f) => s + num(f.montoBruto), 0),
    tributo: filas.reduce((s, f) => s + num(f.impuestoRenta), 0),
    interes: filas.reduce((s, f) => s + num(f.interes), 0),
    importe: filas.reduce((s, f) => s + num(f.importePagado), 0),
    pagadas: filas.filter(f => f.numeroOrden || f.fechaPago).length,
  }), [filas]);

  const exportar = () => exportXlsx([
    { label: 'TIENDA',     value: f => f.tienda },
    { label: 'PISO',       value: f => f.piso },
    { label: 'SOCIO',      value: f => f.nombre },
    { label: 'RUC/DNI',    value: f => f.documento },
    { label: 'METRAJE',    value: f => f.metraje ?? '' },
    { label: 'UPE',        value: f => f.upe },
    { label: 'MONEDA',     value: f => f.moneda },
    { label: 'MONTO',      value: f => num(f.monto) },
    { label: 'PERIODO',    value: () => periodo?.periodo ?? '' },
    { label: 'SOLES',      value: f => num(f.montoBruto) },
    { label: 'IMPUESTO',   value: f => num(f.impuestoRenta) },
    { label: 'INTERES',    value: f => num(f.interes) },
    { label: 'IMPORTE',    value: f => num(f.importePagado) },
    { label: 'FECHA_PAGO', value: f => f.fechaPago },
    { label: 'N_ORDEN',    value: f => f.numeroOrden },
    { label: 'TC',         value: f => num(f.tipoCambio) || '' },
  ], filas, `Datos_SUNAT_${(periodo?.periodo ?? '').replace('/', '-')}.xlsx`, {
    title: `Datos SUNAT — ${nombrePeriodo(periodo)}`,
    totalsLastRow: false,
  });

  const NOMBRES_CAMPO = { tienda: 'Tienda', piso: 'Piso', nombre: 'Nombre', documento: 'Documento' };
  const celda = (f, campo, props = {}) => (
    <input
      aria-label={`${NOMBRES_CAMPO[campo] ?? campo} de la fila ${f.tienda || f.nombre || ''}`.trim()}
      className={`form-control form-control-sm ${props.className ?? ''}`}
      style={{ minWidth: props.ancho ?? 70, padding: '.1rem .3rem', fontSize: '.8rem' }}
      value={f[campo] ?? ''}
      disabled={!editable}
      onChange={e => cambiar(f._key, campo, e.target.value)}
      type={props.type ?? 'text'}
      step={props.step}
      min={props.min}
    />
  );

  return (
    <div className="nm-page">
      <div className="nm-header mb-3">
        <h5 className="nm-header-title"><i className="bi bi-building-check me-2 text-primary" />Datos de SUNAT</h5>
        <p className="nm-header-subtitle">
          Registra el pago del impuesto de cada tienda (Nº de orden, fecha de pago, interés moratorio e importe pagado),
          corrige filas o agrega líneas, como en FoxPro. Al cambiar el monto o el tipo de cambio se recalculan los soles,
          el tributo y el importe (al sol entero hacia arriba); al corregir el tributo o el interés, el importe es la suma.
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
      ) : (
        <>
          <div className="nm-form-section mb-3">
            <div className="nm-form-section__header"><i className="bi bi-calendar3" />Período</div>
            <div className="nm-form-section__body">
              <div className="row g-3 align-items-end">
                <div className="col-12 col-md-4">
                  <select className="form-select form-select-sm" aria-label="Período" value={periodoId} onChange={e => setPeriodoId(e.target.value)}>
                    <option value="">-- Selecciona un período --</option>
                    {periodos.map(p => (
                      <option key={p.periodoId} value={p.periodoId}>
                        {p.periodo} · {nombrePeriodo(p)} {p.estado === 'CERRADO' ? '(cerrado)' : ''} — {p.filas} fila(s)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-12 col-md-8 d-flex gap-2 flex-wrap">
                  <button className="btn btn-outline-primary btn-sm" onClick={ver} disabled={!periodoId || cargandoFilas}>
                    {cargandoFilas ? <><ButtonSpinner />Cargando...</> : <><i className="bi bi-eye me-1" />Ver</>}
                  </button>
                  <button className="btn btn-success btn-sm" onClick={grabar} disabled={!editable || guardando || sucias.length === 0 || soloConsulta}
                    title={motivo}>
                    {guardando ? <><ButtonSpinner />Grabando...</> : <><i className="bi bi-save me-1" />Grabar ({sucias.length})</>}
                  </button>
                  <button className="btn btn-outline-secondary btn-sm" onClick={agregarLinea} disabled={!editable || soloConsulta} title={motivo}>
                    <i className="bi bi-plus-lg me-1" />Agregar línea
                  </button>
                  <button className="btn btn-outline-success btn-sm" onClick={exportar} disabled={filas.length === 0}>
                    <i className="bi bi-file-earmark-excel me-1" />Excel
                  </button>
                </div>
              </div>
              {periodo && (
                <div className="d-flex flex-wrap gap-3 mt-3" style={{ fontSize: '.82rem', color: '#374151' }}>
                  <span>Vence: <strong>{periodo.fechaVencimiento ? new Date(aInput(periodo.fechaVencimiento) + 'T00:00:00').toLocaleDateString('es-PE') : '—'}</strong></span>
                  <span>T. cambio: <strong>{periodo.tipoCambio ? formatNumber(periodo.tipoCambio, 3) : '—'}</strong></span>
                  <span>Pagadas: <strong>{totales.pagadas} de {filas.length}</strong></span>
                  {!editable && <span className="text-danger"><i className="bi bi-lock me-1" />Período cerrado: reábrelo en Periodos para registrar pagos.</span>}
                </div>
              )}
            </div>
          </div>

          {resumen && (
            <div className="nm-table-card">
              <div className="nm-table-header">
                <h6 className="nm-table-title"><i className="bi bi-table me-2" />{periodo?.periodo} — {nombrePeriodo(periodo)}</h6>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <span className="nm-badge" style={{ background: '#eef2ff', color: '#3730a3' }}>Alquiler S/ {fmt2(totales.base)}</span>
                  <span className="nm-badge" style={{ background: '#fef2f2', color: '#b91c1c' }}>Tributo S/ {fmt2(totales.tributo)}</span>
                  <span className="nm-badge" style={{ background: '#fffbeb', color: '#92400e' }}>Interés S/ {fmt2(totales.interes)}</span>
                  <span className="nm-badge" style={{ background: '#ecfdf5', color: '#065f46' }}>Pagado S/ {fmt2(totales.importe)}</span>
                </div>
              </div>
              {filas.length === 0 ? (
                <div className="nm-empty">
                  <span className="nm-empty__icon"><i className="bi bi-inbox" /></span>
                  <p className="nm-empty__title">El período no tiene filas grabadas</p>
                  <p className="nm-empty__sub">Grábalo en Generar Impuesto o agrega líneas a mano.</p>
                </div>
              ) : (
                <div className="nm-table-scroll nm-table-scroll--movil">
                  <table className="nm-table" style={{ fontSize: '.8rem' }}>
                    <thead>
                      <tr>
                        <th>Tienda</th><th>Piso</th><th>Inquilino</th><th>RUC / DNI</th><th>Moneda</th>
                        <th className="text-end">Monto</th><th className="text-end">T.C.</th>
                        <th className="text-end" title="Monto del alquiler en soles">Alquiler S/</th>
                        <th className="text-end">Tributo</th><th className="text-end">Interés</th>
                        <th className="text-end">Importe</th><th>Fecha pago</th><th>Nº orden</th><th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {filas.map(f => (
                        <tr key={f._key} style={f._sucia ? { background: '#fffbeb' } : undefined}>
                          <td>{f.arrendamientoId > 0 ? <span className="nm-badge nm-badge--tienda">{f.tienda}</span> : celda(f, 'tienda', { ancho: 70 })}</td>
                          <td>{celda(f, 'piso', { ancho: 80 })}</td>
                          <td>{celda(f, 'nombre', { ancho: 170 })}</td>
                          <td>{celda(f, 'documento', { ancho: 100 })}</td>
                          <td>
                            <select className="form-select form-select-sm" style={{ minWidth: 88, padding: '.1rem .3rem', fontSize: '.8rem' }}
                              aria-label={`Moneda de la fila ${f.tienda || f.nombre || ''}`.trim()}
                              value={f.moneda} disabled={!editable} onChange={e => cambiar(f._key, 'moneda', e.target.value)}>
                              <option value="SOLES">SOLES</option>
                              <option value="DOLARES">DOLARES</option>
                            </select>
                          </td>
                          <td>{celda(f, 'monto', { type: 'number', step: '0.01', min: '0', className: 'text-end', ancho: 80 })}</td>
                          <td>{celda(f, 'tipoCambio', { type: 'number', step: '0.001', min: '0', className: 'text-end', ancho: 70 })}</td>
                          <td className="text-end fw-semibold">{fmt2(num(f.montoBruto))}</td>
                          <td>{celda(f, 'impuestoRenta', { type: 'number', step: '0.01', min: '0', className: 'text-end', ancho: 70 })}</td>
                          <td>{celda(f, 'interes', { type: 'number', step: '0.01', min: '0', className: 'text-end', ancho: 70 })}</td>
                          <td>{celda(f, 'importePagado', { type: 'number', step: '0.01', min: '0', className: 'text-end fw-semibold', ancho: 80 })}</td>
                          <td>{celda(f, 'fechaPago', { type: 'date', ancho: 130 })}</td>
                          <td>{celda(f, 'numeroOrden', { ancho: 100 })}</td>
                          <td>
                            {editable && (
                              <button className="btn btn-outline-danger btn-sm py-0 px-1" title={motivo ?? 'Eliminar línea'}
                                disabled={soloConsulta} onClick={() => quitarLinea(f)}>
                                <i className="bi bi-trash" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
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
