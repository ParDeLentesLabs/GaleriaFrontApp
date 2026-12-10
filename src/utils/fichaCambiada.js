/**
 * S-32 (auditoría multi-galería del 09/12/2026): dos personas editan la misma ficha (contrato, inquilino, tienda o piso).
 * Cada ficha trae su `version` al leerse y se devuelve al guardar; si otra persona guardó antes, la API responde 409
 * FICHA_CAMBIADA y no pisa nada. La pantalla avisa, cierra la edición y recarga la lista para que se vuelva a abrir con lo
 * último.
 */
export const FICHA_CAMBIADA = 'FICHA_CAMBIADA';

export const esFichaCambiada = (err) =>
  err?.response?.status === 409 && err?.response?.data?.codigo === FICHA_CAMBIADA;

export const mensajeFichaCambiada = (err) => err?.response?.data?.message
  || 'Mientras usted editaba, otra persona guardó cambios. Lo suyo no se guardó: vuelva a abrir la ficha y repita su cambio.';
