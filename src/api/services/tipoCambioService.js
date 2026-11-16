import { mantenimientoApi } from '../axios.config';
import { TIPO_CAMBIO_ENDPOINTS } from '../endpoints';

const parseError = (error) => {
  const msg = error?.response?.data?.message;
  const first = error?.response?.data?.errors?.[0];
  return first || msg || 'Error en módulo de tipo de cambio';
};

const tipoCambioService = {
  /** Obtiene el TC de hoy (BD o peruapi.com). */
  obtenerHoy: async () => {
    try {
      const res = await mantenimientoApi.get(TIPO_CAMBIO_ENDPOINTS.GET_HOY);
      return res.data?.data ?? null;
    } catch (e) {
      throw new Error(parseError(e));
    }
  },

  /** Sincroniza (o recupera) el TC para una fecha específica 'yyyy-MM-dd'. */
  sincronizarFecha: async (fecha) => {
    try {
      const res = await mantenimientoApi.post(
        `${TIPO_CAMBIO_ENDPOINTS.SINCRONIZAR}?fecha=${fecha}`
      );
      return res.data?.data ?? null;
    } catch (e) {
      throw new Error(parseError(e));
    }
  },

  /** Graba o corrige a mano el tipo de cambio de una fecha. */
  guardarManual: async ({ fecha, compra, venta }) => {
    try {
      const res = await mantenimientoApi.post(TIPO_CAMBIO_ENDPOINTS.GUARDAR, {
        fecha, compra: Number(compra), venta: Number(venta),
      });
      return res.data?.data ?? null;
    } catch (e) {
      throw new Error(parseError(e));
    }
  },

  /** Borra el tipo de cambio de una fecha. */
  eliminar: async (fecha) => {
    try {
      await mantenimientoApi.delete(TIPO_CAMBIO_ENDPOINTS.ELIMINAR(fecha));
      return true;
    } catch (e) {
      throw new Error(parseError(e));
    }
  },

  /**
   * Lista paginada con filtros.
   * @param {{ pagina, porPagina, anio, mes, fechaDesde, fechaHasta }} params
   */
  listar: async (params = {}) => {
    try {
      const q = new URLSearchParams();
      if (params.pagina)     q.set('pagina',     params.pagina);
      if (params.porPagina)  q.set('porPagina',  params.porPagina);
      if (params.anio)       q.set('anio',       params.anio);
      if (params.mes)        q.set('mes',        params.mes);
      if (params.fechaDesde) q.set('fechaDesde', params.fechaDesde);
      if (params.fechaHasta) q.set('fechaHasta', params.fechaHasta);
      const res = await mantenimientoApi.get(`${TIPO_CAMBIO_ENDPOINTS.GET_PAGED}?${q.toString()}`);
      return res.data?.data ?? { items: [], total: 0, pagina: 1, porPagina: 20, totalPaginas: 0 };
    } catch (e) {
      throw new Error(parseError(e));
    }
  },
};

export default tipoCambioService;
