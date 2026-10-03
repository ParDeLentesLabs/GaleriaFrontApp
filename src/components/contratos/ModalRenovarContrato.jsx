import { useEffect, useState } from 'react';
import { mantenimientoService } from '../../api/services';
import contratoDocumentoService, { descargarBlob } from '../../api/services/contratoDocumentoService';
import { formatNumber, esDolares, sumarMeses, toLocalISODate } from '../../utils/formatters';
import { ampliarPlazo, primerDiaLibre } from '../../utils/plazoContrato';
import { ButtonSpinner } from '../Spinner';

const fecha = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '—';
};

/** El padrón guarda «Soles» o «Dólares» (así lo graba Contratos); se respeta al cambiarla. */
const MONEDAS = [
  { valor: 'Soles', etiqueta: 'Soles (S/)' },
  { valor: 'Dólares', etiqueta: 'Dólares (US$)' },
];

/** Botones Word y PDF de un documento (el contrato nuevo o una adenda). */
function BotonesDescarga({ descargar, nombreArchivo, compacto = false }) {
  const [cargando, setCargando] = useState('');
  const [error, setError] = useState('');

  const bajar = async (tipo) => {
    setCargando(tipo);
    setError('');
    try {
      const resp = await descargar(tipo);
      descargarBlob(resp.data, `${nombreArchivo}.${tipo === 'word' ? 'docx' : 'pdf'}`);
    } catch {
      setError(`No se pudo descargar en ${tipo === 'word' ? 'Word' : 'PDF'}.`);
    } finally {
      setCargando('');
    }
  };

  const tam = compacto ? 'btn-sm py-0 px-2' : 'btn-sm';
  return (
    <div className={compacto ? 'text-nowrap' : ''}>
      <div className={`d-flex gap-2 ${compacto ? '' : 'justify-content-center'}`}>
        <button type="button" className={`btn ${tam} btn-outline-primary`} disabled={!!cargando} onClick={() => bajar('word')}>
          {cargando === 'word' ? <ButtonSpinner /> : <i className="bi bi-file-earmark-word me-1" />}Word
        </button>
        <button type="button" className={`btn ${tam} btn-outline-danger`} disabled={!!cargando} onClick={() => bajar('pdf')}>
          {cargando === 'pdf' ? <ButtonSpinner /> : <i className="bi bi-file-earmark-pdf me-1" />}PDF
        </button>
      </div>
      {error && <div className="text-danger small mt-1">{error}</div>}
    </div>
  );
}

/**
 * Ampliar o renovar un contrato. Antes de sumar meses se elige cómo:
 * - Ampliar este contrato con una adenda: mismo contrato y Reg; se suman meses desde su última cuota, se generan
 *   las cuotas de esos meses y se imprime la adenda de ampliación (aunque el contrato no haya terminado).
 * - Contrato nuevo a continuación (FoxPro RENOVAR): otro contrato con su Reg y su documento, que empieza cuando
 *   termina este. Si empieza después de hoy queda A FUTURO y este sigue vigente hasta entonces; si ya empezó,
 *   este pasa a VENCIDO (sigue activo para cobrarle lo que deba).
 *
 * @param {object} contrato - { id, tienda, reg, nombre, situacion, fechaInicio, fechaFin, meses, pagoMensual, moneda }
 * @param {Function} onRenovado - recibe la respuesta de la API ({ renovacion } o { ampliacion }, y message)
 */
export default function ModalRenovarContrato({ show, contrato, onClose, onRenovado }) {
  const [modo, setModo] = useState(null); // null: elegir · 'adenda' · 'renovar'
  const [inicio, setInicio] = useState('');
  const [meses, setMeses] = useState('');
  const [pago, setPago] = useState('');
  const [moneda, setMoneda] = useState('Soles');
  const [mesesAgregar, setMesesAgregar] = useState('');
  const [pagoAdenda, setPagoAdenda] = useState('');
  const [observacion, setObservacion] = useState('');
  const [adendas, setAdendas] = useState([]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [resultado, setResultado] = useState(null); // { tipo: 'adenda' | 'renovar', datos }

  useEffect(() => {
    if (!show || !contrato) return undefined;
    // El contrato nuevo empieza por omisión el primer día libre de este: el día siguiente a su última cuota.
    const libre = primerDiaLibre(contrato.fechaInicio, contrato.meses, contrato.fechaFin);
    const fin = libre || (contrato.fechaFin ? toLocalISODate(contrato.fechaFin) : toLocalISODate());
    const pagoActual = contrato.pagoMensual ? String(Number(contrato.pagoMensual)) : '';
    setModo(null);
    setInicio(fin);
    setMeses(String(Number(contrato.meses) || ''));
    setPago(pagoActual);
    setMoneda(esDolares(contrato.moneda) ? 'Dólares' : 'Soles');
    setMesesAgregar('');
    setPagoAdenda(pagoActual);
    setObservacion('');
    setError('');
    setResultado(null);
    setAdendas([]);

    let vigente = true;
    mantenimientoService.getAmpliaciones(contrato.id)
      .then((lista) => { if (vigente) setAdendas(Array.isArray(lista) ? lista : []); })
      .catch(() => { if (vigente) setAdendas([]); });
    return () => { vigente = false; };
  }, [show, contrato]);

  if (!show || !contrato) return null;

  const hoy = toLocalISODate();
  const situacion = String(contrato.situacion ?? '').toUpperCase();
  const ampliable = situacion === 'ACTUAL' || situacion === 'FUTURO';
  // Primer día libre: con fin «último día» (31/12) es el 01/01; con fin «mismo día» (15/01), el mismo fin.
  const libreDesde = primerDiaLibre(contrato.fechaInicio, contrato.meses, contrato.fechaFin);
  const simboloContrato = esDolares(contrato.moneda) ? 'US$' : 'S/';

  // Contrato nuevo a continuación
  const nMeses = Number(meses);
  const nPago = Number(pago);
  const finNuevo = inicio && Number.isInteger(nMeses) && nMeses > 0 ? sumarMeses(inicio, nMeses) : '';
  const simbolo = moneda === 'Dólares' ? 'US$' : 'S/';
  const monedaCambio = esDolares(moneda) !== esDolares(contrato.moneda);
  const antesDelFin = !!inicio && !!libreDesde && inicio < libreDesde;
  const renovarValido = !!inicio && !antesDelFin && Number.isInteger(nMeses) && nMeses >= 1 && nMeses <= 120 && nPago > 0;
  const aFuturo = !!inicio && inicio > hoy;

  // Ampliación con adenda
  const nAgregar = Number(mesesAgregar);
  const nPagoAdenda = Number(pagoAdenda);
  // Como el servidor: las cuotas nuevas empiezan el primer día libre y el fin conserva cómo estaba escrito.
  const plazoAdenda = Number.isInteger(nAgregar) && nAgregar > 0
    ? ampliarPlazo(contrato.fechaInicio, contrato.fechaFin, contrato.meses, nAgregar)
    : null;
  const finAmpliado = plazoAdenda?.finNuevo ?? '';
  const adendaValida = ampliable && !!libreDesde && Number.isInteger(nAgregar) && nAgregar >= 1 && nAgregar <= 120
    && nPagoAdenda > 0;

  const handleRenovar = async () => {
    if (!renovarValido || guardando) return;
    setGuardando(true);
    setError('');
    try {
      const resp = await mantenimientoService.renovarPadron(contrato.id, {
        numeroMeses: nMeses,
        pagoMensual: nPago,
        fechaInicio: inicio,
        ...(monedaCambio ? { moneda } : {}),
      });
      setResultado({ tipo: 'renovar', datos: resp });
      onRenovado?.(resp);
    } catch (e) {
      setError(e?.response?.data?.message || 'No se pudo registrar el contrato nuevo.');
    } finally {
      setGuardando(false);
    }
  };

  const handleAmpliar = async () => {
    if (!adendaValida || guardando) return;
    setGuardando(true);
    setError('');
    try {
      const resp = await mantenimientoService.ampliarPadron(contrato.id, {
        mesesAgregados: nAgregar,
        pagoMensual: nPagoAdenda,
        ...(observacion.trim() ? { observacion: observacion.trim() } : {}),
      });
      setResultado({ tipo: 'adenda', datos: resp });
      onRenovado?.(resp);
    } catch (e) {
      setError(e?.response?.data?.message || 'No se pudo ampliar el contrato.');
    } finally {
      setGuardando(false);
    }
  };

  const elegir = (m) => { setModo(m); setError(''); };

  const titulo = modo === 'adenda' ? 'AMPLIAR CONTRATO CON ADENDA'
    : modo === 'renovar' ? 'CONTRATO NUEVO A CONTINUACIÓN'
    : 'AMPLIAR O RENOVAR CONTRATO';

  const ren = resultado?.tipo === 'renovar' ? resultado.datos?.renovacion : null;
  const amp = resultado?.tipo === 'adenda' ? resultado.datos?.ampliacion : null;

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header bg-primary text-white py-2">
            <h5 className="modal-title fw-bold" style={{ fontSize: '0.95rem' }}>
              <i className={`bi ${modo === 'adenda' ? 'bi-file-earmark-plus' : 'bi-arrow-repeat'} me-2`} />{titulo}
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} disabled={guardando} aria-label="Cerrar" />
          </div>

          {!resultado ? (
            <>
              <div className="modal-body">
                <div className="border rounded p-2 mb-3 bg-light small">
                  <div className="fw-semibold">
                    {contrato.nombre}
                    {situacion === 'FUTURO' && <span className="badge bg-warning text-dark ms-2">A FUTURO</span>}
                  </div>
                  <div className="text-muted">
                    Tienda <strong>{contrato.tienda}</strong> · Reg {contrato.reg ?? '—'} · {fecha(contrato.fechaInicio)} – {fecha(contrato.fechaFin)}
                    {' · '}{contrato.meses} mes(es) de {simboloContrato} {formatNumber(contrato.pagoMensual)}
                  </div>
                </div>

                {modo === null && (
                  <>
                    <div className="small fw-semibold mb-2">¿Cómo se suman los meses?</div>
                    <div className="list-group">
                      <button type="button" className="list-group-item list-group-item-action py-2"
                              onClick={() => elegir('adenda')} disabled={!ampliable}>
                        <div className="fw-semibold text-primary">
                          <i className="bi bi-file-earmark-plus me-2" />Ampliar este contrato (adenda)
                        </div>
                        <div className="small text-body-secondary">
                          Mismo contrato y mismo Reg: se suman meses a partir del {fecha(libreDesde)}, se generan sus cuotas y
                          se imprime la adenda de ampliación para firmarla. Sirve aunque el contrato no haya terminado.
                        </div>
                        {!ampliable && (
                          <div className="small text-danger mt-1">Solo se amplía un contrato vigente o a futuro.</div>
                        )}
                      </button>
                      <button type="button" className="list-group-item list-group-item-action py-2" onClick={() => elegir('renovar')}>
                        <div className="fw-semibold text-primary">
                          <i className="bi bi-arrow-repeat me-2" />Contrato nuevo a continuación
                        </div>
                        <div className="small text-body-secondary">
                          Otro contrato con su propio Reg y su propio documento, que empieza cuando termina este. Si empieza
                          después de hoy queda A FUTURO y este sigue vigente hasta entonces.
                        </div>
                      </button>
                    </div>

                    {adendas.length > 0 && (
                      <div className="mt-3">
                        <div className="small fw-semibold mb-1">Adendas de este contrato</div>
                        <ul className="list-group list-group-flush small">
                          {adendas.map((a) => (
                            <li key={a.ampliacionId} className="list-group-item px-0 d-flex justify-content-between align-items-center gap-2">
                              <span>
                                Nº {a.numero}: +{a.mesesAgregados} mes(es), del {fecha(a.fechaFinAnterior)} al {fecha(a.fechaFinNueva)}
                              </span>
                              <BotonesDescarga
                                compacto
                                nombreArchivo={`adenda_${contrato.tienda}_${a.numero}`}
                                descargar={(tipo) => (tipo === 'word'
                                  ? contratoDocumentoService.descargarAdendaWord(contrato.id, a.ampliacionId)
                                  : contratoDocumentoService.descargarAdendaPdf(contrato.id, a.ampliacionId))}
                              />
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                )}

                {modo === 'adenda' && (
                  <>
                    <div className="row g-2">
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1" htmlFor="amp-meses">Meses que se agregan</label>
                        <input id="amp-meses" type="number" min="1" max="120" step="1" className="form-control form-control-sm"
                               value={mesesAgregar} onChange={(e) => setMesesAgregar(e.target.value)} autoFocus />
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1" htmlFor="amp-pago">Pago mensual de esos meses</label>
                        <div className="input-group input-group-sm">
                          <span className="input-group-text">{simboloContrato}</span>
                          <input id="amp-pago" type="number" min="0.01" step="0.01" className="form-control"
                                 value={pagoAdenda} onChange={(e) => setPagoAdenda(e.target.value)} />
                        </div>
                      </div>
                      <div className="col-12">
                        <label className="form-label small fw-semibold mb-1" htmlFor="amp-obs">Observación (opcional)</label>
                        <textarea id="amp-obs" rows={2} maxLength={400} className="form-control form-control-sm"
                                  value={observacion} onChange={(e) => setObservacion(e.target.value)} />
                      </div>
                    </div>

                    {adendaValida && (
                      <div className="alert alert-info py-2 small mt-3 mb-0">
                        <div>
                          El contrato pasa a terminar el <strong>{fecha(finAmpliado)}</strong>
                          {' '}({(Number(contrato.meses) || 0) + nAgregar} meses en total).
                        </div>
                        <div className="mt-1">
                          Se generan {nAgregar} cuota(s) de <strong>{simboloContrato} {formatNumber(nPagoAdenda)}</strong>
                          {' '}desde el {fecha(plazoAdenda?.inicioCuotas)} (total {simboloContrato} {formatNumber(nAgregar * nPagoAdenda)})
                          {' '}y queda la adenda Nº {adendas.length + 1} para imprimir.
                        </div>
                      </div>
                    )}
                    {!adendaValida && (
                      <div className="text-danger small mt-2">
                        {libreDesde ? 'Indique de 1 a 120 meses y el pago mensual.' : 'El contrato no tiene fecha de fin: corríjala antes de ampliarlo.'}
                      </div>
                    )}
                  </>
                )}

                {modo === 'renovar' && (
                  <>
                    <div className="row g-2">
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1" htmlFor="ren-inicio">Inicio del contrato nuevo</label>
                        <input id="ren-inicio" type="date" className="form-control form-control-sm" value={inicio}
                               min={libreDesde || undefined} onChange={(e) => setInicio(e.target.value)} />
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1" htmlFor="ren-meses">Plazo (meses)</label>
                        <input id="ren-meses" type="number" min="1" max="120" step="1" className="form-control form-control-sm"
                               value={meses} onChange={(e) => setMeses(e.target.value)} />
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1" htmlFor="ren-pago">Pago mensual</label>
                        <div className="input-group input-group-sm">
                          <span className="input-group-text">{simbolo}</span>
                          <input id="ren-pago" type="number" min="0.01" step="0.01" className="form-control"
                                 value={pago} onChange={(e) => setPago(e.target.value)} />
                        </div>
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1" htmlFor="ren-moneda">Moneda</label>
                        <select id="ren-moneda" className="form-select form-select-sm" value={moneda} onChange={(e) => setMoneda(e.target.value)}>
                          {MONEDAS.map((m) => <option key={m.valor} value={m.valor}>{m.etiqueta}</option>)}
                        </select>
                      </div>
                    </div>

                    {antesDelFin && (
                      <div className="text-danger small mt-2">
                        El contrato nuevo tiene que empezar el {fecha(libreDesde)} o después: hasta entonces rige este contrato.
                        Para sumar meses a este contrato use «Ampliar este contrato».
                      </div>
                    )}
                    {renovarValido && (
                      <div className="alert alert-info py-2 small mt-3 mb-0">
                        <div>
                          Contrato nuevo del <strong>{fecha(inicio)}</strong> al <strong>{fecha(finNuevo)}</strong>:
                          {' '}{nMeses} cuota(s) de <strong>{simbolo} {formatNumber(nPago)}</strong>
                          {' '}(total {simbolo} {formatNumber(nMeses * nPago)}).
                        </div>
                        <div className="mt-1">
                          {aFuturo ? (
                            <>
                              Queda <strong>A FUTURO</strong>: empieza el {fecha(inicio)}; hasta entonces sigue vigente el
                              {' '}Reg {contrato.reg ?? 'actual'} y ese día el nuevo pasa solo a <strong>ACTUAL</strong>.
                            </>
                          ) : (
                            <>
                              El contrato nuevo queda <strong>ACTUAL</strong> y el Reg {contrato.reg ?? 'actual'} pasa a
                              {' '}<strong>VENCIDO</strong>; lo que deba se le sigue cobrando.
                            </>
                          )}
                        </div>
                      </div>
                    )}
                    {!renovarValido && !antesDelFin && (
                      <div className="text-danger small mt-2">Indique la fecha de inicio, un plazo de 1 a 120 meses y el pago mensual.</div>
                    )}
                  </>
                )}

                {error && <div className="alert alert-danger py-2 small mt-3 mb-0">{error}</div>}
              </div>

              <div className="modal-footer py-2">
                {modo !== null && (
                  <button type="button" className="btn btn-sm btn-link me-auto" onClick={() => elegir(null)} disabled={guardando}>
                    <i className="bi bi-arrow-left me-1" />Elegir otra opción
                  </button>
                )}
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onClose} disabled={guardando}>Cancelar</button>
                {modo === 'adenda' && (
                  <button type="button" className="btn btn-sm btn-primary" onClick={handleAmpliar} disabled={!adendaValida || guardando}>
                    {guardando ? <><ButtonSpinner />Ampliando…</> : <><i className="bi bi-file-earmark-plus me-1" />Ampliar con adenda</>}
                  </button>
                )}
                {modo === 'renovar' && (
                  <button type="button" className="btn btn-sm btn-primary" onClick={handleRenovar} disabled={!renovarValido || guardando}>
                    {guardando ? <><ButtonSpinner />Registrando…</> : <><i className="bi bi-arrow-repeat me-1" />Registrar contrato nuevo</>}
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="modal-body">
                {amp && (
                  <>
                    <div className="text-center mb-3">
                      <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '2.2rem' }} />
                      <div className="fw-bold mt-1">ADENDA Nº {amp.numero} REGISTRADA</div>
                    </div>
                    <div className="small">
                      <div>
                        Tienda <strong>{amp.tienda || contrato.tienda}</strong> · Reg {amp.reg ?? contrato.reg ?? '—'} · ahora termina el
                        {' '}<strong>{fecha(amp.fechaFinNueva)}</strong> ({amp.numeroMesesTotal} meses en total)
                      </div>
                      <div className="mt-2">
                        {amp.cuotasGeneradas > 0
                          ? <span className="text-success"><i className="bi bi-list-check me-1" />Se generaron {amp.cuotasGeneradas} cuota(s) por cobrar.</span>
                          : amp.cuotasOmitidas > 0
                            ? null
                            : <span className="text-warning"><i className="bi bi-exclamation-triangle me-1" />No se generaron cuotas.</span>}
                        {amp.cuotasOmitidas > 0 && (
                          <div className="text-warning-emphasis">
                            <i className="bi bi-info-circle me-1" />
                            {amp.cuotasOmitidas} cuota(s) de esos meses ya existían en este contrato: no se duplicaron.
                            Revíselas en Deuda de Alquiler si su importe tiene que cambiar.
                          </div>
                        )}
                      </div>
                      {amp.aviso && <div className="alert alert-warning py-2 mt-2 mb-0">{amp.aviso}</div>}
                    </div>
                    <div className="border-top mt-3 pt-3 text-center">
                      <div className="small fw-semibold mb-2">Descargue la adenda para imprimirla y firmarla</div>
                      <BotonesDescarga
                        nombreArchivo={`adenda_${amp.tienda || contrato.tienda}_${amp.numero}`}
                        descargar={(tipo) => (tipo === 'word'
                          ? contratoDocumentoService.descargarAdendaWord(amp.padronId, amp.ampliacionId)
                          : contratoDocumentoService.descargarAdendaPdf(amp.padronId, amp.ampliacionId))}
                      />
                    </div>
                  </>
                )}

                {ren && (
                  <>
                    <div className="text-center mb-3">
                      <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '2.2rem' }} />
                      <div className="fw-bold mt-1">EL REGISTRO GENERADO ES {ren.reg ?? '—'}</div>
                    </div>
                    <div className="small">
                      <div>Tienda <strong>{ren.tienda || contrato.tienda}</strong> · del {fecha(ren.fechaInicio)} al {fecha(ren.fechaFin)}</div>
                      <div>{ren.numeroMeses} mes(es) de {esDolares(ren.moneda) ? 'US$' : 'S/'} {formatNumber(ren.pagoMensual)}</div>
                      <div className="mt-2">
                        {ren.cuotasGeneradas > 0
                          ? <span className="text-success"><i className="bi bi-list-check me-1" />Se generaron {ren.cuotasGeneradas} cuota(s) por cobrar.</span>
                          : <span className="text-warning"><i className="bi bi-exclamation-triangle me-1" />No se generaron cuotas.</span>}
                      </div>
                      <div className="text-muted mt-1">
                        {String(ren.situacion ?? '').toUpperCase() === 'FUTURO'
                          ? `Queda A FUTURO: empieza el ${fecha(ren.fechaInicio)} y hasta entonces sigue vigente el Reg ${ren.regAnterior ?? contrato.reg}.`
                          : `El contrato anterior (Reg ${ren.regAnterior ?? contrato.reg}) quedó VENCIDO.`}
                      </div>
                      {ren.aviso && <div className="alert alert-warning py-2 mt-2 mb-0">{ren.aviso}</div>}
                    </div>
                    <div className="border-top mt-3 pt-3 text-center">
                      <div className="small fw-semibold mb-2">Descargue el contrato nuevo para imprimirlo y firmarlo</div>
                      <BotonesDescarga
                        nombreArchivo={`contrato_${ren.tienda || contrato.tienda}_${ren.reg ?? ren.padronId}`}
                        descargar={(tipo) => (tipo === 'word'
                          ? contratoDocumentoService.descargarWord(ren.padronId)
                          : contratoDocumentoService.descargarPdf(ren.padronId))}
                      />
                    </div>
                  </>
                )}
              </div>
              <div className="modal-footer py-2">
                <button type="button" className="btn btn-sm btn-primary" onClick={onClose}>Aceptar</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
