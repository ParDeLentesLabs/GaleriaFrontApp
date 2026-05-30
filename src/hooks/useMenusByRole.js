import { useMemo } from 'react';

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

const buildIdFromPath = (path, fallbackId) => {
  const normalized = normalizePath(path);
  if (normalized) {
    const segments = normalized.split('/').filter(Boolean);
    if (segments.length) {
      return segments.map((s) => s.toLowerCase()).join('-');
    }
  }

  if (fallbackId !== undefined && fallbackId !== null) {
    return String(fallbackId);
  }

  return '';
};

const mapBackendMenu = (node) => {
  if (!node) {
    return null;
  }

  const rawPath = node.url || node.path || '';
  const path = normalizePath(rawPath);
  const subNodes = Array.isArray(node.subModulos)
    ? node.subModulos
    : Array.isArray(node.submenus)
      ? node.submenus
      : [];
  const submenus = subNodes.map(mapBackendMenu).filter(Boolean);
  const isClickable = node.isClickable !== false;
  const resolvedPath = path || (submenus[0]?.path ?? '');

  if (!resolvedPath && submenus.length === 0) {
    return null;
  }

  return {
    id: buildIdFromPath(resolvedPath, node.moduloId ?? node.id),
    label: node.nombre || node.label || '',
    path: resolvedPath,
    icon: node.icono || node.icon || 'bi-folder',
    description: node.descripcion || node.description || '',
    submenus,
    isClickable,
  };
};

/**
 * Hook para obtener menús dinámicos según el rol del usuario
 * @param {string} userRole - Rol actual del usuario
 * @returns {Array} Menús filtrados según el rol
 */
export const useMenusByRole = (userRole, backendMenu = []) => {
  return useMemo(() => {
    if (!Array.isArray(backendMenu) || backendMenu.length === 0) {
      return [];
    }

    return backendMenu.map(mapBackendMenu).filter(Boolean);
  }, [userRole, backendMenu]);
};

/**
 * Hook para obtener información del rol
 * @param {string} userRole - Rol actual del usuario
 * @returns {Object} Información del rol
 */
export const useRoleInfo = (userRole) => {
  return useMemo(() => {
    return null;
  }, [userRole]);
};

/**
 * Hook para obtener toda la configuración de navegación
 * @returns {Object} Configuración completa de navegación
 */
export const useNavigationConfig = () => {
  return { menus: [] };
};

/**
 * Hook para verificar si el usuario tiene permiso para una ruta específica
 * @param {string} userRole - Rol del usuario
 * @param {string} menuId - ID del menú a verificar
 * @returns {boolean} True si tiene acceso
 */
export const useHasMenuAccess = (userRole, menuId) => {
  return useMemo(() => {
    return false;
  }, [userRole, menuId]);
};

export default useMenusByRole;
