import { pisosApi } from '../axios.config';
import { LOCALES_COMERCIALES_ENDPOINTS } from '../endpoints';

const localesService = {
  getLocales: async () => {
    const response = await pisosApi.get(LOCALES_COMERCIALES_ENDPOINTS.GET_LOCALES);
    return response.data;
  },

  getLocalesByPiso: async (pisoId) => {
    const response = await pisosApi.get(LOCALES_COMERCIALES_ENDPOINTS.GET_LOCALES_BY_PISO(pisoId));
    return response.data;
  },

  getLocal: async (id) => {
    const response = await pisosApi.get(LOCALES_COMERCIALES_ENDPOINTS.GET_LOCAL(id));
    return response.data;
  },

  createLocal: async (data) => {
    const response = await pisosApi.post(LOCALES_COMERCIALES_ENDPOINTS.CREATE_LOCAL, data);
    return response.data;
  },

  updateLocal: async (id, data) => {
    const response = await pisosApi.put(LOCALES_COMERCIALES_ENDPOINTS.UPDATE_LOCAL(id), data);
    return response.data;
  },

  deleteLocal: async (id) => {
    const response = await pisosApi.delete(LOCALES_COMERCIALES_ENDPOINTS.DELETE_LOCAL(id));
    return response.data;
  },

  // Propietarios
  getPropietarios: async (tiendaId) => {
    const response = await pisosApi.get(LOCALES_COMERCIALES_ENDPOINTS.GET_PROPIETARIOS(tiendaId));
    return response.data;
  },

  addPropietario: async (tiendaId, data) => {
    const response = await pisosApi.post(LOCALES_COMERCIALES_ENDPOINTS.ADD_PROPIETARIO(tiendaId), data);
    return response.data;
  },

  updatePropietario: async (tiendaId, propietarioId, data) => {
    const response = await pisosApi.put(LOCALES_COMERCIALES_ENDPOINTS.UPDATE_PROPIETARIO(tiendaId, propietarioId), data);
    return response.data;
  },

  deletePropietario: async (tiendaId, propietarioId) => {
    const response = await pisosApi.delete(LOCALES_COMERCIALES_ENDPOINTS.DELETE_PROPIETARIO(tiendaId, propietarioId));
    return response.data;
  },
};

export default localesService;
