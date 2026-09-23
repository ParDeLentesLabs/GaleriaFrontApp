import { mantenimientoApi } from '../axios.config';
import { TIPO_CAMBIO_DIA_ENDPOINTS } from '../endpoints';

/**
 * El tipo de cambio del día: el que la oficina escribe en Mantenimiento → Tipo de Cambio y con
 * el que se convierten los cobros en dólares. Cada valor guardado queda en el histórico con su
 * id, y el recibo se queda con ese id.
 */
const tipoCambioDiaService = {
  /** El vigente de la fecha (hoy si no se indica). Devuelve null si ese día aún no se cargó. */
  obtenerVigente: async (fecha) => {
    const q = fecha ? `?fecha=${fecha}` : '';
    const res = await mantenimientoApi.get(`${TIPO_CAMBIO_DIA_ENDPOINTS.VIGENTE}${q}`);
    return res.status === 204 || !res.data ? null : res.data;
  },

  /** Histórico con las correcciones de cada día. */
  listar: async ({ desde, hasta, soloVigentes = false, take = 200 } = {}) => {
    const q = new URLSearchParams();
    if (desde) q.set('desde', desde);
    if (hasta) q.set('hasta', hasta);
    if (soloVigentes) q.set('soloVigentes', 'true');
    q.set('take', String(take));
    const res = await mantenimientoApi.get(`${TIPO_CAMBIO_DIA_ENDPOINTS.LISTAR}?${q.toString()}`);
    return res.data ?? [];
  },

  /** Guarda (o corrige) el valor del día; el anterior queda en el histórico. */
  guardar: async ({ fecha, valor, observacion }) => {
    const res = await mantenimientoApi.post(TIPO_CAMBIO_DIA_ENDPOINTS.GUARDAR, { fecha, valor, observacion });
    return res.data;
  },
};

export default tipoCambioDiaService;
