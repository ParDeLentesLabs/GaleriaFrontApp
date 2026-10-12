import { authApi } from '../axios.config';
import { AUTH_ENDPOINTS } from '../endpoints';
import { CLAVES_DE_SESION_EXTRA, guardarInfoDeSesion, reiniciarActividad } from '../../utils/sesionActividad';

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
    CLAVES_DE_SESION_EXTRA.forEach((clave) => localStorage.removeItem(clave));
    reiniciarActividad();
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
        // Hasta cuándo dura la sesión y cuántos minutos sin usar el sistema la cierran: lo usa el aviso de inactividad.
        guardarInfoDeSesion({
          expiraEn: response.data.sesionExpiraEn ?? null,
          inactividadMinutos: response.data.inactividadMinutos ?? null,
        });
      }

      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Avisa al servidor que esta sesión terminó, para que el token deje de servir aunque alguien lo haya copiado. Se manda
   * con fetch y `keepalive` (sale aunque la página cambie de ruta) y no pasa por los interceptores: se llama justo antes de
   * borrar el token y una respuesta 401 no debe redirigir a nadie.
   */
  cerrarSesionEnServidor: () => {
    const token = localStorage.getItem('authToken');
    if (!token) return;
    try {
      fetch(`${authApi.defaults.baseURL}${AUTH_ENDPOINTS.SALIR}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        keepalive: true,
      }).catch(() => { /* si no llega, la sesión se cierra sola por inactividad */ });
    } catch { /* idem */ }
  },

  /** «Sigo aquí»: cuenta como uso de la sesión y devuelve cuánto le queda. */
  latido: async () => {
    const response = await authApi.post(AUTH_ENDPOINTS.LATIDO);
    if (response.data) {
      guardarInfoDeSesion({ expiraEn: response.data.expiraEn ?? null, inactividadMinutos: response.data.inactividadMinutos ?? null });
    }
    return response.data;
  },

  /**
   * Cerrar sesión
   */
  logout: async () => {
    authService.cerrarSesionEnServidor();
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
   * Validar token actual. Devuelve true (vigente), false (el servidor lo rechazó) o null (no se pudo saber: red caída, API
   * reiniciándose, 502, tiempo agotado o un error del servidor). Un corte no es una sesión vencida y no debe sacar a la persona
   * del sistema ni borrar su token (B-59 del CODIGO 123); un 401 sí, y además lo trata el interceptor de axios.
   */
  validateToken: async () => {
    try {
      const response = await authApi.get(AUTH_ENDPOINTS.VERIFY);
      return Boolean(response.data?.authenticated);
    } catch (error) {
      const estado = error?.response?.status;
      return estado === 401 || estado === 403 ? false : null;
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
