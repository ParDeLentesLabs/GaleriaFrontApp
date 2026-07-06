import { useState, useCallback, useMemo } from 'react';
import cobranzasService from '../../../../api/services/cobranzasService';

const PAGE_SIZE = 50;

export const useControlCobranza = () => {
  // Filtros
  const [tienda,     setTienda]     = useState('');
  const [piso,       setPiso]       = useState('');
  const [busqueda,   setBusqueda]   = useState('');
  const [grupo,      setGrupo]      = useState('');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [usuario,    setUsuario]    = useState('');

  // Estado
  const [rows,     setRows]     = useState([]);
  const [cargando, setCargando] = useState(false);
  const [buscado,  setBuscado]  = useState(false);
  const [error,    setError]    = useState(null);
  const [pagina,   setPagina]   = useState(1);

  const totalPaginas = useMemo(() => Math.max(1, Math.ceil(rows.length / PAGE_SIZE)), [rows]);

  const rowsPagina = useMemo(() => {
    const desde = (pagina - 1) * PAGE_SIZE;
    return rows.slice(desde, desde + PAGE_SIZE);
  }, [rows, pagina]);

  const buscar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const data = await cobranzasService.getHistorial({
        tienda:     tienda.trim()   || undefined,
        piso:       piso.trim()     || undefined,
        busqueda:   busqueda.trim() || undefined,
        grupo:      grupo           || undefined,
        fechaDesde: fechaDesde      || undefined,
        fechaHasta: fechaHasta      || undefined,
        usuario:    usuario.trim()  || undefined,
      });
      setRows(data ?? []);
      setPagina(1);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error al obtener el historial de cobranzas.');
      setRows([]);
    } finally {
      setCargando(false);
      setBuscado(true);
    }
  }, [tienda, piso, busqueda, grupo, fechaDesde, fechaHasta, usuario]);

  const limpiar = useCallback(() => {
    setTienda('');
    setPiso('');
    setBusqueda('');
    setGrupo('');
    setFechaDesde('');
    setFechaHasta('');
    setUsuario('');
    setRows([]);
    setBuscado(false);
    setError(null);
    setPagina(1);
  }, []);

  return {
    tienda,     setTienda,
    piso,       setPiso,
    busqueda,   setBusqueda,
    grupo,      setGrupo,
    fechaDesde, setFechaDesde,
    fechaHasta, setFechaHasta,
    usuario,    setUsuario,
    rows,
    rowsPagina,
    pagina, setPagina,
    totalPaginas,
    pageSize: PAGE_SIZE,
    cargando,
    buscado,
    error,
    buscar,
    limpiar,
  };
};
