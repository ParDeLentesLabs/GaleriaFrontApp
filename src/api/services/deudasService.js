import { mantenimientoApi } from '../axios.config';
import { DEUDAS_ENDPOINTS } from '../endpoints';

const deudasService = {
  generarAlquiler: async (lineas) => {
    const response = await mantenimientoApi.post(DEUDAS_ENDPOINTS.GENERAR_ALQUILER, { lineas });
    return response.data;
  },

  /** Cuotas de alquiler ya generadas del contrato (tienda + Reg), con lo cobrado de cada una. */
  cuotasAlquiler: async (tienda, reg) => {
    const response = await mantenimientoApi.get(DEUDAS_ENDPOINTS.CUOTAS_ALQUILER_CONTRATO(tienda, reg));
    return response.data;
  },

  /** Corrige importe, moneda y vencimiento de cuotas pendientes: [{ id, importe, moneda, fechaVencimiento }]. */
  modificarCuotasAlquiler: async (cuotas) => {
    const response = await mantenimientoApi.put(DEUDAS_ENDPOINTS.CUOTAS_ALQUILER, { cuotas });
    return response.data;
  },

  /** Borra cuotas pendientes (sin cobros ni descuento). */
  eliminarCuotasAlquiler: async (ids) => {
    const response = await mantenimientoApi.delete(DEUDAS_ENDPOINTS.CUOTAS_ALQUILER, { data: { ids } });
    return response.data;
  },

  generarVarias: async (dto) => {
    const response = await mantenimientoApi.post(DEUDAS_ENDPOINTS.GENERAR_VARIAS, dto);
    return response.data;
  },

  /** Conceptos de cobro y si se generan en Deudas Varias (con el motivo si no). */
  conceptosVarias: async () => {
    const response = await mantenimientoApi.get(DEUDAS_ENDPOINTS.VARIAS_CONCEPTOS);
    return response.data;
  },

  /** Tiendas del rango que recibirían el cargo, y las que ya lo tienen en el mes. */
  tiendasVarias: async (params) => {
    const response = await mantenimientoApi.get(DEUDAS_ENDPOINTS.VARIAS_TIENDAS(params));
    return response.data;
  },

  buscarCtaCteRango: async (reciboDesde, reciboHasta) => {
    const response = await mantenimientoApi.get(DEUDAS_ENDPOINTS.CTACTE_BUSCAR(reciboDesde, reciboHasta));
    return response.data;
  },

  eliminarCtaCte: async (ids) => {
    const response = await mantenimientoApi.delete(DEUDAS_ENDPOINTS.CTACTE_ELIMINAR, { data: { ids } });
    return response.data;
  },
};

export default deudasService;
