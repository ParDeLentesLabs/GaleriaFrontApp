import axios from 'axios';
import { CLAVES_DE_SESION_EXTRA, registrarContacto } from '../utils/sesionActividad';
import { esRespuestaDeServidorCaido, hayConexion, seQuedoSinRespuesta } from '../utils/estadoConexion';
import { CABECERA_GALERIA, GALERIA_CAMBIADA, galeriaDeEstaPestana, recargarConLaGaleriaVigente } from '../utils/galeriaPestana';

// Default backend for local frontend development when no .env variables are provided.
const DEFAULT_API_BASE_URL = 'http://localhost:5094';

// Lo que se borra cuando la sesión vence (lo mismo que authService.clearAuthStorage, que no se
// importa aquí para no crear una dependencia circular).
const CLAVES_SESION = ['authToken', 'user', 'selectedGaleria', 'empresasDisponibles', 'preAuthEmail', ...CLAVES_DE_SESION_EXTRA];

// El servidor cierra la sesión por inactividad, al llegar a su límite, al salir o cuando la administración cambia algo de
// la persona: cada caso trae su `codigo` y su `message`, que el ingreso muestra tal cual (S-11).
const CODIGOS_CON_MOTIVO = ['USUARIO_INACTIVO', 'CUENTA_BLOQUEADA'];
const traeMotivoDeCierre = (data) => Boolean(data?.message)
  && (String(data?.codigo || '').startsWith('SESION_') || CODIGOS_CON_MOTIVO.includes(data?.codigo));

// Por qué se cortó la sesión (cuenta desactivada o vencida): lo muestra la pantalla de ingreso una vez (B-35).
export const CLAVE_MOTIVO_FIN_SESION = 'motivoFinSesion';

// En estos pedidos un 401 significa usuario o contraseña incorrectos: lo muestra el formulario.
// Recargar la página, como con una sesión vencida, borraba el mensaje antes de que se viera.
const RUTAS_DE_INGRESO = ['/api/auth/login', '/api/auth/google'];
const esRutaDeIngreso = (url = '') => RUTAS_DE_INGRESO.some((ruta) => url.split('?')[0].endsWith(ruta));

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
        // La galería que muestra esta pestaña: si otra pestaña cambió de galería, la API responde 409 (S-31).
        const galeria = galeriaDeEstaPestana();
        if (galeria) config.headers[CABECERA_GALERIA] = String(galeria);
      }
      // Cada pedido ya cuenta como uso de la sesión para el servidor (salvo los de segundo plano).
      registrarContacto();
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Interceptor para manejar respuestas y errores
  instance.interceptors.response.use(
    (response) => {
      hayConexion();
      return response;
    },
    (error) => {
      // ¿El servidor contestó? Con un 4xx o un 500 sí. Sin respuesta (red caída, servidor apagado, tiempo agotado) o con el
      // 502/503/504 del proxy cuando la API no está (despliegue, reinicio), no: la franja común de aviso lo dice (B-22).
      if (!axios.isCancel(error)) {
        if (!error.response || esRespuestaDeServidorCaido(error.response.status)) seQuedoSinRespuesta();
        else hayConexion();
      }

      if (error.response) {
        const { status, data, config } = error.response;

        // ASP.NET devuelve los errores de validacion en { errors: { Campo: [...] } },
        // sin 'message'. Las pantallas leen data.message, asi que al usuario le
        // llegaba "Request failed with status code 400" en vez del motivo. Se rellena
        // aqui una sola vez para que todas lo aprovechen sin tocar cada catch.
        if (data && typeof data === 'object' && !data.message) {
          const validaciones = data.errors && typeof data.errors === 'object'
            ? Object.values(data.errors).flat().filter(Boolean)
            : [];
          if (validaciones.length > 0) data.message = validaciones.join(' ');
          else if (typeof data.title === 'string' && data.title) data.message = data.title;
        }

        switch (status) {
          case 401:
            if (esRutaDeIngreso(config?.url)) break;
            // S-30: elegir una galería en la que no tiene rol no cierra la sesión; la pantalla de galerías lo avisa.
            if (data?.codigo === 'SIN_ROL_EN_GALERIA') break;
            if (localStorage.getItem('authToken')) {
              try {
                sessionStorage.setItem(CLAVE_MOTIVO_FIN_SESION, traeMotivoDeCierre(data)
                  ? data.message
                  : 'La sesión terminó: vuelva a ingresar.');
              } catch { /* sin sessionStorage el ingreso sale sin el motivo */ }
            }
            CLAVES_SESION.forEach((clave) => localStorage.removeItem(clave));
            if (window.location.pathname !== '/') window.location.href = '/';
            break;
          case 409:
            if (data?.codigo === GALERIA_CAMBIADA) recargarConLaGaleriaVigente(data.message);
            else console.error(`[API 409] ${config?.method?.toUpperCase()} ${config?.url}`, data);
            break;
          case 403:
            console.warn(`[API 403] Acceso prohibido — ${config?.method?.toUpperCase()} ${config?.url}`);
            break;
          case 500: {
            const label = `[API 500] ${config?.method?.toUpperCase()} ${config?.url}`;
            console.group(label);
            if (data?.type)        console.error('Tipo:           ', data.type);
            if (data?.message)     console.error('Mensaje:        ', data.message);
            if (data?.innerException) console.error('InnerException: ', data.innerException);
            if (data?.stackTrace)  console.error('Stack trace:\n'  , data.stackTrace);
            if (!data?.type)       console.error('Respuesta:      ', data);
            console.groupEnd();
            break;
          }
          default:
            console.error(`[API ${status}] ${config?.method?.toUpperCase()} ${config?.url}`, data);
        }
      } else if (error.request) {
        if (error?.response?.data?.referencia)
        console.error('[API] Error del servidor. Código de referencia:', error.response.data.referencia);
      console.error('[API] Sin respuesta del servidor:', error.request);
      } else {
        console.error('[API] Error al configurar petición:', error.message);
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
