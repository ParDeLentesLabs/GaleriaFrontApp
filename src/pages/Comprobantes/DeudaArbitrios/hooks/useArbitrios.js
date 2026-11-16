import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import arbitriosService from '../../../../api/services/arbitriosService';

export const MESES_NOMBRE = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                             'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre'];

/** Los mismos límites que valida el servidor. */
export const ANNO_MIN = 2000;
export const ANNO_MAX = 2100;

/** Resultado de una tienda desmarcada en un guardado. */
export const EXCLUIDA = 'EXCLUIDA';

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
 * Lo mismo que calcula el backend: metraje × factor a céntimos (mitad hacia arriba) o, con
 * «Redondear», al sol entero siguiente, como el sistema anterior (69.30 → 70). Se trabaja en
 * enteros (céntimos de m² × diezmilésimas de sol dan millonésimas de sol) porque en coma flotante
 * 10 × 1.0005 da 10.00499… y redondeaba a 10.00 donde el servidor da 10.01.
 */
export const calcularArbitrio = (metraje, factor, redondear = false) => {
  const m = Math.round(num(metraje) * 100);
  const f = Math.round(num(factor) * 10000);
  if (m <= 0 || f <= 0) return 0;
  const centimos = Math.floor((m * f + 5000) / 10000);
  return redondear ? Math.ceil(centimos / 100) : centimos / 100;
};

/** A céntimos, o con «Redondear» al sol entero siguiente, como el servidor. */
export const redondearMonto = (monto, aSolesEnteros) => {
  const centimos = Math.round(num(monto) * 100);
  return aSolesEnteros ? Math.ceil(centimos / 100) : centimos / 100;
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

/** Al guardar se registra su arbitrio si está marcada y tiene importe. */
export const seRegistrara = (row) => row.marcada && num(row.monto) > 0;

/** El importe a pagar ya no es el calculado con el factor vigente. */
export const estaEditado = (row) => num(row.monto) !== num(row.montoCalculado);

/**
 * Se tocó en pantalla: la marca o el importe escrito a mano. Cambiar «Redondear» no cuenta como cambio
 * de cada tienda: es un solo ajuste del período, que la pantalla muestra aparte.
 */
export const tieneCambios = (row) =>
  row.marcada !== row.marcadaInicial
  || row.manual !== row.manualInicial
  || (row.manual && num(row.monto) !== redondearMonto(row.montoInicial, row.redondeo));

/** Tal como está, la fila no es lo que quedó en el último guardado del período. */
export const difiereDelGuardado = (row) => {
  if (row.guardadoResultado == null) return true;
  const desmarcadaAntes = row.guardadoResultado === EXCLUIDA;
  if (row.marcada === desmarcadaAntes) return true;
  return row.marcada && num(row.monto) !== num(row.guardadoMonto);
};

/** El metraje sale del catálogo de tiendas; en cero, el arbitrio también es cero. */
export const sinMetraje = (row) => num(row.metraje) <= 0;

/**
 * Qué pasa con la tienda al guardar:
 * - POR_GUARDAR: el período todavía no se guardó.
 * - GUARDADA o CAMBIO: el período ya se guardó, y la fila sigue igual o cambió.
 * - DESMARCADA o SIN_IMPORTE: no se registra su arbitrio.
 */
export function estadoFila(row, hayGuardado) {
  if (!row.marcada) return 'DESMARCADA';
  if (num(row.monto) <= 0) return 'SIN_IMPORTE';
  if (!hayGuardado) return 'POR_GUARDAR';
  return difiereDelGuardado(row) ? 'CAMBIO' : 'GUARDADA';
}

const FILTROS = {
  todas:       () => true,
  desmarcadas: (r) => !r.marcada,
  cambios:     tieneCambios,
  sin:         (r) => !r.tieneContrato,
  sinMetraje,
};

/** Pestañas de la grilla. «Sin metraje» va aparte, solo si hay. */
export const VISTAS = [
  { valor: 'todas',       texto: 'Todas' },
  { valor: 'desmarcadas', texto: 'Desmarcadas' },
  { valor: 'cambios',     texto: 'Con cambios' },
  { valor: 'sin',         texto: 'Sin contrato' },
];

const mensajeError = (e, alterno) => e?.response?.data?.message ?? e?.message ?? alterno;

/**
 * Cada tienda arranca como quedó en el último guardado del período; si no figura en ninguno, con
 * el importe calculado y marcada, salvo que esté registrada como libre en el catálogo.
 *
 * Lo guardado que coincide con el cálculo de entonces sigue al cálculo, así «Redondear» lo mueve;
 * lo que no coincide se escribió a mano y solo se redondea. `redondeoInicial` es con el que se
 * abrió el período y `redondeo` el que está elegido ahora.
 */
const normalizar = (t, redondeoInicial, redondeo) => {
  const calcular = (r) => (r ? num(t.montoRedondeado) : num(t.montoCalculado));
  const guardada = t.guardadoResultado != null;
  const manual = guardada && num(t.guardadoMonto) !== calcular(redondeoInicial);
  const montoInicial = guardada ? num(t.guardadoMonto) : calcular(redondeoInicial);
  const montoCalculado = calcular(redondeo);
  const marcada = guardada ? t.guardadoResultado !== EXCLUIDA : !t.libre;
  return {
    ...t,
    montoExacto: num(t.montoCalculado),
    montoCalculado,
    monto: manual ? redondearMonto(montoInicial, redondeo) : montoCalculado,
    manual,
    marcada,
    redondeo,
    montoInicial,
    manualInicial: manual,
    marcadaInicial: marcada,
  };
};

/** Pasa una fila a otro «Redondear»: lo que sigue al cálculo toma el nuevo; lo escrito a mano se redondea. */
const aplicarRedondeo = (fila, redondeo) => {
  const montoCalculado = redondeo ? num(fila.montoRedondeado) : num(fila.montoExacto);
  return { ...fila, redondeo, montoCalculado, monto: fila.manual ? redondearMonto(fila.monto, redondeo) : montoCalculado };
};

const sumar = (filas, campo) => filas.reduce((s, r) => s + num(r[campo]), 0);

export function useArbitrios() {
  const hoy = new Date();
  const mesInicial = hoy.getMonth() + 1;
  const annoInicial = hoy.getFullYear();

  const [mes, setMes] = useState(mesInicial);
  const [anno, setAnno] = useState(annoInicial);

  const [calculo, setCalculo] = useState(null);
  const [rows, setRows] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [vista, setVista] = useState('todas');

  // «Redondear» arranca como el guardado vigente del período (o el último de la galería) y se
  // decide al guardar.
  const [redondear, setRedondear] = useState(false);
  const [redondeoInicial, setRedondeoInicial] = useState(false);
  const redondearRef = useRef(false);
  const redondeoInicialRef = useRef(false);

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

      const sugerido = Boolean(data?.redondeoSugerido);
      const inicial = conservar ? redondeoInicialRef.current : sugerido;
      const actual = conservar ? redondearRef.current : sugerido;
      const previas = conservar ? new Map(rowsRef.current.map(r => [r.tiendaId, r])) : null;

      const filas = (data?.tiendas ?? []).map(t => {
        const fila = normalizar(t, inicial, actual);
        const anterior = previas?.get(t.tiendaId);
        if (!anterior) return fila;
        // Lo que se tocó en pantalla se conserva; lo demás toma lo que diga el servidor (pudo
        // cambiar el metraje en Tiendas o el factor, o haber guardado otra persona).
        const tocoMonto = anterior.manual !== anterior.manualInicial
          || (anterior.manual && num(anterior.monto) !== redondearMonto(anterior.montoInicial, actual));
        return {
          ...fila,
          marcada: anterior.marcada !== anterior.marcadaInicial ? anterior.marcada : fila.marcada,
          ...(tocoMonto ? { manual: anterior.manual, monto: anterior.manual ? anterior.monto : fila.montoCalculado } : {}),
        };
      });

      rowsRef.current = filas;
      setCalculo(data);
      setRows(filas);
      if (!conservar) {
        setVista('todas');
        redondeoInicialRef.current = sugerido;
        redondearRef.current = sugerido;
        setRedondeoInicial(sugerido);
        setRedondear(sugerido);
      }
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
  const visibles = useMemo(() => ({
    total: rowsFiltrados.length,
    marcadas: rowsFiltrados.filter(r => r.marcada).length,
  }), [rowsFiltrados]);

  /* ── redondeo ───────────────────────────────────────────────────────────── */
  const cambiarRedondeo = useCallback((valor) => {
    redondearRef.current = valor;
    setRedondear(valor);
    setRows(prev => prev.map(r => aplicarRedondeo(r, valor)));
  }, []);

  /* ── marcas ─────────────────────────────────────────────────────────────── */
  const cambiarMarca = useCallback((tiendaId, marcada) => {
    setRows(prev => prev.map(r => (r.tiendaId === tiendaId ? { ...r, marcada } : r)));
  }, []);

  const marcarVisibles = useCallback((marcada) => {
    const ids = new Set(rowsFiltrados.map(r => r.tiendaId));
    const cambian = rowsRef.current.filter(r => ids.has(r.tiendaId) && r.marcada !== marcada).length;
    if (cambian === 0) return;
    setRows(prev => prev.map(r => (ids.has(r.tiendaId) ? { ...r, marcada } : r)));
    showToast('success', marcada
      ? `${plural(cambian, 'tienda marcada', 'tiendas marcadas')}: se registrará su arbitrio al guardar.`
      : `${plural(cambian, 'tienda desmarcada', 'tiendas desmarcadas')}: no se registrará su arbitrio.`, 4000);
  }, [rowsFiltrados, showToast]);

  /* ── importes ───────────────────────────────────────────────────────────── */
  const cambiarMonto = useCallback((tiendaId, valor) => {
    const monto = Math.max(0, redondearMonto(valor, redondearRef.current));
    setRows(prev => prev.map(r => (r.tiendaId === tiendaId ? { ...r, monto, manual: true } : r)));
  }, []);

  const restablecerMonto = useCallback((tiendaId) => {
    setRows(prev => prev.map(r => (
      r.tiendaId === tiendaId ? { ...r, monto: num(r.montoCalculado), manual: false } : r
    )));
  }, []);

  /** Todos los importes vuelven al metraje × factor vigente. */
  const usarCalculados = useCallback(() => {
    const cambian = rowsRef.current.filter(estaEditado).length;
    if (cambian === 0) return;
    setRows(prev => prev.map(r => (estaEditado(r) ? { ...r, monto: num(r.montoCalculado), manual: false } : r)));
    showToast('success',
      `${plural(cambian, 'importe volvió', 'importes volvieron')} al calculado con el factor vigente.`, 4000);
  }, [showToast]);

  /** Deja todo como estaba al abrir el período (lo guardado, o lo propuesto si no se guardó), «Redondear» incluido. */
  const deshacerCambios = useCallback(() => {
    const inicial = redondeoInicialRef.current;
    const cambian = rowsRef.current.filter(tieneCambios).length;
    if (cambian === 0 && redondearRef.current === inicial) return;
    redondearRef.current = inicial;
    setRedondear(inicial);
    setRows(prev => prev.map(r => ({
      ...r,
      montoCalculado: inicial ? num(r.montoRedondeado) : num(r.montoExacto),
      redondeo: inicial,
      marcada: r.marcadaInicial,
      monto: r.montoInicial,
      manual: r.manualInicial,
    })));
    showToast('success', 'Se deshicieron los cambios: todo quedó como al abrir el período.', 4000);
  }, [showToast]);

  const copiarMesAnterior = useCallback(() => {
    const mesPrev = mes === 1 ? 12 : mes - 1;
    const annoPrev = mes === 1 ? anno - 1 : anno;
    const periodoPrev = nombrePeriodo(mesPrev, annoPrev);
    const alcanzada = (r) => r.montoMesAnterior != null;
    const filas = rowsRef.current.filter(alcanzada);

    if (filas.length === 0) {
      showToast('warning', `${periodoPrev} no tiene arbitrios guardados.`);
      return;
    }
    const desmarcadas = filas.filter(r => r.excluidaMesAnterior).length;
    setRows(prev => prev.map(r => (alcanzada(r)
      ? {
          ...r,
          monto: redondearMonto(r.montoMesAnterior, redondearRef.current),
          manual: true,
          marcada: !r.excluidaMesAnterior,
        }
      : r)));
    showToast('success', `Se copiaron ${plural(filas.length, 'tienda', 'tiendas')} de ${periodoPrev}`
      + (desmarcadas > 0 ? `; ${plural(desmarcadas, 'queda desmarcada', 'quedan desmarcadas')} como entonces.` : '.'));
  }, [mes, anno, showToast]);

  /* ── lo que se va a guardar ─────────────────────────────────────────────── */
  const resumen = useMemo(() => {
    const aRegistrar = rows.filter(seRegistrara);
    const sin = rows.filter(r => !r.tieneContrato);
    return {
      total: rows.length,
      conContrato: rows.length - sin.length,
      sinContrato: sin.length,
      totalMetros: sumar(rows, 'metraje'),
      totalCalculado: sumar(rows, 'montoCalculado'),
      aRegistrar: aRegistrar.length,
      importeARegistrar: sumar(aRegistrar, 'monto'),
      aRegistrarSinContrato: aRegistrar.filter(r => !r.tieneContrato).length,
      desmarcadas: rows.filter(r => !r.marcada).length,
      sinImporte: rows.filter(r => r.marcada && num(r.monto) <= 0).length,
      editados: rows.filter(estaEditado).length,
      cambiosSinGuardar: rows.filter(tieneCambios).length,
      diferencias: rows.filter(difiereDelGuardado).length,
      sinMetrajeMarcadas: rows.filter(r => r.marcada && sinMetraje(r)).length,
    };
  }, [rows]);

  const ultimoGuardado = calculo?.ultimoGuardado ?? null;
  const hayGuardado = Boolean(ultimoGuardado);

  // Sin guardado previo hace falta algo que registrar; con guardado, algo distinto de lo guardado
  // (cambiar solo «Redondear» también cuenta: el servidor lo anota).
  const puedeGuardar = Boolean(calculo?.factor) && rows.length > 0 && (hayGuardado
    ? resumen.diferencias > 0 || ultimoGuardado.totalTiendas !== rows.length
      || Boolean(ultimoGuardado.redondeo) !== redondear
    : resumen.aRegistrar > 0);

  /** Lo usa el modal de guardar: si falla, el modal muestra el motivo y sigue abierto. */
  const guardar = useCallback(async (confirmacion) => {
    const filas = rowsRef.current;
    // Solo viaja lo escrito a mano y lo desmarcado: el resto el servidor lo recalcula con el factor
    // y el mismo redondeo.
    const ajustes = filas.filter(estaEditado).map(r => ({ tiendaId: r.tiendaId, monto: num(r.monto) }));
    const excluidas = filas.filter(r => !r.marcada).map(r => r.tiendaId);

    setLoadingGen(true);
    try {
      const res = await arbitriosService.generar({
        mes, anno, ajustes, excluidas, redondear: redondearRef.current, confirmacion,
      });
      showToast('success', res?.message ?? 'Arbitrios guardados.', 12000);
      await cargar(mes, anno);
      return res;
    } finally {
      setLoadingGen(false);
    }
  }, [mes, anno, cargar, showToast]);

  /** Lo usa el modal del factor: si falla, el modal muestra el motivo y sigue abierto. */
  const guardarFactor = useCallback(async (valor, observacion) => {
    const nuevo = await arbitriosService.cambiarFactor(valor, observacion || null);
    showToast('success',
      `Factor actualizado: S/ ${factorTexto(nuevo?.valor ?? valor)} por m². `
      + 'Los importes que no estaban guardados ni escritos a mano ya usan el nuevo factor.');
    await cargar(mes, anno, { conservar: true });
    return nuevo;
  }, [mes, anno, cargar, showToast]);

  return {
    // datos
    calculo, factor: calculo?.factor ?? null, ultimoGuardado, hayGuardado,
    rows, rowsFiltrados, conteos, visibles, resumen, puedeGuardar,
    mes, anno, filtro, vista, redondear, redondeoInicial,
    // estados
    loading, loadingGrilla, loadingGen, toast,
    // acciones
    setFiltro, setVista, setToast,
    cambiarPeriodo, refrescar, cambiarRedondeo,
    cambiarMarca, marcarVisibles, cambiarMonto, restablecerMonto, usarCalculados, deshacerCambios,
    copiarMesAnterior, guardar, guardarFactor,
  };
}
