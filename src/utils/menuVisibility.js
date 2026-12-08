import { hasRoleAccess, normalizeRoleName } from './roleUtils';

const normalizePath = (path) => {
  if (typeof path !== 'string') {
    return '';
  }

  const trimmed = path.trim();
  if (!trimmed) {
    return '';
  }

  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
};

/**
 * Módulos que todavía no hacen nada (pantalla «en desarrollo», N-08 del CODIGO 123): no se muestran en el menú ni en
 * las tarjetas aunque el rol los tenga. Quitar de aquí cuando estén listos.
 */
const EN_DESARROLLO = ['/formato'];
export const estaEnDesarrollo = (path) => EN_DESARROLLO.some(p => path === p || path.startsWith(`${p}/`));

const collectPaths = (nodes, target) => {
  if (!Array.isArray(nodes)) {
    return;
  }

  nodes.forEach((node) => {
    const path = normalizePath(node?.url || node?.path);
    const isClickable = node?.isClickable !== false;

    if (path && isClickable && !estaEnDesarrollo(path)) {
      target.add(path);
    }

    collectPaths(node?.subModulos || node?.submenus, target);
  });
};

export const extractAllowedPathsFromBackendMenu = (backendMenu) => {
  const allowed = new Set();
  collectPaths(backendMenu, allowed);
  return allowed;
};

const isPathInAllowedSet = (path, allowedPaths) => {
  const normalizedPath = normalizePath(path);
  if (!normalizedPath) {
    return false;
  }

  if (allowedPaths.has(normalizedPath)) {
    return true;
  }

  const prefix = `${normalizedPath}/`;
  for (const allowedPath of allowedPaths) {
    if (allowedPath.startsWith(prefix)) {
      return true;
    }
  }

  return false;
};

export const filterNavigationByRoleAndBackendMenu = (menus, userRole, backendMenu) => {
  const allowedPaths = extractAllowedPathsFromBackendMenu(backendMenu);
  const effectiveRole = normalizeRoleName(userRole);
  const isSuperAdmin = effectiveRole === 'SuperAdmin';
  const hasBackendRestrictions = allowedPaths.size > 0 && !isSuperAdmin;

  return (menus || [])
    .filter((menu) => hasRoleAccess(menu.roles, userRole))
    .map((menu) => {
      const submenus = Array.isArray(menu.submenus)
        ? menu.submenus.filter((submenu) => {
            if (!hasRoleAccess(submenu.roles, userRole)) {
              return false;
            }

            return !hasBackendRestrictions || isPathInAllowedSet(submenu.path, allowedPaths);
          })
        : [];

      const menuAllowed = !hasBackendRestrictions || isPathInAllowedSet(menu.path, allowedPaths) || submenus.length > 0;

      return menuAllowed ? { ...menu, submenus } : null;
    })
    .filter(Boolean);
};
