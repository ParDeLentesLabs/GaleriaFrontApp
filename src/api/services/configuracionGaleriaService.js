import { pisosApi } from '../axios.config';
import { CONFIGURACION_GALERIA_ENDPOINTS } from '../endpoints';

const configuracionGaleriaService = {
  get: async () => {
    const response = await pisosApi.get(CONFIGURACION_GALERIA_ENDPOINTS.GET);
    return response.data;
  },

  update: async (data) => {
    const response = await pisosApi.put(CONFIGURACION_GALERIA_ENDPOINTS.UPDATE, data);
    return response.data;
  },
};

export default configuracionGaleriaService;
