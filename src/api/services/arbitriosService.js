import { mantenimientoApi } from '../axios.config';
import { ARBITRIOS_ENDPOINTS } from '../endpoints';

/**
 * Arbitrios: lo que la administración paga a la municipalidad por cada tienda. Factor por m² con
 * histórico, cálculo para todas las tiendas del catálogo y guardados del período con la foto de
 * cada tienda. No crea deudas a los inquilinos.
 */
const arbitriosService = {
  /** Todas las tiendas con su arbitrio calculado, el factor vigente y los totales. */
  getCalculo: (mes, anno) =>
    mantenimientoApi.get(ARBITRIOS_ENDPOINTS.CALCULO(mes, anno)).then(r => r.data),

  /** Histórico de factores, del más reciente al más antiguo. */
  getHistorialFactor: () =>
    mantenimientoApi.get(ARBITRIOS_ENDPOINTS.HISTORIAL_FACTOR).then(r => r.data),

  /** Registra un factor nuevo; el anterior queda en el histórico. */
  cambiarFactor: (valor, observacion) =>
    mantenimientoApi.post(ARBITRIOS_ENDPOINTS.FACTOR, { valor, observacion }).then(r => r.data),

  /**
   * Guarda los arbitrios del período y reemplaza al guardado anterior, que queda en el historial:
   * { mes, anno, ajustes: [{ tiendaId, monto }], excluidas: [tiendaId], redondear, confirmacion: 'SETIEMBRE 2026' }
   */
  generar: (payload) =>
    mantenimientoApi.post(ARBITRIOS_ENDPOINTS.GENERAR, payload).then(r => r.data),

  getGeneraciones: (anno) =>
    mantenimientoApi.get(ARBITRIOS_ENDPOINTS.GENERACIONES(anno)).then(r => r.data),

  getGeneracion: (id) =>
    mantenimientoApi.get(ARBITRIOS_ENDPOINTS.GENERACION(id)).then(r => r.data),
};

export default arbitriosService;
