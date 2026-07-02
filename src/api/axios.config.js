import axios from 'axios';

// Default backend for local frontend development when no .env variables are provided.
const DEFAULT_API_BASE_URL = 'http://localhost:5094';

// Configuración base de Axios
const createApiInstance = (baseURL, timeout = 20000) => {
  const instance = axios.create({
    baseURL,
    timeout,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Interceptor para agregar el token en cada petición
  instance.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Interceptor para manejar respuestas y errores
  instance.interceptors.response.use(
    (response) => {
      return response;
    },
    (error) => {
      if (error.response) {
        switch (error.response.status) {
          case 401:
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            window.location.href = '/';
            break;
          case 403:
            console.error('Acceso prohibido');
            break;
          case 500:
            console.error('Error del servidor');
            break;
          default:
            console.error('Error en la petición:', error.response.status);
        }
      } else if (error.request) {
        console.error('No se recibió respuesta del servidor');
      } else {
        console.error('Error al configurar la petición:', error.message);
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

// Instancias de axios para cada API
export const authApi         = createApiInstance(import.meta.env.VITE_API_AUTH_URL         || DEFAULT_API_BASE_URL);
export const pisosApi        = createApiInstance(import.meta.env.VITE_API_PISOS_URL        || DEFAULT_API_BASE_URL);
export const coreApi         = createApiInstance(import.meta.env.VITE_API_CORE_URL         || DEFAULT_API_BASE_URL);
export const accesosApi      = createApiInstance(import.meta.env.VITE_API_ACCESOS_URL      || import.meta.env.VITE_API_AUTH_URL || DEFAULT_API_BASE_URL);

// mantenimientoApi usa timeout extendido porque maneja operaciones pesadas:
// carga completa del padrón y generación de deudas en lote.
export const mantenimientoApi = createApiInstance(
  import.meta.env.VITE_API_MANTENIMIENTO_URL || DEFAULT_API_BASE_URL,
  60000
);

export default createApiInstance;
