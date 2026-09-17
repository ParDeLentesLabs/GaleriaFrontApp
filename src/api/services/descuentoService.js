import { mantenimientoApi } from '../axios.config';
import { DESCUENTO_ENDPOINTS } from '../endpoints';

const descuentoService = {
  listar: () =>
    mantenimientoApi.get(DESCUENTO_ENDPOINTS.GET_ALL).then(r => r.data),

  /** Contratos que empiezan a mitad del mes, con el descuento sugerido y su estado. */
  calcular: (mes, anno) =>
    mantenimientoApi.get(DESCUENTO_ENDPOINTS.CALCULAR(mes, anno)).then(r => r.data),

  /** Rebaja la cuota de mantenimiento de cada contrato. filas: [{ reg, descuento }] */
  aplicar: (mes, anno, filas) =>
    mantenimientoApi.post(DESCUENTO_ENDPOINTS.APLICAR, { mes, anno, filas }).then(r => r.data),

  /** Devuelve a la cuota lo descontado. */
  quitar: (id) =>
    mantenimientoApi.post(DESCUENTO_ENDPOINTS.QUITAR(id)).then(r => r.data),
};

export default descuentoService;
