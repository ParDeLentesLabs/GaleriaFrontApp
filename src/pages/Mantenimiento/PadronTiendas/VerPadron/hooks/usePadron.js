import { useCallback, useEffect, useMemo, useState } from 'react';
import { mantenimientoService } from '../../../../../api/services';

const DEFAULT_PAGE_SIZE = 25;

const mapPadronItem = (item) => ({
  id: item.id,
  reg: item.reg,
  tienda: item.puesto,
  pisoId: item.pisoId ?? item.piso_id ?? null,
  piso: item.piso || '',
  pisoTexto: item.pisoTexto || item.piso || '',
  inquilino: item.nombre,
  situacion: item.situacion || '',
  ruc: item.ruc || '',
  dni: item.dni || '',
  representante: item.representanteLegal || '',
  telefono: item.telefono || '',
  celular: item.celular || '',
  fax: item.fax || '',
  direccion: item.direccion || '',
  partidaElectronica: item.numeroPartida || '',
  carnetExtra: item.numeroCarnet || '',
  referencia: item.observaciones || '',
  nOrden: item.orden ?? '',
  fechaInicio: item.fechaInicio || '',
  fechaFinal: item.fechaFin || '',
  meses: item.numeroMeses ?? '',
  metraje: item.metraje ?? '',
  pagoMensual: item.pagoMensual ?? 0,
  moneda: item.moneda || '',
  tiendaLibre: item.libre || '',
  alquileres: item.cancelaAlquiler || '',
  mantenimiento: item.cancelaMantenimiento || '',
  upe: item.upe || '',
  activo: item.activo,
  tiendaId: item.tiendaId ?? null,
  inquilinoId: item.inquilinoId ?? null,
});

export const usePadron = () => {
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [pisoTabs, setPisoTabs] = useState([]);

  // Estados de filtros
  const [busqueda, setBusqueda] = useState('');
  const [tiendasInactivas, setTiendasInactivas] = useState(true);
  const [soloMostrarActuales, setSoloMostrarActuales] = useState(false);
  const [orderMode, setOrderMode] = useState('TIENDA');
  const [selectedPiso, setSelectedPiso] = useState('');
  const [pageSize, setPageSizeState] = useState(DEFAULT_PAGE_SIZE);
  const [page, setPageState] = useState(1);

  const setPage = useCallback((nextPage) => {
    setPageState((currentPage) => {
      const resolved = typeof nextPage === 'function' ? nextPage(currentPage) : nextPage;
      const normalized = Number.isFinite(Number(resolved)) ? Math.max(1, Number(resolved)) : 1;
      return normalized;
    });
  }, []);

  const resetPage = useCallback(() => {
    setPageState(1);
  }, []);

  const setBusquedaValue = useCallback((value) => {
    setBusqueda(value);
    resetPage();
  }, [resetPage]);

  const setTiendasInactivasValue = useCallback((value) => {
    setTiendasInactivas(value);
    resetPage();
  }, [resetPage]);

  const setSoloMostrarActualesValue = useCallback((value) => {
    setSoloMostrarActuales(value);
    resetPage();
  }, [resetPage]);

  const setOrderModeValue = useCallback((value) => {
    setOrderMode(value);
    resetPage();
  }, [resetPage]);

  const setSelectedPisoValue = useCallback((value) => {
    setSelectedPiso(value);
    resetPage();
  }, [resetPage]);

  const setPageSize = useCallback((value) => {
    setPageSizeState(value);
    resetPage();
  }, [resetPage]);

  const limpiar = useCallback(() => {
    setBusqueda('');
    setTiendasInactivas(true);
    setSoloMostrarActuales(false);
    setOrderMode('TIENDA');
    setSelectedPiso('');
    setPageSizeState(DEFAULT_PAGE_SIZE);
    setPageState(1);
  }, []);

  const loadPadron = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const response = await mantenimientoService.getPadronPaged({
        busqueda: busqueda.trim() || undefined,
        piso: selectedPiso || undefined,
        incluirInactivas: tiendasInactivas,
        soloMostrarActuales,
        orderMode,
        page,
        pageSize,
      });

      const mappedItems = (response?.items || response?.Items || []).map(mapPadronItem);
      const nextTotalCount = Number(response?.totalCount ?? response?.TotalCount ?? mappedItems.length);
      const nextTotalPages = Number(response?.totalPages ?? response?.TotalPages ?? Math.max(1, Math.ceil(nextTotalCount / Math.max(1, pageSize))));

      if (page > nextTotalPages && nextTotalPages > 0) {
        setPageState(nextTotalPages);
        return;
      }

      setRows(mappedItems);
      setTotalCount(nextTotalCount);
      setTotalPages(nextTotalPages || 1);
      setPisoTabs((response?.pisos || response?.Pisos || []).filter(Boolean));
    } catch (error) {
      setLoadError('No se pudo cargar el padron.');
    } finally {
      setIsLoading(false);
    }
  }, [busqueda, selectedPiso, tiendasInactivas, soloMostrarActuales, orderMode, page, pageSize]);

  useEffect(() => {
    loadPadron();
  }, [loadPadron]);

  const filteredRows = useMemo(() => rows, [rows]);

  return {
    rows,
    filteredRows,
    isLoading,
    loadError,
    totalCount,
    totalPages,
    pisoTabs,
    page,
    setPage,
    filtros: {
      busqueda, setBusqueda: setBusquedaValue,
      tiendasInactivas, setTiendasInactivas: setTiendasInactivasValue,
      soloMostrarActuales, setSoloMostrarActuales: setSoloMostrarActualesValue,
      orderMode, setOrderMode: setOrderModeValue,
      selectedPiso, setSelectedPiso: setSelectedPisoValue,
      pageSize, setPageSize,
      limpiar,
    },
    reload: loadPadron,
  };
};
