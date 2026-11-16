import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { authApi } from '../api/axios.config';
import { AUTH_ENDPOINTS } from '../api/endpoints';
import { useToast } from '../context/ToastContext';
import {
  esRespuestaDeServidorCaido,
  estaSinConexion,
  hayConexion,
  seQuedoSinRespuesta,
  suscribirseAlEstadoDeConexion,
} from '../utils/estadoConexion';

/** Mientras no haya conexión se vuelve a probar sola cada tanto, sin pedirle nada a la persona. */
const PRUEBA_CADA_MS = 8 * 1000;
const PRUEBA_TOPE_MS = 5 * 1000;

/**
 * Franja de «sin conexión con el servidor» (B-22 del CODIGO 123). La enciende el interceptor de axios cuando un pedido se queda
 * sin respuesta y se apaga cuando el servidor vuelve a contestar. Así una lista o un formulario vacíos por un corte no pasan por
 * «no hay datos»: la franja dice que el servidor no responde y que lo que se vea puede estar incompleto.
 */
export default function AvisoSinConexion() {
  const sinConexion = useSyncExternalStore(suscribirseAlEstadoDeConexion, estaSinConexion);
  const { notify } = useToast();
  const [probando, setProbando] = useState(false);
  const estabaCaido = useRef(false);

  // Una prueba liviana contra la API, sin mandar la sesión: `verify` la pide, así que contesta 401 si la API está y el proxy
  // responde 502/503/504 si no. La raíz «/» no sirve: en dev y QA es la del propio front y contesta siempre.
  const probar = useCallback(async () => {
    setProbando(true);
    const control = new AbortController();
    const tope = setTimeout(() => control.abort(), PRUEBA_TOPE_MS);
    try {
      const respuesta = await fetch(`${authApi.defaults.baseURL}${AUTH_ENDPOINTS.VERIFY}`, { cache: 'no-store', signal: control.signal });
      if (!esRespuestaDeServidorCaido(respuesta.status)) hayConexion();
    } catch {
      // sigue sin responder: la franja se queda y se vuelve a probar
    } finally {
      clearTimeout(tope);
      setProbando(false);
    }
  }, []);

  // El navegador también sabe cuándo se cae la red del equipo.
  useEffect(() => {
    const alPerderLaRed = () => seQuedoSinRespuesta();
    window.addEventListener('offline', alPerderLaRed);
    window.addEventListener('online', probar);
    return () => {
      window.removeEventListener('offline', alPerderLaRed);
      window.removeEventListener('online', probar);
    };
  }, [probar]);

  useEffect(() => {
    if (!sinConexion) return undefined;
    const id = setInterval(probar, PRUEBA_CADA_MS);
    return () => clearInterval(id);
  }, [sinConexion, probar]);

  // Al volver, se dice una vez (lo que haya quedado vacío se recupera abriendo la pantalla otra vez).
  useEffect(() => {
    if (sinConexion) {
      estabaCaido.current = true;
    } else if (estabaCaido.current) {
      estabaCaido.current = false;
      notify('Volvió la conexión con el servidor. Si una pantalla quedó vacía, vuelva a abrirla.', 'success', 6000);
    }
  }, [sinConexion, notify]);

  if (!sinConexion) return null;

  return (
    <div
      className="alert alert-warning d-flex align-items-center gap-2 mb-0 rounded-0 border-0 border-bottom py-2 px-3"
      role="alert"
      style={{ fontSize: '0.875rem' }}
    >
      <i className="bi bi-wifi-off flex-shrink-0" aria-hidden="true" />
      <span className="flex-grow-1">
        <strong>Sin conexión con el servidor.</strong> Lo que ve puede estar incompleto y lo que grabe podría no guardarse.
        Se vuelve a probar solo cada pocos segundos.
      </span>
      <button type="button" className="btn btn-sm btn-outline-dark flex-shrink-0" onClick={probar} disabled={probando}>
        {probando ? 'Probando…' : 'Reintentar ahora'}
      </button>
    </div>
  );
}
