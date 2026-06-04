const HIGHLIGHTED_PATHS = new Map([
  ['/comprobantes/egreso-caja', { tone: 'success', label: 'Modificado con éxito' }],
  ['/comprobantes/gastos', { tone: 'success', label: 'Modificado con éxito' }],
  ['/comprobantes/cta-cte', { tone: 'success', label: 'Modificado con éxito' }],
  ['/mantenimiento/padron-tiendas', { tone: 'success', label: 'Modificado con éxito' }],
  ['/mantenimiento/tiendas', { tone: 'success', label: 'Modificado con éxito' }],
]);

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

export const getSubmoduleHighlight = (path) => {
  const normalizedPath = normalizePath(path);
  return HIGHLIGHTED_PATHS.get(normalizedPath) || null;
};
