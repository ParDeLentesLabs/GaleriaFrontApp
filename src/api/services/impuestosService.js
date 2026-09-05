import { mantenimientoApi } from '../axios.config';
import { IMPUESTOS_ENDPOINTS } from '../endpoints';

const parseError = (e) =>
  e?.response?.data?.message || 'Error en módulo de impuestos';

// El backend devuelve TotalMontoBruto / TotalMontoNeto / TotalImpuestoRenta / CantidadTiendas;
// las pantallas usan los nombres cortos. Se exponen ambos para que los KPI no salgan en 0.
const normalizarResumen = (r) => {
  if (!r || typeof r !== 'object') return r;
  return {
    ...r,
    totalBruto:    r.totalBruto    ?? r.totalMontoBruto    ?? 0,
    totalIGV:      r.totalIGV      ?? 0,
    totalNeto:     r.totalNeto     ?? r.totalMontoNeto     ?? 0,
    totalImpuesto: r.totalImpuesto ?? r.totalImpuestoRenta ?? 0,
    totalTiendas:  r.totalTiendas  ?? r.cantidadTiendas    ?? (Array.isArray(r.detalle) ? r.detalle.length : 0),
  };
};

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

  reabrirPeriodo: async (id) => {
    try {
      const res = await mantenimientoApi.post(IMPUESTOS_ENDPOINTS.REABRIR_PERIODO(id));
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
      return normalizarResumen(res.data?.data ?? res.data);
    } catch (e) { throw new Error(parseError(e)); }
  },

  obtenerResumen: async (periodoId) => {
    try {
      const res = await mantenimientoApi.get(IMPUESTOS_ENDPOINTS.GET_RESUMEN(periodoId));
      return normalizarResumen(res.data?.data ?? res.data);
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
