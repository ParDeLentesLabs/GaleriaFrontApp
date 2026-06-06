import { mantenimientoApi } from '../axios.config';
import { GASTOS_ENDPOINTS } from '../endpoints';

const gastosService = {
  getComprobantes: () =>
    mantenimientoApi.get(GASTOS_ENDPOINTS.GET_COMPROBANTES).then(r => r.data),

  getGasto: (documento, recibo) =>
    mantenimientoApi.get(GASTOS_ENDPOINTS.GET_GASTO(documento, recibo)).then(r => r.data),

  getAfiliado: (dni) =>
    mantenimientoApi.get(GASTOS_ENDPOINTS.GET_AFILIADO(dni)).then(r => r.data),

  grabar: (payload) =>
    mantenimientoApi.post(GASTOS_ENDPOINTS.GRABAR, payload).then(r => r.data),

  eliminar: (documento, recibo) =>
    mantenimientoApi.delete(GASTOS_ENDPOINTS.ELIMINAR(documento, recibo)).then(r => r.data),
};

export default gastosService;
