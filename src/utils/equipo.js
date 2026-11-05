// El equipo desde el que se trabaja, para la autoría de los cambios (por ahora, las versiones de la plantilla del contrato).
// Un navegador no deja leer el nombre de la PC ni su IP interna: el nombre lo pone la persona una vez en cada equipo y el
// identificador lo crea el sistema la primera vez; los dos quedan guardados en ese navegador. La IP la ve el servidor.

const CLAVE_ID = 'equipo.id';
const CLAVE_NOMBRE = 'equipo.nombre';

const leer = (clave) => { try { return localStorage.getItem(clave) || ''; } catch { return ''; } };
const escribir = (clave, valor) => { try { localStorage.setItem(clave, valor); } catch { /* sin almacenamiento */ } };

const nuevoId = () => (globalThis.crypto?.randomUUID
  ? globalThis.crypto.randomUUID()
  : `${Date.now().toString(16)}-${Math.random().toString(16).slice(2, 10)}-${Math.random().toString(16).slice(2, 10)}`);

/** Identificador de este navegador en este equipo (se crea la primera vez). */
export function equipoId() {
  let id = leer(CLAVE_ID);
  if (!/^[A-Za-z0-9-]{8,40}$/.test(id)) {
    id = nuevoId();
    escribir(CLAVE_ID, id);
  }
  return id;
}

/** El nombre que se le puso a este equipo («PC Caja», «Laptop de Ana»…); vacío si todavía no tiene. */
export const equipoNombre = () => leer(CLAVE_NOMBRE).trim();

export function guardarEquipoNombre(nombre) {
  const limpio = [...String(nombre || '')].filter((c) => c.charCodeAt(0) >= 32 && c.charCodeAt(0) !== 127).join('');
  escribir(CLAVE_NOMBRE, limpio.trim().slice(0, 60));
}

/** Cabeceras con el equipo, para los pedidos que guardan autoría. El nombre va codificado (puede tener tildes). */
export const cabecerasEquipo = () => ({
  'X-Equipo-Id': equipoId(),
  'X-Equipo-Nombre': encodeURIComponent(equipoNombre()),
});

/** «Chrome 130 · Windows» a partir del User-Agent que guardó el servidor. */
export function navegadorCorto(ua) {
  if (!ua) return '';
  const s = String(ua);
  const nav = /Edg\/(\d+)/.exec(s) ? `Edge ${/Edg\/(\d+)/.exec(s)[1]}`
    : /OPR\/(\d+)/.exec(s) ? `Opera ${/OPR\/(\d+)/.exec(s)[1]}`
      : /Firefox\/(\d+)/.exec(s) ? `Firefox ${/Firefox\/(\d+)/.exec(s)[1]}`
        : /Chrome\/(\d+)/.exec(s) ? `Chrome ${/Chrome\/(\d+)/.exec(s)[1]}`
          : /Version\/(\d+).*Safari/.exec(s) ? `Safari ${/Version\/(\d+)/.exec(s)[1]}`
            : 'Otro navegador';
  const so = /Windows/.test(s) ? 'Windows' : /Android/.test(s) ? 'Android' : /iPhone|iPad/.test(s) ? 'iPhone/iPad'
    : /Mac OS X/.test(s) ? 'Mac' : /Linux/.test(s) ? 'Linux' : '';
  return so ? `${nav} · ${so}` : nav;
}
