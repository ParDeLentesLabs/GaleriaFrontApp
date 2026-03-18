import { pisosApi } from '../axios.config';
import { PISOS_EDIFICIO_ENDPOINTS } from '../endpoints';

/**
 * Servicio de Pisos de Edificio
 * Maneja todas las operaciones relacionadas con la gestión de pisos y sótanos
 */
const pisosEdificioService = {
  /**
   * Obtener todos los pisos
   * @param {Object} params - Parámetros de filtrado (opcional)
   * @returns {Promise} Lista de pisos
   */
  getPisos: async (params = {}) => {
    try {
      const response = await pisosApi.get(PISOS_EDIFICIO_ENDPOINTS.GET_PISOS, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Obtener pisos por ID de galería
   * @param {number} galeriaId - ID de la galería
   * @returns {Promise} Lista de pisos de la galería
   */
  getPisosByGaleria: async (galeriaId) => {
    try {
      const response = await pisosApi.get(PISOS_EDIFICIO_ENDPOINTS.GET_PISOS_BY_GALERIA(galeriaId));
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Obtener un piso por ID
   * @param {number} id - ID del piso
   * @returns {Promise} Datos del piso
   */
  getPiso: async (id) => {
    try {
      const response = await pisosApi.get(PISOS_EDIFICIO_ENDPOINTS.GET_PISO(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Crear un nuevo piso
   * @param {Object} data - Datos del piso
   * @returns {Promise} Piso creado
   */
  createPiso: async (data) => {
    try {
      const response = await pisosApi.post(PISOS_EDIFICIO_ENDPOINTS.CREATE_PISO, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Actualizar un piso
   * @param {number} id - ID del piso
   * @param {Object} data - Datos actualizados
   * @returns {Promise} Piso actualizado
   */
  updatePiso: async (id, data) => {
    try {
      const response = await pisosApi.put(PISOS_EDIFICIO_ENDPOINTS.UPDATE_PISO(id), data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Eliminar un piso
   * @param {number} id - ID del piso
   * @returns {Promise} Confirmación de eliminación
   */
  deletePiso: async (id) => {
    try {
      const response = await pisosApi.delete(PISOS_EDIFICIO_ENDPOINTS.DELETE_PISO(id));
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Crear múltiples pisos de una vez
   * @param {Object} data - Datos incluyendo rango y galería
   * @returns {Promise} Pisos creados
   */
  batchCreatePisos: async (data) => {
    try {
      const response = await pisosApi.post(PISOS_EDIFICIO_ENDPOINTS.BATCH_CREATE_PISOS, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default pisosEdificioService;
