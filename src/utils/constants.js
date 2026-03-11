/**
 * Constantes de la aplicación
 */

// Estados de carga
export const LOADING_STATES = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
};

// Tipos de notificación
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
};

// Roles de usuario
export const USER_ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  USER: 'user',
  VIEWER: 'viewer',
};

// Formatos de fecha
export const DATE_FORMATS = {
  SHORT: 'DD/MM/YYYY',
  LONG: 'DD/MM/YYYY HH:mm:ss',
  TIME: 'HH:mm:ss',
  MONTH_YEAR: 'MM/YYYY',
};

// Mensajes de error comunes
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Error de conexión. Verifica tu conexión a internet.',
  SERVER_ERROR: 'Error del servidor. Intenta nuevamente más tarde.',
  UNAUTHORIZED: 'No tienes permisos para realizar esta acción.',
  NOT_FOUND: 'El recurso solicitado no fue encontrado.',
  VALIDATION_ERROR: 'Por favor verifica los datos ingresados.',
  TIMEOUT: 'La petición tardó demasiado tiempo. Intenta nuevamente.',
};

// Configuración de paginación
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
};

// Tiempo de espera para búsquedas (debounce)
export const SEARCH_DEBOUNCE_TIME = 500; // milisegundos

export default {
  LOADING_STATES,
  NOTIFICATION_TYPES,
  USER_ROLES,
  DATE_FORMATS,
  ERROR_MESSAGES,
  PAGINATION,
  SEARCH_DEBOUNCE_TIME,
};
