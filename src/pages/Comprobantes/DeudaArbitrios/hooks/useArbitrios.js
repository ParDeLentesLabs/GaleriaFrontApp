import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import arbitriosService from '../../../../api/services/arbitriosService';

export const MESES_NOMBRE = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                             'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre'];

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export const soles = (v) =>
  num(v).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const factorTexto = (v) =>
  num(v).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 4 });

export const metros = (v) =>
  num(v).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fechaCorta = (valor) => {
  if (!valor) return '—';
  const d = new Date(valor);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-PE');
};

export const fechaHora = (valor) => {
  if (!valor) return '—';
  const d = new Date(valor);
  return Number.isNaN(d.getTime())
    ? '—'
    : d.toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' });
};

/**
 * Lo mismo que calcula el backend: metraje × factor, a céntimos, mitad hacia arriba.
 * Se trabaja en enteros (céntimos de m² × diezmilésimas de sol) porque en coma flotante
 * 10 × 1.0005 da 10.00499… y redondeaba a 10.00 donde el servidor da 10.01.
 */
export const calcularArbitrio = (metraje, factor) => {
  const m = Math.round(num(metraje) * 100);
  const f = Math.round(num(factor) * 10000);
  if (m <= 0 || f <= 0) return 0;
  return Math.floor((m * f + 5000) / 10000) / 100;
};

/**
 * Estado de la tienda en el período. Sin contrato no hay nada que cobrar: el importe se
 * calcula y queda en el histórico de la generación, a cargo de la galería.
 */
export function estadoFila(row) {
  if (!row.tieneContrato) return 'SIN_CONTRATO';
  if (!row.yaGenerada) return 'FALTA';
  if (row.cobradaMes) return 'COBRADO';
  if (num(row.pagadoMes) > 0) return 'PARCIAL';
  return 'PORCOBRAR';
}

/** Solo se escribe el importe de la tienda con contrato a la que le falta el cargo. */
export const esEditable = (row) => row.tieneContrato && !row.yaGenerada;

/** Se cobra la que además tiene importe: el importe es la selección, como en mantenimiento. */
export const puedeGenerar = (row) => esEditable(row) && num(row.monto) > 0;

const day28ISO = (mes, anno) => `${anno}-${String(mes).padStart(2, '0')}-28`;
const hoyISO = () => new Date().toISOString().slice(0, 10);

const mensajeError = (e, alterno) => e?.response?.data?.message ?? e?.message ?? alterno;

// Lo pendiente arranca con el calculado; lo ya generado muestra lo que se cargó.
const normalizar = (t) => ({
  ...t,
  monto: t.yaGenerada ? num(t.montoGenerado) : num(t.montoCalculado),
});

export function useArbitrios() {
  const hoy = new Date();
  const mesInicial = hoy.getMonth() + 1;
  const annoInicial = hoy.getFullYear();

  const [mes, setMes] = useState(mesInicial);
  const [anno, setAnno] = useState(annoInicial);
  const [fechaEmision, setFechaEmision] = useState(day28ISO(mesInicial, annoInicial));
  const [fechaVencimiento, setFechaVencimiento] = useState(hoyISO());

  const [calculo, setCalculo] = useState(null);
  const [rows, setRows] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [vista, setVista] = useState('todas');      // todas | con | sin
  const [soloFaltan, setSoloFaltan] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadingGrilla, setLoadingGrilla] = useState(false);
  const [loadingGen, setLoadingGen] = useState(false);
  const [toast, setToast] = useState(null);

  // setRows aplica el updater después del render: para contar antes de avisar hace falta
  // un espejo al día de las filas.
  const rowsRef = useRef(rows);
  useEffect(() => { rowsRef.current = rows; }, [rows]);

  const toastTimer = useRef(null);
  const showToast = useCallback((type, msg, ms = 6000) => {
    setToast({ type, msg });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), ms);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const cargar = useCallback(async (m, a, { conservar = false, silencioso = false } = {}) => {
    if (!silencioso) setLoadingGrilla(true);
    try {
      const data = await arbitriosService.getCalculo(m, a);
      const previas = conservar ? new Map(rowsRef.current.map(r => [r.tiendaId, r])) : null;
      setCalculo(data);
      setRows((data?.tiendas ?? []).map(t => {
        const fila = normalizar(t);
        const anterior = previas?.get(t.tiendaId);
        // En lo que sigue pendiente se respeta lo tecleado; lo demás lo manda el servidor.
        return anterior && esEditable(fila) ? { ...fila, monto: anterior.monto } : fila;
      }));
    } catch (e) {
      showToast('danger', mensajeError(e, 'No se pudieron calcular los arbitrios del período.'));
    } finally {
      setLoadingGrilla(false);
    }
  }, [showToast]);

  /* ── arranque ───────────────────────────────────────────────────────────── */
  useEffect(() => {
    let vivo = true;
    (async () => {
      await cargar(mesInicial, annoInicial, { silencioso: true });
      if (vivo) setLoading(false);
    })();
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── cambio de período: la grilla se recalcula sola ─────────────────────── */
  const primeraCarga = useRef(true);
  useEffect(() => {
    if (primeraCarga.current) { primeraCarga.current = false; return; }
    cargar(mes, anno);
  }, [mes, anno, cargar]);

  const cambiarMes = useCallback((m) => {
    setMes(m);
    setFechaEmision(day28ISO(m, anno));
  }, [anno]);

  const cambiarAnno = useCallback((a) => {
    setAnno(a);
    setFechaEmision(day28ISO(mes, a));
  }, [mes]);

  const refrescar = useCallback(() => cargar(mes, anno, { conservar: true }), [cargar, mes, anno]);

  /* ── filas visibles ─────────────────────────────────────────────────────── */
  const rowsFiltrados = useMemo(() => {
    const q = filtro.trim().toLowerCase();
    return rows.filter(r => {
      if (vista === 'con' && !r.tieneContrato) return false;
      if (vista === 'sin' && r.tieneContrato) return false;
      if (soloFaltan && !esEditable(r)) return false;
      if (!q) return true;
      return r.codigo?.toLowerCase().includes(q)
          || r.cliente?.toLowerCase().includes(q)
          || r.piso?.toLowerCase().includes(q);
    });
  }, [rows, filtro, vista, soloFaltan]);

  /* ── importes ───────────────────────────────────────────────────────────── */
  const cambiarMonto = useCallback((tiendaId, valor) => {
    setRows(prev => prev.map(r => (
      r.tiendaId === tiendaId ? { ...r, monto: valor === '' ? 0 : num(valor) } : r
    )));
  }, []);

  const recalcular = useCallback(() => {
    const cambian = rowsRef.current
      .filter(r => esEditable(r) && num(r.monto) !== num(r.montoCalculado)).length;
    if (cambian === 0) {
      showToast('warning', 'Los importes pendientes ya son los calculados con el factor.');
      return;
    }
    setRows(prev => prev.map(r => (esEditable(r) ? { ...r, monto: num(r.montoCalculado) } : r)));
    showToast('success', `Se volvieron a calcular ${cambian} importe(s) con el factor vigente.`);
  }, [showToast]);

  const copiarMesAnterior = useCallback(() => {
    const mesPrev = mes === 1 ? 12 : mes - 1;
    const annoPrev = mes === 1 ? anno - 1 : anno;
    const periodoPrev = `${MESES_NOMBRE[mesPrev - 1]} ${annoPrev}`;
    const alcanzada = (r) => esEditable(r) && r.montoMesAnterior != null;
    const copiadas = rowsRef.current.filter(alcanzada).length;

    if (copiadas === 0) {
      showToast('warning', `No hay importes de ${periodoPrev} para las tiendas con contrato que faltan.`);
      return;
    }
    setRows(prev => prev.map(r => (alcanzada(r) ? { ...r, monto: num(r.montoMesAnterior) } : r)));
    showToast('success', `Se copiaron ${copiadas} importe(s) de ${periodoPrev}.`);
  }, [mes, anno, showToast]);

  /* ── lo que se va a generar ─────────────────────────────────────────────── */
  const listas = useMemo(() => rows.filter(puedeGenerar), [rows]);
  const totalListas = useMemo(() => listas.reduce((s, r) => s + num(r.monto), 0), [listas]);

  const resumen = useMemo(() => {
    const con = rows.filter(r => r.tieneContrato);
    const sin = rows.filter(r => !r.tieneContrato);
    const generadas = con.filter(r => r.yaGenerada);
    return {
      total: rows.length,
      conContrato: con.length,
      sinContrato: sin.length,
      totalMetros: rows.reduce((s, r) => s + num(r.metraje), 0),
      totalCalculado: rows.reduce((s, r) => s + num(r.montoCalculado), 0),
      aCargoGaleria: sin.reduce((s, r) => s + num(r.montoCalculado), 0),
      generadas: generadas.length,
      faltan: con.length - generadas.length,
      cobradas: generadas.filter(r => r.cobradaMes).length,
      importeGenerado: generadas.reduce((s, r) => s + num(r.montoGenerado), 0),
    };
  }, [rows]);

  const generar = useCallback(async () => {
    if (!calculo?.factor) {
      showToast('warning', 'Defina el factor de arbitrios antes de generar.');
      return;
    }
    if (listas.length === 0) {
      showToast('warning', 'No hay tiendas con contrato pendientes que tengan importe.');
      return;
    }
    // Solo viaja lo que se escribió a mano: lo demás el servidor lo recalcula con el factor.
    const ajustes = rowsRef.current
      .filter(r => esEditable(r) && num(r.monto) !== num(r.montoCalculado))
      .map(r => ({ tiendaId: r.tiendaId, monto: num(r.monto) }));

    setLoadingGen(true);
    try {
      const res = await arbitriosService.generar({
        mes,
        anno,
        fechaEmision: `${fechaEmision}T00:00:00`,
        fechaVencimiento: `${fechaVencimiento}T00:00:00`,
        ajustes,
      });
      showToast('success', res?.message ?? `Se generaron ${res?.generadas ?? 0} cargo(s).`, 11000);
      await cargar(mes, anno, { conservar: true });
    } catch (e) {
      showToast('danger', mensajeError(e, 'No se pudieron generar los arbitrios.'), 9000);
    } finally {
      setLoadingGen(false);
    }
  }, [calculo, listas.length, mes, anno, fechaEmision, fechaVencimiento, cargar, showToast]);

  /** Lo usa el modal: si falla, el modal muestra el motivo y sigue abierto. */
  const guardarFactor = useCallback(async (valor, observacion) => {
    const nuevo = await arbitriosService.cambiarFactor(valor, observacion || null);
    showToast('success',
      `Factor actualizado: S/ ${factorTexto(nuevo?.valor ?? valor)} por m². Los importes se volvieron a calcular.`);
    await cargar(mes, anno);
    return nuevo;
  }, [mes, anno, cargar, showToast]);

  return {
    // datos
    calculo, factor: calculo?.factor ?? null, rows, rowsFiltrados, resumen, listas, totalListas,
    mes, anno, fechaEmision, fechaVencimiento, filtro, vista, soloFaltan,
    // estados
    loading, loadingGrilla, loadingGen, toast,
    // acciones
    setFiltro, setVista, setSoloFaltan, setFechaEmision, setFechaVencimiento, setToast,
    cambiarMes, cambiarAnno, refrescar, cambiarMonto, recalcular, copiarMesAnterior,
    generar, guardarFactor,
  };
}
