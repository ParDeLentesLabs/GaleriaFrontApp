import { mantenimientoApi } from '../axios.config';
import { CONSTANTES_ENDPOINTS } from '../endpoints';

const parseError = (e) =>
  e?.response?.data?.message || 'Error en módulo de constantes';

const constantesService = {
  listar: async () => {
    try {
      const res = await mantenimientoApi.get(CONSTANTES_ENDPOINTS.GET_ALL);
      return res.data?.data ?? res.data ?? [];
    } catch (e) { throw new Error(parseError(e)); }
  },

  actualizar: async (clave, valor) => {
    try {
      const res = await mantenimientoApi.put(CONSTANTES_ENDPOINTS.UPDATE(clave), { valor });
      return res.data?.data ?? res.data;
    } catch (e) { throw new Error(parseError(e)); }
  },

  crear: async (dto) => {
    try {
      const res = await mantenimientoApi.post(CONSTANTES_ENDPOINTS.CREATE, dto);
      return res.data?.data ?? res.data;
    } catch (e) { throw new Error(parseError(e)); }
  },

  eliminar: async (id) => {
    try {
      await mantenimientoApi.delete(CONSTANTES_ENDPOINTS.DELETE(id));
    } catch (e) { throw new Error(parseError(e)); }
  },
};

export default constantesService;
