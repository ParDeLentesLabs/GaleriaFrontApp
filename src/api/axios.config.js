import axios from 'axios';

// Configuración base de Axios
const createApiInstance = (baseURL) => {
  const instance = axios.create({
    baseURL,
    timeout: 10000,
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
      // Manejo de errores globales
      if (error.response) {
        // El servidor respondió con un código de estado fuera del rango 2xx
        switch (error.response.status) {
          case 401:
            // Token expirado o no autorizado
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            window.location.href = '/';
            break;
          case 403:
            console.error('Acceso prohibido');
            break;
          case 404:
            console.error('Recurso no encontrado');
            break;
          case 500:
            console.error('Error del servidor');
            break;
          default:
            console.error('Error en la petición:', error.response.status);
        }
      } else if (error.request) {
        // La petición fue hecha pero no hubo respuesta
        console.error('No se recibió respuesta del servidor');
      } else {
        // Algo sucedió al configurar la petición
        console.error('Error al configurar la petición:', error.message);
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

// Instancias de axios para cada API
export const authApi = createApiInstance(import.meta.env.VITE_API_AUTH_URL);
export const pisosApi = createApiInstance(import.meta.env.VITE_API_PISOS_URL);
export const mantenimientoApi = createApiInstance(import.meta.env.VITE_API_MANTENIMIENTO_URL);
export const coreApi = createApiInstance(import.meta.env.VITE_API_CORE_URL);
export const accesosApi = createApiInstance(import.meta.env.VITE_API_ACCESOS_URL || import.meta.env.VITE_API_AUTH_URL);

export default createApiInstance;
