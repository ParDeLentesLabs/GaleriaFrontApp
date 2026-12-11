import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import cobranzasService from '../../../../api/services/cobranzasService';

const PAGE_SIZE = 50;

/** Revisado: tiene fecha u hora de control (FoxPro miraba hora_con). */
export const estaRevisado = (r) => Boolean(r?.fechaCon || (r?.horaCon ?? '').trim());

export const useControlCobranza = () => {
  // Filtros
  const [tienda,     setTienda]     = useState('');
  const [piso,       setPiso]       = useState('');
  const [busqueda,   setBusqueda]   = useState('');
  const [grupo,      setGrupo]      = useState('');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [usuario,    setUsuario]    = useState('');
  const [control,    setControl]    = useState('');
  const [incluirAnulados, setIncluirAnulados] = useState(false);

  // Estado
  const [rows,     setRows]     = useState([]);
  const [cargando, setCargando] = useState(false);
  const [buscado,  setBuscado]  = useState(false);
  const [error,    setError]    = useState(null);
  const [pagina,   setPagina]   = useState(1);
  const [seleccion, setSeleccion] = useState(new Set());
  const [marcando, setMarcando] = useState(false);
  const ultimoFiltro = useRef(null);

  const totalPaginas = useMemo(() => Math.max(1, Math.ceil(rows.length / PAGE_SIZE)), [rows]);

  const rowsPagina = useMemo(() => {
    const desde = (pagina - 1) * PAGE_SIZE;
    return rows.slice(desde, desde + PAGE_SIZE);
  }, [rows, pagina]);

  // CU-1: los cajeros se eligen de una lista con todos los que cobraron en el último año (antes solo salían los del
  // resultado ya buscado, y el filtro pide el nombre exacto).
  const [cajerosDelAnio, setCajerosDelAnio] = useState([]);
  useEffect(() => {
    let activo = true;
    const hoy = new Date();
    const hace = new Date(hoy.getFullYear() - 1, hoy.getMonth(), hoy.getDate());
    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    cobranzasService.getHistorial({ fechaDesde: iso(hace), fechaHasta: iso(hoy) })
      .then((data) => { if (activo) setCajerosDelAnio((data ?? []).map((r) => (r.usuario ?? '').trim()).filter(Boolean)); })
      .catch(() => {});
    return () => { activo = false; };
  }, []);

  /** Cajeros para elegir en el filtro de usuario: los del último año y los del resultado. */
  const usuarios = useMemo(
    () => [...new Set([...cajerosDelAnio, ...rows.map(r => (r.usuario ?? '').trim())].filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [rows, cajerosDelAnio],
  );

  /**
   * Lo cobrado (sin anulados) por moneda, y cuánto falta revisar. Es lo que el cajero recibió: los
   * importes de caja de la API (regla única de ingresos, la de Movimiento de Caja), así que un recibo
   * en dólares pagado en soles suma sus soles.
   */
  const resumen = useMemo(() => {
    const r = { soles: 0, dolares: 0, recibos: 0, anulados: 0, revisados: 0, sinRevisar: 0 };
    for (const x of rows) {
      if (!x.estado) { r.anulados += 1; continue; }
      r.recibos += 1;
      r.soles += Number(x.ingresoSoles) || 0;
      r.dolares += Number(x.ingresoDolares) || 0;
      if (estaRevisado(x)) r.revisados += 1; else r.sinRevisar += 1;
    }
    r.soles = Math.round(r.soles * 100) / 100;
    r.dolares = Math.round(r.dolares * 100) / 100;
    return r;
  }, [rows]);

  const consultar = useCallback(async (filtro, { conservarPagina = false } = {}) => {
    const data = (await cobranzasService.getHistorial(filtro)) ?? [];
    setRows(data);
    // Con «Sin revisar», lo recién marcado sale del resultado: la página no puede quedar fuera.
    const paginas = Math.max(1, Math.ceil(data.length / PAGE_SIZE));
    setPagina(p => (conservarPagina ? Math.min(p, paginas) : 1));
    setSeleccion(new Set());
  }, []);

  const buscar = useCallback(async () => {
    const filtro = {
      tienda:     tienda.trim()   || undefined,
      piso:       piso.trim()     || undefined,
      busqueda:   busqueda.trim() || undefined,
      grupo:      grupo           || undefined,
      fechaDesde: fechaDesde      || undefined,
      fechaHasta: fechaHasta      || undefined,
      usuario:    usuario.trim()  || undefined,
      control:    control         || undefined,
      incluirAnulados: incluirAnulados || undefined,
    };
    ultimoFiltro.current = filtro;
    setCargando(true);
    setError(null);
    try {
      await consultar(filtro);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error al obtener el historial de cobranzas.');
      setRows([]);
    } finally {
      setCargando(false);
      setBuscado(true);
    }
  }, [tienda, piso, busqueda, grupo, fechaDesde, fechaHasta, usuario, control, incluirAnulados, consultar]);

  const limpiar = useCallback(() => {
    setTienda('');
    setPiso('');
    setBusqueda('');
    setGrupo('');
    setFechaDesde('');
    setFechaHasta('');
    setUsuario('');
    setControl('');
    setIncluirAnulados(false);
    setRows([]);
    setBuscado(false);
    setError(null);
    setPagina(1);
    setSeleccion(new Set());
    ultimoFiltro.current = null;
  }, []);

  const toggleFila = (id) => setSeleccion(prev => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  /** Marca o desmarca todas las filas de la página visible. */
  const togglePagina = () => setSeleccion(prev => {
    const ids = rowsPagina.map(r => r.movimientoId);
    const todas = ids.length > 0 && ids.every(id => prev.has(id));
    const next = new Set(prev);
    ids.forEach(id => (todas ? next.delete(id) : next.add(id)));
    return next;
  });

  const elegidas = useMemo(() => rows.filter(r => seleccion.has(r.movimientoId)), [rows, seleccion]);
  const porMarcar = elegidas.filter(r => !estaRevisado(r)).length;
  const porDesmarcar = elegidas.length - porMarcar;

  /** Devuelve el mensaje del servidor; vuelve a leer con el mismo filtro para mostrar las horas. */
  const marcar = useCallback(async (valor) => {
    const ids = elegidas
      .filter(r => (valor ? !estaRevisado(r) : estaRevisado(r)))
      .map(r => r.movimientoId);
    if (ids.length === 0) return null;
    setMarcando(true);
    try {
      const r = await cobranzasService.marcarControl(ids, valor);
      if (ultimoFiltro.current) await consultar(ultimoFiltro.current, { conservarPagina: true });
      return r;
    } finally {
      setMarcando(false);
    }
  }, [elegidas, consultar]);

  return {
    tienda,     setTienda,
    piso,       setPiso,
    busqueda,   setBusqueda,
    grupo,      setGrupo,
    fechaDesde, setFechaDesde,
    fechaHasta, setFechaHasta,
    usuario,    setUsuario,
    control,    setControl,
    incluirAnulados, setIncluirAnulados,
    usuarios,
    rows,
    rowsPagina,
    resumen,
    pagina, setPagina,
    totalPaginas,
    pageSize: PAGE_SIZE,
    cargando,
    buscado,
    error,
    buscar,
    limpiar,
    seleccion, toggleFila, togglePagina,
    porMarcar, porDesmarcar, marcando, marcar,
  };
};
