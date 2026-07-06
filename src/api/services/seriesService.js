import { mantenimientoApi } from '../axios.config';
import { SERIES_ENDPOINTS } from '../endpoints';

const parseError = (e) =>
  e?.response?.data?.message || 'Error en módulo de series';

const seriesService = {
  listar: async () => {
    try {
      const res = await mantenimientoApi.get(SERIES_ENDPOINTS.GET_ALL);
      return res.data?.data ?? res.data ?? [];
    } catch (e) { throw new Error(parseError(e)); }
  },

  crear: async (dto) => {
    try {
      const res = await mantenimientoApi.post(SERIES_ENDPOINTS.CREATE, dto);
      return res.data?.data ?? res.data;
    } catch (e) { throw new Error(parseError(e)); }
  },

  actualizar: async (id, dto) => {
    try {
      const res = await mantenimientoApi.put(SERIES_ENDPOINTS.UPDATE(id), dto);
      return res.data?.data ?? res.data;
    } catch (e) { throw new Error(parseError(e)); }
  },

  eliminar: async (id) => {
    try {
      await mantenimientoApi.delete(SERIES_ENDPOINTS.DELETE(id));
    } catch (e) { throw new Error(parseError(e)); }
  },
};

export default seriesService;
