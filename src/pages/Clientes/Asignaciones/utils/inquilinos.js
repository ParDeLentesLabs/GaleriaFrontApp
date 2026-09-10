/**
 * Identifica una fila de la lista de inquilinos.
 *
 * `GET /api/inquilinos` mezcla dbo.Inquilino con los inquilinos que solo existen en
 * Padron, y a estos les asigna `id = 0` a propósito. Varios comparten ese id, así que
 * hay que distinguirlos por su documento o su nombre: con el id a secas, elegir a uno
 * seleccionaba siempre al primero de ellos y el contrato se guardaba con los datos de
 * otra persona.
 */
export const claveInquilino = (i) =>
  Number(i?.id) > 0 ? String(i.id) : `padron:${i?.dni || i?.ruc || i?.nombre || ''}`;
