import { pisosApi } from '../axios.config';
import { SALUD_SISTEMA_ENDPOINTS } from '../endpoints';

const saludSistemaService = {
  get: async () => {
    const response = await pisosApi.get(SALUD_SISTEMA_ENDPOINTS.GET);
    return response.data;
  },
};

export default saludSistemaService;
