import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import arbitriosService from '../../../../api/services/arbitriosService';

export const MESES_NOMBRE = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                             'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre'];

/** Los mismos límites que valida el servidor. */
export const ANNO_MIN = 2000;
export const ANNO_MAX = 2100;

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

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

export const nombrePeriodo = (mes, anno) => `${MESES_NOMBRE[mes - 1] ?? mes} ${anno}`;

/** Lo que se pide escribir para guardar los arbitrios: «SETIEMBRE 2026». */
export const textoConfirmacion = (mes, anno) => nombrePeriodo(mes, anno).toUpperCase();

const normalizarTexto = (texto) => String(texto ?? '')
  .normalize('NFD')
  .replace(/\p{Mn}/gu, '')
  .toUpperCase()
  .split(/\s+/)
  .filter(Boolean)
  .join(' ');

/**
 * La misma regla que aplica el servidor, que es quien la hace cumplir: da igual mayúsculas,
 * tildes y espacios de más, y «Septiembre» también vale.
 */
export const confirmacionValida = (texto, mes, anno) => {
  const escrito = normalizarTexto(texto);
  if (!escrito) return false;
  return escrito === normalizarTexto(nombrePeriodo(mes, anno))
      || (Number(mes) === 9 && escrito === `SEPTIEMBRE ${anno}`);
};

/** Tienda con contrato a la que todavía no se le guardó el arbitrio del período. */
export const esEditable = (row) => Boolean(row.tieneContrato && !row.yaGenerada);

/** Al guardar se le cobra si sigue marcada y tiene importe. */
export const seCobrara = (row) => esEditable(row) && row.cobrar && num(row.monto) > 0;

/** El importe a pagar ya no es el calculado con el factor. */
export const estaEditado = (row) => esEditable(row) && num(row.monto) !== num(row.montoCalculado);

/** El metraje sale del catálogo de tiendas; en cero, el arbitrio también es cero. */
export const sinMetraje = (row) => num(row.metraje) <= 0;

/**
 * Qué pasa con la tienda en el período:
 * - SIN_CONTRATO: se calcula y queda en el historial, a cargo de la galería; no hay deuda.
 * - COBRAR, NO_COBRAR, SIN_IMPORTE: con contrato y todavía sin guardar.
 * - PORCOBRAR, PARCIAL, COBRADO: ya guardada; su deuda está en Cobranzas.
 */
export function estadoFila(row) {
  if (!row.tieneContrato) return 'SIN_CONTRATO';
  if (!row.yaGenerada) {
    if (!row.cobrar) return 'NO_COBRAR';
    return num(row.monto) > 0 ? 'COBRAR' : 'SIN_IMPORTE';
  }
  if (row.cobradaMes) return 'COBRADO';
  if (num(row.pagadoMes) > 0) return 'PARCIAL';
  return 'PORCOBRAR';
}

const FILTROS = {
  pendientes:  esEditable,
  desmarcadas: (r) => esEditable(r) && !r.cobrar,
  guardadas:   (r) => Boolean(r.tieneContrato && r.yaGenerada),
  sin:         (r) => !r.tieneContrato,
  sinMetraje,
  todas:       () => true,
};

/** Pestañas de la grilla, en el orden en que se trabaja. «Sin metraje» va aparte, solo si hay. */
export const VISTAS = [
  { valor: 'pendientes',  texto: 'Por guardar' },
  { valor: 'desmarcadas', texto: 'Desmarcadas' },
  { valor: 'guardadas',   texto: 'Guardadas' },
  { valor: 'sin',         texto: 'Sin contrato' },
  { valor: 'todas',       texto: 'Todas' },
];

const pad2 = (n) => String(n).padStart(2, '0');
const day28ISO = (mes, anno) => `${anno}-${pad2(mes)}-28`;
// Vence a fin del mes del arbitrio: con «hoy», el recibo de un mes que aún no termina vencía
// antes de emitirse.
const finDeMesISO = (mes, anno) => `${anno}-${pad2(mes)}-${pad2(new Date(anno, mes, 0).getDate())}`;

const mensajeError = (e, alterno) => e?.response?.data?.message ?? e?.message ?? alterno;

// Lo pendiente arranca con el calculado; lo ya guardado muestra lo que se cargó. Una tienda
// desmarcada en un guardado anterior del período sigue desmarcada: si no, se le cobraría.
const normalizar = (t) => ({
  ...t,
  monto: t.yaGenerada ? num(t.montoGenerado) : num(t.montoCalculado),
  cobrar: !t.excluidaEnPeriodo,
});

// Se abre donde hay trabajo: lo que falta guardar, o lo guardado si ya no falta nada.
const vistaInicial = (filas) => {
  if (filas.some(esEditable)) return 'pendientes';
  if (filas.some(r => r.tieneContrato)) return 'guardadas';
  return 'todas';
};

const sumar = (filas, campo) => filas.reduce((s, r) => s + num(r[campo]), 0);

export function useArbitrios() {
  const hoy = new Date();
  const mesInicial = hoy.getMonth() + 1;
  const annoInicial = hoy.getFullYear();

  const [mes, setMes] = useState(mesInicial);
  const [anno, setAnno] = useState(annoInicial);
  const [fechaEmision, setFechaEmision] = useState(day28ISO(mesInicial, annoInicial));
  const [fechaVencimiento, setFechaVencimiento] = useState(finDeMesISO(mesInicial, annoInicial));

  const [calculo, setCalculo] = useState(null);
  const [rows, setRows] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [vista, setVista] = useState('pendientes');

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

  // Al pasar de un período a otro rápido, la respuesta de uno anterior no debe pisar la del último.
  const ultimoPedido = useRef(0);

  const cargar = useCallback(async (m, a, { conservar = false, silencioso = false } = {}) => {
    const pedido = ++ultimoPedido.current;
    if (!silencioso) setLoadingGrilla(true);
    try {
      const data = await arbitriosService.getCalculo(m, a);
      if (pedido !== ultimoPedido.current) return;

      const previas = conservar ? new Map(rowsRef.current.map(r => [r.tiendaId, r])) : null;
      const filas = (data?.tiendas ?? []).map(t => {
        const fila = normalizar(t);
        const anterior = previas?.get(t.tiendaId);
        if (!anterior || !esEditable(fila) || !esEditable(anterior)) return fila;
        // Lo que sigue pendiente conserva lo decidido en pantalla. Un importe que no se tocó
        // toma el calculado nuevo: pudo cambiar el metraje en Tiendas o el factor.
        return {
          ...fila,
          cobrar: anterior.cobrar,
          monto: estaEditado(anterior) ? anterior.monto : fila.monto,
        };
      });

      rowsRef.current = filas;
      setCalculo(data);
      setRows(filas);
      if (!conservar) setVista(vistaInicial(filas));
    } catch (e) {
      if (pedido === ultimoPedido.current) {
        showToast('danger', mensajeError(e, 'No se pudieron calcular los arbitrios del período.'));
      }
    } finally {
      if (pedido === ultimoPedido.current) setLoadingGrilla(false);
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

  const cambiarPeriodo = useCallback((m, a) => {
    if (!(m >= 1 && m <= 12) || !(a >= ANNO_MIN && a <= ANNO_MAX)) return;
    setMes(m);
    setAnno(a);
    setFechaEmision(day28ISO(m, a));
    setFechaVencimiento(finDeMesISO(m, a));
  }, []);

  const refrescar = useCallback(() => cargar(mes, anno, { conservar: true }), [cargar, mes, anno]);

  /* ── filas visibles ─────────────────────────────────────────────────────── */
  const rowsFiltrados = useMemo(() => {
    const q = filtro.trim().toLowerCase();
    const enVista = FILTROS[vista] ?? FILTROS.todas;
    return rows.filter(r => enVista(r) && (!q
      || r.codigo?.toLowerCase().includes(q)
      || r.cliente?.toLowerCase().includes(q)
      || r.piso?.toLowerCase().includes(q)));
  }, [rows, filtro, vista]);

  const conteos = useMemo(
    () => Object.fromEntries(Object.entries(FILTROS).map(([clave, f]) => [clave, rows.filter(f).length])),
    [rows]);

  // Marcar y desmarcar en bloque actúa sobre lo que se ve, nunca sobre tiendas que el filtro oculta.
  const visibles = useMemo(() => {
    const porGuardar = rowsFiltrados.filter(esEditable);
    return { porGuardar: porGuardar.length, marcadas: porGuardar.filter(r => r.cobrar).length };
  }, [rowsFiltrados]);

  /* ── marcas ─────────────────────────────────────────────────────────────── */
  const cambiarCobrar = useCallback((tiendaId, cobrar) => {
    setRows(prev => prev.map(r => (r.tiendaId === tiendaId && esEditable(r) ? { ...r, cobrar } : r)));
  }, []);

  const marcarVisibles = useCallback((cobrar) => {
    const ids = new Set(rowsFiltrados.filter(esEditable).map(r => r.tiendaId));
    const cambian = rowsRef.current.filter(r => ids.has(r.tiendaId) && r.cobrar !== cobrar).length;
    if (cambian === 0) return;
    setRows(prev => prev.map(r => (ids.has(r.tiendaId) ? { ...r, cobrar } : r)));
    showToast('success', cobrar
      ? `${plural(cambian, 'tienda marcada', 'tiendas marcadas')}: se les cobrará al guardar.`
      : `${plural(cambian, 'tienda desmarcada', 'tiendas desmarcadas')}: no se les cobrará al guardar.`, 4000);
  }, [rowsFiltrados, showToast]);

  /* ── importes ───────────────────────────────────────────────────────────── */
  const cambiarMonto = useCallback((tiendaId, valor) => {
    const monto = Math.max(0, Math.round(num(valor) * 100) / 100);
    setRows(prev => prev.map(r => (r.tiendaId === tiendaId && esEditable(r) ? { ...r, monto } : r)));
  }, []);

  const restablecerMonto = useCallback((tiendaId) => {
    setRows(prev => prev.map(r => (
      r.tiendaId === tiendaId && esEditable(r) ? { ...r, monto: num(r.montoCalculado) } : r
    )));
  }, []);

  const descartarEditados = useCallback(() => {
    const cambian = rowsRef.current.filter(estaEditado).length;
    if (cambian === 0) return;
    setRows(prev => prev.map(r => (estaEditado(r) ? { ...r, monto: num(r.montoCalculado) } : r)));
    showToast('success',
      `${plural(cambian, 'importe volvió', 'importes volvieron')} al calculado con el factor.`, 4000);
  }, [showToast]);

  const copiarMesAnterior = useCallback(() => {
    const mesPrev = mes === 1 ? 12 : mes - 1;
    const annoPrev = mes === 1 ? anno - 1 : anno;
    const periodoPrev = nombrePeriodo(mesPrev, annoPrev);
    const alcanzada = (r) => esEditable(r) && (r.montoMesAnterior != null || r.excluidaMesAnterior);
    const filas = rowsRef.current.filter(alcanzada);

    if (filas.length === 0) {
      showToast('warning', `En ${periodoPrev} no se guardó nada de las tiendas que faltan.`);
      return;
    }
    const desmarcadas = filas.filter(r => r.excluidaMesAnterior).length;
    setRows(prev => prev.map(r => (alcanzada(r)
      ? {
          ...r,
          monto: r.montoMesAnterior != null ? num(r.montoMesAnterior) : r.monto,
          cobrar: !r.excluidaMesAnterior,
        }
      : r)));
    showToast('success', `Se copiaron ${plural(filas.length, 'tienda', 'tiendas')} de ${periodoPrev}`
      + (desmarcadas > 0 ? `; ${plural(desmarcadas, 'queda desmarcada', 'quedan desmarcadas')} como entonces.` : '.'));
  }, [mes, anno, showToast]);

  /* ── lo que se va a guardar ─────────────────────────────────────────────── */
  const resumen = useMemo(() => {
    const con = rows.filter(r => r.tieneContrato);
    const sin = rows.filter(r => !r.tieneContrato);
    const pendientes = con.filter(r => !r.yaGenerada);
    const guardadas = con.filter(r => r.yaGenerada);
    const aCobrar = pendientes.filter(seCobrara);
    const desmarcadas = pendientes.filter(r => !r.cobrar);
    return {
      total: rows.length,
      conContrato: con.length,
      sinContrato: sin.length,
      totalMetros: sumar(rows, 'metraje'),
      totalCalculado: sumar(rows, 'montoCalculado'),
      aCargoGaleria: sumar(sin, 'montoCalculado'),
      pendientes: pendientes.length,
      aCobrar: aCobrar.length,
      importeACobrar: sumar(aCobrar, 'monto'),
      desmarcadas: desmarcadas.length,
      importeDesmarcadas: sumar(desmarcadas, 'monto'),
      desmarcadasNuevas: desmarcadas.filter(r => !r.excluidaEnPeriodo).length,
      sinImporte: pendientes.filter(r => r.cobrar && num(r.monto) <= 0).length,
      editados: pendientes.filter(estaEditado).length,
      cambiosSinGuardar: pendientes.filter(r => estaEditado(r) || r.cobrar !== !r.excluidaEnPeriodo).length,
      sinMetrajePorGuardar: pendientes.filter(sinMetraje).length,
      guardadas: guardadas.length,
      cobradas: guardadas.filter(r => r.cobradaMes).length,
      importeGuardado: sumar(guardadas, 'montoGenerado'),
    };
  }, [rows]);

  // Guardar sin cargos nuevos solo tiene sentido si desmarca a alguien que no lo estaba.
  const puedeGuardar = Boolean(calculo?.factor) && (resumen.aCobrar > 0 || resumen.desmarcadasNuevas > 0);

  /** Lo usa el modal de guardar: si falla, el modal muestra el motivo y sigue abierto. */
  const guardar = useCallback(async (confirmacion) => {
    const filas = rowsRef.current;
    // Solo viaja lo escrito a mano y lo desmarcado: el resto el servidor lo recalcula con el factor.
    const ajustes = filas.filter(estaEditado).map(r => ({ tiendaId: r.tiendaId, monto: num(r.monto) }));
    const excluidas = filas.filter(r => esEditable(r) && !r.cobrar).map(r => r.tiendaId);

    setLoadingGen(true);
    try {
      const res = await arbitriosService.generar({
        mes,
        anno,
        fechaEmision: `${fechaEmision}T00:00:00`,
        fechaVencimiento: `${fechaVencimiento}T00:00:00`,
        ajustes,
        excluidas,
        confirmacion,
      });
      showToast('success', res?.message ?? 'Arbitrios guardados.', 12000);
      await cargar(mes, anno, { conservar: true });
      setVista(res?.generadas > 0 ? 'guardadas' : 'desmarcadas');
      return res;
    } finally {
      setLoadingGen(false);
    }
  }, [mes, anno, fechaEmision, fechaVencimiento, cargar, showToast]);

  /** Lo usa el modal del factor: si falla, el modal muestra el motivo y sigue abierto. */
  const guardarFactor = useCallback(async (valor, observacion) => {
    const nuevo = await arbitriosService.cambiarFactor(valor, observacion || null);
    showToast('success',
      `Factor actualizado: S/ ${factorTexto(nuevo?.valor ?? valor)} por m². `
      + 'Los importes calculados cambiaron; los escritos a mano se mantienen.');
    await cargar(mes, anno, { conservar: true });
    return nuevo;
  }, [mes, anno, cargar, showToast]);

  return {
    // datos
    calculo, factor: calculo?.factor ?? null, rows, rowsFiltrados, conteos, visibles, resumen, puedeGuardar,
    mes, anno, fechaEmision, fechaVencimiento, filtro, vista,
    // estados
    loading, loadingGrilla, loadingGen, toast,
    // acciones
    setFiltro, setVista, setFechaEmision, setFechaVencimiento, setToast,
    cambiarPeriodo, refrescar,
    cambiarCobrar, marcarVisibles, cambiarMonto, restablecerMonto, descartarEditados, copiarMesAnterior,
    guardar, guardarFactor,
  };
}
