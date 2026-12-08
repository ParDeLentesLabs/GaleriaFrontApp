import { mantenimientoApi } from '../axios.config';
import { EGRESO_CAJA_ENDPOINTS } from '../endpoints';

const egresoCajaService = {
  getByRecibo: (recibo) =>
    mantenimientoApi.get(EGRESO_CAJA_ENDPOINTS.GET(recibo)).then((r) => r.data),

  grabar: (payload) =>
    mantenimientoApi.post(EGRESO_CAJA_ENDPOINTS.GRABAR, payload).then((r) => r.data),

  // motivo: lo pide la API cuando el egreso es de un día con la caja cerrada.
  anular: (recibo, motivo = null) =>
    mantenimientoApi.delete(EGRESO_CAJA_ENDPOINTS.ANULAR(recibo), { params: motivo ? { motivo } : undefined }).then((r) => r.data),
};

export default egresoCajaService;