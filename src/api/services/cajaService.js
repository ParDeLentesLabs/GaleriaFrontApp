import { mantenimientoApi } from '../axios.config';

/** Cierre de caja del día (revisión funcional del 07/12/2026). */
const cajaService = {
  /** La caja de hoy y los cierres del rango (AAAA-MM-DD; por omisión, los últimos 30 días), con las reaperturas. */
  cierres: (desde = null, hasta = null) =>
    mantenimientoApi.get('/api/caja/cierres', { params: { desde: desde || undefined, hasta: hasta || undefined } })
      .then((r) => r.data),

  /** Cierra la caja de hoy (solo la administración). */
  cerrarHoy: () => mantenimientoApi.post('/api/caja/cierres/hoy').then((r) => r.data),
};

export default cajaService;
