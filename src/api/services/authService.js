import { authApi } from '../axios.config';
import { AUTH_ENDPOINTS } from '../endpoints';

/**
 * Servicio de Autenticación
 * Maneja todas las operaciones relacionadas con autenticación y autorización
 */
const authService = {
  /**
   * Iniciar sesión
   * @param {string} username - Nombre de usuario
   * @param {string} password - Contraseña
   * @returns {Promise} Datos del usuario y token
   */
  login: async (username, password) => {
    try {
      const response = await authApi.post(AUTH_ENDPOINTS.LOGIN, {
        username,
        password,
      });
      
      // Guardar token en localStorage
      if (response.data.token) {
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Cerrar sesión
   */
  logout: async () => {
    try {
      await authApi.post(AUTH_ENDPOINTS.LOGOUT);
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      localStorage.removeItem('selectedGaleria');
    } catch (error) {
      // Limpiar datos locales aunque falle la petición
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      localStorage.removeItem('selectedGaleria');
      throw error;
    }
  },

  /**
   * Obtener información del usuario actual
   */
  getCurrentUser: async () => {
    try {
      const response = await authApi.get(AUTH_ENDPOINTS.GET_USER);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Validar token actual
   */
  validateToken: async () => {
    try {
      const response = await authApi.get(AUTH_ENDPOINTS.VALIDATE_TOKEN);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Obtener lista de galerías disponibles para el usuario
   */
  getGalerias: async () => {
    try {
      const response = await authApi.get(AUTH_ENDPOINTS.GET_GALERIAS);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Refrescar token de autenticación
   */
  refreshToken: async () => {
    try {
      const response = await authApi.post(AUTH_ENDPOINTS.REFRESH_TOKEN);
      if (response.data.token) {
        localStorage.setItem('authToken', response.data.token);
      }
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Verificar si el usuario está autenticado
   */
  isAuthenticated: () => {
    return !!localStorage.getItem('authToken');
  },

  /**
   * Obtener token almacenado
   */
  getToken: () => {
    return localStorage.getItem('authToken');
  },

  /**
   * Obtener usuario almacenado
   */
  getStoredUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },
};

export default authService;
