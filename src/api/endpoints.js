// Endpoints de la API de Autenticación
export const AUTH_ENDPOINTS = {
  LOGIN: '/api/auth/login',
  GOOGLE: '/api/auth/google',
  SELECT_EMPRESA: '/api/auth/select-empresa',
  CONFIRMAR_EMPRESA: '/api/auth/confirmar-empresa',
  PROFILE: '/api/auth/profile',
  VERIFY: '/api/auth/verify',
  // Cierra la sesión en el servidor (el token deja de servir) y «sigo aquí» contra el cierre por inactividad.
  SALIR: '/api/auth/salir',
  LATIDO: '/api/auth/latido',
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
  GET_PADRON_PAGED: '/api/padron/paged',
  GET_PADRON_PENDIENTE: '/api/padron/buscar-pendiente',
  GET_PADRON_BY_ID: (id) => `/api/padron/${id}`,
  CREATE_PADRON: '/api/padron',
  GENERAR_CUOTAS_PADRON: (id) => `/api/padron/${id}/generar-cuotas`,
  UPDATE_PADRON: (id) => `/api/padron/${id}`,
  // El borrado directo ya no existe (la API responde 410): un contrato se anula con su motivo (N-01).
  ANULACION_PADRON: (id) => `/api/padron/${id}/anulacion`,
  ANULAR_PADRON: (id) => `/api/padron/${id}/anular`,
  RENOVAR_PADRON: (id) => `/api/padron/${id}/renovar`,
  // Ampliación de plazo con adenda (mismo contrato) y las adendas ya hechas.
  AMPLIAR_PADRON: (id) => `/api/padron/${id}/ampliar`,
  AMPLIACIONES_PADRON: (id) => `/api/padron/${id}/ampliaciones`,
  // Contrato vigente (o a futuro) de la tienda que el contrato siguiente tiene que seguir.
  VIGENTE_DE_TIENDA: '/api/padron/vigente-de-tienda',
  PADRON_PARA_GESTIONAR: '/api/padron/para-gestionar',
  PATCH_PADRON_SITUACION: (id) => `/api/padron/${id}/situacion`,

  // Situación actual
  GET_SITUACION_ACTUAL: '/api/situacion-actual',
  GET_SITUACION_ACTUAL_BY_TIENDA: (tienda) => `/api/situacion-actual/tienda/${tienda}`,
  GET_SITUACION_ACTUAL_BY_REG: (reg) => `/api/situacion-actual/reg/${reg}`,
  GET_SITUACION_ACTUAL_PADRON: '/api/situacion-actual/padron',
  // Contratos del cliente y de su tienda, con renovaciones y memorándums recibidos
  GET_HISTORIAL_CONTRATOS: (padronId) => `/api/situacion-actual/historial/${padronId}`,
  GET_MEMORANDUM_NEXT_NUMBER: '/api/memorandum/next-number',
  POST_MEMORANDUM_PREVIEW: '/api/memorandum/preview',
  POST_MEMORANDUM_EMITIR: '/api/memorandum/emitir',
  GET_MEMORANDUM_EMITIDOS: '/api/memorandum/emitidos',
  GET_MEMORANDUM_EMITIDO: (id) => `/api/memorandum/emitidos/${id}`,
  // Cuadro de Recibos de Mantenimiento del mes (FoxPro cuadro_x)
  GET_RECIBOS_MANTENIMIENTO: (mes, anno) => `/api/recibos-mantenimiento?mes=${mes}&anno=${anno}`,
  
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
  VERIFICAR_CODIGO: (codigo, excluirId) =>
    `/api/locales-comerciales/verificar-codigo?codigo=${encodeURIComponent(codigo)}${excluirId ? `&excluirId=${excluirId}` : ''}`,
  // Propietarios
  GET_PROPIETARIOS: (id) => `/api/locales-comerciales/${id}/propietarios`,
  ADD_PROPIETARIO: (id) => `/api/locales-comerciales/${id}/propietarios`,
  UPDATE_PROPIETARIO: (id, propId) => `/api/locales-comerciales/${id}/propietarios/${propId}`,
  DELETE_PROPIETARIO: (id, propId) => `/api/locales-comerciales/${id}/propietarios/${propId}`,
  // Documentos (imágenes / PDFs) de locales
  GET_DOCUMENTOS:   (id) => `/api/locales-comerciales/${id}/documentos`,
  UPLOAD_DOCUMENTO: (id) => `/api/locales-comerciales/${id}/documentos`,
  GET_ARCHIVO:      (id, docId) => `/api/locales-comerciales/${id}/documentos/${docId}/archivo`,
  DELETE_DOCUMENTO: (id, docId) => `/api/locales-comerciales/${id}/documentos/${docId}`,
};

// Endpoints de la API de Deudas
export const DEUDAS_ENDPOINTS = {
  GENERAR_ALQUILER:  '/api/deudas/alquiler',
  // Cuotas de alquiler ya generadas del contrato: ver, corregir (PUT) y borrar (DELETE) pendientes.
  CUOTAS_ALQUILER:   '/api/deudas/alquiler/cuotas',
  CUOTAS_ALQUILER_CONTRATO: (tienda, reg) =>
    `/api/deudas/alquiler/cuotas?tienda=${encodeURIComponent(tienda)}&reg=${encodeURIComponent(reg)}`,
  GENERAR_VARIAS:    '/api/deudas/varias',
  VARIAS_CONCEPTOS:  '/api/deudas/varias/conceptos',
  VARIAS_TIENDAS:    ({ cconcepto, tiendaDe, tiendaA, mes, anno }) =>
    `/api/deudas/varias/tiendas?${new URLSearchParams({ cconcepto, tiendaDe, tiendaA, mes, anno })}`,
  CTACTE_BUSCAR:     (desde, hasta) => `/api/deudas/ctacte/buscar?reciboDesde=${encodeURIComponent(desde)}&reciboHasta=${encodeURIComponent(hasta)}`,
  CTACTE_ELIMINAR:   '/api/deudas/ctacte',
};

// Endpoints de Arbitrios: factor por m² con histórico, cálculo para todas las tiendas y
// generación con la foto de cada tienda. Reemplaza a /api/deudas/arbitrios.
export const ARBITRIOS_ENDPOINTS = {
  CALCULO:          (mes, anno) => `/api/arbitrios/calculo?mes=${mes}&anno=${anno}`,
  FACTOR:           '/api/arbitrios/factor',
  HISTORIAL_FACTOR: '/api/arbitrios/factor/historial',
  GENERAR:          '/api/arbitrios/generar',
  GENERACIONES:     (anno) => `/api/arbitrios/generaciones${anno ? `?anno=${anno}` : ''}`,
  GENERACION:       (id) => `/api/arbitrios/generaciones/${id}`,
};

// Endpoints de Energía Eléctrica: lecturas de los medidores, los pasos para convertirlas y la
// deuda del mes (CtaCte E004). Reemplazan a padron-luz y lecturas de gastos-mantenimiento.
export const ENERGIA_ENDPOINTS = {
  CALCULO:            (mes, anno) => `/api/energia/calculo?mes=${mes}&anno=${anno}`,
  CONFIGURACION:      '/api/energia/configuracion',
  LECTURA:            (padronId, mes, anno) => `/api/energia/lecturas/${padronId}?mes=${mes}&anno=${anno}`,
  LECTURAS_MANUALES:  '/api/energia/lecturas-manuales',
  ACTUAL_EN_ANTERIOR: '/api/energia/convertir/actual-en-anterior',
  MANUAL_EN_ACTUAL:   '/api/energia/convertir/manual-en-actual',
  GENERAR:            '/api/energia/generar',
};

// Endpoints de Cobranzas
export const COBRANZAS_ENDPOINTS = {
  REGISTRAR_PAGO: '/api/cobranzas',
  GET_MOVIMIENTOS: (tienda, grupo) =>
    `/api/cobranzas/movimientos?tienda=${encodeURIComponent(tienda)}${grupo ? `&grupo=${encodeURIComponent(grupo)}` : ''}`,
  GET_MOVIMIENTO_BY_RECIBO: (recibo) => `/api/cobranzas/movimientos/recibo/${encodeURIComponent(recibo)}`,
  // Recibo completo para reimprimirlo (número con serie o solo el número)
  GET_RECIBO_IMPRESION: (numero) => `/api/cobranzas/recibos/impresion?numero=${encodeURIComponent(numero)}`,
  GET_ESTADO_CUENTA: (tienda, reg, grupo) =>
    `/api/cobranzas/estado-cuenta?tienda=${encodeURIComponent(tienda)}&reg=${reg}&grupo=${encodeURIComponent(grupo)}`,
  // P-05: estados de cuenta para imprimir (ctas.frx), de un contrato o en lote
  GET_ESTADOS_CUENTA: ({ grupo, tienda, reg, piso, soloConSaldo } = {}) => {
    const q = new URLSearchParams({ grupo: grupo || 'ALQUILER' });
    if (tienda) q.set('tienda', tienda);
    if (reg) q.set('reg', String(reg));
    if (piso) q.set('piso', piso);
    if (soloConSaldo) q.set('soloConSaldo', 'true');
    return `/api/cobranzas/estados-cuenta?${q.toString()}`;
  },
  GET_ESTADO_CUENTA_DNI: (dni, tienda, grupo = 'ALQUILER', soloTienda = true, incluirAnulados = false) =>
    `/api/cobranzas/estado-cuenta-dni?dni=${encodeURIComponent(dni)}&tienda=${encodeURIComponent(tienda)}&grupo=${encodeURIComponent(grupo)}&soloTienda=${soloTienda}&incluirAnulados=${incluirAnulados}`,
  GET_DNIS_TIENDA: (tienda) =>
    `/api/cobranzas/dnis-tienda?tienda=${encodeURIComponent(tienda)}`,
  // Cuotas del contrato con saldo y pagos aplicados (incluye pagos parciales)
  GET_CUOTAS: (tienda, reg, grupo = 'ALQUILER') =>
    `/api/cobranzas/cuotas?tienda=${encodeURIComponent(tienda)}${reg ? `&reg=${reg}` : ''}&grupo=${encodeURIComponent(grupo)}`,
  GET_DEUDORES: (grupo, incluirPorVencer = false) =>
    `/api/cobranzas/deudores?grupo=${encodeURIComponent(grupo ?? '')}${incluirPorVencer ? '&incluirPorVencer=true' : ''}`,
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
    if (params.tipoOp)     q.set('tipoOp',     params.tipoOp);
    if (params.usuario)    q.set('usuario',    params.usuario);
    if (params.incluirAnulados) q.set('incluirAnulados', 'true');
    if (params.control)    q.set('control',    params.control);
    return `/api/cobranzas/historial?${q.toString()}`;
  },
  // Control de Cobranza: marca (o desmarca) recibos como revisados
  MARCAR_CONTROL: '/api/cobranzas/control',
  // El motivo va en la dirección (es opcional para el API: una pantalla anterior no lo mandaba).
  ANULAR_RECIBO: (recibo, motivo) =>
    `/api/cobranzas/recibo/${encodeURIComponent(recibo)}${motivo ? `?motivo=${encodeURIComponent(motivo)}` : ''}`,
  // Qué pasaría al anular un recibo: cuotas que vuelven a deberse y caja del día.
  GET_RESUMEN_ANULACION: (recibo) => `/api/cobranzas/recibo/${encodeURIComponent(recibo)}/anulacion`,
  // Los recibos de cobro anulados de un contrato (tienda y Reg): «Ver anulados» en la Cobranza.
  GET_ANULADOS_CONTRATO: (tienda, reg) =>
    `/api/cobranzas/anulados?tienda=${encodeURIComponent(tienda)}${reg ? `&reg=${reg}` : ''}`,
  GET_DEUDAS_PENDIENTES: (tienda, reg, grupo = 'ALQUILER') =>
    `/api/cobranzas/deudas-pendientes?tienda=${encodeURIComponent(tienda)}${reg != null ? `&reg=${reg}` : ''}&grupo=${encodeURIComponent(grupo)}`,
};

// Endpoints de Gastos de Mantenimiento
export const GASTOS_MANT_ENDPOINTS = {
  GET_PADRON:        '/api/gastos-mantenimiento/padron',
  // Con periodo y concepto cada fila trae ademas el estado del cargo de ese mes.
  GET_PADRON_PERIODO: (mes, anno, cconcepto) =>
    `/api/gastos-mantenimiento/padron?mes=${mes}&anno=${anno}&cconcepto=${encodeURIComponent(cconcepto)}`,
  GET_CONCEPTOS:     '/api/gastos-mantenimiento/conceptos',
  GET_PROXIMO_RECIBO:'/api/gastos-mantenimiento/proximo-recibo',
  GET_MES_ANTERIOR:  (mes, anno, cconcepto) =>
    `/api/gastos-mantenimiento/mes-anterior?mes=${mes}&anno=${anno}&cconcepto=${encodeURIComponent(cconcepto)}`,
  GENERAR:           '/api/gastos-mantenimiento/generar',
  GET_PADRON_LUZ:    '/api/gastos-mantenimiento/padron-luz',
  PUT_LECTURAS:      '/api/gastos-mantenimiento/lecturas',
  GET_PADRON_AGUA:   '/api/gastos-mantenimiento/padron-agua',
  PUT_LECTURAS_AGUA: '/api/gastos-mantenimiento/lecturas-agua',
  // El factor del agua con que abre la pantalla (el último guardado) y su historial.
  GET_FACTOR_AGUA:   '/api/gastos-mantenimiento/factor-agua',
};

// Endpoints de Descuentos
export const DESCUENTO_ENDPOINTS = {
  GET_ALL:    '/api/descuentos',
  CALCULAR:   (mes, anno) => `/api/descuentos/calcular?mes=${mes}&anno=${anno}`,
  APLICAR:    '/api/descuentos/aplicar',
  QUITAR:     (id) => `/api/descuentos/${id}/quitar`,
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

// Endpoints de Constantes del Sistema
export const CONSTANTES_ENDPOINTS = {
  GET_ALL:      '/api/constantes',
  UPDATE:       (clave) => `/api/constantes/${encodeURIComponent(clave)}`,
  CREATE:       '/api/constantes',
  DELETE:       (id) => `/api/constantes/${id}`,
};

// Endpoints de Conceptos de Egreso
export const CONCEPTO_EGRESO_ENDPOINTS = {
  GET_ALL: '/api/conceptos-egreso',
  CREATE:  '/api/conceptos-egreso',
  UPDATE:  (id) => `/api/conceptos-egreso/${id}`,
  DELETE:  (id) => `/api/conceptos-egreso/${id}`,
};

// Endpoints de Series de Recibos
export const SERIES_ENDPOINTS = {
  GET_ALL:    '/api/series',
  CREATE:     '/api/series',
  UPDATE:     (id) => `/api/series/${id}`,
  DELETE:     (id) => `/api/series/${id}`,
};

// Endpoints de Reportes
export const REPORTES_ENDPOINTS = {
  // P-10: con desde y hasta, un rango libre en vez del año
  ACUMULADO_INGRESOS: (anio, { desde, hasta } = {}) => `/api/reportes/acumulado-ingresos?anio=${anio}${desde && hasta ? `&desde=${desde}&hasta=${hasta}` : ''}`,
  // P-06/P-07: deuda generada contra cobrada por mes y concepto (y cuota por cuota de una tienda)
  DEUDA_COBRANZA: ({ anio, grupo, tienda } = {}) => {
    const q = new URLSearchParams({ anio: String(anio) });
    if (grupo) q.set('grupo', grupo);
    if (tienda) q.set('tienda', tienda);
    return `/api/reportes/deuda-cobranza?${q.toString()}`;
  },
  ACUMULADO_EGRESOS:  (anio, { desde, hasta } = {}) => `/api/reportes/acumulado-egresos?anio=${anio}${desde && hasta ? `&desde=${desde}&hasta=${hasta}` : ''}`,
  ACUMULADO_EGRESOS_CONCEPTOS: (anio, grupo) =>
    `/api/reportes/acumulado-egresos/conceptos?anio=${anio}${grupo ? `&grupo=${encodeURIComponent(grupo)}` : ''}`,
  EGRESO_CAJA_REPORTE: (params = {}) => {
    const q = new URLSearchParams();
    if (params.fechaDesde) q.set('fechaDesde', params.fechaDesde);
    if (params.fechaHasta) q.set('fechaHasta', params.fechaHasta);
    if (params.concepto)   q.set('concepto',   params.concepto);
    return `/api/reportes/egreso-caja?${q.toString()}`;
  },
  MOVIMIENTO_CAJA: (params = {}) => {
    const q = new URLSearchParams();
    if (params.fechaDesde) q.set('fechaDesde', params.fechaDesde);
    if (params.fechaHasta) q.set('fechaHasta', params.fechaHasta);
    if (params.grupo)      q.set('grupo',      params.grupo);
    return `/api/reportes/movimiento-caja?${q.toString()}`;
  },
  // Caja completa: ingresos y salidas por moneda, saldo anterior (FoxPro saldos.scx).
  CAJA: (params = {}) => {
    const q = new URLSearchParams();
    if (params.fechaDesde) q.set('fechaDesde', params.fechaDesde);
    if (params.fechaHasta) q.set('fechaHasta', params.fechaHasta);
    if (params.grupo)      q.set('grupo',      params.grupo);
    if (params.concepto)   q.set('concepto',   params.concepto);
    if (params.incluirAnulados)     q.set('incluirAnulados', 'true');
    if (params.saldoAnteriorEnCero) q.set('saldoAnteriorEnCero', 'true');
    return `/api/reportes/caja?${q.toString()}`;
  },
  RECIBOS_ANULADOS: (params = {}) => {
    const q = new URLSearchParams();
    if (params.fechaDesde) q.set('fechaDesde', params.fechaDesde);
    if (params.fechaHasta) q.set('fechaHasta', params.fechaHasta);
    return `/api/reportes/recibos-anulados?${q.toString()}`;
  },
  // Cobros contra anulados: lo cobrado en el período, lo anulado y qué anulados volvieron a cobrarse.
  COBROS_ANULACIONES: (params = {}) => {
    const q = new URLSearchParams();
    if (params.fechaDesde) q.set('fechaDesde', params.fechaDesde);
    if (params.fechaHasta) q.set('fechaHasta', params.fechaHasta);
    if (params.grupo)      q.set('grupo',      params.grupo);
    if (params.usuario)    q.set('usuario',    params.usuario);
    if (params.tienda)     q.set('tienda',     params.tienda);
    return `/api/reportes/cobros-anulaciones?${q.toString()}`;
  },
  FECHAS_VENCIMIENTO: (params = {}) => {
    const q = new URLSearchParams();
    if (params.diasAnticipacion) q.set('diasAnticipacion', params.diasAnticipacion);
    if (params.soloProximos !== undefined) q.set('soloProximos', params.soloProximos);
    return `/api/reportes/fechas-vencimiento?${q.toString()}`;
  },
  VENCIMIENTOS_ALQUILER: (params = {}) => {
    const q = new URLSearchParams();
    if (params.dias) q.set('dias', params.dias);
    if (params.incluirPagados !== undefined) q.set('incluirPagados', params.incluirPagados);
    return `/api/reportes/vencimientos-alquiler?${q.toString()}`;
  },
  DETALLE_GASTOS: (params = {}) => {
    const q = new URLSearchParams();
    if (params.fechaDesde) q.set('fechaDesde', params.fechaDesde);
    if (params.fechaHasta) q.set('fechaHasta', params.fechaHasta);
    return `/api/reportes/detalle-gastos?${q.toString()}`;
  },
  DEUDAS_MANTENIMIENTO: (params = {}) => {
    const q = new URLSearchParams();
    if (params.piso) q.set('piso', params.piso);
    if (params.incluirPorVencer) q.set('incluirPorVencer', 'true');
    return `/api/reportes/deudas-mantenimiento?${q.toString()}`;
  },
};

// Endpoints de Impuestos
export const IMPUESTOS_ENDPOINTS = {
  GET_CONSTANTES:      '/api/impuestos/constantes',
  PUT_CONSTANTES:      '/api/impuestos/constantes',
  GET_PERIODOS:        '/api/impuestos/periodos',
  POST_PERIODO:        '/api/impuestos/periodos',
  ACTUALIZAR_PERIODO:  (id) => `/api/impuestos/periodos/${id}`,
  ELIMINAR_PERIODO:    (id) => `/api/impuestos/periodos/${id}`,
  CERRAR_PERIODO:      (id) => `/api/impuestos/periodos/${id}/cerrar`,
  REABRIR_PERIODO:     (id) => `/api/impuestos/periodos/${id}/reabrir`,
  PROPUESTA:           (id) => `/api/impuestos/periodos/${id}/propuesta`,
  GRABAR:              (id) => `/api/impuestos/periodos/${id}/grabar`,
  GET_RESUMEN:         (id) => `/api/impuestos/periodos/${id}/resumen`,
  GUARDAR_SUNAT:       (id) => `/api/impuestos/periodos/${id}/sunat`,
  ELIMINAR_FILA:       (id, filaId) => `/api/impuestos/periodos/${id}/filas/${filaId}`,
  REPORTE_ANUAL:       '/api/impuestos/reporte-anual',
};

// Tablero de inicio (secciones según el rol)
export const INICIO_ENDPOINTS = {
  RESUMEN: '/api/inicio/resumen',
};

// Configuración de Galería/Empresa
export const CONFIGURACION_GALERIA_ENDPOINTS = {
  GET:    '/api/configuracion-galeria',
  UPDATE: '/api/configuracion-galeria',
};

// Endpoints de Salud del Sistema
export const SALUD_SISTEMA_ENDPOINTS = {
  GET: '/api/salud-sistema',
};

// Endpoints de Utilidades
export const UTIL_ENDPOINTS = {
  NUMERO_A_LETRAS: (numero, moneda = 'S/.') =>
    `/api/util/numero-a-letras?numero=${numero}&moneda=${encodeURIComponent(moneda)}`,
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

// Endpoints de Tipo de Cambio SUNAT
export const TIPO_CAMBIO_ENDPOINTS = {
  GET_HOY:        '/api/tipo-cambio/hoy',
  SINCRONIZAR:    '/api/tipo-cambio/sincronizar',
  GET_PAGED:      '/api/tipo-cambio',
  GUARDAR:        '/api/tipo-cambio',
  ELIMINAR:       (fecha) => `/api/tipo-cambio/${fecha}`,
};

// Tipo de cambio del día: el que escribe la oficina y con el que se cobran los dólares
export const TIPO_CAMBIO_DIA_ENDPOINTS = {
  VIGENTE: '/api/tipo-cambio-dia/vigente',
  LISTAR:  '/api/tipo-cambio-dia',
  GUARDAR: '/api/tipo-cambio-dia',
};

// Historial de un cliente o de una tienda: solo consulta
export const HISTORIAL_ENDPOINTS = {
  BUSCAR: '/api/historial/buscar',
  PERSONA: '/api/historial/persona',
  TIENDA: '/api/historial/tienda',
};

// Endpoints de la API de Accesos (RBAC)
export const ACCESOS_ENDPOINTS = {
  // Roles
  GET_ROLES: '/api/accesos/roles',
  GET_MODULOS_CATALOGO: '/api/accesos/modulos/catalogo',
  GET_MODULOS_ROL: (rolId) => `/api/accesos/roles/${rolId}/modulos`,
  REEMPLAZAR_MODULOS_ROL: (rolId) => `/api/accesos/roles/${rolId}/modulos`,
  GET_MATRIZ_MODULOS: '/api/accesos/roles/modulos/matriz',
  // Los roles que quien pide puede dar (un administrador de galería no ve el de SuperAdmin).
  GET_ROLES_ASIGNABLES: '/api/accesos/roles-asignables',

  // Usuarios
  GET_USUARIOS: '/api/accesos/usuarios',
  CREATE_USUARIO: '/api/accesos/usuarios',
  ACTUALIZAR_ESTADO_USUARIO: (usuarioId) => `/api/accesos/usuarios/${usuarioId}/estado`,
  ACTUALIZAR_USUARIO: (usuarioId) => `/api/accesos/usuarios/${usuarioId}`,
  RESTABLECER_PASSWORD: (usuarioId) => `/api/accesos/usuarios/${usuarioId}/password`,
  DESBLOQUEAR_USUARIO: (usuarioId) => `/api/accesos/usuarios/${usuarioId}/desbloquear`,
  CERRAR_SESIONES_USUARIO: (usuarioId) => `/api/accesos/usuarios/${usuarioId}/cerrar-sesiones`,

  // Asignaciones
  ASIGNAR_ROL_USUARIO: (usuarioId, roleId) => `/api/accesos/usuarios/${usuarioId}/roles/${roleId}`,
  REVOCAR_ROL_USUARIO: (usuarioId, roleId) => `/api/accesos/usuarios/${usuarioId}/roles/${roleId}`,
  GET_GALERIAS_USUARIO: (usuarioId) => `/api/accesos/usuarios/${usuarioId}/galerias`,
  GET_HISTORIAL_USUARIO: (usuarioId) => `/api/accesos/usuarios/${usuarioId}/historial`,
  REEMPLAZAR_GALERIAS_USUARIO: (usuarioId) => `/api/accesos/usuarios/${usuarioId}/galerias`,
  ASIGNAR_GALERIA_USUARIO: (usuarioId, empresaId) => `/api/accesos/usuarios/${usuarioId}/galerias/${empresaId}`,
  REVOCAR_GALERIA_USUARIO: (usuarioId, empresaId) => `/api/accesos/usuarios/${usuarioId}/galerias/${empresaId}`,

  // Catálogo de empresas/galerías activas
  GET_EMPRESAS_CATALOGO: '/api/accesos/empresas',

  // Galerías: el SuperAdmin cambia dirección, teléfono y foto (nada más)
  GET_GALERIAS: '/api/accesos/galerias',
  ORDEN_GALERIAS: '/api/accesos/galerias/orden',
  ACTUALIZAR_GALERIA: (empresaId) => `/api/accesos/galerias/${empresaId}`,
  FOTO_GALERIA: (empresaId) => `/api/accesos/galerias/${empresaId}/foto`,

  // Auditoría
  GET_AUDITORIA: '/api/accesos/auditoria',

  // Cuentas bloqueadas (avisos al SuperAdmin) y sesiones abiertas
  GET_AVISOS: '/api/accesos/avisos',
  ATENDER_AVISO: (avisoId) => `/api/accesos/avisos/${avisoId}/atender`,
  GET_SESIONES: '/api/accesos/sesiones',
  CERRAR_SESION: (sesionId) => `/api/accesos/sesiones/${sesionId}/cerrar`,
};
