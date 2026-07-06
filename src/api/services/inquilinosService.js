import { mantenimientoApi } from '../axios.config';
import { INQUILINOS_ENDPOINTS } from '../endpoints';

const inquilinosService = {
  getInquilinos: async () => {
    const response = await mantenimientoApi.get(INQUILINOS_ENDPOINTS.GET_INQUILINOS);
    return response.data;
  },

  getInquilinoById: async (id) => {
    const response = await mantenimientoApi.get(INQUILINOS_ENDPOINTS.GET_INQUILINO(id));
    return response.data;
  },

  createInquilino: async (data) => {
    const response = await mantenimientoApi.post(INQUILINOS_ENDPOINTS.CREATE_INQUILINO, data);
    return response.data;
  },

  updateInquilino: async (id, data) => {
    const response = await mantenimientoApi.put(INQUILINOS_ENDPOINTS.UPDATE_INQUILINO(id), data);
    return response.data;
  },

  deleteInquilino: async (id) => {
    const response = await mantenimientoApi.delete(INQUILINOS_ENDPOINTS.DELETE_INQUILINO(id));
    return response.data;
  },

  syncFromPadron: async () => {
    const response = await mantenimientoApi.post(`${INQUILINOS_ENDPOINTS.GET_INQUILINOS}/sync-from-padron`);
    return response.data;
  },
};

export default inquilinosService;
