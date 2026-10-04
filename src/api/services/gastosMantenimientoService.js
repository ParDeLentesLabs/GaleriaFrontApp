import { mantenimientoApi } from '../axios.config';
import { GASTOS_MANT_ENDPOINTS } from '../endpoints';

const gastosMantenimientoService = {
  getPadron: () =>
    mantenimientoApi.get(GASTOS_MANT_ENDPOINTS.GET_PADRON).then(r => r.data),

  /** Padron con el estado del cargo del periodo: ya generado, importe, recibo y cobrado. */
  getPadronPeriodo: (mes, anno, cconcepto) =>
    mantenimientoApi
      .get(GASTOS_MANT_ENDPOINTS.GET_PADRON_PERIODO(mes, anno, cconcepto))
      .then(r => r.data),

  getConceptos: () =>
    mantenimientoApi.get(GASTOS_MANT_ENDPOINTS.GET_CONCEPTOS).then(r => r.data),

  getProximoRecibo: () =>
    mantenimientoApi.get(GASTOS_MANT_ENDPOINTS.GET_PROXIMO_RECIBO, { timeout: 8000 }).then(r => r.data),

  getMesAnterior: (mes, anno, cconcepto) =>
    mantenimientoApi.get(GASTOS_MANT_ENDPOINTS.GET_MES_ANTERIOR(mes, anno, cconcepto)).then(r => r.data),

  generar: (payload) =>
    mantenimientoApi.post(GASTOS_MANT_ENDPOINTS.GENERAR, payload).then(r => r.data),

  getPadronLuz: () =>
    mantenimientoApi.get(GASTOS_MANT_ENDPOINTS.GET_PADRON_LUZ).then(r => r.data),

  actualizarLecturas: (payload) =>
    mantenimientoApi.put(GASTOS_MANT_ENDPOINTS.PUT_LECTURAS, payload).then(r => r.data),

  getPadronAgua: () =>
    mantenimientoApi.get(GASTOS_MANT_ENDPOINTS.GET_PADRON_AGUA).then(r => r.data),

  actualizarLecturasAgua: (payload) =>
    mantenimientoApi.put(GASTOS_MANT_ENDPOINTS.PUT_LECTURAS_AGUA, payload).then(r => r.data),

  getFactorAgua: () =>
    mantenimientoApi.get(GASTOS_MANT_ENDPOINTS.GET_FACTOR_AGUA).then(r => r.data),
};

export default gastosMantenimientoService;
