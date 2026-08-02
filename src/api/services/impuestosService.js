import { mantenimientoApi } from '../axios.config';
import { IMPUESTOS_ENDPOINTS } from '../endpoints';

const parseError = (e) =>
  e?.response?.data?.message || 'Error en módulo de impuestos';

const impuestosService = {
  obtenerConstantes: async () => {
    try {
      const res = await mantenimientoApi.get(IMPUESTOS_ENDPOINTS.GET_CONSTANTES);
      return res.data?.data ?? res.data;
    } catch (e) { throw new Error(parseError(e)); }
  },

  guardarConstantes: async (dto) => {
    try {
      const res = await mantenimientoApi.put(IMPUESTOS_ENDPOINTS.PUT_CONSTANTES, dto);
      return res.data?.data ?? res.data;
    } catch (e) { throw new Error(parseError(e)); }
  },

  listarPeriodos: async () => {
    try {
      const res = await mantenimientoApi.get(IMPUESTOS_ENDPOINTS.GET_PERIODOS);
      return res.data?.data ?? res.data ?? [];
    } catch (e) { throw new Error(parseError(e)); }
  },

  crearPeriodo: async (dto) => {
    try {
      const res = await mantenimientoApi.post(IMPUESTOS_ENDPOINTS.POST_PERIODO, dto);
      return res.data?.data ?? res.data;
    } catch (e) { throw new Error(parseError(e)); }
  },

  cerrarPeriodo: async (id) => {
    try {
      const res = await mantenimientoApi.post(IMPUESTOS_ENDPOINTS.CERRAR_PERIODO(id));
      return res.data?.data ?? res.data;
    } catch (e) { throw new Error(parseError(e)); }
  },

  generarArrendamiento: async (periodoId) => {
    try {
      const res = await mantenimientoApi.post(IMPUESTOS_ENDPOINTS.GENERAR(periodoId));
      return res.data?.data ?? res.data;
    } catch (e) { throw new Error(parseError(e)); }
  },

  obtenerResumen: async (periodoId) => {
    try {
      const res = await mantenimientoApi.get(IMPUESTOS_ENDPOINTS.GET_RESUMEN(periodoId));
      return res.data?.data ?? res.data;
    } catch (e) { throw new Error(parseError(e)); }
  },

  cargarHistoricos: async () => {
    try {
      const res = await mantenimientoApi.post(IMPUESTOS_ENDPOINTS.CARGAR_HISTORICOS);
      return res.data?.data ?? res.data;
    } catch (e) { throw new Error(parseError(e)); }
  },
};

export default impuestosService;
