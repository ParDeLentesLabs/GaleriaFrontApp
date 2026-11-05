import { useCallback, useEffect, useRef, useState } from 'react';
import contratoDocumentoService, { descargarBlob, mensajeDeError } from '../../../../api/services/contratoDocumentoService';
import mantenimientoService from '../../../../api/services/mantenimientoService';
import { useToast } from '../../../../context/ToastContext';
import useAuth from '../../../../hooks/useAuth';
import { esAdministrador, esSoloConsulta, MOTIVO_SOLO_CONSULTA } from '../../../../utils/roleUtils';

const MOTIVO_QUITAR = 'Quitar un contrato firmado lo hace la administración: el administrador de la galería o el SuperAdmin.';
const ACEPTA = '.pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp';

function fechaHora(iso) {
  if (!iso) return '—';
  const [f, h = ''] = String(iso).split('T');
  const [a, m, d] = f.split('-');
  return `${d}/${m}/${a}${h ? ` ${h.slice(0, 5)}` : ''}`;
}

function fecha(iso) {
  if (!iso) return '—';
  const [a, m, d] = String(iso).split('T')[0].split('-');
  return `${d}/${m}/${a}`;
}

function peso(bytes) {
  if (bytes == null) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const esPdf = (a) => a.contentType === 'application/pdf';
const deQue = (a) => (a.ampliacionId ? `Adenda ${a.numeroAdenda ?? ''}`.trim() : 'Contrato');

/**
 * Documentos del contrato: el que genera el sistema (Word / PDF, con la versión de la plantilla que tiene fijada) y el
 * firmado a mano y escaneado, que se sube aquí. Se abre desde la lista de contratos y al terminar de registrar uno.
 */
export default function ModalDescargaContrato({ padronId, nombre, onClose, titulo, onCambio }) {
  const { notify } = useToast();
  const { user } = useAuth();
  const soloConsulta = esSoloConsulta(user);
  const puedeQuitar = esAdministrador(user) && !soloConsulta;

  const [loadingWord, setLoadingWord] = useState(false);
  const [loadingPdf,  setLoadingPdf]  = useState(false);
  const [docs, setDocs] = useState(null);
  const [errorDocs, setErrorDocs] = useState('');
  const [adendas, setAdendas] = useState([]);

  const [archivo, setArchivo] = useState(null);
  const [ampliacionId, setAmpliacionId] = useState('');
  const [nota, setNota] = useState('');
  const [progreso, setProgreso] = useState(null);
  const [errorSubir, setErrorSubir] = useState('');
  const inputRef = useRef(null);

  const [vista, setVista] = useState(null);        // { id, url, tipo, nombre }
  const [abriendo, setAbriendo] = useState(null);  // id del archivo que se está trayendo
  const [quitando, setQuitando] = useState(null);  // { id, motivo, enviando, error }
  const [verQuitados, setVerQuitados] = useState(false);
  const urlVista = useRef(null);

  const cargar = useCallback(async () => {
    setErrorDocs('');
    try {
      setDocs(await contratoDocumentoService.documentos(padronId));
    } catch (e) {
      setErrorDocs(await mensajeDeError(e, 'No se pudieron leer los documentos del contrato.'));
    }
  }, [padronId]);

  useEffect(() => { cargar(); }, [cargar]);

  useEffect(() => {
    let vivo = true;
    mantenimientoService.getAmpliaciones(padronId)
      .then(lista => { if (vivo) setAdendas(Array.isArray(lista) ? lista : []); })
      .catch(() => { if (vivo) setAdendas([]); });
    return () => { vivo = false; };
  }, [padronId]);

  // La vista previa usa una URL del navegador que hay que soltar al cambiarla o al cerrar.
  useEffect(() => () => { if (urlVista.current) URL.revokeObjectURL(urlVista.current); }, []);

  const descargar = async (tipo) => {
    const setLoading = tipo === 'word' ? setLoadingWord : setLoadingPdf;
    setLoading(true);
    try {
      const resp = tipo === 'word'
        ? await contratoDocumentoService.descargarWord(padronId)
        : await contratoDocumentoService.descargarPdf(padronId);
      descargarBlob(resp.data, `contrato_${padronId}.${tipo === 'word' ? 'docx' : 'pdf'}`);
      notify(`Contrato descargado en ${tipo.toUpperCase()}.`, 'success');
      // Un contrato de antes de las versiones queda con la vigente al bajarlo por primera vez.
      if (docs && docs.plantillaVersion == null) cargar();
    } catch (e) {
      notify(await mensajeDeError(e, `Error al descargar el contrato en ${tipo.toUpperCase()}.`), 'danger');
    } finally {
      setLoading(false);
    }
  };

  const traer = async (a) => {
    setAbriendo(a.id);
    try {
      const resp = await contratoDocumentoService.archivoFirmado(padronId, a.id);
      return new Blob([resp.data], { type: a.contentType });
    } catch (e) {
      notify(await mensajeDeError(e, 'No se pudo abrir el archivo.'), 'danger');
      return null;
    } finally {
      setAbriendo(null);
    }
  };

  const ver = async (a) => {
    if (vista?.id === a.id) { cerrarVista(); return; }
    const blob = await traer(a);
    if (!blob) return;
    if (urlVista.current) URL.revokeObjectURL(urlVista.current);
    urlVista.current = URL.createObjectURL(blob);
    setVista({ id: a.id, url: urlVista.current, tipo: a.contentType, nombre: a.nombreOriginal });
  };

  const cerrarVista = () => {
    if (urlVista.current) URL.revokeObjectURL(urlVista.current);
    urlVista.current = null;
    setVista(null);
  };

  const bajar = async (a) => {
    const blob = await traer(a);
    if (blob) descargarBlob(blob, a.nombreOriginal);
  };

  const elegir = (e) => {
    const f = e.target.files?.[0] ?? null;
    setErrorSubir('');
    if (f && docs && f.size > docs.tamanioMaximoMB * 1024 * 1024) {
      setErrorSubir(`El archivo pesa ${peso(f.size)}: el máximo es ${docs.tamanioMaximoMB} MB. Escanéelo con menos resolución o en blanco y negro.`);
      setArchivo(null);
      e.target.value = '';
      return;
    }
    setArchivo(f);
  };

  const subir = async () => {
    if (!archivo) { setErrorSubir('Elija el archivo del contrato firmado.'); return; }
    setErrorSubir('');
    setProgreso(0);
    try {
      await contratoDocumentoService.subirFirmado(
        padronId, archivo,
        { ampliacionId: ampliacionId ? Number(ampliacionId) : undefined, observacion: nota.trim() || undefined },
        setProgreso);
      notify(ampliacionId ? 'Adenda firmada guardada.' : 'Contrato firmado guardado.', 'success');
      setArchivo(null);
      setNota('');
      setAmpliacionId('');
      if (inputRef.current) inputRef.current.value = '';
      await cargar();
      onCambio?.();
    } catch (e) {
      setErrorSubir(await mensajeDeError(e, 'No se pudo subir el archivo.'));
    } finally {
      setProgreso(null);
    }
  };

  const confirmarQuitar = async () => {
    const motivo = (quitando?.motivo ?? '').trim();
    if (motivo.length < 5) {
      setQuitando(q => ({ ...q, error: 'Escriba por qué se quita (al menos 5 caracteres): queda registrado.' }));
      return;
    }
    setQuitando(q => ({ ...q, enviando: true, error: '' }));
    try {
      await contratoDocumentoService.quitarFirmado(padronId, quitando.id, motivo);
      if (vista?.id === quitando.id) cerrarVista();
      setQuitando(null);
      notify('Archivo quitado. Queda en «Quitados», con el motivo.', 'success');
      await cargar();
      onCambio?.();
    } catch (e) {
      const msg = await mensajeDeError(e, 'No se pudo quitar el archivo.');
      setQuitando(q => ({ ...q, enviando: false, error: msg }));
    }
  };

  const icono = titulo ? 'bi-file-earmark-text' : 'bi-check-circle-fill';
  const colorIcono = titulo ? 'text-primary' : 'text-success';
  const firmados = docs?.firmados ?? [];
  const quitados = docs?.quitados ?? [];
  const lleno = docs && firmados.length >= docs.maximoArchivos;

  const filaArchivo = (a, quitado) => (
    <li key={a.id} className="list-group-item px-2 py-2">
      <div className="d-flex align-items-start gap-2">
        <i className={`bi ${esPdf(a) ? 'bi-file-earmark-pdf text-danger' : 'bi-file-earmark-image text-primary'} fs-5`} aria-hidden="true" />
        <div className="flex-grow-1 text-start" style={{ minWidth: 0 }}>
          <div className="small fw-semibold text-break">
            <span className={`badge ${a.ampliacionId ? 'text-bg-info' : 'text-bg-secondary'} me-1`}>{deQue(a)}</span>
            {a.nombreOriginal}
          </div>
          <div className="text-muted" style={{ fontSize: '0.75rem' }}>
            {peso(a.tamanioBytes)} · subido el {fechaHora(a.fechaRegistro)}{a.usuario ? ` por ${a.usuario}` : ''}
          </div>
          {a.observacion && <div className="text-muted fst-italic" style={{ fontSize: '0.75rem' }}>{a.observacion}</div>}
          {quitado && (
            <div className="text-danger" style={{ fontSize: '0.75rem' }}>
              Quitado el {fechaHora(a.quitadoEl)}{a.quitadoPor ? ` por ${a.quitadoPor}` : ''}: {a.motivoQuitado}
            </div>
          )}
        </div>
        <div className="d-flex gap-1 flex-shrink-0">
          <button type="button" className={`btn btn-sm py-0 px-2 ${vista?.id === a.id ? 'btn-secondary' : 'btn-outline-secondary'}`}
            onClick={() => ver(a)} disabled={abriendo === a.id} title={vista?.id === a.id ? 'Cerrar la vista' : 'Ver aquí'}>
            {abriendo === a.id ? <span className="spinner-border spinner-border-sm" /> : <i className={`bi ${vista?.id === a.id ? 'bi-eye-slash' : 'bi-eye'}`} />}
            <span className="ms-1">{vista?.id === a.id ? 'Cerrar' : 'Ver'}</span>
          </button>
          <button type="button" className="btn btn-sm btn-outline-secondary py-0 px-2" onClick={() => bajar(a)}
            disabled={abriendo === a.id} title="Bajar el archivo" aria-label={`Bajar ${a.nombreOriginal}`}>
            <i className="bi bi-download" />
          </button>
          {!quitado && (
            <button type="button" className="btn btn-sm btn-outline-danger py-0 px-2"
              onClick={() => setQuitando({ id: a.id, motivo: '', enviando: false, error: '' })}
              disabled={!puedeQuitar} title={puedeQuitar ? 'Quitar (subido por error, ilegible…)' : (soloConsulta ? MOTIVO_SOLO_CONSULTA : MOTIVO_QUITAR)}
              aria-label={`Quitar ${a.nombreOriginal}`}>
              <i className="bi bi-trash" />
            </button>
          )}
        </div>
      </div>
      {quitando?.id === a.id && (
        <div className="mt-2 p-2 border border-danger-subtle rounded bg-danger-subtle bg-opacity-25 text-start">
          <label htmlFor={`motivo-quitar-${a.id}`} className="form-label small mb-1">
            ¿Por qué se quita? <span className="text-muted">(el archivo no se borra: queda en «Quitados» con el motivo)</span>
          </label>
          <textarea id={`motivo-quitar-${a.id}`} className="form-control form-control-sm" rows={2} maxLength={400}
            value={quitando.motivo} onChange={e => setQuitando(q => ({ ...q, motivo: e.target.value }))}
            placeholder="Ej.: se subió el de otra tienda; el escaneo salió ilegible" />
          {quitando.error && <div className="text-danger small mt-1">{quitando.error}</div>}
          <div className="d-flex justify-content-end gap-2 mt-2">
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setQuitando(null)} disabled={quitando.enviando}>Cancelar</button>
            <button type="button" className="btn btn-sm btn-danger" onClick={confirmarQuitar} disabled={quitando.enviando}>
              {quitando.enviando && <span className="spinner-border spinner-border-sm me-1" />}Quitar
            </button>
          </div>
        </div>
      )}
      {vista?.id === a.id && (
        <div className="mt-2 border rounded bg-body-tertiary">
          {vista.tipo === 'application/pdf'
            ? <iframe src={vista.url} title={`Vista de ${vista.nombre}`} style={{ width: '100%', height: '60vh', border: 0 }} />
            : <img src={vista.url} alt={`Vista de ${vista.nombre}`} className="img-fluid d-block mx-auto" style={{ maxHeight: '60vh' }} />}
        </div>
      )}
    </li>
  );

  return (
    <div
      className="modal show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg"
        onClick={e => e.stopPropagation()}
      >
        <div className="modal-content">
          <div className="modal-header border-0 pb-0 justify-content-end">
            <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar" />
          </div>

          <div className="modal-body pt-0 px-4">
            <div className="text-center">
              <i className={`bi ${icono} ${colorIcono}`} style={{ fontSize: 40 }} />
              <h5 className="fw-bold mt-2 mb-1">
                {titulo ?? 'Contrato creado exitosamente'}
              </h5>
              {nombre && (
                <p className="text-muted small mb-3">
                  A nombre de: <strong>{nombre}</strong>
                </p>
              )}
            </div>

            {/* ── El que genera el sistema ── */}
            <section className="border rounded p-3 mb-3">
              <h6 className="fw-semibold mb-2"><i className="bi bi-printer me-1" />Contrato para imprimir</h6>
              <div className="d-flex gap-2 flex-wrap mb-2">
                <button
                  className="btn btn-primary btn-sm d-flex align-items-center gap-2"
                  onClick={() => descargar('word')}
                  disabled={loadingWord || loadingPdf}
                >
                  {loadingWord
                    ? <span className="spinner-border spinner-border-sm" />
                    : <i className="bi bi-file-earmark-word" />}
                  Word
                </button>
                <button
                  className="btn btn-danger btn-sm d-flex align-items-center gap-2"
                  onClick={() => descargar('pdf')}
                  disabled={loadingWord || loadingPdf}
                >
                  {loadingPdf
                    ? <span className="spinner-border spinner-border-sm" />
                    : <i className="bi bi-file-earmark-pdf" />}
                  PDF
                </button>
              </div>
              {docs && (docs.plantillaVersion != null ? (
                <div className="small text-muted">
                  <i className="bi bi-bookmark-check me-1" />
                  Se imprime con la <strong>plantilla versión {docs.plantillaVersion}</strong> (del {fecha(docs.plantillaFecha)}).
                  {docs.versionVigente != null && docs.versionVigente > docs.plantillaVersion && (
                    <> La plantilla de hoy es la versión {docs.versionVigente}: este contrato sigue con la suya, la que regía cuando se registró.</>
                  )}
                </div>
              ) : (
                <div className="small text-muted">
                  <i className="bi bi-bookmark me-1" />
                  Este contrato es de antes de las versiones de la plantilla: al bajarlo queda con la
                  {docs.versionVigente != null ? ` versión ${docs.versionVigente}` : ' plantilla'} de hoy y ya no cambia.
                </div>
              ))}
              {!titulo && (
                <p className="text-muted small mb-0 mt-1">Puedes descargarlo ahora o más adelante desde la lista.</p>
              )}
            </section>

            {/* ── El firmado y escaneado ── */}
            <section className="border rounded p-3">
              <h6 className="fw-semibold mb-1"><i className="bi bi-pen me-1" />Contrato firmado (escaneado)</h6>
              <p className="small text-muted mb-2">
                Cuando el contrato se firma a mano, escanéelo o tómele fotos y súbalo aquí. Las adendas firmadas también.
              </p>

              {errorDocs && <div className="alert alert-warning py-2 small">{errorDocs}</div>}
              {!docs && !errorDocs && <div className="small text-muted"><span className="spinner-border spinner-border-sm me-1" />Cargando…</div>}

              {docs && (firmados.length === 0 ? (
                <div className="alert alert-light border small py-2 mb-2">
                  <i className="bi bi-exclamation-circle me-1 text-warning" />Todavía no se subió el contrato firmado.
                </div>
              ) : (
                <ul className="list-group mb-2">{firmados.map(a => filaArchivo(a, false))}</ul>
              ))}

              {docs && !soloConsulta && (
                <div className="bg-body-tertiary rounded p-2">
                  <div className="row g-2 align-items-end">
                    <div className={adendas.length > 0 ? 'col-md-6' : 'col-md-12'}>
                      <label htmlFor="firmado-archivo" className="form-label small mb-1">Archivo</label>
                      <input id="firmado-archivo" ref={inputRef} type="file" accept={ACEPTA}
                        className="form-control form-control-sm" onChange={elegir} disabled={progreso != null || lleno} />
                    </div>
                    {adendas.length > 0 && (
                      <div className="col-md-6">
                        <label htmlFor="firmado-de" className="form-label small mb-1">Es de</label>
                        <select id="firmado-de" className="form-select form-select-sm" value={ampliacionId}
                          onChange={e => setAmpliacionId(e.target.value)} disabled={progreso != null}>
                          <option value="">El contrato</option>
                          {adendas.map(ad => (
                            <option key={ad.ampliacionId} value={ad.ampliacionId}>
                              Adenda {ad.numero} (hasta el {fecha(ad.fechaFinNueva)})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div className="col-12">
                      <label htmlFor="firmado-nota" className="form-label small mb-1">Nota <span className="text-muted">(opcional)</span></label>
                      <input id="firmado-nota" type="text" className="form-control form-control-sm" maxLength={200}
                        value={nota} onChange={e => setNota(e.target.value)} disabled={progreso != null}
                        placeholder="Ej.: hojas 1 a 4; firmado el 05/11/2026" />
                    </div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between gap-2 mt-2 flex-wrap">
                    <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                      PDF o fotos (JPG, PNG, WEBP), hasta {docs.tamanioMaximoMB} MB cada uno.
                      {lleno && <span className="text-danger"> Ya tiene {docs.maximoArchivos} archivos: quite los que sobran.</span>}
                    </span>
                    <button type="button" className="btn btn-success btn-sm" onClick={subir} disabled={!archivo || progreso != null}>
                      {progreso != null
                        ? <><span className="spinner-border spinner-border-sm me-1" />Subiendo {progreso}%</>
                        : <><i className="bi bi-upload me-1" />Subir</>}
                    </button>
                  </div>
                  {errorSubir && <div className="text-danger small mt-1" role="alert">{errorSubir}</div>}
                </div>
              )}
              {docs && soloConsulta && firmados.length === 0 && (
                <p className="small text-muted mb-0">{MOTIVO_SOLO_CONSULTA}</p>
              )}

              {quitados.length > 0 && (
                <div className="mt-2">
                  <button type="button" className="btn btn-link btn-sm p-0 text-decoration-none" onClick={() => setVerQuitados(v => !v)}
                    aria-expanded={verQuitados}>
                    <i className={`bi ${verQuitados ? 'bi-chevron-down' : 'bi-chevron-right'} me-1`} />
                    Quitados ({quitados.length})
                  </button>
                  {verQuitados && <ul className="list-group mt-1">{quitados.map(a => filaArchivo(a, true))}</ul>}
                </div>
              )}
            </section>
          </div>

          <div className="modal-footer border-0 pt-2 justify-content-center">
            <button className="btn btn-secondary btn-sm" onClick={onClose}>
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
