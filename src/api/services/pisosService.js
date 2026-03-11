import { pisosApi } from '../axios.config';
import { PISOS_ENDPOINTS } from '../endpoints';

/**
 * Servicio de Pisos
 * Maneja todas las operaciones relacionadas con tiendas y áreas comunes
 */
const pisosService = {
  // ==================== TIENDAS ====================
  
  /**
   * Obtener todas las tiendas
   * @param {Object} params - Parámetros de filtrado (opcional)
   * @returns {Promise} Lista de tiendas
   */
  getTiendas: async (params = {}) => {
    try {
      const response = await pisosApi.get(PISOS_ENDPOINTS.GET_TIENDAS, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Obtener una tienda por ID
   * @param {number} id - ID de la tienda
   * @returns {Promise} Datos de la tienda
   */
  getTienda: async (id) => {
    try {
      const response = await pisosApi.get(PISOS_ENDPOINTS.GET_TIENDA(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Crear una nueva tienda
   * @param {Object} data - Datos de la tienda
   * @returns {Promise} Tienda creada
   */
  createTienda: async (data) => {
    try {
      const response = await pisosApi.post(PISOS_ENDPOINTS.CREATE_TIENDA, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Actualizar una tienda
   * @param {number} id - ID de la tienda
   * @param {Object} data - Datos actualizados
   * @returns {Promise} Tienda actualizada
   */
  updateTienda: async (id, data) => {
    try {
      const response = await pisosApi.put(PISOS_ENDPOINTS.UPDATE_TIENDA(id), data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Eliminar una tienda
   * @param {number} id - ID de la tienda
   * @returns {Promise} Confirmación de eliminación
   */
  deleteTienda: async (id) => {
    try {
      const response = await pisosApi.delete(PISOS_ENDPOINTS.DELETE_TIENDA(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // ==================== ÁREAS COMUNES ====================

  /**
   * Obtener todas las áreas comunes
   * @param {Object} params - Parámetros de filtrado (opcional)
   * @returns {Promise} Lista de áreas comunes
   */
  getAreas: async (params = {}) => {
    try {
      const response = await pisosApi.get(PISOS_ENDPOINTS.GET_AREAS, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Obtener un área común por ID
   * @param {number} id - ID del área
   * @returns {Promise} Datos del área
   */
  getArea: async (id) => {
    try {
      const response = await pisosApi.get(PISOS_ENDPOINTS.GET_AREA(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Crear una nueva área común
   * @param {Object} data - Datos del área
   * @returns {Promise} Área creada
   */
  createArea: async (data) => {
    try {
      const response = await pisosApi.post(PISOS_ENDPOINTS.CREATE_AREA, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Actualizar un área común
   * @param {number} id - ID del área
   * @param {Object} data - Datos actualizados
   * @returns {Promise} Área actualizada
   */
  updateArea: async (id, data) => {
    try {
      const response = await pisosApi.put(PISOS_ENDPOINTS.UPDATE_AREA(id), data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Eliminar un área común
   * @param {number} id - ID del área
   * @returns {Promise} Confirmación de eliminación
   */
  deleteArea: async (id) => {
    try {
      const response = await pisosApi.delete(PISOS_ENDPOINTS.DELETE_AREA(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default pisosService;
