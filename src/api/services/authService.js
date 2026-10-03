import { authApi } from '../axios.config';
import { AUTH_ENDPOINTS } from '../endpoints';

/**
 * Servicio de Autenticación
 * Maneja todas las operaciones relacionadas con autenticación y autorización
 */
const authService = {
  setToken: (token) => {
    if (token) {
      localStorage.setItem('authToken', token);
    }
  },

  clearAuthStorage: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    localStorage.removeItem('selectedGaleria');
    localStorage.removeItem('empresasDisponibles');
    localStorage.removeItem('preAuthEmail');
    // Los errores anotados por la sesión que se cierra no quedan para quien entra después en esa PC (F-08).
    localStorage.removeItem('galeia_error_log');
  },

  /**
   * Iniciar sesión
   * @param {string} emailOrUsername - Email o usuario
   * @param {string} password - Contraseña
   * @returns {Promise} Datos del pre-auth token
   */
  login: async (emailOrUsername, password) => {
    try {
      const response = await authApi.post(AUTH_ENDPOINTS.LOGIN, {
        emailOrUsername,
        password,
      });

      if (response.data?.success && response.data?.token) {
        authService.setToken(response.data.token);
        localStorage.setItem('preAuthEmail', response.data.email || '');
      }

      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Iniciar sesión con Google
   * @param {string} credential - JWT de Google Identity Services
   * @returns {Promise} Datos del pre-auth token
   */
  googleLogin: async (credential) => {
    try {
      const response = await authApi.post(AUTH_ENDPOINTS.GOOGLE, {
        credential,
      });

      if (response.data?.success && response.data?.token) {
        authService.setToken(response.data.token);
        localStorage.setItem('preAuthEmail', response.data.email || '');
      }

      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Listar empresas disponibles usando pre-auth token
   */
  selectEmpresa: async () => {
    try {
      const response = await authApi.post(AUTH_ENDPOINTS.SELECT_EMPRESA);

      if (response.data?.success && Array.isArray(response.data.empresasDisponibles)) {
        localStorage.setItem('empresasDisponibles', JSON.stringify(response.data.empresasDisponibles));
      }

      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Confirmar empresa y obtener access token
   */
  confirmarEmpresa: async (empresaId) => {
    try {
      const response = await authApi.post(AUTH_ENDPOINTS.CONFIRMAR_EMPRESA, {
        empresaId,
      });

      if (response.data?.success && response.data?.token) {
        authService.setToken(response.data.token);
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
    authService.clearAuthStorage();
  },

  /**
   * Obtener información del usuario actual
   */
  getCurrentUser: async () => {
    try {
      const response = await authApi.get(AUTH_ENDPOINTS.PROFILE);
      if (response.data?.success && response.data?.data) {
        localStorage.setItem('user', JSON.stringify(response.data.data));
      }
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
      const response = await authApi.get(AUTH_ENDPOINTS.VERIFY);
      return Boolean(response.data?.authenticated);
    } catch (error) {
      return false;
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
