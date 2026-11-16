import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { accesosService } from '../../../api/services';
import FotoGaleria from '../../../components/FotoGaleria';
import ModalConfirmar from '../../../components/ModalConfirmar';
import { SectionSpinner } from '../../../components/Spinner';
import { prepararFotoGaleria } from '../../../utils/fotoGaleria';

// Las mismas reglas que la API (GaleriasService.Validar): así el aviso sale antes de guardar.
const validar = ({ direccion, telefono }) => {
  const dir = (direccion || '').trim().replace(/\s+/g, ' ');
  if (dir.length < 5) return 'Escriba la dirección de la galería (al menos 5 caracteres): sale en los contratos.';
  if (dir.length > 250) return 'La dirección es muy larga (como máximo 250 caracteres).';
  if (/[<>]/.test(dir)) return 'La dirección tiene caracteres no permitidos.';
  const tel = (telefono || '').trim();
  if (tel) {
    if (tel.length > 40) return 'El teléfono es muy largo (como máximo 40 caracteres).';
    if (/[^0-9 +()\-/]/.test(tel)) return 'El teléfono solo puede tener números, espacios y los signos + ( ) - /.';
    if ((tel.match(/[0-9]/g) || []).length < 6) return 'El teléfono debe tener al menos 6 números.';
  }
  return null;
};

const nombreDe = (g) => g.nombreComercial || g.razonSocial;

function TarjetaGaleria({ galeria, onGuardada, showSuccess, showError }) {
  const [form, setForm] = useState({ direccion: galeria.direccion || '', telefono: galeria.telefono || '' });
  const [guardando, setGuardando] = useState(false);
  const [foto, setFoto] = useState(null); // { blob, url, ancho, alto } elegida y sin subir
  const [subiendo, setSubiendo] = useState(false);
  const [confirmarQuitar, setConfirmarQuitar] = useState(false);
  const entrada = useRef(null);

  const cambio = form.direccion.trim() !== (galeria.direccion || '').trim()
    || form.telefono.trim() !== (galeria.telefono || '').trim();
  const error = cambio ? validar(form) : null;

  useEffect(() => () => { if (foto?.url) URL.revokeObjectURL(foto.url); }, [foto]);

  const guardarDatos = async (e) => {
    e.preventDefault();
    if (!cambio || error) return;
    setGuardando(true);
    try {
      const r = await accesosService.actualizarGaleria(galeria.empresaId, {
        direccion: form.direccion.trim(),
        telefono: form.telefono.trim() || null,
      });
      showSuccess(r?.message || 'Datos de la galería guardados.');
      await onGuardada();
    } catch (err) {
      showError(err?.message || 'No se pudieron guardar los datos.');
    } finally {
      setGuardando(false);
    }
  };

  const elegirFoto = async (e) => {
    const archivo = e.target.files?.[0];
    e.target.value = '';
    if (!archivo) return;
    try {
      const lista = await prepararFotoGaleria(archivo);
      setFoto({ ...lista, url: URL.createObjectURL(lista.blob) });
    } catch (err) {
      showError(err?.message || 'No se pudo leer la foto.');
    }
  };

  const subirFoto = async () => {
    if (!foto) return;
    setSubiendo(true);
    try {
      const r = await accesosService.subirFotoGaleria(galeria.empresaId, foto.blob);
      showSuccess(r?.message || 'Foto de la galería guardada.');
      setFoto(null);
      await onGuardada();
    } catch (err) {
      showError(err?.message || 'No se pudo subir la foto.');
    } finally {
      setSubiendo(false);
    }
  };

  const quitarFoto = async () => {
    setSubiendo(true);
    try {
      const r = await accesosService.quitarFotoGaleria(galeria.empresaId);
      showSuccess(r?.message || 'La galería vuelve a la foto genérica.');
      setConfirmarQuitar(false);
      await onGuardada();
    } catch (err) {
      showError(err?.message || 'No se pudo quitar la foto.');
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <article className="galeria-ficha" data-galeria={galeria.empresaId}>
      <div className="galeria-ficha-foto">
        {foto
          ? <img src={foto.url} alt={`Foto nueva de ${nombreDe(galeria)}`} />
          : <FotoGaleria logo={galeria.logo} alt={nombreDe(galeria)} />}
        {foto && <span className="galeria-ficha-sello">Vista previa · {foto.ancho}×{foto.alto} · {Math.round(foto.blob.size / 1024)} KB</span>}
        {!foto && !galeria.logo && <span className="galeria-ficha-sello galeria-ficha-sello--suave">Foto genérica</span>}
      </div>

      <div className="galeria-ficha-acciones-foto">
        <input ref={entrada} type="file" accept="image/jpeg,image/png,image/webp" className="d-none"
               onChange={elegirFoto} aria-label={`Elegir foto de ${nombreDe(galeria)}`} />
        {foto ? (
          <>
            <button type="button" className="btn btn-primary btn-sm" onClick={subirFoto} disabled={subiendo}>
              <i className="bi bi-cloud-arrow-up me-1" />{subiendo ? 'Subiendo…' : 'Guardar foto'}
            </button>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setFoto(null)} disabled={subiendo}>
              Cancelar
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => entrada.current?.click()} disabled={subiendo}>
              <i className="bi bi-image me-1" />{galeria.logo ? 'Cambiar foto' : 'Subir foto'}
            </button>
            {galeria.logo && (
              <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setConfirmarQuitar(true)} disabled={subiendo}>
                <i className="bi bi-x-circle me-1" />Quitar foto
              </button>
            )}
          </>
        )}
      </div>

      <form className="galeria-ficha-datos" onSubmit={guardarDatos} noValidate>
        <h3>{nombreDe(galeria)}</h3>
        <dl className="galeria-ficha-fijos">
          <div><dt>Razón social</dt><dd>{galeria.razonSocial || '—'}</dd></div>
          <div><dt>RUC</dt><dd className="font-monospace">{galeria.ruc || '—'}</dd></div>
        </dl>

        <label className="form-label" htmlFor={`galeria-dir-${galeria.empresaId}`}>Dirección</label>
        <input id={`galeria-dir-${galeria.empresaId}`} className="form-control form-control-sm" maxLength={250}
               value={form.direccion} onChange={(e) => setForm((f) => ({ ...f, direccion: e.target.value }))} />

        <label className="form-label mt-2" htmlFor={`galeria-tel-${galeria.empresaId}`}>Teléfono de contacto</label>
        <input id={`galeria-tel-${galeria.empresaId}`} className="form-control form-control-sm" maxLength={40} inputMode="tel"
               placeholder="Ej.: 01-712-1001" value={form.telefono}
               onChange={(e) => setForm((f) => ({ ...f, telefono: e.target.value }))} />

        {error && <div className="galeria-ficha-error" role="alert">{error}</div>}

        <div className="galeria-ficha-pie">
          {cambio && (
            <button type="button" className="btn btn-link btn-sm px-0" disabled={guardando}
                    onClick={() => setForm({ direccion: galeria.direccion || '', telefono: galeria.telefono || '' })}>
              Deshacer
            </button>
          )}
          <button type="submit" className="btn btn-primary btn-sm ms-auto" disabled={!cambio || Boolean(error) || guardando}>
            <i className="bi bi-floppy me-1" />{guardando ? 'Guardando…' : 'Guardar datos'}
          </button>
        </div>
      </form>

      <ModalConfirmar
        show={confirmarQuitar}
        titulo="Quitar la foto"
        mensaje={`${nombreDe(galeria)} vuelve a mostrar la foto genérica al elegir galería. La foto quitada no se borra del servidor.`}
        confirmLabel={subiendo ? 'Un momento…' : 'Quitar foto'}
        disabled={subiendo}
        danger
        onConfirm={quitarFoto}
        onCancel={() => { if (!subiendo) setConfirmarQuitar(false); }}
      />
    </article>
  );
}

const mover = (lista, id, hasta) => {
  const desde = lista.indexOf(id);
  if (desde < 0 || hasta < 0 || hasta >= lista.length || hasta === desde) return lista;
  const nueva = [...lista];
  nueva.splice(desde, 1);
  nueva.splice(hasta, 0, id);
  return nueva;
};

/**
 * El orden en que salen las galerías al elegir galería y en las listas de Accesos. Se arrastran (con el ratón desde
 * cualquier parte de la fila; con el dedo desde el asa, para que la página se pueda seguir desplazando) o se mueven con las
 * flechas, y el orden se guarda recién con «Guardar orden».
 */
function OrdenGalerias({ galerias, onGuardado, showSuccess, showError }) {
  const original = useMemo(() => galerias.map((g) => g.empresaId), [galerias]);
  const porId = useMemo(() => new Map(galerias.map((g) => [g.empresaId, g])), [galerias]);
  const [orden, setOrden] = useState(original);
  const [arrastrando, setArrastrando] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState('');
  const filas = useRef(new Map());

  const cambio = orden.some((id, i) => id !== original[i]);

  const anunciar = (lista, id) => {
    const g = porId.get(id);
    if (g) setAviso(`${nombreDe(g)}: lugar ${lista.indexOf(id) + 1} de ${lista.length}.`);
  };

  // Mientras se arrastra, la fila va al lugar de la fila que está bajo el puntero. Se escucha en la ventana: React mueve
  // las filas en la página y la fila arrastrada podría perder el puntero.
  useEffect(() => {
    if (arrastrando === null) return undefined;
    const alMover = (e) => {
      setOrden((lista) => {
        const hasta = lista.findIndex((id) => {
          const r = filas.current.get(id)?.getBoundingClientRect();
          return r && e.clientY >= r.top && e.clientY <= r.bottom;
        });
        return hasta < 0 ? lista : mover(lista, arrastrando, hasta);
      });
    };
    const alSoltar = () => setArrastrando(null);
    window.addEventListener('pointermove', alMover);
    window.addEventListener('pointerup', alSoltar);
    window.addEventListener('pointercancel', alSoltar);
    return () => {
      window.removeEventListener('pointermove', alMover);
      window.removeEventListener('pointerup', alSoltar);
      window.removeEventListener('pointercancel', alSoltar);
    };
  }, [arrastrando]);

  const empezar = (e, id) => {
    if (guardando) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('button')) return;
    if (e.pointerType !== 'mouse' && !e.target.closest('.galerias-orden-asa')) return;
    e.preventDefault();
    setArrastrando(id);
  };

  const soltar = (id) => {
    // Al soltar se anuncia el lugar en que quedó (para lectores de pantalla).
    if (arrastrando === id) anunciar(orden, id);
  };

  const conFlecha = (id, paso) => {
    const nueva = mover(orden, id, orden.indexOf(id) + paso);
    setOrden(nueva);
    anunciar(nueva, id);
  };

  const guardar = async () => {
    setGuardando(true);
    try {
      const r = await accesosService.guardarOrdenGalerias(orden);
      showSuccess(r?.message || 'Orden de las galerías guardado.');
      await onGuardado();
    } catch (err) {
      showError(err?.message || 'No se pudo guardar el orden.');
      setGuardando(false);
    }
  };

  return (
    <section className="galerias-orden" aria-labelledby="galerias-orden-titulo">
      <div className="galerias-orden-cabecera">
        <div>
          <h3 id="galerias-orden-titulo">Orden de las galerías</h3>
          <p>Así salen al elegir galería y en las listas de Accesos. Arrástrelas o use las flechas, y guarde.</p>
        </div>
        {cambio && (
          <div className="galerias-orden-botones">
            <button type="button" className="btn btn-link btn-sm" onClick={() => setOrden(original)} disabled={guardando}>
              Deshacer
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={guardar} disabled={guardando}>
              <i className="bi bi-floppy me-1" />{guardando ? 'Guardando…' : 'Guardar orden'}
            </button>
          </div>
        )}
      </div>

      <ol className={`galerias-orden-lista${arrastrando !== null ? ' is-arrastrando' : ''}`}>
        {orden.map((id, i) => {
          const g = porId.get(id);
          if (!g) return null;
          const movida = id !== original[i];
          return (
            <li
              key={id}
              ref={(el) => { if (el) filas.current.set(id, el); else filas.current.delete(id); }}
              className={`galerias-orden-fila${arrastrando === id ? ' is-agarrada' : ''}${movida ? ' is-movida' : ''}`}
              onPointerDown={(e) => empezar(e, id)}
              onPointerUp={() => soltar(id)}
              data-galeria-orden={id}
            >
              <span className="galerias-orden-asa" aria-hidden="true"><i className="bi bi-grip-vertical" /></span>
              <span className="galerias-orden-numero">{i + 1}</span>
              <FotoGaleria logo={g.logo} alt="" className="galerias-orden-foto" />
              <span className="galerias-orden-nombre">
                <strong>{nombreDe(g)}</strong>
                <small>{g.direccion || 'Sin dirección'}</small>
              </span>
              <span className="galerias-orden-flechas">
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => conFlecha(id, -1)}
                        disabled={i === 0 || guardando} aria-label={`Subir ${nombreDe(g)}`} title="Subir">
                  <i className="bi bi-arrow-up" />
                </button>
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => conFlecha(id, 1)}
                        disabled={i === orden.length - 1 || guardando} aria-label={`Bajar ${nombreDe(g)}`} title="Bajar">
                  <i className="bi bi-arrow-down" />
                </button>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="visually-hidden" aria-live="polite">{aviso}</p>
    </section>
  );
}

/**
 * Accesos → Galerías (solo SuperAdmin): el orden de las galerías y la dirección, el teléfono de contacto y la foto con que
 * cada galería aparece al elegirla. El nombre, la razón social y el RUC se ven pero no se cambian desde aquí.
 */
export default function GaleriasTab({ showSuccess, showError, onCambio }) {
  const [galerias, setGalerias] = useState(null);
  // showError cambia en cada render de Accesos: se guarda aparte para no volver a pedir la lista cada vez.
  const avisarError = useRef(showError);
  useEffect(() => { avisarError.current = showError; }, [showError]);

  const cargar = useCallback(() => accesosService.getGalerias()
    .then(setGalerias)
    .catch((err) => {
      avisarError.current?.(err?.message || 'No se pudieron cargar las galerías.');
      setGalerias((g) => g ?? []);
    }), []);

  useEffect(() => { cargar(); }, [cargar]);

  const despuesDeGuardar = async () => {
    await cargar();
    onCambio?.();
  };

  return (
    <div className="tab-content-accesos">
      <div className="accesos-section-title">
        <div>
          <h2>Galerías</h2>
          <p>
            El orden, la foto, la dirección y el teléfono con que cada galería aparece al elegirla. La dirección es también la
            del arrendador en los contratos que se impriman desde ahora. El nombre, la razón social y el RUC no se cambian aquí.
          </p>
        </div>
        <button className="btn btn-outline-secondary btn-sm" onClick={cargar} title="Actualizar lista">
          <i className="bi bi-arrow-clockwise me-1" />Actualizar
        </button>
      </div>

      {galerias === null ? (
        <SectionSpinner message="Cargando galerías..." />
      ) : galerias.length === 0 ? (
        <div className="accesos-empty"><i className="bi bi-buildings" />No hay galerías activas.</div>
      ) : (
        <>
          {galerias.length > 1 && (
            // La clave es el orden guardado: después de guardar (o de Actualizar) la lista vuelve a empezar desde la base.
            <OrdenGalerias key={galerias.map((g) => g.empresaId).join(',')} galerias={galerias}
                           onGuardado={despuesDeGuardar} showSuccess={showSuccess} showError={showError} />
          )}
          <div className="galerias-grid">
          {galerias.map((g) => (
            // La clave cambia con los datos guardados: el formulario vuelve a empezar desde lo que quedó en la base.
            <TarjetaGaleria key={`${g.empresaId}|${g.direccion}|${g.telefono}|${g.logo}`} galeria={g}
                            onGuardada={despuesDeGuardar} showSuccess={showSuccess} showError={showError} />
          ))}
          </div>
        </>
      )}
    </div>
  );
}
