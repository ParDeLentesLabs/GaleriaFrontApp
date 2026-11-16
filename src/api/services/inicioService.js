import { mantenimientoApi } from '../axios.config';
import { INICIO_ENDPOINTS } from '../endpoints';

const inicioService = {
  /** Tablero de inicio: caja, deudas, contratos y pendientes del mes que el rol puede ver. */
  obtenerResumen: async () => {
    try {
      const res = await mantenimientoApi.get(INICIO_ENDPOINTS.RESUMEN);
      return res.data?.data ?? res.data;
    } catch (e) {
      throw new Error(e?.response?.data?.message || 'No se pudo cargar el tablero');
    }
  },
};

export default inicioService;
