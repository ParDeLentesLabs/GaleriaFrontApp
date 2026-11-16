import { mantenimientoApi } from '../axios.config';
import { CONCEPTO_EGRESO_ENDPOINTS } from '../endpoints';

const conceptoEgresoService = {
  getAll: () =>
    mantenimientoApi.get(CONCEPTO_EGRESO_ENDPOINTS.GET_ALL).then((r) => r.data),

  create: (data) =>
    mantenimientoApi.post(CONCEPTO_EGRESO_ENDPOINTS.CREATE, data).then((r) => r.data),

  update: (id, data) =>
    mantenimientoApi.put(CONCEPTO_EGRESO_ENDPOINTS.UPDATE(id), data).then((r) => r.data),

  remove: (id) =>
    mantenimientoApi.delete(CONCEPTO_EGRESO_ENDPOINTS.DELETE(id)).then((r) => r.data),
};

export default conceptoEgresoService;
