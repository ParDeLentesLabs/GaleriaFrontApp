import { mantenimientoApi } from '../axios.config';
import { MANTENIMIENTO_ENDPOINTS } from '../endpoints';

/**
 * Servicio de Mantenimiento
 * Maneja todas las operaciones relacionadas con el padrón de tiendas y trabajos de mantenimiento
 */
const mantenimientoService = {
  // ==================== PADRÓN DE TIENDAS ====================

  /**
   * Obtener todos los registros del padrón
   * @param {Object} params - Parámetros de filtrado (opcional)
   * @returns {Promise} Lista de registros del padrón
   */
  getPadron: async (params = {}) => {
    try {
      const response = await mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.GET_PADRON, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getPadronPaged: async (params = {}) => {
    try {
      const response = await mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.GET_PADRON_PAGED, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getPadronPendiente: async (puesto, dni) => {
    try {
      const response = await mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.GET_PADRON_PENDIENTE, {
        params: { puesto, dni }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Obtener un registro del padrón por ID
   * @param {number} id - ID del registro
   * @returns {Promise} Datos del registro
   */
  getPadronById: async (id) => {
    try {
      const response = await mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.GET_PADRON_BY_ID(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Crear un nuevo registro en el padrón
   * @param {Object} data - Datos del registro
   * @returns {Promise} Registro creado
   */
  createPadron: async (data) => {
    try {
      const response = await mantenimientoApi.post(MANTENIMIENTO_ENDPOINTS.CREATE_PADRON, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Actualizar un registro del padrón
   * @param {number} id - ID del registro
   * @param {Object} data - Datos actualizados
   * @returns {Promise} Registro actualizado
   */
  updatePadron: async (id, data) => {
    try {
      const response = await mantenimientoApi.put(MANTENIMIENTO_ENDPOINTS.UPDATE_PADRON(id), data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Eliminar un registro del padrón
   * @param {number} id - ID del registro
   * @returns {Promise} Confirmación de eliminación
   */
  deletePadron: async (id) => {
    try {
      const response = await mantenimientoApi.delete(MANTENIMIENTO_ENDPOINTS.DELETE_PADRON(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Renovar contrato de una tienda en el padrón
   * @param {number} id - ID del registro
   * @returns {Promise} Resultado de la renovación
   */
  /**
   * Renueva un contrato. `datos` es opcional: { numeroMeses, pagoMensual, moneda, fechaInicio };
   * lo que no se envíe se toma del contrato anterior.
   * @returns {Promise} { id, renovacion: { padronId, reg, padronAnteriorId, regAnterior, ... }, message }
   */
  renovarPadron: async (id, datos = {}) => {
    const response = await mantenimientoApi.post(MANTENIMIENTO_ENDPOINTS.RENOVAR_PADRON(id), datos);
    return response.data;
  },

  /**
   * Amplía el plazo del mismo contrato con una adenda: { mesesAgregados, pagoMensual?, observacion? }.
   * @returns {Promise} { id, ampliacion: { ampliacionId, numero, fechaFinAnterior, fechaFinNueva, cuotasGeneradas, ... }, message }
   */
  ampliarPadron: async (id, datos) => {
    const response = await mantenimientoApi.post(MANTENIMIENTO_ENDPOINTS.AMPLIAR_PADRON(id), datos);
    return response.data;
  },

  /** Adendas de ampliación del contrato (para volver a imprimirlas). */
  getAmpliaciones: async (id) => {
    const response = await mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.AMPLIACIONES_PADRON(id));
    return response.data ?? [];
  },

  /** Contratos del cliente y de su tienda, con sus saldos, renovaciones y memorándums. */
  getHistorialContratos: async (padronId) => {
    const response = await mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.GET_HISTORIAL_CONTRATOS(padronId));
    return response.data;
  },

  getPadronParaGestionar: async () => {
    try {
      const response = await mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.PADRON_PARA_GESTIONAR);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  updatePadronSituacion: async (id, situacion) => {
    try {
      const response = await mantenimientoApi.patch(MANTENIMIENTO_ENDPOINTS.PATCH_PADRON_SITUACION(id), { situacion });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  patchPagoMensual: async (padronId, pagoMensual, moneda) => {
    try {
      const response = await mantenimientoApi.patch(
        MANTENIMIENTO_ENDPOINTS.PATCH_PADRON_PAGO_MENSUAL(padronId),
        { pagoMensual, moneda }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // ==================== SITUACION ACTUAL ====================

  /**
   * Obtener la situacion actual de todas las tiendas
   * @param {Object} params - Parametros de filtrado (opcional)
   * @returns {Promise} Lista de registros
   */
  getSituacionActual: async (params = {}) => {
    try {
      const response = await mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.GET_SITUACION_ACTUAL, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Obtener la situacion actual por tienda
   * @param {string} tienda - Codigo de tienda
   * @param {Object} params - Parametros de filtrado (opcional)
   * @returns {Promise} Lista de registros
   */
  getSituacionActualByTienda: async (tienda, params = {}) => {
    try {
      const response = await mantenimientoApi.get(
        MANTENIMIENTO_ENDPOINTS.GET_SITUACION_ACTUAL_BY_TIENDA(tienda),
        { params }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getSituacionActualByReg: async (reg) => {
    try {
      const response = await mantenimientoApi.get(
        MANTENIMIENTO_ENDPOINTS.GET_SITUACION_ACTUAL_BY_REG(reg)
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Obtener la situacion actual con relacion de padrón (como FoxPro)
   * @param {Object} params - Parametros de filtrado (opcional)
   * @returns {Promise} Lista de registros
   */
  getSituacionActualPadron: async (params = {}) => {
    try {
      const response = await mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.GET_SITUACION_ACTUAL_PADRON, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Obtener siguiente numero de memorandum
   * @param {number} anio - Anio para correlativo (opcional)
   * @returns {Promise} Numero y numero formateado
   */
  getMemorandumNextNumber: async (anio) => {
    try {
      const params = anio ? { anio } : {};
      const response = await mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.GET_MEMORANDUM_NEXT_NUMBER, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Obtener preview de memorandum segun filtros
   * @param {Object} data - Filtros del memorandum
   * @returns {Promise} Datos para impresion
   */
  getMemorandumPreview: async (data) => {
    try {
      const response = await mantenimientoApi.post(MANTENIMIENTO_ENDPOINTS.POST_MEMORANDUM_PREVIEW, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /** Emite el memorándum: reserva el número y guarda lo impreso. Mismos filtros que la vista previa. */
  emitirMemorandum: async (data) => {
    const response = await mantenimientoApi.post(MANTENIMIENTO_ENDPOINTS.POST_MEMORANDUM_EMITIR, data);
    return response.data;
  },

  /** Memorándums emitidos ({ anio, tipo } opcionales). */
  getMemorandumsEmitidos: async (params = {}) => {
    const response = await mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.GET_MEMORANDUM_EMITIDOS, { params });
    return response.data;
  },

  /** Un memorándum emitido tal como se imprimió. */
  getMemorandumEmitido: async (id) => {
    const response = await mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.GET_MEMORANDUM_EMITIDO(id));
    return response.data;
  },

  /** Cuadro de Recibos de Mantenimiento del mes. */
  getRecibosMantenimiento: async (mes, anno) => {
    const response = await mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.GET_RECIBOS_MANTENIMIENTO(mes, anno));
    return response.data;
  },

  // ==================== TRABAJOS DE MANTENIMIENTO ====================

  /**
   * Obtener todos los trabajos de mantenimiento
   * @param {Object} params - Parámetros de filtrado (opcional)
   * @returns {Promise} Lista de trabajos
   */
  getTrabajos: async (params = {}) => {
    try {
      const response = await mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.GET_TRABAJOS, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Obtener un trabajo de mantenimiento por ID
   * @param {number} id - ID del trabajo
   * @returns {Promise} Datos del trabajo
   */
  getTrabajo: async (id) => {
    try {
      const response = await mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.GET_TRABAJO(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Crear un nuevo trabajo de mantenimiento
   * @param {Object} data - Datos del trabajo
   * @returns {Promise} Trabajo creado
   */
  createTrabajo: async (data) => {
    try {
      const response = await mantenimientoApi.post(MANTENIMIENTO_ENDPOINTS.CREATE_TRABAJO, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Actualizar un trabajo de mantenimiento
   * @param {number} id - ID del trabajo
   * @param {Object} data - Datos actualizados
   * @returns {Promise} Trabajo actualizado
   */
  updateTrabajo: async (id, data) => {
    try {
      const response = await mantenimientoApi.put(MANTENIMIENTO_ENDPOINTS.UPDATE_TRABAJO(id), data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Eliminar un trabajo de mantenimiento
   * @param {number} id - ID del trabajo
   * @returns {Promise} Confirmación de eliminación
   */
  deleteTrabajo: async (id) => {
    try {
      const response = await mantenimientoApi.delete(MANTENIMIENTO_ENDPOINTS.DELETE_TRABAJO(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default mantenimientoService;
