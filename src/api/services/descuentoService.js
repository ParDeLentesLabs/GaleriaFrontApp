import { mantenimientoApi } from '../axios.config';
import { DESCUENTO_ENDPOINTS } from '../endpoints';

const descuentoService = {
  listar: () =>
    mantenimientoApi.get(DESCUENTO_ENDPOINTS.GET_ALL).then(r => r.data),

  crear: (dto) =>
    mantenimientoApi.post(DESCUENTO_ENDPOINTS.CREATE, dto).then(r => r.data),

  actualizar: (id, dto) =>
    mantenimientoApi.put(DESCUENTO_ENDPOINTS.UPDATE(id), dto).then(r => r.data),

  eliminar: (id) =>
    mantenimientoApi.delete(DESCUENTO_ENDPOINTS.DELETE(id)).then(r => r.data),

  calcular: (mes, anno) =>
    mantenimientoApi.get(DESCUENTO_ENDPOINTS.CALCULAR(mes, anno)).then(r => r.data),

  grabar: (filas) =>
    mantenimientoApi.post(DESCUENTO_ENDPOINTS.GRABAR, { filas }).then(r => r.data),
};

export default descuentoService;
