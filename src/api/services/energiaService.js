import { mantenimientoApi } from '../axios.config';
import { ENERGIA_ENDPOINTS } from '../endpoints';

/**
 * Cálculo de consumo de energía eléctrica, como la pantalla del sistema anterior: lecturas de los
 * medidores, los pasos para convertirlas mes a mes y la deuda de cada inquilino.
 */
const energiaService = {
  /** Tiendas activas con sus lecturas, el consumo, el factor vigente y la deuda del período. */
  getCalculo: (mes, anno) =>
    mantenimientoApi.get(ENERGIA_ENDPOINTS.CALCULO(mes, anno)).then(r => r.data),

  /** Factor (soles por kW) y redondeo hacia arriba a soles enteros. */
  guardarConfiguracion: (factor, redondear) =>
    mantenimientoApi.put(ENERGIA_ENDPOINTS.CONFIGURACION, { factor, redondear }).then(r => r.data),

  /** Una lectura de una tienda: campo 'anterior', 'actual' o 'manual'. Devuelve la fila al día. */
  guardarLectura: (padronId, mes, anno, campo, valor) =>
    mantenimientoApi.put(ENERGIA_ENDPOINTS.LECTURA(padronId, mes, anno), { campo, valor }).then(r => r.data),

  /** Varias lecturas manuales: [{ padronId, valor }]. */
  guardarLecturasManuales: (lineas) =>
    mantenimientoApi.put(ENERGIA_ENDPOINTS.LECTURAS_MANUALES, { lineas }).then(r => r.data),

  /** Paso 2: la L. Actual pasa a L. Anterior. */
  convertirActualEnAnterior: () =>
    mantenimientoApi.post(ENERGIA_ENDPOINTS.ACTUAL_EN_ANTERIOR).then(r => r.data),

  /** Paso 3: la lectura manual pasa a L. Actual y queda en el historial del período. */
  convertirManualEnActual: (mes, anno) =>
    mantenimientoApi.post(ENERGIA_ENDPOINTS.MANUAL_EN_ACTUAL, { mes, anno }).then(r => r.data),

  /**
   * Genera la deuda del período:
   * { mes, anno, factor, redondear, fechaEmision, fechaVencimiento, lecturaHasta, excluidas: [padronId], confirmacion }
   */
  generar: (payload) =>
    mantenimientoApi.post(ENERGIA_ENDPOINTS.GENERAR, payload).then(r => r.data),
};

export default energiaService;
