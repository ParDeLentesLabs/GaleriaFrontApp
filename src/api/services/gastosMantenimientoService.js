import { mantenimientoApi } from '../axios.config';
import { GASTOS_MANT_ENDPOINTS } from '../endpoints';

const gastosMantenimientoService = {
  getPadron: () =>
    mantenimientoApi.get(GASTOS_MANT_ENDPOINTS.GET_PADRON).then(r => r.data),

  getConceptos: () =>
    mantenimientoApi.get(GASTOS_MANT_ENDPOINTS.GET_CONCEPTOS).then(r => r.data),

  getProximoRecibo: () =>
    mantenimientoApi.get(GASTOS_MANT_ENDPOINTS.GET_PROXIMO_RECIBO).then(r => r.data),

  getMesAnterior: (mes, anno, cconcepto) =>
    mantenimientoApi.get(GASTOS_MANT_ENDPOINTS.GET_MES_ANTERIOR(mes, anno, cconcepto)).then(r => r.data),

  generar: (payload) =>
    mantenimientoApi.post(GASTOS_MANT_ENDPOINTS.GENERAR, payload).then(r => r.data),
};

export default gastosMantenimientoService;
