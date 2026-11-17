import { useCallback, useEffect, useRef, useState } from 'react';
import { authService } from '../api/services';
import {
  leerInfoDeSesion,
  registrarActividad,
  ultimaActividad,
  ultimoContactoConServidor,
} from '../utils/sesionActividad';

// Las sesiones se cierran solas a los 30 minutos sin usar el sistema (el servidor manda el valor real al elegir galería).
const INACTIVIDAD_POR_OMISION_MIN = 30;
const AVISO_PREVIO_MS = 2 * 60 * 1000;

/** Cada cuánto se revisa si hay que avisar o cerrar. */
const REVISION_MS = 15 * 1000;

/** Si la persona trabaja sin hacer pedidos, se le avisa al servidor que sigue aquí cada tanto (menos que su límite). */
const LATIDO_CADA_MS = 4 * 60 * 1000;

const EVENTOS_DE_ACTIVIDAD = ['mousedown', 'keydown', 'wheel', 'touchstart', 'scroll', 'mousemove'];

/** Milisegundos sin uso que cierran la sesión, o null si el servidor dice 0 (sin cierre por inactividad). */
const msDeInactividad = () => {
  const valor = leerInfoDeSesion()?.inactividadMinutos;
  if (valor === 0) return null;
  const minutos = Number(valor);
  return (Number.isFinite(minutos) && minutos >= 5 ? minutos : INACTIVIDAD_POR_OMISION_MIN) * 60 * 1000;
};

/**
 * Cuándo vence la sesión (12 horas o la hora de cierre del día, lo que llegue antes), en milisegundos, o null si no se
 * sabe. El servidor manda la hora en UTC; si viene sin zona se lee como UTC, no como hora local.
 */
const vencimientoDeSesion = () => {
  const texto = leerInfoDeSesion()?.expiraEn;
  if (!texto || typeof texto !== 'string') return null;
  const conZona = /([zZ]|[+-]\d\d:?\d\d)$/.test(texto) ? texto : `${texto}Z`;
  const ms = Date.parse(conZona);
  return Number.isFinite(ms) ? ms : null;
};

/**
 * Cierre por inactividad (S-11). El servidor es quien decide —cierra la sesión a los 30 minutos sin pedidos—; aquí se hace
 * lo que el servidor no ve: sabe cuándo la persona está trabajando sin hacer pedidos (llenando un formulario largo) y se lo
 * dice con un «sigo aquí», y le avisa 2 minutos antes de que la sesión se cierre.
 *
 * Además, al llegar la hora en que vence la sesión (12 horas o las 8 p. m., lo que llegue antes) vuelve al ingreso sola.
 * Si el servidor manda `inactividadMinutos: 0` no hay cierre por inactividad ni aviso.
 *
 * @param {(motivo: 'inactividad' | 'vencida') => void} alCerrar Se llama cuando se cumple el tiempo: debe cerrar la sesión
 *   y volver al ingreso.
 * @returns {{ aviso: null | { segundos: number }, seguirTrabajando: () => void }}
 */
export function useSesionInactividad(alCerrar) {
  const [aviso, setAviso] = useState(null);
  const cerrando = useRef(false);
  const latidoEnCurso = useRef(false);

  const enviarLatido = useCallback(async () => {
    if (latidoEnCurso.current) return;
    latidoEnCurso.current = true;
    try {
      await authService.latido();
    } catch {
      // Si la sesión ya no sirve, el interceptor de axios vuelve al ingreso con el motivo.
    } finally {
      latidoEnCurso.current = false;
    }
  }, []);

  const seguirTrabajando = useCallback(() => {
    registrarActividad();
    setAviso(null);
    enviarLatido();
  }, [enviarLatido]);

  useEffect(() => {
    const alActuar = () => registrarActividad();
    EVENTOS_DE_ACTIVIDAD.forEach((nombre) => window.addEventListener(nombre, alActuar, { passive: true }));

    const revisar = () => {
      if (cerrando.current) return;
      const ahora = Date.now();

      // A su hora de cierre la pantalla vuelve al ingreso sola, sin esperar al próximo pedido.
      const vence = vencimientoDeSesion();
      if (vence !== null && ahora >= vence) {
        cerrando.current = true;
        setAviso(null);
        alCerrar('vencida');
        return;
      }

      const limite = msDeInactividad();
      const quieta = ahora - ultimaActividad();

      if (limite !== null && quieta >= limite) {
        cerrando.current = true;
        setAviso(null);
        alCerrar('inactividad');
        return;
      }

      if (limite !== null && quieta >= limite - AVISO_PREVIO_MS) {
        setAviso({ segundos: Math.max(1, Math.ceil((limite - quieta) / 1000)) });
        return;
      }
      setAviso((previo) => (previo ? null : previo));

      // Trabajó desde el último contacto con el servidor y ya pasó un rato: «sigo aquí».
      const sinContacto = ahora - ultimoContactoConServidor();
      if (sinContacto >= LATIDO_CADA_MS && ultimaActividad() > ultimoContactoConServidor()) {
        enviarLatido();
      }
    };

    // Al volver a la pestaña (o de la suspensión del equipo) se revisa en el acto, sin esperar el próximo turno.
    const alVolver = () => { if (document.visibilityState === 'visible') revisar(); };
    document.addEventListener('visibilitychange', alVolver);

    const reloj = setInterval(revisar, REVISION_MS);
    // Con el aviso a la vista la cuenta regresiva se mueve cada segundo.
    const cuenta = setInterval(() => {
      setAviso((previo) => {
        const limite = msDeInactividad();
        if (!previo || limite === null) return null;
        const quieta = Date.now() - ultimaActividad();
        const segundos = Math.ceil((limite - quieta) / 1000);
        return segundos <= 0 ? previo : { segundos };
      });
    }, 1000);

    revisar();

    return () => {
      EVENTOS_DE_ACTIVIDAD.forEach((nombre) => window.removeEventListener(nombre, alActuar));
      document.removeEventListener('visibilitychange', alVolver);
      clearInterval(reloj);
      clearInterval(cuenta);
    };
  }, [alCerrar, enviarLatido]);

  return { aviso, seguirTrabajando };
}

export default useSesionInactividad;
