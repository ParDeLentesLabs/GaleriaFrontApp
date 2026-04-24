import { useCallback, useEffect, useMemo, useState } from 'react';
import { mantenimientoService } from '../../../../api/services';

export const usePadron = () => {
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  // Estados de filtros
  const [busqueda, setBusqueda] = useState('');
  const [tiendasInactivas, setTiendasInactivas] = useState(true);
  const [soloMostrarActuales, setSoloMostrarActuales] = useState(false);
  const [nivelFiltrado, setNivelFiltrado] = useState(''); // Extra! en el componente existía pero no estaba enlazado a ningún estado en JSX
  const [searchMode, setSearchMode] = useState('TIENDA');
  const [orderMode, setOrderMode] = useState('TIENDA');
  const [selectedPiso, setSelectedPiso] = useState('');

  const loadPadron = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const data = await mantenimientoService.getPadron();
      const mapped = (data || []).map((item) => ({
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
        moneda: item.moneda || '',
        tiendaLibre: item.libre || '',
        alquileres: item.cancelaAlquiler || '',
        mantenimiento: item.cancelaMantenimiento || '',
        upe: item.upe || '',
        activo: item.activo,
      }));
      setRows(mapped);
    } catch (error) {
      setLoadError('No se pudo cargar el padron.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPadron();
  }, [loadPadron]);

  const filteredRows = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return rows
      .filter((item) => {
        const inquilinoUpper = String(item.inquilino || '').trim().toUpperCase();
        const activo = String(item.activo || '').toUpperCase() !== 'N';
        if (inquilinoUpper === 'LIBRE') return false;
        if (!tiendasInactivas && !activo) return false;
        if (soloMostrarActuales && String(item.situacion || '').toUpperCase() !== 'ACTUAL') return false;
        if (nivelFiltrado && String(item.piso) !== nivelFiltrado) return false;
        if (selectedPiso && String(item.piso || '').trim() !== selectedPiso) return false;

        if (!q) return true;
        const target = searchMode === 'INQUILINO' ? item.inquilino : item.tienda;
        return String(target || '').toLowerCase().includes(q);
      })
      .sort((a, b) => {
        if (orderMode === 'INQUILINO') {
          return String(a.inquilino || '').localeCompare(String(b.inquilino || ''));
        }
        if (orderMode === 'PISO_TIENDA') {
          const pisoCompare = String(a.piso || '').localeCompare(String(b.piso || ''));
          if (pisoCompare !== 0) return pisoCompare;
          return String(a.tienda || '').localeCompare(String(b.tienda || ''));
        }
        return String(a.tienda || '').localeCompare(String(b.tienda || ''));
      });
  }, [busqueda, tiendasInactivas, soloMostrarActuales, nivelFiltrado, selectedPiso, searchMode, orderMode, rows]);

  return {
    rows,
    filteredRows,
    isLoading,
    loadError,
    filtros: {
      busqueda, setBusqueda,
      tiendasInactivas, setTiendasInactivas,
      soloMostrarActuales, setSoloMostrarActuales,
      nivelFiltrado, setNivelFiltrado,
      searchMode, setSearchMode,
      orderMode, setOrderMode,
      selectedPiso, setSelectedPiso
    },
    reload: loadPadron
  };
};
