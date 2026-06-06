// Endpoints de la API de Autenticación
export const AUTH_ENDPOINTS = {
  LOGIN: '/api/auth/login',
  GOOGLE: '/api/auth/google',
  SELECT_EMPRESA: '/api/auth/select-empresa',
  CONFIRMAR_EMPRESA: '/api/auth/confirmar-empresa',
  PROFILE: '/api/auth/profile',
  VERIFY: '/api/auth/verify',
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
  RENOVAR_PADRON: (id) => `/api/padron/${id}/renovar`,

  // Situación actual
  GET_SITUACION_ACTUAL: '/api/situacion-actual',
  GET_SITUACION_ACTUAL_BY_TIENDA: (tienda) => `/api/situacion-actual/tienda/${tienda}`,
  GET_SITUACION_ACTUAL_BY_REG: (reg) => `/api/situacion-actual/reg/${reg}`,
  GET_SITUACION_ACTUAL_PADRON: '/api/situacion-actual/padron',
  GET_MEMORANDUM_NEXT_NUMBER: '/api/memorandum/next-number',
  POST_MEMORANDUM_PREVIEW: '/api/memorandum/preview',
  
  // Trabajos de mantenimiento
  GET_TRABAJOS: '/api/trabajos',
  GET_TRABAJO: (id) => `/api/trabajos/${id}`,
  CREATE_TRABAJO: '/api/trabajos',
  UPDATE_TRABAJO: (id) => `/api/trabajos/${id}`,
  DELETE_TRABAJO: (id) => `/api/trabajos/${id}`,
};

// Endpoints de Inquilinos
export const INQUILINOS_ENDPOINTS = {
  GET_INQUILINOS: '/api/inquilinos',
  GET_INQUILINO: (id) => `/api/inquilinos/${id}`,
  CREATE_INQUILINO: '/api/inquilinos',
  UPDATE_INQUILINO: (id) => `/api/inquilinos/${id}`,
  DELETE_INQUILINO: (id) => `/api/inquilinos/${id}`,
};

// Endpoints de la API de Locales Comerciales (dbo.Tienda)
export const LOCALES_COMERCIALES_ENDPOINTS = {
  GET_LOCALES: '/api/locales-comerciales',
  GET_LOCALES_BY_PISO: (pisoId) => `/api/locales-comerciales/piso/${pisoId}`,
  GET_LOCAL: (id) => `/api/locales-comerciales/${id}`,
  CREATE_LOCAL: '/api/locales-comerciales',
  UPDATE_LOCAL: (id) => `/api/locales-comerciales/${id}`,
  DELETE_LOCAL: (id) => `/api/locales-comerciales/${id}`,
  // Propietarios
  GET_PROPIETARIOS: (id) => `/api/locales-comerciales/${id}/propietarios`,
  ADD_PROPIETARIO: (id) => `/api/locales-comerciales/${id}/propietarios`,
  UPDATE_PROPIETARIO: (id, propId) => `/api/locales-comerciales/${id}/propietarios/${propId}`,
  DELETE_PROPIETARIO: (id, propId) => `/api/locales-comerciales/${id}/propietarios/${propId}`,
};

// Endpoints de la API de Deudas
export const DEUDAS_ENDPOINTS = {
  GENERAR_ALQUILER: '/api/deudas/alquiler',
};

// Endpoints de Cobranzas
export const COBRANZAS_ENDPOINTS = {
  REGISTRAR_PAGO: '/api/cobranzas',
  GET_MOVIMIENTOS: (tienda, grupo) =>
    `/api/cobranzas/movimientos?tienda=${encodeURIComponent(tienda)}${grupo ? `&grupo=${encodeURIComponent(grupo)}` : ''}`,
  GET_MOVIMIENTO_BY_RECIBO: (recibo) => `/api/cobranzas/movimientos/recibo/${encodeURIComponent(recibo)}`,
  GET_ESTADO_CUENTA: (tienda, reg, grupo) =>
    `/api/cobranzas/estado-cuenta?tienda=${encodeURIComponent(tienda)}&reg=${reg}&grupo=${encodeURIComponent(grupo)}`,
  GET_ESTADO_CUENTA_DNI: (dni, tienda, grupo = 'ALQUILER', soloTienda = true, incluirAnulados = false) =>
    `/api/cobranzas/estado-cuenta-dni?dni=${encodeURIComponent(dni)}&tienda=${encodeURIComponent(tienda)}&grupo=${encodeURIComponent(grupo)}&soloTienda=${soloTienda}&incluirAnulados=${incluirAnulados}`,
  GET_DNIS_TIENDA: (tienda) =>
    `/api/cobranzas/dnis-tienda?tienda=${encodeURIComponent(tienda)}`,
  GET_DEUDORES: (grupo) =>
    `/api/cobranzas/deudores?grupo=${encodeURIComponent(grupo ?? '')}`,
  GET_SOBRE: (tienda, reg, incluirAnulados = false) =>
    `/api/cobranzas/sobre?tienda=${encodeURIComponent(tienda)}&reg=${reg}&incluirAnulados=${incluirAnulados}`,
  GET_HISTORIAL: (params = {}) => {
    const q = new URLSearchParams();
    if (params.tienda)     q.set('tienda',     params.tienda);
    if (params.piso)       q.set('piso',       params.piso);
    if (params.busqueda)   q.set('busqueda',   params.busqueda);
    if (params.grupo)      q.set('grupo',      params.grupo);
    if (params.fechaDesde) q.set('fechaDesde', params.fechaDesde);
    if (params.fechaHasta) q.set('fechaHasta', params.fechaHasta);
    return `/api/cobranzas/historial?${q.toString()}`;
  },
  ANULAR_RECIBO: (recibo) => `/api/cobranzas/recibo/${encodeURIComponent(recibo)}`,
};

// Endpoints de Gastos de Mantenimiento
export const GASTOS_MANT_ENDPOINTS = {
  GET_PADRON:        '/api/gastos-mantenimiento/padron',
  GET_CONCEPTOS:     '/api/gastos-mantenimiento/conceptos',
  GET_PROXIMO_RECIBO:'/api/gastos-mantenimiento/proximo-recibo',
  GET_MES_ANTERIOR:  (mes, anno, cconcepto) =>
    `/api/gastos-mantenimiento/mes-anterior?mes=${mes}&anno=${anno}&cconcepto=${encodeURIComponent(cconcepto)}`,
  GENERAR:           '/api/gastos-mantenimiento/generar',
};

// Endpoints de Gastos (Egresos)
export const GASTOS_ENDPOINTS = {
  GET_COMPROBANTES: '/api/gastos/comprobantes',
  GET_GASTO: (documento, recibo) =>
    `/api/gastos?documento=${encodeURIComponent(documento)}&recibo=${encodeURIComponent(recibo)}`,
  GET_AFILIADO: (dni) => `/api/gastos/afiliado/${encodeURIComponent(dni)}`,
  GRABAR: '/api/gastos',
  ELIMINAR: (documento, recibo) =>
    `/api/gastos?documento=${encodeURIComponent(documento)}&recibo=${encodeURIComponent(recibo)}`,
};

// Endpoints de Egreso Caja
export const EGRESO_CAJA_ENDPOINTS = {
  GET: (recibo) => `/api/egreso-caja/recibo/${encodeURIComponent(recibo)}`,
  GRABAR: '/api/egreso-caja',
  ANULAR: (recibo) => `/api/egreso-caja/recibo/${encodeURIComponent(recibo)}`,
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
  GET_MODULOS_CATALOGO: '/api/accesos/modulos/catalogo',
  GET_MODULOS_ROL: (rolId) => `/api/accesos/roles/${rolId}/modulos`,
  REEMPLAZAR_MODULOS_ROL: (rolId) => `/api/accesos/roles/${rolId}/modulos`,
  
  // Usuarios
  GET_USUARIOS: '/api/accesos/usuarios',
  CREATE_USUARIO: '/api/accesos/usuarios',
  ACTUALIZAR_ESTADO_USUARIO: (usuarioId) => `/api/accesos/usuarios/${usuarioId}/estado`,

  // Asignaciones
  ASIGNAR_ROL_USUARIO: (usuarioId, roleId) => `/api/accesos/usuarios/${usuarioId}/roles/${roleId}`,
  REVOCAR_ROL_USUARIO: (usuarioId, roleId) => `/api/accesos/usuarios/${usuarioId}/roles/${roleId}`,
  GET_GALERIAS_USUARIO: (usuarioId) => `/api/accesos/usuarios/${usuarioId}/galerias`,
  REEMPLAZAR_GALERIAS_USUARIO: (usuarioId) => `/api/accesos/usuarios/${usuarioId}/galerias`,
  ASIGNAR_GALERIA_USUARIO: (usuarioId, empresaId) => `/api/accesos/usuarios/${usuarioId}/galerias/${empresaId}`,
  REVOCAR_GALERIA_USUARIO: (usuarioId, empresaId) => `/api/accesos/usuarios/${usuarioId}/galerias/${empresaId}`,

  // Auditoría
  GET_AUDITORIA: '/api/accesos/auditoria',
};
