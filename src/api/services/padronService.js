import { mantenimientoApi } from '../axios.config';
import { MANTENIMIENTO_ENDPOINTS } from '../endpoints';

const padronService = {
  getPaged: (params) =>
    mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.GET_PADRON_PAGED, { params }).then(r => r.data),

  update: (id, dto) =>
    mantenimientoApi.put(MANTENIMIENTO_ENDPOINTS.UPDATE_PADRON(id), dto).then(r => r.data),

  create: (dto) =>
    mantenimientoApi.post(MANTENIMIENTO_ENDPOINTS.CREATE_PADRON, dto).then(r => r.data),

  /** Qué pasaría al anular el contrato: lo que se quita, lo que lo impide y qué queda de la tienda. */
  anulacion: (id) =>
    mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.ANULACION_PADRON(id)).then(r => r.data),

  /** Anula el contrato con su motivo (solo la administración). Un contrato con cobros no se anula (409). */
  anular: (id, motivo) =>
    mantenimientoApi.post(MANTENIMIENTO_ENDPOINTS.ANULAR_PADRON(id), { motivo }).then(r => r.data),

  /**
   * Contrato vigente (o a futuro) de la tienda que termina último: un contrato nuevo en esa tienda tiene que
   * empezar el día en que este termina. null si la tienda está libre.
   */
  vigenteDeTienda: (puesto) =>
    mantenimientoApi.get(MANTENIMIENTO_ENDPOINTS.VIGENTE_DE_TIENDA, { params: { puesto } })
      .then(r => r.data?.contrato ?? null),

  /** Genera la deuda de alquiler del contrato: una cuota por mes del plazo. */
  generarCuotas: (id) =>
    mantenimientoApi.post(MANTENIMIENTO_ENDPOINTS.GENERAR_CUOTAS_PADRON(id)).then(r => r.data),
};

export default padronService;
