import { useCallback, useEffect, useState } from 'react';
import tipoCambioService from '../../../../api/services/tipoCambioService';
import { toLocalISODate } from '../../../../utils/formatters';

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

  // Sincronización manual (un día)
  const [fechaSinc, setFechaSinc] = useState('');
  const [loadingSinc, setLoadingSinc] = useState(false);
  const [mensajeSinc, setMensajeSinc] = useState('');
  const [errorSinc, setErrorSinc] = useState('');

  // Sincronización por rango
  const [rangoDesde, setRangoDesde] = useState('');
  const [rangoHasta, setRangoHasta] = useState('');
  const [loadingRango, setLoadingRango] = useState(false);
  const [progresoRango, setProgresoRango] = useState(null);
  const [errorRango, setErrorRango] = useState('');

  // Alta o corrección a mano (SUNAT no publica feriados y a veces hay que arreglar un valor)
  const [manual, setManual] = useState({ fecha: '', compra: '', venta: '' });
  const [guardandoManual, setGuardandoManual] = useState(false);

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
      if (fechaSinc === toLocalISODate()) {
        await cargarHoy();
      }
    } catch (e) {
      setErrorSinc(e?.response?.data?.message ?? e?.message ?? 'Error al sincronizar el tipo de cambio.');
    } finally {
      setLoadingSinc(false);
    }
  };

  const handleSincronizarRango = async () => {
    if (!rangoDesde || !rangoHasta || rangoDesde > rangoHasta) return;
    setLoadingRango(true);
    setErrorRango('');
    setProgresoRango(null);

    const dates = [];
    const cur = new Date(rangoDesde);
    const end = new Date(rangoHasta);
    while (cur <= end) {
      dates.push(cur.toISOString().split('T')[0]);
      cur.setDate(cur.getDate() + 1);
    }

    let ok = 0, skip = 0, fail = 0;
    for (const fecha of dates) {
      try {
        await tipoCambioService.sincronizarFecha(fecha);
        ok++;
      } catch {
        fail++;
      }
      setProgresoRango({ total: dates.length, procesados: ok + skip + fail, ok, fail });
    }

    setLoadingRango(false);
    setRangoDesde('');
    setRangoHasta('');
    await cargarLista(1, filters);
    setPagina(1);
  };

  const cambiarManual = (campo, valor) => setManual((prev) => ({ ...prev, [campo]: valor }));

  /** Carga una fila de la tabla en el formulario para corregirla. */
  const editarManual = (row) => {
    setManual({ fecha: row.fecha, compra: String(row.compra ?? ''), venta: String(row.venta ?? '') });
    clearAlerts();
  };

  const guardarManual = async () => {
    const { fecha, compra, venta } = manual;
    clearAlerts();
    if (!fecha) { setError('Elija la fecha del tipo de cambio.'); return; }
    if (!(Number(compra) > 0) || !(Number(venta) > 0)) { setError('Escriba la compra y la venta.'); return; }
    if (Number(venta) < Number(compra)) { setError('La venta no puede ser menor que la compra.'); return; }
    setGuardandoManual(true);
    try {
      await tipoCambioService.guardarManual({ fecha, compra, venta });
      setSuccess(`Tipo de cambio del ${fecha} guardado.`);
      setManual({ fecha: '', compra: '', venta: '' });
      await cargarLista(pagina, filters);
      if (fecha === toLocalISODate()) await cargarHoy();
    } catch (e) {
      setError(e?.message ?? 'No se pudo guardar el tipo de cambio.');
    } finally {
      setGuardandoManual(false);
    }
  };

  const eliminarTipoCambio = async (fecha) => {
    clearAlerts();
    try {
      await tipoCambioService.eliminar(fecha);
      setSuccess(`Tipo de cambio del ${fecha} eliminado.`);
      await cargarLista(pagina, filters);
      if (fecha === toLocalISODate()) await cargarHoy();
    } catch (e) {
      setError(e?.message ?? 'No se pudo eliminar el tipo de cambio.');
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
    // SINCRONIZACIÓN RANGO
    rangoDesde, setRangoDesde, rangoHasta, setRangoHasta,
    loadingRango, progresoRango, errorRango, handleSincronizarRango,
    // ALTA O CORRECCIÓN A MANO
    manual, cambiarManual, editarManual, guardarManual, guardandoManual, eliminarTipoCambio,
    // UTILS
    error, success, clearAlerts, ANIOS,
  };
}
