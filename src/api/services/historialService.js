import { mantenimientoApi } from '../axios.config';
import { HISTORIAL_ENDPOINTS } from '../endpoints';

// Historial de un cliente o de una tienda: solo consulta. La clave de la persona («D:45678901», «I:7031»…) y el
// código de la tienda viajan como parámetros, no en la ruta: pueden traer espacios, barras y signos.
const historialService = {
  /** Personas y tiendas que coinciden con lo escrito (con menos de dos letras no trae nada). */
  buscar: (texto, { signal } = {}) =>
    mantenimientoApi.get(HISTORIAL_ENDPOINTS.BUSCAR, { params: { texto }, signal }).then((r) => r.data),

  /** La ficha completa de una persona: contratos, recibos, cuotas, descuentos y memorándums. */
  persona: (clave, { signal } = {}) =>
    mantenimientoApi.get(HISTORIAL_ENDPOINTS.PERSONA, { params: { clave }, signal }).then((r) => r.data),

  /** La ficha completa de una tienda: sus contratos de todos los inquilinos, recibos, cuotas y memorándums. */
  tienda: (codigo, { signal } = {}) =>
    mantenimientoApi.get(HISTORIAL_ENDPOINTS.TIENDA, { params: { codigo }, signal }).then((r) => r.data),
};

export default historialService;
