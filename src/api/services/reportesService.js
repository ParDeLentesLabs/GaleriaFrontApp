import { mantenimientoApi } from '../axios.config';
import { REPORTES_ENDPOINTS } from '../endpoints';

const parseError = (e) =>
  e?.response?.data?.message || 'Error al obtener reporte';

const reportesService = {
  movimientoCaja: async (params = {}) => {
    try {
      const res = await mantenimientoApi.get(REPORTES_ENDPOINTS.MOVIMIENTO_CAJA(params));
      return res.data?.data ?? res.data ?? [];
    } catch (e) { throw new Error(parseError(e)); }
  },

  /** Caja completa: { saldoAnteriorSoles, saldoAnteriorDolares, movimientos[] }. */
  caja: async (params = {}) => {
    try {
      const res = await mantenimientoApi.get(REPORTES_ENDPOINTS.CAJA(params));
      return res.data?.data ?? res.data ?? { saldoAnteriorSoles: 0, saldoAnteriorDolares: 0, movimientos: [] };
    } catch (e) { throw new Error(parseError(e)); }
  },

  recibosAnulados: async (params = {}) => {
    try {
      const res = await mantenimientoApi.get(REPORTES_ENDPOINTS.RECIBOS_ANULADOS(params));
      return res.data?.data ?? res.data ?? [];
    } catch (e) { throw new Error(parseError(e)); }
  },

  /** Cobros contra anulados del período: { emitidos, vigentes, anulados, porcentajeAnulado, sinVolverACobrar, porDia[], porConcepto[], porCajero[], recibosAnulados[] }. */
  cobrosAnulaciones: async (params = {}) => {
    try {
      const res = await mantenimientoApi.get(REPORTES_ENDPOINTS.COBROS_ANULACIONES(params));
      return res.data?.data ?? res.data ?? null;
    } catch (e) { throw new Error(parseError(e)); }
  },

  fechasVencimiento: async (params = {}) => {
    try {
      const res = await mantenimientoApi.get(REPORTES_ENDPOINTS.FECHAS_VENCIMIENTO(params));
      return res.data?.data ?? res.data ?? [];
    } catch (e) { throw new Error(parseError(e)); }
  },

  /** Vencimientos mensuales de alquiler («ALQUILERES» de FoxPro). */
  vencimientosAlquiler: async (params = {}) => {
    try {
      const res = await mantenimientoApi.get(REPORTES_ENDPOINTS.VENCIMIENTOS_ALQUILER(params));
      return res.data?.data ?? res.data ?? [];
    } catch (e) { throw new Error(parseError(e)); }
  },

  detalleGastos: async (params = {}) => {
    try {
      const res = await mantenimientoApi.get(REPORTES_ENDPOINTS.DETALLE_GASTOS(params));
      return res.data?.data ?? res.data ?? [];
    } catch (e) { throw new Error(parseError(e)); }
  },

  deudasMantenimiento: async (params = {}) => {
    try {
      const res = await mantenimientoApi.get(REPORTES_ENDPOINTS.DEUDAS_MANTENIMIENTO(params));
      return res.data?.data ?? res.data ?? [];
    } catch (e) { throw new Error(parseError(e)); }
  },

  egresoCaja: async (params = {}) => {
    try {
      const res = await mantenimientoApi.get(REPORTES_ENDPOINTS.EGRESO_CAJA_REPORTE(params));
      return res.data?.data ?? res.data ?? [];
    } catch (e) { throw new Error(parseError(e)); }
  },

  deudaCobranza: async (filtro) => {
    try {
      const res = await mantenimientoApi.get(REPORTES_ENDPOINTS.DEUDA_COBRANZA(filtro));
      return res.data?.data ?? res.data ?? null;
    } catch (e) { throw new Error(parseError(e)); }
  },

  acumuladoIngresos: async (anio, rango) => {
    try {
      const res = await mantenimientoApi.get(REPORTES_ENDPOINTS.ACUMULADO_INGRESOS(anio, rango));
      return res.data?.data ?? res.data ?? [];
    } catch (e) { throw new Error(parseError(e)); }
  },

  acumuladoEgresos: async (anio, rango) => {
    try {
      const res = await mantenimientoApi.get(REPORTES_ENDPOINTS.ACUMULADO_EGRESOS(anio, rango));
      return res.data?.data ?? res.data ?? [];
    } catch (e) { throw new Error(parseError(e)); }
  },

  /** Egresos del año agrupados por concepto (el subtotal por CONCEPTO de FoxPro). */
  acumuladoEgresosConceptos: async (anio, grupo) => {
    try {
      const res = await mantenimientoApi.get(REPORTES_ENDPOINTS.ACUMULADO_EGRESOS_CONCEPTOS(anio, grupo));
      return res.data?.data ?? res.data ?? [];
    } catch (e) { throw new Error(parseError(e)); }
  },
};

export default reportesService;
