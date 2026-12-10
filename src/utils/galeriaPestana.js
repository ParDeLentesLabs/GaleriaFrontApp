/**
 * S-31 (auditoría multi-galería del 09/12/2026): la galería que muestra ESTA pestaña.
 *
 * El token y `selectedGaleria` viven en localStorage, que comparten todas las pestañas: si en una se cambia de galería, la
 * otra seguía mostrando la anterior pero sus pedidos salían con el token de la nueva (un egreso o «Cerrar caja del día» caían
 * en la galería equivocada). Cada pestaña recuerda en memoria la galería que mostró al cargar (o la que eligió después) y la
 * manda en cada pedido (`X-Galeria`); si no es la del token, la API responde 409 GALERIA_CAMBIADA sin hacer nada, y aquí se
 * avisa y se recarga. Al recargar, la pestaña muestra la galería guardada en el navegador y la adopta: no hay aviso de más.
 */
export const CABECERA_GALERIA = 'X-Galeria';
export const GALERIA_CAMBIADA = 'GALERIA_CAMBIADA';

const idDe = (galeria) => {
  const id = Number(galeria?.id ?? galeria?.empresaId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const galeriaGuardada = () => {
  try { return idDe(JSON.parse(localStorage.getItem('selectedGaleria') || 'null')); } catch { return null; }
};

/** La galería del token guardado (la que comprueba la API), con su nombre. */
const galeriaDelToken = () => {
  try {
    const carga = (localStorage.getItem('authToken') || '').split('.')[1];
    if (!carga) return null;
    const datos = JSON.parse(decodeURIComponent(escape(atob(carga.replace(/-/g, '+').replace(/_/g, '/')))));
    const id = idDe({ id: datos.empresa_id });
    return id ? { id, nombre: datos.empresa_nombre || null } : null;
  } catch {
    return null;
  }
};

/**
 * Al cargar, la pestaña muestra la galería del token. Si la guardada no coincide (se cerró la pestaña a mitad de un cambio
 * de galería), se corrige con la del token: si no, cada pedido daría 409 y la pestaña se recargaría sin fin.
 */
const galeriaAlCargar = () => {
  const delToken = galeriaDelToken();
  if (!delToken) return galeriaGuardada();
  if (galeriaGuardada() !== delToken.id) {
    let guardada = null;
    try { guardada = JSON.parse(localStorage.getItem('selectedGaleria') || 'null'); } catch { /* se reemplaza */ }
    localStorage.setItem('selectedGaleria', JSON.stringify({ ...(guardada || {}), id: delToken.id, nombre: delToken.nombre }));
  }
  return delToken.id;
};

// La que muestra esta página: la que se tomó al cargar (antes de que AuthContext lea selectedGaleria) o la elegida después.
let galeriaDeLaPagina = galeriaAlCargar();

/** La galería de esta pestaña (null antes de elegir una: entonces no se manda la cabecera). */
export function galeriaDeEstaPestana() {
  if (!galeriaDeLaPagina) galeriaDeLaPagina = galeriaGuardada();
  return galeriaDeLaPagina;
}

/** Esta pestaña eligió una galería. */
export function fijarGaleriaDeEstaPestana(galeria) {
  galeriaDeLaPagina = idDe(galeria);
}

let avisando = false;
const CLAVE_RECARGA = 'galeriaRecargadaEn';

/**
 * Avisa una sola vez y recarga la pestaña en el inicio con la galería vigente. Si ya se recargó por esto hace menos de
 * 15 segundos, no insiste: lleva a elegir la galería (nunca un ciclo de avisos).
 */
export function recargarConLaGaleriaVigente(mensaje) {
  if (avisando) return;
  avisando = true;
  let reciente = false;
  try {
    reciente = Date.now() - Number(sessionStorage.getItem(CLAVE_RECARGA) || 0) < 15000;
    sessionStorage.setItem(CLAVE_RECARGA, String(Date.now()));
  } catch { /* sin sessionStorage, se recarga igual */ }
  window.alert(mensaje || 'En otra pestaña se cambió de galería. Esta pestaña se recargará con la galería vigente.');
  window.location.href = reciente ? '/seleccion-galeria' : '/inicio';
}

/**
 * Si otra pestaña cambia de galería, esta avisa en cuanto se la mira (no antes: un aviso en una pestaña oculta queda
 * esperando) y se recarga. Si la que cambió fue la misma galería o se cerró la sesión, no hace nada aquí.
 */
export function escucharCambiosDeGaleria() {
  let pendiente = null;
  const revisar = () => {
    if (pendiente && document.visibilityState === 'visible') recargarConLaGaleriaVigente(pendiente);
  };
  const alCambiar = (evento) => {
    if (evento.key !== 'selectedGaleria' || !evento.newValue) return;
    let nueva = null;
    try { nueva = JSON.parse(evento.newValue); } catch { return; }
    const propia = galeriaDeEstaPestana();
    if (!propia || idDe(nueva) === propia) return;
    pendiente = `En otra pestaña se cambió a la galería «${nueva?.nombre || 'otra galería'}». `
      + 'Esta pestaña se recargará con esa galería para no grabar nada en la equivocada.';
    revisar();
  };
  window.addEventListener('storage', alCambiar);
  document.addEventListener('visibilitychange', revisar);
  return () => {
    window.removeEventListener('storage', alCambiar);
    document.removeEventListener('visibilitychange', revisar);
  };
}
