import { mantenimientoApi } from '../axios.config';
import { DEUDAS_ENDPOINTS } from '../endpoints';

const deudasService = {
  generarAlquiler: async (lineas) => {
    const response = await mantenimientoApi.post(DEUDAS_ENDPOINTS.GENERAR_ALQUILER, { lineas });
    return response.data;
  },

  generarVarias: async (dto) => {
    const response = await mantenimientoApi.post(DEUDAS_ENDPOINTS.GENERAR_VARIAS, dto);
    return response.data;
  },

  generarArbitrios: async (dto) => {
    const response = await mantenimientoApi.post(DEUDAS_ENDPOINTS.GENERAR_ARBITRIOS, dto);
    return response.data;
  },

  buscarCtaCteRango: async (reciboDesde, reciboHasta) => {
    const response = await mantenimientoApi.get(DEUDAS_ENDPOINTS.CTACTE_BUSCAR(reciboDesde, reciboHasta));
    return response.data;
  },

  eliminarCtaCte: async (ids) => {
    const response = await mantenimientoApi.delete(DEUDAS_ENDPOINTS.CTACTE_ELIMINAR, { data: { ids } });
    return response.data;
  },
};

export default deudasService;
