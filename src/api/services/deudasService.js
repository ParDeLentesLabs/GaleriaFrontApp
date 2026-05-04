import { mantenimientoApi } from '../axios.config';
import { DEUDAS_ENDPOINTS } from '../endpoints';

const deudasService = {
  generarAlquiler: async (lineas) => {
    const response = await mantenimientoApi.post(DEUDAS_ENDPOINTS.GENERAR_ALQUILER, { lineas });
    return response.data;
  },
};

export default deudasService;
