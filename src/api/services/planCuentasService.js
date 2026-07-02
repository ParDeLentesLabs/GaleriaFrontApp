import { mantenimientoApi } from '../axios.config';
import { CONCEPTO_EGRESO_ENDPOINTS } from '../endpoints';

const planCuentasService = {
  listar: () =>
    mantenimientoApi.get(CONCEPTO_EGRESO_ENDPOINTS.GET_ALL).then(r => r.data),

  crear: (dto) =>
    mantenimientoApi.post(CONCEPTO_EGRESO_ENDPOINTS.CREATE, dto).then(r => r.data),

  actualizar: (id, dto) =>
    mantenimientoApi.put(CONCEPTO_EGRESO_ENDPOINTS.UPDATE(id), dto).then(r => r.data),

  eliminar: (id) =>
    mantenimientoApi.delete(CONCEPTO_EGRESO_ENDPOINTS.DELETE(id)).then(r => r.data),
};

export default planCuentasService;
