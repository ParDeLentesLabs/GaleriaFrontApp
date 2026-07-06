import { useCallback, useEffect, useState } from 'react';
import tipoCambioService from '../../../../api/services/tipoCambioService';

const ANIO_ACTUAL = new Date().getFullYear();
const ANIOS = Array.from({ length: 5 }, (_, i) => ANIO_ACTUAL - i);

const INITIAL_FILTERS = {
  anio: '',
  mes: '',
  fechaDesde: '',
  fechaHasta: '',
  porPagina: 20,
};

export function useTipoCambio() {
  // TC de hoy
  const [tcHoy, setTcHoy] = useState(null);
  const [loadingHoy, setLoadingHoy] = useState(true);
  const [errorHoy, setErrorHoy] = useState('');

  // Lista paginada
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loadingLista, setLoadingLista] = useState(true);

  // Sincronización manual
  const [fechaSinc, setFechaSinc] = useState('');
  const [loadingSinc, setLoadingSinc] = useState(false);
  const [mensajeSinc, setMensajeSinc] = useState('');
  const [errorSinc, setErrorSinc] = useState('');

  // Estado global de error
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const clearAlerts = () => { setError(''); setSuccess(''); };

  // ── Carga del TC de hoy ──────────────────────────────────────
  const cargarHoy = useCallback(async () => {
    setLoadingHoy(true);
    setErrorHoy('');
    try {
      const data = await tipoCambioService.obtenerHoy();
      setTcHoy(data);
    } catch (e) {
      setErrorHoy(e?.response?.data?.message ?? e?.message ?? 'Error al cargar el tipo de cambio.');
    } finally {
      setLoadingHoy(false);
    }
  }, []);

  // ── Carga de la lista paginada ───────────────────────────────
  const cargarLista = useCallback(async (paginaActual, filtersActuales) => {
    setLoadingLista(true);
    try {
      const data = await tipoCambioService.listar({
        pagina: paginaActual,
        porPagina: filtersActuales.porPagina,
        anio: filtersActuales.anio || undefined,
        mes: filtersActuales.mes || undefined,
        fechaDesde: filtersActuales.fechaDesde || undefined,
        fechaHasta: filtersActuales.fechaHasta || undefined,
      });
      setItems(data.items ?? []);
      setTotal(data.total ?? 0);
      setTotalPaginas(data.totalPaginas ?? 0);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setLoadingLista(false);
    }
  }, []);

  useEffect(() => { cargarHoy(); }, [cargarHoy]);
  useEffect(() => { cargarLista(pagina, filters); }, [pagina, filters, cargarLista]);

  // ── Acciones de filtros ──────────────────────────────────────
  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setPagina(1);
  };

  const limpiarFiltros = () => {
    setFilters(INITIAL_FILTERS);
    setPagina(1);
  };

  // ── Sincronización manual ────────────────────────────────────
  const handleSincronizar = async () => {
    if (!fechaSinc) return;
    setLoadingSinc(true);
    setMensajeSinc('');
    setErrorSinc('');
    try {
      const data = await tipoCambioService.sincronizarFecha(fechaSinc);
      setMensajeSinc(`TC del ${fechaSinc}: Compra S/ ${data.compra} — Venta S/ ${data.venta}`);
      setFechaSinc('');
      await cargarLista(pagina, filters);
      if (fechaSinc === new Date().toISOString().split('T')[0]) {
        await cargarHoy();
      }
    } catch (e) {
      setErrorSinc(e?.response?.data?.message ?? e?.message ?? 'Error al sincronizar el tipo de cambio.');
    } finally {
      setLoadingSinc(false);
    }
  };

  return {
    // HOY
    tcHoy, loadingHoy, errorHoy, cargarHoy,
    // LISTA
    items, total, totalPaginas, pagina, setPagina,
    filters, handleFilterChange, limpiarFiltros,
    loadingLista,
    // SINCRONIZACIÓN
    fechaSinc, setFechaSinc, loadingSinc, handleSincronizar, mensajeSinc, errorSinc,
    // UTILS
    error, success, clearAlerts, ANIOS,
  };
}
