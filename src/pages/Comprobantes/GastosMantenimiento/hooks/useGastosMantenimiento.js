import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import gastosMantenimientoService from '../../../../api/services/gastosMantenimientoService';

export const MESES_NOMBRE = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                             'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre'];

export const padRecibo = (n) => String(n).padStart(8, '0');

const day28ISO = (mes, anno) => `${anno}-${String(mes).padStart(2, '0')}-28`;
const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

/**
 * Estado de una fila respecto del período elegido. Es lo que decide si se puede
 * generar: el backend omite en silencio el cargo que ya existe, así que la grilla
 * tiene que mostrarlo antes de que el usuario lo intente.
 */
export function estadoFila(row) {
  if (!row.yaGenerada) return 'PENDIENTE';
  if (row.cobradaMes) return 'COBRADA';
  if (num(row.pagadoMes) > 0) return 'PARCIAL';
  return 'GENERADA';
}

/** Una fila es generable si aún no tiene el cargo del mes y se le puso importe. */
export const puedeGenerar = (row) => !row.yaGenerada && num(row.monto) > 0;

const normalizarFila = (p) => ({
  ...p,
  monto: 0,
  // Lo ya generado no se vuelve a marcar: generarlo otra vez lo omitiría el backend.
  marcado: !p.yaGenerada,
});

export function useGastosMantenimiento() {
  const hoy = new Date();
  const mesActual = hoy.getMonth() + 1;
  const annoActual = hoy.getFullYear();

  const [rows, setRows] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [soloPendientes, setSoloPendientes] = useState(false);

  const [conceptos, setConceptos] = useState([]);
  const [cconcepto, setCConcepto] = useState('');
  const [concepto, setConcepto] = useState('');

  const [mes, setMes] = useState(mesActual);
  const [anno, setAnno] = useState(annoActual);
  const [fechaEmision, setFechaEmision] = useState(day28ISO(mesActual, annoActual));
  const [fechaVencimiento, setFechaVencimiento] = useState(hoy.toISOString().slice(0, 10));
  const [lecturaHasta, setLecturaHasta] = useState(day28ISO(mesActual, annoActual));
  const [proximoRecibo, setProximoRecibo] = useState(1);

  const [monto, setMonto] = useState('');
  const [calcTipo, setCalcTipo] = useState('monto');

  const [loading, setLoading] = useState(true);
  const [loadingGrilla, setLoadingGrilla] = useState(false);
  const [loadingMes, setLoadingMes] = useState(false);
  const [loadingGen, setLoadingGen] = useState(false);
  const [generandoPuesto, setGenerandoPuesto] = useState(null);
  const [toast, setToast] = useState(null);
  const [seleccionada, setSeleccionada] = useState(null);   // reg de la fila con foco

  // setRows aplica el updater despues de este render: contar ahi y avisar a continuacion
  // mostraba "no se copio nada" con los importes ya copiados. El espejo permite contar antes.
  const rowsRef = useRef(rows);
  useEffect(() => { rowsRef.current = rows; }, [rows]);

  const toastTimer = useRef(null);
  const showToast = useCallback((type, msg) => {
    setToast({ type, msg });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 6000);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const mensajeError = (e, alterno) =>
    e?.response?.data?.message ?? e?.message ?? alterno;

  /* ── carga del padrón para el período elegido ───────────────────────────── */
  const cargarGrilla = useCallback(async (cc, m, a, { silencioso = false, conservar = false } = {}) => {
    if (!cc) return;
    if (!silencioso) setLoadingGrilla(true);
    try {
      const data = await gastosMantenimientoService.getPadronPeriodo(m, a, cc);
      const previas = conservar
        ? new Map(rowsRef.current.map(r => [r.reg, r]))
        : null;
      setRows((data || []).map(p => {
        const fila = normalizarFila(p);
        const anterior = previas?.get(p.reg);
        // Lo que ya se generó lo manda el servidor; en lo pendiente se respeta lo tecleado.
        if (!anterior || p.yaGenerada) return fila;
        return { ...fila, monto: anterior.monto, marcado: anterior.marcado };
      }));
    } catch (e) {
      showToast('danger', mensajeError(e, 'No se pudo cargar el padrón.'));
    } finally {
      setLoadingGrilla(false);
    }
  }, [showToast]);

  /* ── arranque ───────────────────────────────────────────────────────────── */
  useEffect(() => {
    let vivo = true;
    (async () => {
      const [concR, reciboR] = await Promise.allSettled([
        gastosMantenimientoService.getConceptos(),
        gastosMantenimientoService.getProximoRecibo(),
      ]);
      if (!vivo) return;

      let ccInicial = '';
      if (concR.status === 'fulfilled' && (concR.value || []).length > 0) {
        const lista = concR.value.map(c => ({
          cconcepto: c.cConcepto ?? c.cconcepto,
          concepto: c.concepto,
        }));
        setConceptos(lista);
        // Es la pantalla de mantenimiento: si existe ese concepto, es el que toca.
        const preferido = lista.find(c => c.concepto?.toUpperCase().includes('MANTENIMIENTO')) ?? lista[0];
        ccInicial = preferido.cconcepto;
        setCConcepto(preferido.cconcepto);
        setConcepto(preferido.concepto);
      } else {
        showToast('danger', 'No se pudieron cargar los conceptos de mantenimiento.');
      }

      // Que falle el próximo recibo no impide trabajar: el número es editable aparte.
      if (reciboR.status === 'fulfilled') setProximoRecibo(reciboR.value?.numero ?? 1);

      if (ccInicial) await cargarGrilla(ccInicial, mesActual, annoActual, { silencioso: true });
      if (vivo) setLoading(false);
    })();
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── cambios de período o concepto: la grilla se recarga sola ───────────── */
  const primeraCarga = useRef(true);
  useEffect(() => {
    if (primeraCarga.current) { primeraCarga.current = false; return; }
    if (!cconcepto) return;
    cargarGrilla(cconcepto, mes, anno);
  }, [cconcepto, mes, anno, cargarGrilla]);

  const cambiarConcepto = useCallback((codigo) => {
    setConceptos(prev => {
      const sel = prev.find(c => c.cconcepto === codigo);
      if (sel) { setCConcepto(sel.cconcepto); setConcepto(sel.concepto); }
      return prev;
    });
  }, []);

  const cambiarMes = useCallback((m) => {
    setMes(m);
    setFechaEmision(day28ISO(m, anno));
    setLecturaHasta(day28ISO(m, anno));
  }, [anno]);

  const cambiarAnno = useCallback((a) => {
    setAnno(a);
    setFechaEmision(day28ISO(mes, a));
    setLecturaHasta(day28ISO(mes, a));
  }, [mes]);

  const refrescar = useCallback(async () => {
    await cargarGrilla(cconcepto, mes, anno, { conservar: true });
    try {
      const rec = await gastosMantenimientoService.getProximoRecibo();
      setProximoRecibo(rec?.numero ?? proximoRecibo);
    } catch { /* el número es editable aparte, no vale la pena molestar */ }
  }, [cargarGrilla, cconcepto, mes, anno, proximoRecibo]);

  /* ── filas visibles ─────────────────────────────────────────────────────── */
  const rowsFiltrados = useMemo(() => {
    const q = filtro.trim().toLowerCase();
    return rows.filter(r => {
      if (soloPendientes && r.yaGenerada) return false;
      if (!q) return true;
      return r.puesto?.toLowerCase().includes(q)
          || r.nombre?.toLowerCase().includes(q)
          || r.local?.toLowerCase().includes(q)
          || r.pisoNombre?.toLowerCase().includes(q);
    });
  }, [rows, filtro, soloPendientes]);

  /* ── marcas e importes ──────────────────────────────────────────────────── */
  const toggleMarca = useCallback((reg) => {
    setRows(prev => prev.map(r => (r.reg === reg ? { ...r, marcado: !r.marcado } : r)));
  }, []);

  const marcarTodo = useCallback((valor) => {
    const visibles = new Set(rowsFiltrados.map(r => r.reg));
    setRows(prev => prev.map(r => (
      // Marcar lo ya generado no sirve de nada: no se puede volver a generar.
      visibles.has(r.reg) && !(valor && r.yaGenerada) ? { ...r, marcado: valor } : r
    )));
  }, [rowsFiltrados]);

  const cambiarMonto = useCallback((reg, valor) => {
    setRows(prev => prev.map(r => (r.reg === reg ? { ...r, monto: valor === '' ? 0 : num(valor) } : r)));
  }, []);

  const aplicarMonto = useCallback(() => {
    const base = num(monto);
    if (base <= 0) {
      showToast('warning', 'Ingrese un importe mayor a cero antes de aplicarlo.');
      return;
    }
    const visibles = new Set(rowsFiltrados.map(r => r.reg));
    const alcanzada = (r) => r.marcado && !r.yaGenerada && visibles.has(r.reg);
    const tocadas = rowsRef.current.filter(alcanzada).length;

    setRows(prev => prev.map(r => (
      alcanzada(r)
        ? { ...r, monto: calcTipo === 'monto' ? base : Math.ceil(base * num(r.metraje)) }
        : r
    )));
    showToast(tocadas > 0 ? 'success' : 'warning',
      tocadas > 0
        ? `Importe aplicado a ${tocadas} tienda(s) marcada(s).`
        : 'No hay tiendas marcadas pendientes a las que aplicar el importe.');
  }, [monto, calcTipo, rowsFiltrados, showToast]);

  const cargarMesAnterior = useCallback(async () => {
    if (!cconcepto) { showToast('danger', 'Seleccione un concepto primero.'); return; }
    const mesPrev = mes === 1 ? 12 : mes - 1;
    const annoPrev = mes === 1 ? anno - 1 : anno;
    setLoadingMes(true);
    try {
      const montos = await gastosMantenimientoService.getMesAnterior(mesPrev, annoPrev, cconcepto);
      const alcanzada = (r) => !r.yaGenerada && montos[r.puesto] !== undefined;
      const copiadas = rowsRef.current.filter(alcanzada).length;

      setRows(prev => prev.map(r => (
        alcanzada(r) ? { ...r, monto: num(montos[r.puesto]) } : r
      )));
      showToast(copiadas > 0 ? 'success' : 'warning',
        copiadas > 0
          ? `Se copiaron ${copiadas} importe(s) de ${MESES_NOMBRE[mesPrev - 1]} ${annoPrev}.`
          : `No hay importes de ${MESES_NOMBRE[mesPrev - 1]} ${annoPrev} para copiar en las tiendas pendientes.`);
    } catch (e) {
      showToast('danger', mensajeError(e, 'No se pudieron cargar los importes del mes anterior.'));
    } finally {
      setLoadingMes(false);
    }
  }, [cconcepto, mes, anno, showToast]);

  /* ── generación ─────────────────────────────────────────────────────────── */
  const enviarGeneracion = useCallback(async (lineas) => {
    const result = await gastosMantenimientoService.generar({
      cconcepto,
      concepto,
      mes,
      anno,
      fechaEmision: fechaEmision + 'T00:00:00',
      fechaVencimiento: fechaVencimiento + 'T00:00:00',
      lecturaHasta: lecturaHasta + 'T00:00:00',
      numeroInicial: proximoRecibo,
      lineas: lineas.map(r => ({
        puesto: r.puesto, reg: r.reg, piso: r.pisoNombre, monto: num(r.monto),
      })),
    });
    return result;
  }, [cconcepto, concepto, mes, anno, fechaEmision, fechaVencimiento, lecturaHasta, proximoRecibo]);

  const listas = useMemo(() => rows.filter(r => r.marcado && puedeGenerar(r)), [rows]);
  const marcadasSinImporte = useMemo(
    () => rows.filter(r => r.marcado && !r.yaGenerada && num(r.monto) <= 0), [rows]);
  const totalListas = useMemo(
    () => listas.reduce((s, r) => s + num(r.monto), 0), [listas]);

  const generarLote = useCallback(async () => {
    if (listas.length === 0) {
      showToast('warning', 'No hay tiendas marcadas con importe. Aplique un monto o cargue el del mes anterior.');
      return;
    }
    setLoadingGen(true);
    try {
      const res = await enviarGeneracion(listas);
      showToast(res?.insertadas > 0 ? 'success' : 'warning',
        res?.message ?? `Se generaron ${res?.insertadas ?? 0} recibo(s).`);
      await refrescar();
    } catch (e) {
      showToast('danger', mensajeError(e, 'No se pudo generar la deuda.'));
    } finally {
      setLoadingGen(false);
    }
  }, [listas, enviarGeneracion, refrescar, showToast]);

  const generarUna = useCallback(async (row) => {
    if (!puedeGenerar(row)) {
      showToast('warning', row.yaGenerada
        ? `La tienda ${row.puesto} ya tiene ${concepto} en ${MESES_NOMBRE[mes - 1]} ${anno}.`
        : `Escriba el importe de la tienda ${row.puesto} antes de generar.`);
      return;
    }
    setGenerandoPuesto(row.puesto);
    try {
      const res = await enviarGeneracion([row]);
      const detalle = res?.detalle?.[0];
      if (detalle?.estado === 'GENERADA') {
        showToast('success',
          `${row.puesto} · ${concepto} de ${MESES_NOMBRE[mes - 1]} ${anno} por S/ ${num(row.monto).toFixed(2)} — recibo ${detalle.recibo}.`);
      } else {
        showToast('warning', res?.message ?? `No se generó el cargo de ${row.puesto}.`);
      }
      await refrescar();
    } catch (e) {
      showToast('danger', mensajeError(e, `No se pudo generar el cargo de ${row.puesto}.`));
    } finally {
      setGenerandoPuesto(null);
    }
  }, [enviarGeneracion, refrescar, showToast, concepto, mes, anno]);

  /* ── teclado sobre la grilla, como en el sistema anterior ───────────────── */
  const onGrillaKeyDown = useCallback((e) => {
    if (!rowsFiltrados.length) return;
    const idx = seleccionada != null ? rowsFiltrados.findIndex(r => r.reg === seleccionada) : -1;
    if (e.code === 'Space' && seleccionada != null) {
      e.preventDefault();
      toggleMarca(seleccionada);
    } else if (e.code === 'ArrowDown') {
      e.preventDefault();
      setSeleccionada(rowsFiltrados[Math.min(idx + 1, rowsFiltrados.length - 1)]?.reg ?? null);
    } else if (e.code === 'ArrowUp') {
      e.preventDefault();
      setSeleccionada(rowsFiltrados[Math.max(idx - 1, 0)]?.reg ?? null);
    }
  }, [rowsFiltrados, seleccionada, toggleMarca]);

  const resumen = useMemo(() => {
    const generadas = rows.filter(r => r.yaGenerada);
    return {
      total: rows.length,
      generadas: generadas.length,
      pendientes: rows.length - generadas.length,
      cobradas: generadas.filter(r => r.cobradaMes).length,
      importeGenerado: generadas.reduce((s, r) => s + num(r.montoMes), 0),
    };
  }, [rows]);

  return {
    // datos
    rows, rowsFiltrados, resumen, listas, marcadasSinImporte, totalListas,
    conceptos, cconcepto, concepto,
    mes, anno, fechaEmision, fechaVencimiento, lecturaHasta, proximoRecibo,
    monto, calcTipo, filtro, soloPendientes, seleccionada,
    // estados
    loading, loadingGrilla, loadingMes, loadingGen, generandoPuesto, toast,
    // acciones
    setMonto, setCalcTipo, setFiltro, setSoloPendientes, setSeleccionada,
    setFechaEmision, setFechaVencimiento, setLecturaHasta,
    cambiarConcepto, cambiarMes, cambiarAnno,
    toggleMarca, marcarTodo, cambiarMonto, aplicarMonto,
    cargarMesAnterior, refrescar, generarLote, generarUna,
    onGrillaKeyDown, showToast, setToast,
  };
}
