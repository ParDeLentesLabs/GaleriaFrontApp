import { mantenimientoApi } from '../axios.config';
import { MANTENIMIENTO_ENDPOINTS } from '../endpoints';

const padronService = {
  getPaged: (params) =>
    mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.GET_PADRON_PAGED, { params }).then(r => r.data),

  update: (id, dto) =>
    mantenimientoApi.put(MANTENIMIENTO_ENDPOINTS.UPDATE_PADRON(id), dto).then(r => r.data),

  create: (dto) =>
    mantenimientoApi.post(MANTENIMIENTO_ENDPOINTS.CREATE_PADRON, dto).then(r => r.data),

  delete: (id) =>
    mantenimientoApi.delete(MANTENIMIENTO_ENDPOINTS.DELETE_PADRON(id)).then(r => r.data),

  /** Genera la deuda de alquiler del contrato: una cuota por mes del plazo. */
  generarCuotas: (id) =>
    mantenimientoApi.post(MANTENIMIENTO_ENDPOINTS.GENERAR_CUOTAS_PADRON(id)).then(r => r.data),
};

export default padronService;
