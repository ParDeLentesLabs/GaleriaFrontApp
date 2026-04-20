import { useState, useEffect, useMemo } from 'react';
import { mantenimientoService } from '../../../../api/services';

export const usePadron = () => {
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  // Estados de filtros
  const [busqueda, setBusqueda] = useState('');
  const [tiendasInactivas, setTiendasInactivas] = useState(false);
  const [soloMostrarActuales, setSoloMostrarActuales] = useState(false);
  const [nivelFiltrado, setNivelFiltrado] = useState(''); // Extra! en el componente existía pero no estaba enlazado a ningún estado en JSX

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setIsLoading(true);
      setLoadError('');
      try {
        const data = await mantenimientoService.getPadron();
        const mapped = (data || []).map((item) => ({
          reg: item.reg,
          tienda: item.puesto,
          piso: item.piso || '',
          inquilino: item.nombre,
          situacion: item.situacion || '',
          ruc: item.ruc || '',
          dni: item.dni || '',
          representante: item.representanteLegal || '',
          telefono: item.telefono || '',
          alquileres: item.cancelaAlquiler || '',
          mantenimiento: item.cancelaMantenimiento || '',
          upe: item.upe || '',
          activo: item.activo,
          metraje: item.area ? Number(item.area).toFixed(2) : '',
        }));
        if (isMounted) {
          setRows(mapped);
        }
      } catch (error) {
        if (isMounted) {
          setLoadError('No se pudo cargar el padron.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredRows = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return rows.filter((item) => {
      if (!tiendasInactivas && (item.situacion?.toUpperCase() === 'INACTIVO' || !item.activo)) return false;
      if (soloMostrarActuales && item.situacion?.toUpperCase() !== 'ACTUAL') return false;
      if (nivelFiltrado && String(item.piso) !== nivelFiltrado) return false; // Agregado el filtro por nivel (piso) que no estaba en el useEffect original pero sí en el HTML

      if (!q) return true;
      return [item.reg, item.tienda, item.inquilino, item.situacion, item.ruc, item.dni]
        .some((value) => String(value).toLowerCase().includes(q));
    });
  }, [busqueda, tiendasInactivas, soloMostrarActuales, nivelFiltrado, rows]);

  const updateRow = (updatedItem) => {
    setRows((prev) => prev.map((row) => (row.reg === updatedItem.reg ? { ...row, ...updatedItem } : row)));
  };

  const deleteRow = (regId) => {
    setRows((prev) => prev.filter((row) => row.reg !== regId));
  };

  return {
    rows,
    filteredRows,
    isLoading,
    loadError,
    filtros: {
      busqueda, setBusqueda,
      tiendasInactivas, setTiendasInactivas,
      soloMostrarActuales, setSoloMostrarActuales,
      nivelFiltrado, setNivelFiltrado
    },
    updateRow,
    deleteRow
  };
};
