// Cuándo fue la última vez que la persona usó el sistema, para el cierre por inactividad (S-11).
//
// La actividad se guarda también en localStorage: con varias pestañas abiertas, la que está quieta no puede cerrar la
// sesión mientras la persona trabaja en otra. Los pedidos al servidor se anotan aparte: cada uno ya cuenta como uso del
// lado del servidor, así que el «sigo aquí» solo hace falta cuando se trabaja un buen rato sin hacer pedidos.

const CLAVE_ACTIVIDAD = 'galeia_actividad';
const CLAVE_SESION_INFO = 'sesionInfo';

/** Cada cuánto se escribe la actividad en localStorage (los eventos del ratón son muchos). */
const ESCRITURA_MS = 5000;

let actividadLocal = Date.now();
let ultimaEscritura = 0;
let ultimoContacto = Date.now();

const leerNumero = (clave) => {
  try {
    const valor = Number(localStorage.getItem(clave));
    return Number.isFinite(valor) ? valor : 0;
  } catch {
    return 0;
  }
};

/** La persona hizo algo en esta pestaña (clic, tecla, rueda…). */
export const registrarActividad = () => {
  const ahora = Date.now();
  actividadLocal = ahora;
  if (ahora - ultimaEscritura < ESCRITURA_MS) return;
  ultimaEscritura = ahora;
  try { localStorage.setItem(CLAVE_ACTIVIDAD, String(ahora)); } catch { /* sin localStorage cuenta solo esta pestaña */ }
};

/** La actividad más reciente de cualquier pestaña. */
export const ultimaActividad = () => Math.max(actividadLocal, leerNumero(CLAVE_ACTIVIDAD));

/** Un pedido llegó al servidor: para él esto ya fue un uso de la sesión. */
export const registrarContacto = () => { ultimoContacto = Date.now(); };
export const ultimoContactoConServidor = () => ultimoContacto;

export const reiniciarActividad = () => {
  actividadLocal = Date.now();
  ultimaEscritura = 0;
  ultimoContacto = Date.now();
  try { localStorage.removeItem(CLAVE_ACTIVIDAD); } catch { /* nada que borrar */ }
};

/** Lo que el servidor dijo de la sesión al elegir galería: { expiraEn, inactividadMinutos }. */
export const leerInfoDeSesion = () => {
  try {
    const bruto = localStorage.getItem(CLAVE_SESION_INFO);
    return bruto ? JSON.parse(bruto) : null;
  } catch {
    return null;
  }
};

export const guardarInfoDeSesion = (info) => {
  try {
    if (info) localStorage.setItem(CLAVE_SESION_INFO, JSON.stringify(info));
    else localStorage.removeItem(CLAVE_SESION_INFO);
  } catch { /* sin localStorage el aviso usa los valores por omisión */ }
};

export const CLAVES_DE_SESION_EXTRA = [CLAVE_SESION_INFO, CLAVE_ACTIVIDAD];
