import { mantenimientoApi } from '../axios.config';
import { EGRESO_CAJA_ENDPOINTS } from '../endpoints';

const egresoCajaService = {
  getByRecibo: (recibo) =>
    mantenimientoApi.get(EGRESO_CAJA_ENDPOINTS.GET(recibo)).then((r) => r.data),

  grabar: (payload) =>
    mantenimientoApi.post(EGRESO_CAJA_ENDPOINTS.GRABAR, payload).then((r) => r.data),

  anular: (recibo) =>
    mantenimientoApi.delete(EGRESO_CAJA_ENDPOINTS.ANULAR(recibo)).then((r) => r.data),
};

export default egresoCajaService;