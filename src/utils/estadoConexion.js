// ¿El servidor responde? Lo anota el interceptor de axios con cada pedido (B-22 del CODIGO 123): sin conexión, varias pantallas
// mostraban una lista o un formulario vacíos como si no hubiera datos (Situación Actual con 0 contratos y S/ 0.00, Egreso de Caja
// en blanco). La franja común de aviso (components/AvisoSinConexion) dice la verdad en todas, sin tocar cada pantalla.

let sinConexion = false;
const oyentes = new Set();

const cambiar = (valor) => {
  if (sinConexion === valor) return;
  sinConexion = valor;
  oyentes.forEach((avisar) => avisar());
};

/** Un pedido llegó al servidor y este contestó (con cualquier código: un 4xx o un 500 también son una respuesta). */
export const hayConexion = () => cambiar(false);

/** Un pedido se quedó sin respuesta: red caída, servidor apagado o reiniciándose, tiempo agotado, o el 502/503/504 del proxy. */
export const seQuedoSinRespuesta = () => cambiar(true);

/** Este código lo manda el proxy (nginx) cuando la API no está (despliegue, reinicio): para la persona es lo mismo que no tener conexión. */
export const esRespuestaDeServidorCaido = (estado) => estado === 502 || estado === 503 || estado === 504;

export const estaSinConexion = () => sinConexion;

/** Para useSyncExternalStore: avisa cuando cambia el estado y devuelve cómo dejar de escuchar. */
export const suscribirseAlEstadoDeConexion = (avisar) => {
  oyentes.add(avisar);
  return () => oyentes.delete(avisar);
};
