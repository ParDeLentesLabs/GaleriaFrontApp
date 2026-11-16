import { useContext, useEffect, useMemo, useState } from 'react';
import { mantenimientoService } from '../../api/services';
import { AuthContext } from '../../context/AuthContext';
import { formatNumber, toLocalISODate } from '../../utils/formatters';
import { ButtonSpinner } from '../Spinner';
import VisorImpresion from '../impresion/VisorImpresion';
import { fechaCorta } from '../impresion/hoja';
import { memorandum } from '../impresion/reportes/memorandum';
import BotonQueGraba from '../BotonQueGraba';

const fmt = (v) => formatNumber(v, 2);
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre'];

const mensajeError = (e, porDefecto) => e?.response?.data?.message || porDefecto;

/**
 * Memorándum de deuda (FoxPro MEMO): una carta por inquilino con lo vencido sin pagar.
 * - ALQUILER: desde la Situación Actual, por rango de R3.
 * - MANTENIMIENTO: desde el cuadro de Recibos de Mantenimiento del mes.
 * La vista previa no gasta número; «Emitir e imprimir» reserva el número y guarda lo impreso,
 * que después se reimprime igual desde «Emitidos».
 *
 * @param {'ALQUILER'|'MANTENIMIENTO'} tipo
 * @param {{mes:number, anno:number}} [periodo] - mantenimiento: el mes del cuadro
 */
export default function ModalMemorandum({ show, onClose, tipo = 'ALQUILER', periodo, tiendaInicial = '' }) {
  const authCtx = useContext(AuthContext);
  const galeria = authCtx?.selectedGaleria?.nombreComercial
    || authCtx?.selectedGaleria?.razonSocial
    || authCtx?.user?.empresa?.nombreComercial
    || 'Galería Exportadores';
  const usuario = authCtx?.user?.nombre || authCtx?.user?.username || authCtx?.user?.email?.split('@')[0] || '';
  const esMant = tipo === 'MANTENIMIENTO';

  const [pestana, setPestana] = useState('nuevo');
  const [fecha, setFecha] = useState(toLocalISODate());
  const [numero, setNumero] = useState('');
  const [r3Desde, setR3Desde] = useState('1');
  const [r3Hasta, setR3Hasta] = useState('99');
  const [agrupar, setAgrupar] = useState(false);
  const [estadoCuenta, setEstadoCuenta] = useState(false);
  const [incluirNota, setIncluirNota] = useState(false);
  const [nota, setNota] = useState('');
  const [tienda, setTienda] = useState('');
  const [soloConCargo, setSoloConCargo] = useState(true);
  const [mes, setMes] = useState(periodo?.mes ?? new Date().getMonth() + 1);
  const [anno, setAnno] = useState(periodo?.anno ?? new Date().getFullYear());

  const [preview, setPreview] = useState(null);
  const [elegidas, setElegidas] = useState(new Set());
  const [cargando, setCargando] = useState(false);
  const [emitiendo, setEmitiendo] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [visor, setVisor] = useState(null);
  // Cartas que se quieren emitir de nuevo aunque no haya cambiado nada desde su último memorándum.
  const [confirmarRepetidas, setConfirmarRepetidas] = useState(null);

  const [emitidos, setEmitidos] = useState([]);
  const [cargandoEmitidos, setCargandoEmitidos] = useState(false);
  const [annoEmitidos, setAnnoEmitidos] = useState(new Date().getFullYear());

  // Al abrir: número sugerido (sin reservarlo) y los filtros limpios.
  useEffect(() => {
    if (!show) return;
    setPestana('nuevo');
    setPreview(null);
    setElegidas(new Set());
    setError('');
    setAviso('');
    setTienda(tiendaInicial || '');
    setFecha(toLocalISODate());
    if (periodo?.mes) setMes(periodo.mes);
    if (periodo?.anno) setAnno(periodo.anno);
    let activo = true;
    mantenimientoService.getMemorandumNextNumber(new Date().getFullYear())
      .then((r) => { if (activo) setNumero(r?.numeroFormateado ?? ''); })
      .catch(() => { if (activo) setNumero(''); });
    return () => { activo = false; };
  }, [show, tiendaInicial, periodo?.mes, periodo?.anno]);

  const cargarEmitidos = async (anio) => {
    setCargandoEmitidos(true);
    try {
      const lista = await mantenimientoService.getMemorandumsEmitidos({ anio, tipo });
      setEmitidos(Array.isArray(lista) ? lista : []);
    } catch (e) {
      setError(mensajeError(e, 'No se pudieron cargar los memorándums emitidos.'));
    } finally {
      setCargandoEmitidos(false);
    }
  };

  useEffect(() => {
    if (show && pestana === 'emitidos') cargarEmitidos(annoEmitidos);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, pestana, annoEmitidos]);

  const solicitud = (cartas) => ({
    tipo,
    fecha,
    r3Desde: Number(r3Desde) || 0,
    r3Hasta: Number(r3Hasta) || 0,
    agruparSaldosVencidos: agrupar,
    incluirEstadoCuenta: estadoCuenta,
    numeroMemorandum: numero.trim() || null,
    nota: nota.trim() || null,
    incluirNota: incluirNota && !!nota.trim(),
    mes: Number(mes),
    anno: Number(anno),
    soloConCargoMes: soloConCargo,
    tienda: tienda.trim() || null,
    cartas: cartas ?? null,
  });

  const handleVistaPrevia = async () => {
    setCargando(true);
    setError('');
    setAviso('');
    try {
      const doc = await mantenimientoService.getMemorandumPreview(solicitud());
      setPreview(doc);
      // Las que ya recibieron un memorándum por el mismo importe entran desmarcadas: para esas
      // lo que corresponde es reimprimir la carta anterior, no gastar un número nuevo.
      const cartas = doc?.cartas ?? [];
      setElegidas(new Set(cartas.filter((c) => !c.sinCambios).map((c) => c.cartaId)));
      const repetidas = cartas.filter((c) => c.sinCambios).length;
      if (!cartas.length) setAviso('Ningún inquilino cumple esos criterios: no hay cartas que emitir.');
      else if (repetidas > 0) {
        setAviso(`${repetidas} inquilino(s) ya recibieron un memorándum por el mismo importe: van desmarcados. `
          + 'Si solo necesitas el papel, reimprímelo desde «Emitidos».');
      }
    } catch (e) {
      setPreview(null);
      setError(mensajeError(e, 'No se pudo armar la vista previa.'));
    } finally {
      setCargando(false);
    }
  };

  const cartasElegidas = useMemo(
    () => (preview?.cartas ?? []).filter((c) => elegidas.has(c.cartaId)),
    [preview, elegidas],
  );

  const totales = useMemo(() => cartasElegidas.reduce(
    (acc, c) => ({ soles: acc.soles + (c.totalSoles || 0), dolares: acc.dolares + (c.totalDolares || 0) }),
    { soles: 0, dolares: 0 },
  ), [cartasElegidas]);

  const toggle = (id) => setElegidas((prev) => {
    const s = new Set(prev);
    if (s.has(id)) s.delete(id); else s.add(id);
    return s;
  });

  const todasElegidas = (preview?.cartas?.length ?? 0) > 0 && cartasElegidas.length === preview.cartas.length;
  const toggleTodas = () => setElegidas(todasElegidas ? new Set() : new Set((preview?.cartas ?? []).map((c) => c.cartaId)));

  const handleImprimirBorrador = () => {
    if (!preview) return;
    setVisor(memorandum({ ...preview, cartas: cartasElegidas }, { galeria, usuario, borrador: true }));
  };

  const handleEmitir = async () => {
    if (cartasElegidas.length === 0 || emitiendo) return;
    const repetidas = cartasElegidas.filter((c) => c.sinCambios);
    if (repetidas.length > 0 && !confirmarRepetidas) {
      setConfirmarRepetidas(repetidas);
      return;
    }
    setConfirmarRepetidas(null);
    setEmitiendo(true);
    setError('');
    setAviso('');
    try {
      const todas = cartasElegidas.length === (preview?.cartas?.length ?? 0);
      const doc = await mantenimientoService.emitirMemorandum(solicitud(todas ? null : cartasElegidas.map((c) => c.cartaId)));
      setAviso(`Memorándum N° ${doc.numero} emitido: ${doc.cartas.length} carta(s).`);
      setNumero('');
      setPreview(null);
      setVisor(memorandum(doc, { galeria, usuario }));
      mantenimientoService.getMemorandumNextNumber(new Date().getFullYear())
        .then((r) => setNumero(r?.numeroFormateado ?? ''))
        .catch(() => {});
    } catch (e) {
      setError(mensajeError(e, 'No se pudo emitir el memorándum.'));
    } finally {
      setEmitiendo(false);
    }
  };

  const handleReimprimir = async (id) => {
    setError('');
    try {
      const doc = await mantenimientoService.getMemorandumEmitido(id);
      setVisor(memorandum(doc, { galeria, usuario, reimpresion: true }));
    } catch (e) {
      setError(mensajeError(e, 'No se pudo abrir el memorándum.'));
    }
  };

  if (!show) return null;

  const annos = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() + 1 - i);

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1055 }}>
      <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header bg-primary text-white py-2">
            <h5 className="modal-title fw-bold" style={{ fontSize: '0.95rem' }}>
              <i className="bi bi-envelope-exclamation me-2" />
              MEMORÁNDUM — DEUDA DE {esMant ? 'MANTENIMIENTO' : 'ALQUILER'}
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} aria-label="Cerrar" />
          </div>

          <div className="px-3 pt-2 border-bottom">
            <ul className="nav nav-tabs border-0">
              <li className="nav-item">
                <button type="button" className={`nav-link ${pestana === 'nuevo' ? 'active' : ''}`} onClick={() => setPestana('nuevo')}>
                  <i className="bi bi-file-earmark-plus me-1" />Nuevo
                </button>
              </li>
              <li className="nav-item">
                <button type="button" className={`nav-link ${pestana === 'emitidos' ? 'active' : ''}`} onClick={() => setPestana('emitidos')}>
                  <i className="bi bi-archive me-1" />Emitidos
                </button>
              </li>
            </ul>
          </div>

          <div className="modal-body">
            {error && <div className="alert alert-danger py-2 small">{error}</div>}
            {aviso && <div className="alert alert-info py-2 small">{aviso}</div>}

            {pestana === 'nuevo' ? (
              <>
                <div className="row g-2 align-items-end">
                  <div className="col-6 col-md-2">
                    <label className="form-label small fw-semibold mb-1" htmlFor="memo-fecha">Fecha</label>
                    <input id="memo-fecha" type="date" className="form-control form-control-sm" value={fecha} onChange={(e) => setFecha(e.target.value)} />
                  </div>
                  <div className="col-6 col-md-2">
                    <label className="form-label small fw-semibold mb-1" htmlFor="memo-numero">N° memorándum</label>
                    <input id="memo-numero" className="form-control form-control-sm" value={numero} onChange={(e) => setNumero(e.target.value)}
                           placeholder="Automático" title="Se sugiere el siguiente del año; se reserva al emitir" />
                  </div>
                  {esMant ? (
                    <>
                      <div className="col-6 col-md-2">
                        <label className="form-label small fw-semibold mb-1" htmlFor="memo-mes">Mes</label>
                        <select id="memo-mes" className="form-select form-select-sm" value={mes} onChange={(e) => setMes(Number(e.target.value))}>
                          {MESES.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                        </select>
                      </div>
                      <div className="col-6 col-md-2">
                        <label className="form-label small fw-semibold mb-1" htmlFor="memo-anno">Año</label>
                        <select id="memo-anno" className="form-select form-select-sm" value={anno} onChange={(e) => setAnno(Number(e.target.value))}>
                          {annos.map((a) => <option key={a} value={a}>{a}</option>)}
                        </select>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="col-6 col-md-2">
                        <label className="form-label small fw-semibold mb-1" htmlFor="memo-r3d" title="Meses vencidos sin pagar">R3 desde</label>
                        <input id="memo-r3d" type="number" step="0.5" min="0" className="form-control form-control-sm" value={r3Desde} onChange={(e) => setR3Desde(e.target.value)} />
                      </div>
                      <div className="col-6 col-md-2">
                        <label className="form-label small fw-semibold mb-1" htmlFor="memo-r3h">R3 hasta</label>
                        <input id="memo-r3h" type="number" step="0.5" min="0" className="form-control form-control-sm" value={r3Hasta} onChange={(e) => setR3Hasta(e.target.value)} />
                      </div>
                    </>
                  )}
                  <div className="col-6 col-md-2">
                    <label className="form-label small fw-semibold mb-1" htmlFor="memo-tienda">Solo la tienda</label>
                    <input id="memo-tienda" className="form-control form-control-sm" value={tienda} onChange={(e) => setTienda(e.target.value)} placeholder="Todas" />
                  </div>
                  <div className="col-6 col-md-2">
                    <button type="button" className="btn btn-sm btn-primary w-100" onClick={handleVistaPrevia} disabled={cargando}>
                      {cargando ? <><ButtonSpinner />Armando…</> : <><i className="bi bi-search me-1" />Vista previa</>}
                    </button>
                  </div>
                </div>

                <div className="d-flex flex-wrap gap-3 mt-2 small">
                  {esMant ? (
                    <div className="form-check">
                      <input id="memo-cargo" className="form-check-input" type="checkbox" checked={soloConCargo} onChange={(e) => setSoloConCargo(e.target.checked)} />
                      <label className="form-check-label" htmlFor="memo-cargo">Solo las tiendas con cargo en el mes (como el cuadro)</label>
                    </div>
                  ) : (
                    <div className="form-check">
                      <input id="memo-agrupa" className="form-check-input" type="checkbox" checked={agrupar} onChange={(e) => setAgrupar(e.target.checked)} />
                      <label className="form-check-label" htmlFor="memo-agrupa">Incluye y agrupa saldos de contratos vencidos de esas tiendas</label>
                    </div>
                  )}
                  <div className="form-check">
                    <input id="memo-ec" className="form-check-input" type="checkbox" checked={estadoCuenta} onChange={(e) => setEstadoCuenta(e.target.checked)} />
                    <label className="form-check-label" htmlFor="memo-ec">Incluye estado de cuenta</label>
                  </div>
                  <div className="form-check">
                    <input id="memo-nota" className="form-check-input" type="checkbox" checked={incluirNota} onChange={(e) => setIncluirNota(e.target.checked)} />
                    <label className="form-check-label" htmlFor="memo-nota">Incluye nota</label>
                  </div>
                </div>
                {incluirNota && (
                  <textarea className="form-control form-control-sm mt-2" rows={2} maxLength={1000} value={nota}
                            onChange={(e) => setNota(e.target.value)} placeholder="Nota que se imprime en cada carta" />
                )}

                {preview && preview.cartas?.length > 0 && (
                  <div className="mt-3">
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-2 small">
                      <span className="text-muted">{preview.criterio}</span>
                      <span className="ms-auto fw-semibold">
                        {cartasElegidas.length} de {preview.cartas.length} carta(s) · Total vencido:
                        {totales.soles > 0.005 && <span className="text-danger ms-1">S/ {fmt(totales.soles)}</span>}
                        {totales.dolares > 0.005 && <span className="text-danger ms-2">US$ {fmt(totales.dolares)}</span>}
                      </span>
                    </div>
                    <div className="table-responsive" style={{ maxHeight: '42vh' }}>
                      <table className="table table-sm table-hover table-bordered align-middle mb-0" style={{ fontSize: '0.8rem' }}>
                        <thead className="table-light" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                          <tr>
                            <th className="text-center" style={{ width: 34 }}>
                              <input type="checkbox" className="form-check-input" checked={todasElegidas} onChange={toggleTodas} aria-label="Elegir todas las cartas" />
                            </th>
                            <th>Inquilino</th>
                            <th>Tiendas</th>
                            <th className="text-center">Contratos</th>
                            {esMant
                              ? <><th className="text-end">Mes</th><th className="text-end">Deuda anterior</th></>
                              : <th className="text-end" title="R3 del contrato más atrasado">R3 máx.</th>}
                            <th className="text-end">Reclama S/</th>
                            {!esMant && <th className="text-end">Reclama US$</th>}
                            <th className="text-center" title="Último memorándum que recibió este inquilino">Último memo</th>
                          </tr>
                        </thead>
                        <tbody>
                          {preview.cartas.map((c) => (
                            <tr key={c.cartaId} onClick={() => toggle(c.cartaId)} style={{ cursor: 'pointer' }}
                                className={elegidas.has(c.cartaId) ? undefined : 'text-muted'}>
                              <td className="text-center" onClick={(e) => e.stopPropagation()}>
                                <input type="checkbox" className="form-check-input" checked={elegidas.has(c.cartaId)} onChange={() => toggle(c.cartaId)}
                                       aria-label={`Carta de ${c.nombre}`} />
                              </td>
                              <td className="fw-semibold">{c.nombre}</td>
                              <td>{c.tiendas}</td>
                              <td className="text-center">{c.lineas.length}</td>
                              {esMant ? (
                                <>
                                  <td className="text-end">{fmt(c.lineas[0]?.totalMes)}</td>
                                  <td className="text-end">{fmt(c.lineas[0]?.deudaAnterior)}</td>
                                </>
                              ) : (
                                <td className="text-end">{fmt(Math.max(...c.lineas.map((l) => l.r3 || 0)))}</td>
                              )}
                              <td className="text-end fw-semibold">{c.totalSoles > 0 ? fmt(c.totalSoles) : '—'}</td>
                              {!esMant && <td className="text-end fw-semibold">{c.totalDolares > 0 ? fmt(c.totalDolares) : '—'}</td>}
                              <td className="text-center text-nowrap" onClick={(e) => e.stopPropagation()}>
                                {c.ultimoMemoNumero ? (
                                  <button type="button"
                                          className={`btn btn-sm py-0 px-2 ${c.sinCambios ? 'btn-outline-secondary' : 'btn-outline-info'}`}
                                          title={c.sinCambios
                                            ? `Mismo importe que el memorándum ${c.ultimoMemoNumero}: reimprímelo desde Emitidos`
                                            : `Recibió el memorándum ${c.ultimoMemoNumero}; el importe cambió desde entonces`}
                                          onClick={() => handleReimprimir(c.ultimoMemoId)}>
                                    <i className="bi bi-printer me-1" />{c.ultimoMemoNumero}
                                    <span className="d-block fw-normal" style={{ fontSize: '0.68rem' }}>
                                      {fechaCorta(c.ultimoMemoFecha)}{c.sinCambios ? ' · sin cambios' : ''}
                                    </span>
                                  </button>
                                ) : <span className="text-muted">—</span>}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="d-flex align-items-center gap-2 mb-2">
                  <label className="small fw-semibold" htmlFor="memo-emi-anno">Año</label>
                  <select id="memo-emi-anno" className="form-select form-select-sm" style={{ width: 110 }} value={annoEmitidos}
                          onChange={(e) => setAnnoEmitidos(Number(e.target.value))}>
                    {annos.map((a) => <option key={a} value={a}>{a}</option>)}
                  </select>
                  {cargandoEmitidos && <span className="small text-muted"><ButtonSpinner />Cargando…</span>}
                </div>
                {emitidos.length === 0 && !cargandoEmitidos ? (
                  <div className="text-muted small fst-italic py-3">No hay memorándums de {esMant ? 'mantenimiento' : 'alquiler'} emitidos en {annoEmitidos}.</div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-sm table-bordered align-middle mb-0" style={{ fontSize: '0.8rem' }}>
                      <thead className="table-light">
                        <tr>
                          <th>N°</th>
                          <th className="text-center">Fecha</th>
                          <th>Criterio</th>
                          <th className="text-center">Cartas</th>
                          <th className="text-end">Reclamado</th>
                          <th>Emitido por</th>
                          <th className="col-acciones text-center">Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {emitidos.map((e) => (
                          <tr key={e.id}>
                            <td className="fw-semibold">{e.numero}</td>
                            <td className="text-center">{fechaCorta(e.fecha)}</td>
                            <td className="small">{e.criterio}</td>
                            <td className="text-center">{e.cartas}</td>
                            <td className="text-end text-nowrap">
                              {e.totalSoles > 0 && <span className="me-2">S/ {fmt(e.totalSoles)}</span>}
                              {e.totalDolares > 0 && <span>US$ {fmt(e.totalDolares)}</span>}
                            </td>
                            <td className="small">{e.usuario || '—'}<div className="text-muted">{fechaCorta(e.fechaEmision)} {String(e.fechaEmision ?? '').slice(11, 16)}</div></td>
                            <td className="text-center">
                              <button type="button" className="btn btn-sm btn-outline-primary py-0" onClick={() => handleReimprimir(e.id)}>
                                <i className="bi bi-printer me-1" />Reimprimir
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>

          {confirmarRepetidas && (
            <div className="alert alert-warning border-0 rounded-0 mb-0 py-2 px-3 small">
              <i className="bi bi-exclamation-triangle me-1" />
              <strong>{confirmarRepetidas.length} carta(s) repiten un memorándum ya enviado</strong> por el mismo
              importe ({confirmarRepetidas.map((c) => `${c.nombre} · ${c.ultimoMemoNumero}`).join(' — ')}).
              Si el inquilino solo perdió el papel, reimprime el anterior desde «Emitidos»; si de verdad quieres
              reclamarle otra vez, emite uno nuevo.
              <div className="mt-2 d-flex gap-2">
                <BotonQueGraba className="btn btn-sm btn-warning" onClick={handleEmitir}>
                  Emitir uno nuevo igual
                </BotonQueGraba>
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setConfirmarRepetidas(null)}>
                  Cancelar
                </button>
              </div>
            </div>
          )}

          <div className="modal-footer py-2">
            {pestana === 'nuevo' && (
              <>
                <small className="text-muted me-auto">
                  La vista previa no gasta número. «Emitir e imprimir» lo reserva y guarda las cartas para reimprimirlas.
                </small>
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleImprimirBorrador}
                        disabled={!preview || cartasElegidas.length === 0}>
                  <i className="bi bi-eye me-1" />Ver cartas
                </button>
                <BotonQueGraba className="btn btn-sm btn-success" onClick={handleEmitir}
                        disabled={!preview || cartasElegidas.length === 0 || emitiendo}>
                  {emitiendo ? <><ButtonSpinner />Emitiendo…</> : <><i className="bi bi-printer me-1" />Emitir e imprimir</>}
                </BotonQueGraba>
              </>
            )}
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onClose}>Cerrar</button>
          </div>
        </div>
      </div>
      <VisorImpresion documento={visor} onCerrar={() => setVisor(null)} />
    </div>
  );
}
