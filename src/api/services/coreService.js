import { coreApi } from '../axios.config';
import { CORE_ENDPOINTS } from '../endpoints';

/**
 * Servicio Core
 * Maneja operaciones de comprobantes, reportes e impuestos
 */
const coreService = {
  // ==================== COMPROBANTES ====================

  /**
   * Obtener todos los comprobantes
   * @param {Object} params - Parámetros de filtrado (opcional)
   * @returns {Promise} Lista de comprobantes
   */
  getComprobantes: async (params = {}) => {
    try {
      const response = await coreApi.get(CORE_ENDPOINTS.GET_COMPROBANTES, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Obtener un comprobante por ID
   * @param {number} id - ID del comprobante
   * @returns {Promise} Datos del comprobante
   */
  getComprobante: async (id) => {
    try {
      const response = await coreApi.get(CORE_ENDPOINTS.GET_COMPROBANTE(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Crear un nuevo comprobante
   * @param {Object} data - Datos del comprobante
   * @returns {Promise} Comprobante creado
   */
  createComprobante: async (data) => {
    try {
      const response = await coreApi.post(CORE_ENDPOINTS.CREATE_COMPROBANTE, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // ==================== REPORTES ====================

  /**
   * Obtener lista de reportes disponibles
   * @param {Object} params - Parámetros de filtrado (opcional)
   * @returns {Promise} Lista de reportes
   */
  getReportes: async (params = {}) => {
    try {
      const response = await coreApi.get(CORE_ENDPOINTS.GET_REPORTES, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Generar un reporte
   * @param {Object} data - Parámetros del reporte (tipo, fechas, filtros, etc.)
   * @returns {Promise} Reporte generado
   */
  generateReporte: async (data) => {
    try {
      const response = await coreApi.post(CORE_ENDPOINTS.GENERATE_REPORTE, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // ==================== IMPUESTOS ====================

  /**
   * Obtener información de impuestos
   * @param {Object} params - Parámetros de filtrado (opcional)
   * @returns {Promise} Datos de impuestos
   */
  getImpuestos: async (params = {}) => {
    try {
      const response = await coreApi.get(CORE_ENDPOINTS.GET_IMPUESTOS, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Calcular impuestos
   * @param {Object} data - Datos para el cálculo
   * @returns {Promise} Resultado del cálculo
   */
  calculateImpuestos: async (data) => {
    try {
      const response = await coreApi.post(CORE_ENDPOINTS.CALCULATE_IMPUESTOS, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default coreService;
