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
    totalInteres:  r.totalInteres  ?? 0,
    totalPagado:   r.totalPagado   ?? r.totalImportePagado ?? 0,
    totalTiendas:  r.totalTiendas  ?? r.cantidadTiendas    ?? (Array.isArray(r.detalle) ? r.detalle.length : 0),
    totalPagadas:  r.totalPagadas  ?? r.cantidadPagadas    ?? 0,
  };
};

const datos = (res) => res.data?.data ?? res.data;

const impuestosService = {
  obtenerConstantes: async () => {
    try {
      return datos(await mantenimientoApi.get(IMPUESTOS_ENDPOINTS.GET_CONSTANTES));
    } catch (e) { throw new Error(parseError(e)); }
  },

  guardarConstantes: async (dto) => {
    try {
      return datos(await mantenimientoApi.put(IMPUESTOS_ENDPOINTS.PUT_CONSTANTES, dto));
    } catch (e) { throw new Error(parseError(e)); }
  },

  listarPeriodos: async () => {
    try {
      return datos(await mantenimientoApi.get(IMPUESTOS_ENDPOINTS.GET_PERIODOS)) ?? [];
    } catch (e) { throw new Error(parseError(e)); }
  },

  /** { anio, mes, fechaVencimiento?, tipoCambio? } */
  crearPeriodo: async (dto) => {
    try {
      return datos(await mantenimientoApi.post(IMPUESTOS_ENDPOINTS.POST_PERIODO, dto));
    } catch (e) { throw new Error(parseError(e)); }
  },

  /** Vencimiento y tipo de cambio del período: { fechaVencimiento, tipoCambio }. */
  actualizarPeriodo: async (id, dto) => {
    try {
      return datos(await mantenimientoApi.put(IMPUESTOS_ENDPOINTS.ACTUALIZAR_PERIODO(id), dto));
    } catch (e) { throw new Error(parseError(e)); }
  },

  eliminarPeriodo: async (id) => {
    try {
      await mantenimientoApi.delete(IMPUESTOS_ENDPOINTS.ELIMINAR_PERIODO(id));
    } catch (e) { throw new Error(parseError(e)); }
  },

  reabrirPeriodo: async (id) => {
    try {
      return datos(await mantenimientoApi.post(IMPUESTOS_ENDPOINTS.REABRIR_PERIODO(id)));
    } catch (e) { throw new Error(parseError(e)); }
  },

  cerrarPeriodo: async (id) => {
    try {
      return datos(await mantenimientoApi.post(IMPUESTOS_ENDPOINTS.CERRAR_PERIODO(id)));
    } catch (e) { throw new Error(parseError(e)); }
  },

  /** Contratos vigentes con el impuesto calculado (sin grabar). tipoCambio opcional. */
  obtenerPropuesta: async (periodoId, tipoCambio) => {
    try {
      const params = tipoCambio !== undefined && tipoCambio !== null && tipoCambio !== ''
        ? { tipoCambio } : undefined;
      return datos(await mantenimientoApi.get(IMPUESTOS_ENDPOINTS.PROPUESTA(periodoId), { params }));
    } catch (e) { throw new Error(parseError(e)); }
  },

  /** Graba los contratos marcados: { tipoCambio, fechaEmision, regs }. */
  grabar: async (periodoId, dto) => {
    try {
      return normalizarResumen(datos(await mantenimientoApi.post(IMPUESTOS_ENDPOINTS.GRABAR(periodoId), dto)));
    } catch (e) { throw new Error(parseError(e)); }
  },

  obtenerResumen: async (periodoId) => {
    try {
      return normalizarResumen(datos(await mantenimientoApi.get(IMPUESTOS_ENDPOINTS.GET_RESUMEN(periodoId))));
    } catch (e) { throw new Error(parseError(e)); }
  },

  /** Datos de SUNAT: filas corregidas o nuevas (arrendamientoId 0). */
  guardarSunat: async (periodoId, filas) => {
    try {
      return normalizarResumen(datos(await mantenimientoApi.put(IMPUESTOS_ENDPOINTS.GUARDAR_SUNAT(periodoId), { filas })));
    } catch (e) { throw new Error(parseError(e)); }
  },

  eliminarFila: async (periodoId, arrendamientoId) => {
    try {
      return normalizarResumen(datos(await mantenimientoApi.delete(IMPUESTOS_ENDPOINTS.ELIMINAR_FILA(periodoId, arrendamientoId))));
    } catch (e) { throw new Error(parseError(e)); }
  },

  reporteAnual: async (anio) => {
    try {
      return datos(await mantenimientoApi.get(IMPUESTOS_ENDPOINTS.REPORTE_ANUAL, { params: { anio } }));
    } catch (e) { throw new Error(parseError(e)); }
  },
};

export default impuestosService;
