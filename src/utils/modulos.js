import { esAdministrador, resolveEffectiveRole } from './roleUtils';

// Los módulos que la API le armó al usuario con su rol (el menú). Solo trae los módulos habilitados.

const recorrer = (nodos, alVisitar) => {
  (nodos || []).forEach((nodo) => {
    alVisitar(nodo);
    recorrer(nodo?.subModulos || nodo?.submenus, alVisitar);
  });
};

/** Los ids de módulo del menú del usuario. */
export const modulosDelUsuario = (user) => {
  const ids = new Set();
  recorrer(user?.menu, (nodo) => {
    if (nodo?.moduloId !== null && nodo?.moduloId !== undefined) ids.add(Number(nodo.moduloId));
  });
  return ids;
};

/** El SuperAdmin (por marca o por rol): entra a todo, como en la API. */
export const esSuperAdmin = (user) => Boolean(user?.isSuperAdmin) || resolveEffectiveRole(user) === 'SuperAdmin';

/**
 * Si el usuario tiene alguno de esos módulos. Es lo que pide la API para cada acción: el SuperAdmin pasa siempre y a los demás
 * les basta uno. Sirve para mostrar solo lo que la API va a aceptar: un botón que siempre responde 403 es un error de diseño.
 */
export const tieneModulo = (user, ...ids) => {
  if (esSuperAdmin(user)) return true;
  const propios = modulosDelUsuario(user);
  return ids.flat().some((id) => propios.has(Number(id)));
};

export { esAdministrador };
