import { useState, useEffect, useCallback, useMemo, useRef, useLayoutEffect } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import ModalAyuda from '../../../components/ModalAyuda';
import { AYUDA } from '../../../data/ayudaContent';
import { useToast } from '../../../context/ToastContext';
import contratoDocumentoService, { mensajeDeError } from '../../../api/services/contratoDocumentoService';
import { ButtonSpinner } from '../../../components/Spinner';
import useAuth from '../../../hooks/useAuth';
import { esSoloConsulta, MOTIVO_SOLO_CONSULTA } from '../../../utils/roleUtils';
import { MARCADORES, problemasDeMarcadores, sugerir, ordinal, numeracionCorrelativa } from './marcadores';
import { equipoNombre, guardarEquipoNombre, navegadorCorto } from '../../../utils/equipo';

const breadcrumb = [
  { label: 'Mantenimiento', path: '/mantenimiento' },
  { label: 'Plantilla de Contrato', path: '/mantenimiento/plantilla-contrato' },
];

const AVISO_SALIR = 'Hay cambios en la plantilla que no se guardaron. ¿Salir igual? (quedan como borrador en este equipo)';

/** Fecha y hora de Lima tal como las manda la API («2026-11-05T10:30:00»). */
function fechaHora(iso) {
  if (!iso) return '—';
  const [f, h = ''] = String(iso).split('T');
  const [a, m, d] = f.split('-');
  return `${d}/${m}/${a}${h ? ` ${h.slice(0, 5)}` : ''}`;
}

/** La hora de este equipo como «2026-11-05T13:50:00» (toISOString da la de Greenwich). */
const ahoraLocal = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
};

const mismaPlantilla = (a, b) => JSON.stringify((a || []).map((c) => [c.numero, c.cuerpo]))
  === JSON.stringify((b || []).map((c) => [c.numero, c.cuerpo]));

let siguienteId = 1;
const conId = (lista) => (lista || []).map((c) => ({ ...c, _id: siguienteId++ }));
const sinId = (lista) => lista.map(({ numero, cuerpo }) => ({ numero: (numero || '').trim(), cuerpo }));

/** Borrador local: si se sale sin guardar (o se cierra la pestaña) no se pierde lo escrito. */
const claveBorrador = (galeriaId) => `plantillaContrato.borrador.${galeriaId ?? 'x'}`;
function leerBorrador(clave) {
  try { return JSON.parse(localStorage.getItem(clave) || 'null'); } catch { return null; }
}
function guardarBorrador(clave, valor) {
  try {
    if (valor) localStorage.setItem(clave, JSON.stringify(valor));
    else localStorage.removeItem(clave);
  } catch { /* sin almacenamiento el borrador no se guarda: el aviso al salir sigue */ }
}

/** El texto de una versión anterior, solo para leerlo: las versiones no se editan. */
function ModalVersion({ detalle, onClose, onUsar, puedeUsar }) {
  if (!detalle) return null;
  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={onClose}>
      <div className="modal-dialog modal-lg modal-dialog-scrollable modal-dialog-centered" onClick={e => e.stopPropagation()}>
        <div className="modal-content">
          <div className="modal-header py-2">
            <h6 className="modal-title fw-semibold">
              Plantilla versión {detalle.version}
              <span className="text-muted fw-normal small ms-2">
                del {fechaHora(detalle.fechaRegistro)}{detalle.usuario ? ` · ${detalle.usuario}` : ''}
              </span>
            </h6>
            <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar" />
          </div>
          <div className="modal-body">
            <Autoria a={detalle.autoria} usuario={detalle.usuario} completa />
            <p className="small text-muted">Solo lectura: los contratos que la tienen se siguen imprimiendo con este texto.</p>
            {detalle.clausulas.map(c => (
              <div key={c.numero} className="mb-3">
                <div className="fw-semibold text-primary small">{c.numero}</div>
                <div className="small" style={{ whiteSpace: 'pre-wrap' }}>{c.cuerpo}</div>
              </div>
            ))}
          </div>
          <div className="modal-footer py-2">
            {puedeUsar && (
              <button type="button" className="btn btn-outline-primary btn-sm me-auto" onClick={() => onUsar(detalle)}
                title="Copia este texto al editor; se guarda como versión nueva solo si después pulsa Guardar.">
                <i className="bi bi-arrow-counterclockwise me-1" />Usar este texto en el editor
              </button>
            )}
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Quién guardó una versión y desde dónde (las versiones de antes de registrarlo no lo tienen). */
function Autoria({ a, usuario, completa = false }) {
  if (!a) {
    return completa
      ? <p className="small text-muted mb-2">Sin datos del equipo: es de antes de que se registraran o la armó el sistema.</p>
      : <span className="text-muted">—</span>;
  }
  const nav = navegadorCorto(a.navegador);
  if (!completa) {
    return (
      <span>
        {a.equipoNombre || <span className="text-muted fst-italic">equipo sin nombre</span>}
        {a.ip && <span className="text-muted"> · IP {a.ip}</span>}
        {nav && <div className="text-muted" style={{ fontSize: '0.75rem' }}>{nav}</div>}
      </span>
    );
  }
  return (
    <dl className="row small mb-3 border rounded py-2 mx-0 bg-light">
      <dt className="col-sm-4">Guardada por</dt><dd className="col-sm-8 mb-1">{usuario || '—'}{a.rol ? ` (${a.rol})` : ''}</dd>
      <dt className="col-sm-4">Equipo</dt><dd className="col-sm-8 mb-1">{a.equipoNombre || 'sin nombre'}{a.equipoId ? <span className="text-muted"> · id {a.equipoId.slice(0, 8)}</span> : ''}</dd>
      <dt className="col-sm-4">IP (la que vio el servidor)</dt><dd className="col-sm-8 mb-1">{a.ip || '—'}</dd>
      <dt className="col-sm-4">Navegador</dt><dd className="col-sm-8 mb-0" title={a.navegador || ''}>{nav || '—'}</dd>
    </dl>
  );
}

/**
 * El nombre de este equipo, que queda en cada versión que se guarde desde aquí. Se pide una vez: el navegador no deja leer
 * el nombre de la PC.
 */
function ModalEquipo({ onGuardar, onClose, actual }) {
  const [nombre, setNombre] = useState(actual || '');
  const valido = nombre.trim().length >= 2;
  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={onClose}>
      <div className="modal-dialog modal-dialog-centered" onClick={e => e.stopPropagation()}>
        <form className="modal-content" onSubmit={e => { e.preventDefault(); if (valido) onGuardar(nombre.trim()); }}>
          <div className="modal-header py-2">
            <h6 className="modal-title fw-semibold"><i className="bi bi-pc-display me-2" />¿Cómo se llama este equipo?</h6>
            <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar" />
          </div>
          <div className="modal-body">
            <p className="small text-muted">
              Cada versión de la plantilla guarda quién la hizo, la hora, la IP y el equipo. El navegador no deja leer el
              nombre de la computadora: escríbalo una vez (por ejemplo «PC Caja oficina» o «Laptop de Ana») y queda
              recordado en este equipo.
            </p>
            <input className="form-control" autoFocus maxLength={60} value={nombre} onChange={e => setNombre(e.target.value)}
              placeholder="Nombre del equipo" aria-label="Nombre del equipo" />
          </div>
          <div className="modal-footer py-2">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={!valido}>Guardar y seguir</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/** El PDF de la vista previa, en la misma pantalla (y para bajarlo, que en el celular el visor muestra poco). */
function ModalVistaPrevia({ url, onClose }) {
  if (!url) return null;
  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={onClose}>
      <div className="modal-dialog modal-xl modal-dialog-centered modal-fullscreen-lg-down" onClick={e => e.stopPropagation()}>
        <div className="modal-content">
          <div className="modal-header py-2">
            <h6 className="modal-title fw-semibold">
              Vista previa del contrato <span className="text-muted fw-normal small">· con datos de ejemplo, sin guardar</span>
            </h6>
            <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar" />
          </div>
          <div className="modal-body p-0" style={{ height: '75vh' }}>
            <iframe title="Vista previa del contrato" src={url} style={{ width: '100%', height: '100%', border: 0 }} />
          </div>
          <div className="modal-footer py-2">
            <span className="small text-muted me-auto">
              Así sale impreso. El inquilino y la tienda son inventados; el arrendador es la galería.
            </span>
            <a className="btn btn-outline-secondary btn-sm" href={url} download="vista_previa_contrato.pdf">
              <i className="bi bi-download me-1" />Bajar PDF
            </a>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Caja de texto que crece con lo escrito: con 4 renglones fijos casi la mitad de las cláusulas no se veían enteras. */
function TextoClausula({ id, value, onChange, onFocus, onSelect, disabled, invalida, registrar }) {
  const ref = useRef(null);
  const ajustar = useCallback(() => {
    const el = ref.current;
    if (!el || !el.offsetWidth) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight + 2, 640)}px`;
  }, []);
  useLayoutEffect(() => { ajustar(); }, [value, ajustar]);
  // Al montarse la caja todavía no tiene su ancho final (el texto se mide más angosto y salía del alto máximo), y en el
  // celular cambia al girarlo: se vuelve a medir cuando cambia el ancho.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    let ancho = el.offsetWidth;
    const cuadro = requestAnimationFrame(ajustar);
    const ro = new ResizeObserver(() => {
      if (el.offsetWidth !== ancho) { ancho = el.offsetWidth; ajustar(); }
    });
    ro.observe(el);
    return () => { cancelAnimationFrame(cuadro); ro.disconnect(); };
  }, [ajustar]);
  return (
    <textarea
      id={id}
      ref={(el) => { ref.current = el; registrar?.(el); }}
      className={`form-control form-control-sm ${invalida ? 'is-invalid' : ''}`}
      rows={3}
      value={value}
      onChange={onChange}
      onFocus={onFocus}
      onSelect={onSelect}
      onKeyUp={onSelect}
      onClick={onSelect}
      disabled={disabled}
      style={{ fontFamily: 'monospace', fontSize: '0.85rem', resize: 'vertical', lineHeight: 1.45 }}
    />
  );
}

export default function PlantillaContratoPage() {
  const { notify } = useToast();
  const { user, selectedGaleria } = useAuth();
  // Consulta (Lector): lee la plantilla; no la guarda (la API lo frena igual).
  const soloConsulta = esSoloConsulta(user);
  const motivo = soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined;
  const clave = claveBorrador(selectedGaleria?.id);

  const [clausulas, setClausulas] = useState([]);
  const [original, setOriginal] = useState([]);
  const [meta, setMeta]     = useState({ fechaModificacion: null, modificadoPor: null, version: null });
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [versiones, setVersiones] = useState([]);
  const [detalle, setDetalle]   = useState(null);
  const [abriendo, setAbriendo] = useState(null);
  const [numerarSolas, setNumerarSolas] = useState(true);
  const [borrador, setBorrador] = useState(null);
  const [showAyuda, setShowAyuda] = useState(false);
  const [equipo, setEquipo] = useState(() => equipoNombre());
  const [pedirEquipo, setPedirEquipo] = useState(null); // null | 'guardar' | 'cambiar'
  const [vistaUrl, setVistaUrl] = useState(null);
  const [generando, setGenerando] = useState(false);
  // En pantallas chicas la lista va arriba del editor y lo empujaba una pantalla entera: empieza plegada (cada cláusula
  // tiene además su selector «Insertar marcador…»).
  const [verMarcadores, setVerMarcadores] = useState(() => window.innerWidth >= 1200);

  // Dónde está el cursor: los marcadores se insertan ahí con un clic.
  const activo = useRef({ idx: null, inicio: 0, fin: 0 });
  const refs = useRef({});

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const [data, lista] = await Promise.all([
        contratoDocumentoService.obtenerPlantilla(),
        contratoDocumentoService.listarVersiones().catch(() => []),
      ]);
      const recibidas = data.clausulas ?? [];
      setClausulas(conId(recibidas));
      setOriginal(recibidas);
      setNumerarSolas(numeracionCorrelativa(recibidas));
      setMeta({ fechaModificacion: data.fechaModificacion, modificadoPor: data.modificadoPor, version: data.version ?? null });
      setVersiones(Array.isArray(lista) ? lista : []);
      const b = leerBorrador(clave);
      setBorrador(b && Array.isArray(b.clausulas) && !mismaPlantilla(b.clausulas, recibidas) ? b : null);
    } catch {
      notify('Error al cargar la plantilla de contrato.', 'danger');
    } finally {
      setLoading(false);
    }
  }, [notify, clave]);

  useEffect(() => { cargar(); }, [cargar]);

  const cambiada = !loading && !mismaPlantilla(sinId(clausulas), original);

  // Borrador local mientras haya cambios sin guardar.
  useEffect(() => {
    if (loading || soloConsulta) return;
    if (cambiada) guardarBorrador(clave, { version: meta.version, fecha: ahoraLocal(), clausulas: sinId(clausulas) });
    else if (!borrador) guardarBorrador(clave, null);
  }, [clausulas, cambiada, loading, soloConsulta, clave, meta.version, borrador]);

  // Aviso al cerrar la pestaña o salir por un enlace del menú con cambios sin guardar.
  useEffect(() => {
    if (!cambiada) return undefined;
    const alCerrar = (e) => { e.preventDefault(); e.returnValue = ''; };
    const alClic = (e) => {
      const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const destino = new URL(a.href, window.location.href);
      if (destino.origin !== window.location.origin || destino.pathname === window.location.pathname) return;
      if (!window.confirm(AVISO_SALIR)) { e.preventDefault(); e.stopPropagation(); }
    };
    window.addEventListener('beforeunload', alCerrar);
    document.addEventListener('click', alClic, true);
    return () => {
      window.removeEventListener('beforeunload', alCerrar);
      document.removeEventListener('click', alClic, true);
    };
  }, [cambiada]);

  useEffect(() => () => { if (vistaUrl) URL.revokeObjectURL(vistaUrl); }, [vistaUrl]);

  const problemas = useMemo(
    () => clausulas.map((c) => problemasDeMarcadores(c.cuerpo)),
    [clausulas],
  );
  const nombresRepetidos = useMemo(() => {
    const vistos = new Map();
    clausulas.forEach((c) => {
      const k = (c.numero || '').trim().toUpperCase();
      vistos.set(k, (vistos.get(k) || 0) + 1);
    });
    return new Set([...vistos].filter(([k, n]) => k && n > 1).map(([k]) => k));
  }, [clausulas]);
  const errores = clausulas.reduce((n, c, i) => n
    + (problemas[i].length ? 1 : 0)
    + (!c.cuerpo?.trim() ? 1 : 0)
    + (!c.numero?.trim() || nombresRepetidos.has(c.numero.trim().toUpperCase()) ? 1 : 0), 0)
    + (clausulas.length === 0 ? 1 : 0);

  const renumerar = (lista, activar = numerarSolas) => (activar ? lista.map((c, i) => ({ ...c, numero: ordinal(i + 1) })) : lista);
  const cambiar = (idx, campo, value) => setClausulas(prev => prev.map((c, i) => (i === idx ? { ...c, [campo]: value } : c)));

  const mover = (idx, delta) => setClausulas(prev => {
    const j = idx + delta;
    if (j < 0 || j >= prev.length) return prev;
    const lista = [...prev];
    [lista[idx], lista[j]] = [lista[j], lista[idx]];
    return renumerar(lista);
  });

  const quitar = (idx) => {
    const c = clausulas[idx];
    const resumen = (c.cuerpo || '').slice(0, 80);
    if (!window.confirm(`¿Quitar la cláusula ${c.numero || idx + 1}?\n\n«${resumen}${c.cuerpo?.length > 80 ? '…' : ''}»\n\nNo se borra nada hasta que pulse Guardar.`)) return;
    setClausulas(prev => renumerar(prev.filter((_, i) => i !== idx)));
  };

  const agregar = (despuesDe) => {
    const lista = [...clausulas];
    const pos = despuesDe == null ? lista.length : despuesDe + 1;
    const nueva = { _id: siguienteId++, numero: ordinal(pos + 1), cuerpo: '' };
    lista.splice(pos, 0, nueva);
    setClausulas(renumerar(lista));
    // La caja nueva recibe el cursor, lista para escribir.
    setTimeout(() => {
      const el = refs.current[nueva._id];
      if (el) { el.focus(); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    }, 60);
  };

  const alternarNumeracion = (activar) => {
    setNumerarSolas(activar);
    if (activar) setClausulas(prev => renumerar(prev, true));
  };

  const recordarCursor = (idx) => (e) => {
    activo.current = { idx, inicio: e.target.selectionStart ?? 0, fin: e.target.selectionEnd ?? 0 };
  };

  /**
   * Pone el marcador donde quedó el cursor. Con `enIdx` (el selector de cada cláusula) va a esa cláusula: donde estaba el
   * cursor si era esa, o al final del texto.
   */
  const insertar = (marcador, enIdx = null) => {
    if (!marcador) return;
    let { idx, inicio, fin } = activo.current;
    if (enIdx != null && enIdx !== idx) {
      idx = enIdx;
      const largo = (clausulas[enIdx]?.cuerpo ?? '').length;
      inicio = largo; fin = largo;
    }
    if (idx == null || !clausulas[idx]) {
      notify('Haga clic primero en el texto de la cláusula donde quiere poner el marcador.', 'info');
      return;
    }
    const c = clausulas[idx];
    const texto = c.cuerpo ?? '';
    const antes = texto.slice(0, inicio);
    const separador = antes && !/\s$/.test(antes) && inicio === texto.length ? ' ' : '';
    marcador = separador + marcador;
    const nuevo = antes + marcador + texto.slice(fin);
    cambiar(idx, 'cuerpo', nuevo);
    const pos = inicio + marcador.length;
    activo.current = { idx, inicio: pos, fin: pos };
    setTimeout(() => {
      const el = refs.current[c._id];
      if (el) { el.focus(); el.setSelectionRange(pos, pos); }
    }, 0);
  };

  const corregir = (idx, malo, bueno) => cambiar(idx, 'cuerpo', clausulas[idx].cuerpo.split(malo).join(bueno));

  const verVersion = async (version) => {
    setAbriendo(version);
    try {
      setDetalle(await contratoDocumentoService.obtenerVersion(version));
    } catch {
      notify(`No se pudo abrir la versión ${version}.`, 'danger');
    } finally {
      setAbriendo(null);
    }
  };

  const usarVersion = (d) => {
    if (cambiada && !window.confirm('Lo que escribió y no guardó se reemplaza por el texto de esa versión. ¿Seguir?')) return;
    setClausulas(conId(d.clausulas));
    setNumerarSolas(numeracionCorrelativa(d.clausulas));
    setDetalle(null);
    notify(`Se copió el texto de la versión ${d.version}. Se guarda como versión nueva solo si pulsa Guardar.`, 'info');
  };

  const recuperarBorrador = () => {
    setClausulas(conId(borrador.clausulas));
    setNumerarSolas(numeracionCorrelativa(borrador.clausulas));
    setBorrador(null);
  };
  const descartarBorrador = () => { guardarBorrador(clave, null); setBorrador(null); };

  const deshacer = () => {
    if (!window.confirm('¿Descartar todos los cambios sin guardar y volver al texto de la versión vigente?')) return;
    setClausulas(conId(original));
    setNumerarSolas(numeracionCorrelativa(original));
    guardarBorrador(clave, null);
  };

  const vistaPrevia = async () => {
    setGenerando(true);
    try {
      const r = await contratoDocumentoService.vistaPreviaPlantilla(sinId(clausulas));
      setVistaUrl(URL.createObjectURL(new Blob([r.data], { type: 'application/pdf' })));
    } catch (e) {
      notify(await mensajeDeError(e, 'No se pudo armar la vista previa.'), 'danger');
    } finally {
      setGenerando(false);
    }
  };

  const handleSave = async () => {
    if (errores > 0) {
      notify('Hay cláusulas con problemas (marcadas en rojo): corríjalas antes de guardar.', 'warning');
      return;
    }
    if (!equipoNombre()) { setPedirEquipo('guardar'); return; }
    setSaving(true);
    try {
      const r = await contratoDocumentoService.guardarPlantilla(sinId(clausulas));
      notify(r?.nueva === false
        ? `No había cambios: sigue la versión ${r.version}.`
        : `Plantilla guardada como versión ${r?.version}. Los contratos ya registrados siguen con la suya.`, 'success');
      guardarBorrador(clave, null);
      await cargar();
    } catch (e) {
      notify(e?.response?.data?.message ?? 'Error al guardar la plantilla.', 'danger');
    } finally {
      setSaving(false);
    }
  };

  const alNombrarEquipo = (nombre) => {
    guardarEquipoNombre(nombre);
    setEquipo(equipoNombre());
    const seguir = pedirEquipo === 'guardar';
    setPedirEquipo(null);
    if (seguir) setTimeout(handleSave, 0);
  };

  const botonGuardar = (grande) => (
    <button
      className={`btn btn-primary ${grande ? '' : 'btn-sm'}`}
      onClick={handleSave}
      disabled={saving || loading || soloConsulta || !cambiada}
      title={motivo ?? (!cambiada ? 'No hay cambios para guardar.' : errores ? 'Corrija primero las cláusulas marcadas en rojo.' : undefined)}
    >
      {saving ? <ButtonSpinner /> : <i className="bi bi-save me-1" />}
      Guardar como versión nueva
    </button>
  );

  return (
    <div className="container-fluid px-3 pt-2">
      <Breadcrumb items={breadcrumb} />

      <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <h5 className="mb-0 fw-semibold">
          <i className="bi bi-file-earmark-text me-2 text-primary" />
          Plantilla de Contrato
          {cambiada && <span className="badge bg-warning text-dark ms-2 align-middle" style={{ fontSize: '0.72rem' }}>Cambios sin guardar</span>}
        </h5>
        <div className="d-flex gap-2 flex-wrap">
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setShowAyuda(true)}>
            <i className="bi bi-question-circle me-1" />Ayuda
          </button>
          {cambiada && !soloConsulta && (
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={deshacer}>
              <i className="bi bi-arrow-counterclockwise me-1" />Descartar cambios
            </button>
          )}
          <button type="button" className="btn btn-outline-primary btn-sm" onClick={vistaPrevia}
            disabled={loading || generando || errores > 0}
            title={errores > 0 ? 'Corrija primero las cláusulas marcadas en rojo.' : 'Ver el contrato en PDF con estas cláusulas y datos de ejemplo, sin guardar.'}>
            {generando ? <ButtonSpinner /> : <i className="bi bi-eye me-1" />}Vista previa
          </button>
          {botonGuardar(false)}
        </div>
      </div>

      {borrador && (
        <div className="alert alert-warning py-2 px-3 small d-flex flex-wrap align-items-center gap-2">
          <i className="bi bi-journal-arrow-up" />
          <span className="me-auto">
            Hay un borrador sin guardar en este equipo, del {fechaHora(borrador.fecha)}
            {borrador.version != null && borrador.version !== meta.version && <> (escrito sobre la versión {borrador.version}; la vigente es la {meta.version})</>}.
          </span>
          <button type="button" className="btn btn-sm btn-warning" onClick={recuperarBorrador}>Recuperar borrador</button>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={descartarBorrador}>Descartarlo</button>
        </div>
      )}

      <div className="alert alert-info py-2 px-3 small mb-3">
        <i className="bi bi-bookmark-check me-1" />
        {meta.version != null ? (
          <>
            Versión vigente: <strong>{meta.version}</strong>, del <strong>{fechaHora(meta.fechaModificacion)}</strong>
            {meta.modificadoPor && <> por <strong>{meta.modificadoPor}</strong></>}.
          </>
        ) : (
          <>Todavía no hay versiones: este texto será la versión 1 al guardarlo o al imprimir el primer contrato.</>
        )}
        <div className="mt-1">
          Al guardar se crea una <strong>versión nueva</strong>. Cada contrato se sigue imprimiendo con la versión que
          regía cuando se registró; los que se registren desde ahora usan la nueva. Use <strong>Vista previa</strong> para
          ver cómo queda antes de guardar.
        </div>
        <div className="mt-1">
          <i className="bi bi-pc-display me-1" />
          Cada versión registra quién la guardó, la hora, la IP y el equipo. Este equipo:{' '}
          <strong>{equipo || 'sin nombre todavía'}</strong>
          {!soloConsulta && (
            <button type="button" className="btn btn-link btn-sm p-0 ms-2 align-baseline" onClick={() => setPedirEquipo('cambiar')}>
              {equipo ? 'cambiar' : 'ponerle nombre'}
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5 text-muted">
          <ButtonSpinner /> Cargando plantilla...
        </div>
      ) : (
        <div className="row g-3">
          <div className="col-xl-4 order-xl-2">
            <div className="card shadow-sm" style={{ position: 'sticky', top: 12 }}>
              <div className="card-header bg-white py-2 d-flex align-items-center">
                <span className="fw-semibold small"><i className="bi bi-braces me-1" />Marcadores</span>
                <button type="button" className="btn btn-sm btn-link ms-auto p-0 d-xl-none" onClick={() => setVerMarcadores(v => !v)}>
                  {verMarcadores ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
              <div className={`card-body small ${verMarcadores ? '' : 'd-none d-xl-block'}`} style={{ maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }}>
                <p className="text-muted mb-2">
                  El sistema los reemplaza por los datos de cada contrato. Haga clic en el texto de una cláusula y después en
                  un marcador para ponerlo donde está el cursor.
                </p>
                {MARCADORES.map(g => (
                  <div key={g.grupo} className="mb-2">
                    <div className="text-muted fw-semibold mb-1" style={{ fontSize: '0.78rem' }}>{g.grupo}</div>
                    {g.nota && <div className="text-muted fst-italic mb-1" style={{ fontSize: '0.75rem' }}>{g.nota}</div>}
                    <div className="d-flex flex-column gap-1">
                      {g.items.map(([m, ejemplo]) => (
                        <button key={m} type="button"
                          className="btn btn-light border text-start py-1 px-2 d-flex flex-column"
                          onMouseDown={e => e.preventDefault()}
                          onClick={() => insertar(m)}
                          disabled={soloConsulta}
                          title={`Insertar ${m} donde está el cursor`}>
                          <code className="text-primary" style={{ fontSize: '0.78rem' }}>{m}</code>
                          <span className="text-muted" style={{ fontSize: '0.75rem' }}>p. ej. {ejemplo}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-xl-8 order-xl-1">
            <div className="card shadow-sm">
              <div className="card-body">
                <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                  <span className="text-muted small me-auto">
                    {clausulas.length} cláusula{clausulas.length === 1 ? '' : 's'}. Después de la última van las firmas.
                  </span>
                  <div className="form-check form-switch mb-0 small">
                    <input className="form-check-input" type="checkbox" id="numerar-solas" checked={numerarSolas}
                      onChange={e => alternarNumeracion(e.target.checked)} disabled={soloConsulta} />
                    <label className="form-check-label" htmlFor="numerar-solas">Numerar solas (PRIMERO, SEGUNDO…)</label>
                  </div>
                </div>

                {errores > 0 && (
                  <div className="alert alert-danger py-2 px-3 small">
                    <i className="bi bi-exclamation-triangle me-1" />
                    {errores === 1 ? 'Hay 1 problema' : `Hay ${errores} problemas`} para corregir antes de guardar (en rojo, abajo).
                  </div>
                )}

                {clausulas.map((c, idx) => {
                  const malos = problemas[idx];
                  const sinTexto = !c.cuerpo?.trim();
                  const nombre = (c.numero || '').trim();
                  const nombreMal = !nombre || nombresRepetidos.has(nombre.toUpperCase());
                  return (
                    <div key={c._id} className={`border rounded p-2 p-md-3 mb-3 ${malos.length || sinTexto || nombreMal ? 'border-danger' : ''}`}>
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                        <input
                          className={`form-control form-control-sm fw-semibold text-primary ${nombreMal ? 'is-invalid' : ''}`}
                          style={{ maxWidth: 260 }}
                          value={c.numero}
                          onChange={e => cambiar(idx, 'numero', e.target.value.toUpperCase())}
                          disabled={numerarSolas || soloConsulta}
                          aria-label={`Nombre de la cláusula ${idx + 1}`}
                          placeholder="Nombre (p. ej. DECIMO SEPTIMO)"
                          maxLength={40}
                        />
                        <select
                          className="form-select form-select-sm"
                          style={{ maxWidth: 230 }}
                          value=""
                          onChange={e => insertar(e.target.value, idx)}
                          disabled={soloConsulta}
                          aria-label={`Insertar un marcador en la cláusula ${c.numero || idx + 1}`}
                        >
                          <option value="">Insertar marcador…</option>
                          {MARCADORES.map(g => (
                            <optgroup key={g.grupo} label={g.grupo}>
                              {g.items.map(([m, ejemplo]) => <option key={m} value={m}>{m} · p. ej. {ejemplo}</option>)}
                            </optgroup>
                          ))}
                        </select>
                        <div className="btn-group btn-group-sm ms-auto" role="group" aria-label="Mover o quitar">
                          <button type="button" className="btn btn-outline-secondary" onClick={() => mover(idx, -1)}
                            disabled={idx === 0 || soloConsulta} title="Subir esta cláusula" aria-label="Subir">
                            <i className="bi bi-arrow-up" />
                          </button>
                          <button type="button" className="btn btn-outline-secondary" onClick={() => mover(idx, 1)}
                            disabled={idx === clausulas.length - 1 || soloConsulta} title="Bajar esta cláusula" aria-label="Bajar">
                            <i className="bi bi-arrow-down" />
                          </button>
                          <button type="button" className="btn btn-outline-secondary" onClick={() => agregar(idx)}
                            disabled={soloConsulta} title="Agregar una cláusula debajo de esta" aria-label="Agregar debajo">
                            <i className="bi bi-plus-lg" />
                          </button>
                          <button type="button" className="btn btn-outline-danger" onClick={() => quitar(idx)}
                            disabled={soloConsulta || clausulas.length === 1} title="Quitar esta cláusula" aria-label="Quitar">
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      </div>
                      <TextoClausula
                        id={`clausula-${idx}`}
                        registrar={(el) => { if (el) refs.current[c._id] = el; else delete refs.current[c._id]; }}
                        value={c.cuerpo}
                        onChange={e => { cambiar(idx, 'cuerpo', e.target.value); recordarCursor(idx)(e); }}
                        onFocus={recordarCursor(idx)}
                        onSelect={recordarCursor(idx)}
                        disabled={soloConsulta}
                        invalida={malos.length > 0 || sinTexto}
                      />
                      {sinTexto && <div className="small text-danger mt-1">Escriba el texto de la cláusula o quítela.</div>}
                      {!nombre && !numerarSolas && <div className="small text-danger mt-1">Póngale nombre a la cláusula.</div>}
                      {nombre && nombresRepetidos.has(nombre.toUpperCase()) && (
                        <div className="small text-danger mt-1">Hay otra cláusula con el nombre «{nombre}».</div>
                      )}
                      {malos.map(m => {
                        const s = sugerir(m);
                        return (
                          <div key={m} className="small text-danger mt-1 d-flex flex-wrap align-items-center gap-2">
                            <span><i className="bi bi-x-octagon me-1" />El sistema no conoce <code className="text-danger">{m}</code>: saldría escrito así en el contrato.</span>
                            {s && !soloConsulta && (
                              <button type="button" className="btn btn-sm btn-outline-danger py-0" onClick={() => corregir(idx, m, s)}>
                                Cambiar por <code>{s}</code>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}

                <div className="d-flex flex-wrap gap-2 justify-content-between mt-2">
                  <button type="button" className="btn btn-outline-primary" onClick={() => agregar(null)} disabled={soloConsulta}>
                    <i className="bi bi-plus-lg me-1" />Agregar cláusula al final
                  </button>
                  {botonGuardar(true)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {!loading && versiones.length > 0 && (
        <div className="card shadow-sm mt-3 mb-4">
          <div className="card-body">
            <h6 className="fw-semibold mb-2"><i className="bi bi-clock-history me-1" />Versiones de la plantilla</h6>
            <div className="table-responsive">
              <table className="table table-sm table-bordered mb-0 align-middle">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: 80 }} className="text-center">Versión</th>
                    <th style={{ width: 150 }}>Desde</th>
                    <th>Guardada por</th>
                    <th>Equipo, IP y navegador</th>
                    <th style={{ width: 170 }} className="text-end">Contratos con esta versión</th>
                    <th style={{ width: 90 }} className="col-acciones text-center">Texto</th>
                  </tr>
                </thead>
                <tbody>
                  {versiones.map(v => (
                    <tr key={v.version}>
                      <td className="text-center fw-semibold">
                        {v.version}
                        {v.version === meta.version && <span className="badge bg-success ms-1">vigente</span>}
                      </td>
                      <td className="small" style={{ fontVariantNumeric: 'tabular-nums' }}>{fechaHora(v.fechaRegistro)}</td>
                      <td className="small">
                        {v.usuario || '—'}
                        {v.autoria?.rol && <div className="text-muted" style={{ fontSize: '0.75rem' }}>{v.autoria.rol}</div>}
                      </td>
                      <td className="small"><Autoria a={v.autoria} /></td>
                      <td className="text-end small" style={{ fontVariantNumeric: 'tabular-nums' }}>{v.contratos}</td>
                      <td className="text-center">
                        <button type="button" className="btn btn-sm btn-outline-secondary py-0 px-2"
                          onClick={() => verVersion(v.version)} disabled={abriendo === v.version}>
                          {abriendo === v.version ? <ButtonSpinner /> : <i className="bi bi-eye me-1" />}Ver
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="small text-muted mt-2 mb-0">
              Los contratos de antes de las versiones quedan con la vigente la primera vez que se imprimen o cuando se guarda
              una versión nueva.
            </p>
          </div>
        </div>
      )}

      <ModalVersion detalle={detalle} onClose={() => setDetalle(null)} onUsar={usarVersion} puedeUsar={!soloConsulta} />
      <ModalVistaPrevia url={vistaUrl} onClose={() => setVistaUrl(null)} />
      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['plantilla-contrato']} />
      {pedirEquipo != null && <ModalEquipo actual={equipo} onGuardar={alNombrarEquipo} onClose={() => setPedirEquipo(null)} />}
    </div>
  );
}
