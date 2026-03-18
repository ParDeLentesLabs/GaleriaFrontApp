// Endpoints de la API de Autenticación
export const AUTH_ENDPOINTS = {
  LOGIN: '/api/auth/login',
  LOGOUT: '/api/auth/logout',
  REFRESH_TOKEN: '/api/auth/refresh',
  GET_USER: '/api/auth/user',
  VALIDATE_TOKEN: '/api/auth/validate',
  GET_GALERIAS: '/api/auth/galerias',
};

// Endpoints de la API de Pisos de Edificio
export const PISOS_EDIFICIO_ENDPOINTS = {
  GET_PISOS: '/api/pisos-edificio',
  GET_PISOS_BY_GALERIA: (galeriaId) => `/api/pisos-edificio/galeria/${galeriaId}`,
  GET_PISO: (id) => `/api/pisos-edificio/${id}`,
  CREATE_PISO: '/api/pisos-edificio',
  UPDATE_PISO: (id) => `/api/pisos-edificio/${id}`,
  DELETE_PISO: (id) => `/api/pisos-edificio/${id}`,
  BATCH_CREATE_PISOS: '/api/pisos-edificio/batch',
};

// Endpoints de la API de Pisos
export const PISOS_ENDPOINTS = {
  // Tiendas
  GET_TIENDAS: '/api/tiendas',
  GET_TIENDA: (id) => `/api/tiendas/${id}`,
  CREATE_TIENDA: '/api/tiendas',
  UPDATE_TIENDA: (id) => `/api/tiendas/${id}`,
  DELETE_TIENDA: (id) => `/api/tiendas/${id}`,
  
  // Áreas comunes
  GET_AREAS: '/api/areas-comunes',
  GET_AREA: (id) => `/api/areas-comunes/${id}`,
  CREATE_AREA: '/api/areas-comunes',
  UPDATE_AREA: (id) => `/api/areas-comunes/${id}`,
  DELETE_AREA: (id) => `/api/areas-comunes/${id}`,
};

// Endpoints de la API de Mantenimiento
export const MANTENIMIENTO_ENDPOINTS = {
  // Padrón de tiendas
  GET_PADRON: '/api/padron',
  GET_PADRON_BY_ID: (id) => `/api/padron/${id}`,
  CREATE_PADRON: '/api/padron',
  UPDATE_PADRON: (id) => `/api/padron/${id}`,
  DELETE_PADRON: (id) => `/api/padron/${id}`,
  
  // Trabajos de mantenimiento
  GET_TRABAJOS: '/api/trabajos',
  GET_TRABAJO: (id) => `/api/trabajos/${id}`,
  CREATE_TRABAJO: '/api/trabajos',
  UPDATE_TRABAJO: (id) => `/api/trabajos/${id}`,
  DELETE_TRABAJO: (id) => `/api/trabajos/${id}`,
};

// Endpoints de la API Core
export const CORE_ENDPOINTS = {
  // Comprobantes
  GET_COMPROBANTES: '/api/comprobantes',
  GET_COMPROBANTE: (id) => `/api/comprobantes/${id}`,
  CREATE_COMPROBANTE: '/api/comprobantes',
  
  // Reportes
  GET_REPORTES: '/api/reportes',
  GENERATE_REPORTE: '/api/reportes/generate',
  
  // Impuestos
  GET_IMPUESTOS: '/api/impuestos',
  CALCULATE_IMPUESTOS: '/api/impuestos/calculate',
};

// Endpoints de la API de Accesos (RBAC)
export const ACCESOS_ENDPOINTS = {
  // Roles
  GET_ROLES: '/api/accesos/roles',
  GET_ROLE: (id) => `/api/accesos/roles/${id}`,
  CREATE_ROLE: '/api/accesos/roles',
  UPDATE_ROLE: (id) => `/api/accesos/roles/${id}`,
  DELETE_ROLE: (id) => `/api/accesos/roles/${id}`,
  
  // Usuarios
  GET_USUARIOS: '/api/accesos/usuarios',
  GET_USUARIO: (id) => `/api/accesos/usuarios/${id}`,
  CREATE_USUARIO: '/api/accesos/usuarios',
  UPDATE_USUARIO: (id) => `/api/accesos/usuarios/${id}`,
  DELETE_USUARIO: (id) => `/api/accesos/usuarios/${id}`,
  
  // Asignaciones
  ASIGNAR_ROL_USUARIO: '/api/accesos/usuarios/:usuarioId/roles/:roleId',
  REMOVER_ROL_USUARIO: '/api/accesos/usuarios/:usuarioId/roles/:roleId',
  ASIGNAR_MODULO_ROL: '/api/accesos/roles/:roleId/modulos/:moduloId',
  REMOVER_MODULO_ROL: '/api/accesos/roles/:roleId/modulos/:moduloId',
  
  // Auditoría
  GET_AUDITORIA: '/api/accesos/auditoria',
  GET_AUDITORIA_BY_USUARIO: (usuarioId) => `/api/accesos/auditoria/usuario/${usuarioId}`,
  GET_AUDITORIA_BY_ROLE: (roleId) => `/api/accesos/auditoria/role/${roleId}`,
};
