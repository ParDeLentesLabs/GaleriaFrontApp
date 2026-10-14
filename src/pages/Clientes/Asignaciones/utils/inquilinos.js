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

/**
 * El nombre con que se graba un contrato (Padron.Nombre, obligatorio en la base): el de quien alquila, su razón social. No sale
 * del nombre del local, que es otra cosa y es opcional. Con un inquilino elegido es el suyo; si se escribió otro, vale lo escrito
 * (un inquilino que solo existe en el padrón no llega por su id, así que su nombre es el del contrato). Sin nombre escrito y sin
 * inquilino no hay a quién poner el contrato: es el único caso con error.
 *
 * @param {{nombre?: string, inquilinoId?: string|number}} form
 * @param {Array} inquilinos - la lista con la que se eligió
 * @returns {{nombre: string, inquilino: object|undefined, error: string|null}}
 */
export const nombreDelContrato = (form, inquilinos) => {
  const inquilino = (inquilinos ?? []).find((i) => claveInquilino(i) === String(form?.inquilinoId ?? ''));
  const nombre = String(form?.nombre ?? '').trim() || String(inquilino?.nombre ?? '').trim();
  if (!nombre) {
    return { nombre: '', inquilino, error: 'Elija un inquilino de la lista o escriba el nombre / razón social.' };
  }
  return { nombre: nombre.toUpperCase(), inquilino, error: null };
};

/**
 * El nombre del contrato después de elegir (o quitar) un inquilino en el formulario: con uno elegido pasa a ser el suyo; al quitarlo
 * se va con él si era el suyo, y si se había escrito otro se respeta.
 *
 * @param {{nombre?: string, inquilinoId?: string|number}} form - el formulario antes del cambio
 * @param {object|undefined} elegido - el inquilino que se eligió (undefined al quitarlo)
 * @param {Array} inquilinos - la lista con la que se eligió
 * @returns {string}
 */
export const nombreAlElegirInquilino = (form, elegido, inquilinos) => {
  if (elegido) return String(elegido.nombre ?? '');
  const anterior = (inquilinos ?? []).find((i) => claveInquilino(i) === String(form?.inquilinoId ?? ''));
  const eraDelAnterior = !!anterior
    && String(form?.nombre ?? '').trim().toUpperCase() === String(anterior.nombre ?? '').trim().toUpperCase();
  return eraDelAnterior ? '' : String(form?.nombre ?? '');
};
