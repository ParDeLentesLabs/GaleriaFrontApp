import { useMemo } from 'react';
import navigationConfig from '../data/navigationConfig.json';
import { hasRoleAccess } from '../utils/roleUtils';

/**
 * Hook para obtener menús dinámicos según el rol del usuario
 * @param {string} userRole - Rol actual del usuario
 * @returns {Array} Menús filtrados según el rol
 */
export const useMenusByRole = (userRole) => {
  return useMemo(() => {
    if (!userRole) return [];

    return navigationConfig.menus
      .filter(menu => hasRoleAccess(menu.roles, userRole))
      .map(menu => ({
        ...menu,
        submenus: menu.submenus
          ? menu.submenus.filter(submenu => hasRoleAccess(submenu.roles, userRole))
          : []
      }));
  }, [userRole]);
};

/**
 * Hook para obtener información del rol
 * @param {string} userRole - Rol actual del usuario
 * @returns {Object} Información del rol
 */
export const useRoleInfo = (userRole) => {
  return useMemo(() => {
    return navigationConfig.roleHierarchy[userRole] || null;
  }, [userRole]);
};

/**
 * Hook para obtener toda la configuración de navegación
 * @returns {Object} Configuración completa de navegación
 */
export const useNavigationConfig = () => {
  return navigationConfig;
};

/**
 * Hook para verificar si el usuario tiene permiso para una ruta específica
 * @param {string} userRole - Rol del usuario
 * @param {string} menuId - ID del menú a verificar
 * @returns {boolean} True si tiene acceso
 */
export const useHasMenuAccess = (userRole, menuId) => {
  return useMemo(() => {
    const menu = navigationConfig.menus.find(m => m.id === menuId);
    return menu ? hasRoleAccess(menu.roles, userRole) : false;
  }, [userRole, menuId]);
};

export default useMenusByRole;
