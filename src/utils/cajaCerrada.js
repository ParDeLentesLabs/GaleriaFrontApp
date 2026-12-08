/**
 * Cierre de caja (revisión funcional del 07/12/2026): si la caja del día ya está cerrada, la API responde 409 con
 * `codigo` CAJA_CERRADA (no es de la administración: no se puede) o CAJA_CERRADA_MOTIVO (la administración puede seguir
 * con un motivo, que queda anotado como «caja reabierta").
 */
export const CAJA_CERRADA = 'CAJA_CERRADA';
export const CAJA_CERRADA_MOTIVO = 'CAJA_CERRADA_MOTIVO';

/**
 * Llama a `enviar(null)`; si la API pide el motivo de la caja cerrada, se lo pregunta a quien opera y reintenta una vez
 * con `enviar(motivo)`. Si no escribe motivo, lanza un error con `cancelado = true` y no se grabó nada.
 * @param {(motivo: string|null) => Promise<any>} enviar
 */
export async function conMotivoSiCajaCerrada(enviar) {
  try {
    return await enviar(null);
  } catch (err) {
    const datos = err?.response?.data;
    if (err?.response?.status !== 409 || datos?.codigo !== CAJA_CERRADA_MOTIVO) throw err;
    const motivo = window.prompt(`${datos.message}\n\nMotivo:`);
    if (!motivo || !motivo.trim()) {
      const cancelado = new Error('No se escribió el motivo: no se grabó nada.');
      cancelado.cancelado = true;
      throw cancelado;
    }
    return enviar(motivo.trim());
  }
}
