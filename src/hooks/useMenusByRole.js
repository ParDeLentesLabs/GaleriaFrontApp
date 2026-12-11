import { useMemo } from 'react';
import { estaEnDesarrollo } from '../utils/menuVisibility';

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

const SUBMODULE_PRIORITY_BY_MENU = {
  comprobantes: [
    'cobranzas',
    'consulta-cobranzas',
    'deuda-alquiler',
    'deudas-varias',
    'deuda-energia-electrica',
    'deuda-agua',
    'deuda-arbitrios',
    'gastos-mantenimiento',
    'gastos',
    'cta-cte',
    'egreso-caja',
    'recibos-mantenimiento',
    'anulacion-recibos',
    'descuentos',
  ],
  reportes: [
    'detalle-ingresos',
    'reportes-ventas',
    'reportes-ocupacion',
    'reportes-ganancias',
    'movimiento-caja',
    'detalle-gastos',
    'deudas-mantenimiento',
    'recibos-anulados',
    'cobros-anulaciones',
    'deuda-cobranza',
    'fechas-vencimiento',
    'reportes-movimiento-caja',
    'reportes-detalle-gastos',
    'reportes-deudas-mantenimiento',
    'reportes-recibos-anulados',
    'reportes-cobros-anulaciones',
    'reportes-deuda-cobranza',
    'reportes-fechas-vencimiento',
  ],
  mantenimiento: [
    'padron-tiendas',
    'tiendas',
    'pisos',
    'clientes',
    'plan-cuentas',
    'accesos',
    'constantes',
    'lectura-luz',
    'tipo-cambio',
    'series',
    'backup',
    'restore',
    'mantenimiento-constantes',
    'mantenimiento-series',
  ],
  impuestos: [
    'constantes',
    'periodos',
    'generar',
    'sunat',
    'por-periodo',
    'reporte',
    'impuestos-constantes',
    'impuestos-periodos',
    'impuestos-generar',
    'impuestos-sunat',
    'impuestos-por-periodo',
    'impuestos-reporte',
  ],
  formato: ['formato-recibos', 'formato-reportes'],
};

const FUNCTIONAL_SUBMODULES = new Set([
  'cobranzas',
  'consulta-cobranzas',
  'deuda-alquiler',
  'deudas-varias',
  'deuda-energia-electrica',
  'deuda-agua',
  'deuda-arbitrios',
  'gastos-mantenimiento',
  'gastos',
  'cta-cte',
  'egreso-caja',
  'recibos-mantenimiento',
  'anulacion-recibos',
  'descuentos',
  'detalle-ingresos',
  'reportes-ventas',
  'reportes-ocupacion',
  'reportes-ganancias',
  'movimiento-caja',
  'detalle-gastos',
  'deudas-mantenimiento',
  'recibos-anulados',
  'cobros-anulaciones',
  'deuda-cobranza',
  'fechas-vencimiento',
  'reportes-movimiento-caja',
  'reportes-detalle-gastos',
  'reportes-deudas-mantenimiento',
  'reportes-recibos-anulados',
  'reportes-cobros-anulaciones',
  'reportes-deuda-cobranza',
  'reportes-fechas-vencimiento',
  'impuestos-constantes',
  'impuestos-periodos',
  'impuestos-generar',
  'impuestos-sunat',
  'impuestos-por-periodo',
  'impuestos-reporte',
  'padron-tiendas',
  'tiendas',
  'pisos',
  'clientes',
  'plan-cuentas',
  'accesos',
  'constantes',
  'lectura-luz',
  'tipo-cambio',
  'series',
  'backup',
  'restore',
]);

const getSubmenuSortKey = (menuId, submenuId, index) => {
  const order = SUBMODULE_PRIORITY_BY_MENU[menuId] || [];
  const position = order.indexOf(submenuId);
  const isFunctional = FUNCTIONAL_SUBMODULES.has(submenuId) ? 0 : 1;
  return [isFunctional, position >= 0 ? position : order.length + index];
};

const sortSubmenus = (menuId, submenus = []) => {
  return [...submenus].map((submenu, index) => ({ submenu, index }))
    .sort((a, b) => {
      const [aFunctional, aOrder] = getSubmenuSortKey(menuId, a.submenu.id, a.index);
      const [bFunctional, bOrder] = getSubmenuSortKey(menuId, b.submenu.id, b.index);
      if (aFunctional !== bFunctional) return aFunctional - bFunctional;
      if (aOrder !== bOrder) return aOrder - bOrder;
      return a.index - b.index;
    })
    .map((item) => item.submenu);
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
  const submenus = sortSubmenus(node.id, subNodes.map(mapBackendMenu).filter(Boolean));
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

    // Lo que todavía está «en desarrollo» no se ofrece en el menú (N-08), aunque el rol lo tenga.
    return backendMenu.map(mapBackendMenu)
      .filter((m) => m && !estaEnDesarrollo(m.path || ''))
      .map((m) => (Array.isArray(m.submenus)
        ? { ...m, submenus: m.submenus.filter((s) => !estaEnDesarrollo(s?.path || '')) }
        : m));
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
