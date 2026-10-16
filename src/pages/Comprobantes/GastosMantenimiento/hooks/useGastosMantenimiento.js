import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import gastosMantenimientoService from '../../../../api/services/gastosMantenimientoService';
import {
  ANNO_MAX, ANNO_MIN, MESES_NOMBRE, confirmacionValida, metros, nombrePeriodo, plural, soles, textoConfirmacion,
} from '../../DeudaArbitrios/hooks/useArbitrios';

// El período, su confirmación escrita y los formatos son los mismos que en arbitrios y energía.
export { ANNO_MAX, ANNO_MIN, MESES_NOMBRE, confirmacionValida, metros, nombrePeriodo, plural, soles, textoConfirmacion };

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export const padRecibo = (n) => String(n).padStart(8, '0');

/** Fecha ISO local (el input date la quiere así). */
const fechaIso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** FoxPro proponía el 28 del mes para la emisión y para «Lectura Hasta». */
const dia28 = (mes, anno) => `${anno}-${String(mes).padStart(2, '0')}-28`;

/**
 * Lo que pone «Calcular», como en FoxPro: por monto, el mismo en cada tienda; por metro cuadrado, monto ×
 * metraje hacia arriba a soles enteros. En enteros (céntimos de sol por céntimos de m²): en coma flotante
 * 1.10 × 100 da 110.00000000000001 y subía a 111.
 */
export const calcularMonto = (base, metraje, porMetro) => {
  const b = Math.round(num(base) * 100);
  if (b <= 0) return 0;
  if (!porMetro) return b / 100;
  const m = Math.round(num(metraje) * 100);
  return m > 0 ? Math.floor((b * m + 9999) / 10000) : 0;
};

/**
 * Solo se marca y se le escribe el monto a la tienda que puede recibir la deuda del mes: la que todavía no
 * la tiene y no está libre en el padrón (FoxPro tampoco se la generaba a las libres). Al abrir, todas ellas
 * quedan marcadas y con el monto en blanco, como en FoxPro.
 */
const normalizar = (p) => {
  const pendiente = !p.yaGenerada && !p.tieneLibre;
  return { ...p, puesto: String(p.puesto ?? '').trim(), pendiente, marcada: pendiente, monto: 0 };
};

/** Se genera la deuda de la tienda pendiente que está marcada y tiene monto. */
export const seGenera = (f) => f.pendiente && f.marcada && num(f.monto) > 0;

/** Se tocó en pantalla: se le quitó la marca o se le puso monto. */
const tieneCambios = (f) => f.pendiente && (!f.marcada || num(f.monto) > 0);

/**
 * Cómo está la tienda en el período:
 * - GENERADA, A_CUENTA o COBRADA: ya tiene la deuda del mes.
 * - POR_GENERAR, SIN_MONTO o DESMARCADA: le falta; se genera si está marcada y tiene monto.
 * - LIBRE: libre en el padrón, no se le genera.
 */
export function estadoFila(f) {
  if (f.yaGenerada) {
    if (f.cobradaMes) return 'COBRADA';
    return num(f.pagadoMes) > 0 ? 'A_CUENTA' : 'GENERADA';
  }
  if (!f.pendiente) return 'LIBRE';
  if (!f.marcada) return 'DESMARCADA';
  return num(f.monto) > 0 ? 'POR_GENERAR' : 'SIN_MONTO';
}

/** Qué tiendas ver. */
export const VISTAS = [
  { valor: 'todas',       texto: 'Todas' },
  { valor: 'faltan',      texto: 'Sin deuda del mes' },
  { valor: 'sinMonto',    texto: 'Sin monto' },
  { valor: 'generadas',   texto: 'Con deuda del mes' },
  { valor: 'desmarcadas', texto: 'Desmarcadas' },
];

const FILTROS = {
  todas:       () => true,
  faltan:      (f) => !f.yaGenerada,
  sinMonto:    (f) => estadoFila(f) === 'SIN_MONTO',
  generadas:   (f) => f.yaGenerada,
  desmarcadas: (f) => estadoFila(f) === 'DESMARCADA',
};

const mensajeError = (e, alterno) => e?.response?.data?.message ?? e?.message ?? alterno;

/** El aviso al terminar: cuántas deudas, por cuánto, con qué recibos y cuántas tiendas se omitieron. */
function mensajeGeneracion(res, concepto, periodo) {
  const generadas = (res?.detalle ?? []).filter(d => d.estado === 'GENERADA');
  const omitidas = num(res?.omitidas);
  const omision = omitidas > 0
    ? ` ${plural(omitidas, 'tienda ya tenía la deuda y se omitió', 'tiendas ya tenían la deuda y se omitieron')}.`
    : '';
  if (generadas.length === 0) return `No se generó ninguna deuda de ${concepto} de ${periodo}.${omision}`;

  const total = generadas.reduce((s, d) => s + num(d.monto), 0);
  const recibos = generadas.map(d => d.recibo).filter(Boolean).sort();
  const numeracion = recibos.length > 1
    ? `recibos ${recibos[0]} al ${recibos[recibos.length - 1]}`
    : `recibo ${recibos[0] ?? '—'}`;
  const cuantas = generadas.length === 1 ? 'generó 1 deuda' : `generaron ${generadas.length} deudas`;
  return `Se ${cuantas} de ${concepto} de ${periodo} por S/ ${soles(total)} (${numeracion}).${omision}`;
}

export function useGastosMantenimiento() {
  const hoy = new Date();
  const [conceptos, setConceptos] = useState([]);
  const [cconcepto, setCConcepto] = useState('');
  const [mes, setMes] = useState(hoy.getMonth() + 1);
  const [anno, setAnno] = useState(hoy.getFullYear());
  const [fechaEmision, setFechaEmision] = useState(dia28(hoy.getMonth() + 1, hoy.getFullYear()));
  const [lecturaHasta, setLecturaHasta] = useState(dia28(hoy.getMonth() + 1, hoy.getFullYear()));
  const [fechaVencimiento, setFechaVencimiento] = useState(fechaIso(hoy));
  const [proximoRecibo, setProximoRecibo] = useState(null);

  const [filas, setFilas] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [vista, setVista] = useState('todas');

  // El grupo de opciones y el MONTO del formulario FoxPro: lo que pone «Calcular».
  const [porMetro, setPorMetro] = useState(false);
  const [montoBase, setMontoBase] = useState('');

  const [loading, setLoading] = useState(true);
  const [loadingGrilla, setLoadingGrilla] = useState(false);
  const [procesando, setProcesando] = useState(null);
  const [toast, setToast] = useState(null);

  // setFilas aplica el updater después del render: para contar antes de avisar hace falta un espejo al día.
  const filasRef = useRef(filas);
  useEffect(() => { filasRef.current = filas; }, [filas]);

  const periodoRef = useRef({ mes, anno });
  useEffect(() => { periodoRef.current = { mes, anno }; }, [mes, anno]);

  const toastTimer = useRef(null);
  const showToast = useCallback((type, msg, ms = 7000) => {
    setToast({ type, msg });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), ms);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const concepto = conceptos.find(c => c.cconcepto === cconcepto)?.concepto ?? '';

  /* ── padrón del período ─────────────────────────────────────────────────── */
  // Al pasar de un período a otro rápido, la respuesta de uno anterior no debe pisar la del último.
  const ultimoPedido = useRef(0);
  const cargar = useCallback(async (cc, m, a, { conservar = false, silencioso = false } = {}) => {
    if (!cc) return;
    const pedido = ++ultimoPedido.current;
    if (!conservar) {
      // Las tiendas de otro período o concepto no quedan a la vista mientras llegan las nuevas.
      filasRef.current = [];
      setFilas([]);
    }
    if (!silencioso) setLoadingGrilla(true);
    try {
      const data = await gastosMantenimientoService.getPadronPeriodo(m, a, cc);
      if (pedido !== ultimoPedido.current) return;
      const previas = conservar ? new Map(filasRef.current.map(f => [f.puesto, f])) : null;
      const nuevas = (data ?? []).map(p => {
        const fila = normalizar(p);
        const anterior = previas?.get(fila.puesto);
        // Lo que ya tiene la deuda lo manda el servidor; en lo pendiente se respeta lo marcado y escrito.
        return anterior?.pendiente && fila.pendiente
          ? { ...fila, marcada: anterior.marcada, monto: anterior.monto }
          : fila;
      });
      filasRef.current = nuevas;
      setFilas(nuevas);
    } catch (e) {
      if (pedido === ultimoPedido.current) {
        showToast('danger', mensajeError(e, 'No se pudo leer el padrón del período.'));
      }
    } finally {
      if (pedido === ultimoPedido.current) setLoadingGrilla(false);
    }
  }, [showToast]);

  const leerProximoRecibo = useCallback(async () => {
    try {
      const r = await gastosMantenimientoService.getProximoRecibo();
      setProximoRecibo(r?.numero ?? null);
    } catch { /* solo informa desde qué número se numera: el servidor lo vuelve a calcular al generar */ }
  }, []);

  /* ── arranque ───────────────────────────────────────────────────────────── */
  useEffect(() => {
    let vivo = true;
    leerProximoRecibo();
    (async () => {
      try {
        const lista = ((await gastosMantenimientoService.getConceptos()) ?? []).map(c => ({
          cconcepto: c.cConcepto ?? c.cconcepto,
          concepto: c.concepto,
        }));
        if (!vivo) return;
        if (lista.length === 0) {
          showToast('warning', 'No hay conceptos activos del grupo MANTENIMIENTO.');
          return;
        }
        setConceptos(lista);
        // Es la pantalla de mantenimiento: E006, el código con que FoxPro generó el mantenimiento
        // (y con el que el cobro graba sus recibos); si no existe, el que se llame así.
        const preferido = lista.find(c => c.cconcepto?.toUpperCase() === 'E006')
          ?? lista.find(c => c.concepto?.toUpperCase().includes('MANTENIMIENTO'))
          ?? lista[0];
        setCConcepto(preferido.cconcepto);
        await cargar(preferido.cconcepto, periodoRef.current.mes, periodoRef.current.anno, { silencioso: true });
      } catch (e) {
        if (vivo) showToast('danger', mensajeError(e, 'No se pudieron cargar los conceptos de mantenimiento.'));
      } finally {
        if (vivo) setLoading(false);
      }
    })();
    return () => { vivo = false; };
  }, [cargar, leerProximoRecibo, showToast]);

  /** Como el combo de FoxPro: cambiar el mes o el año propone el 28 para la emisión y la lectura. */
  const cambiarPeriodo = useCallback((m, a) => {
    if (!(m >= 1 && m <= 12) || !(a >= ANNO_MIN && a <= ANNO_MAX)) return;
    setMes(m);
    setAnno(a);
    setFechaEmision(dia28(m, a));
    setLecturaHasta(dia28(m, a));
    cargar(cconcepto, m, a);
  }, [cargar, cconcepto]);

  const cambiarConcepto = useCallback((codigo) => {
    setCConcepto(codigo);
    cargar(codigo, mes, anno);
  }, [cargar, mes, anno]);

  const refrescar = useCallback(
    () => Promise.all([cargar(cconcepto, mes, anno, { conservar: true }), leerProximoRecibo()]),
    [cargar, cconcepto, mes, anno, leerProximoRecibo]);

  /* ── tiendas a la vista ─────────────────────────────────────────────────── */
  const filasVisibles = useMemo(() => {
    const q = filtro.trim().toLowerCase();
    const enVista = FILTROS[vista] ?? FILTROS.todas;
    return filas.filter(f => enVista(f) && (!q
      || f.puesto.toLowerCase().includes(q)
      || f.nombre?.toLowerCase().includes(q)
      || f.local?.toLowerCase().includes(q)
      || f.pisoNombre?.toLowerCase().includes(q)));
  }, [filas, filtro, vista]);

  const conteos = useMemo(
    () => Object.fromEntries(Object.entries(FILTROS).map(([clave, fn]) => [clave, filas.filter(fn).length])),
    [filas]);

  /* ── marcas (FoxPro: todas marcadas al abrir, barra espaciadora) ────────── */
  const cambiarMarca = useCallback((puesto) => {
    setFilas(prev => prev.map(f => (f.puesto === puesto && f.pendiente ? { ...f, marcada: !f.marcada } : f)));
  }, []);

  /** «Marcar Todo» y «Desmarcar Todo» actúan sobre lo que se ve: con un filtro no tocan las tiendas ocultas. */
  const marcarVisibles = useCallback((marcar) => {
    const puestos = new Set(filasVisibles.filter(f => f.pendiente).map(f => f.puesto));
    if (puestos.size === 0) {
      showToast('warning', 'Ninguna tienda a la vista puede recibir la deuda del mes: ya la tienen o están libres.', 5000);
      return;
    }
    setFilas(prev => prev.map(f => (puestos.has(f.puesto) ? { ...f, marcada: marcar } : f)));
  }, [filasVisibles, showToast]);

  /* ── montos ─────────────────────────────────────────────────────────────── */
  const cambiarMonto = useCallback((puesto, valor) => {
    const monto = Math.max(0, Math.round(num(valor) * 100) / 100);
    setFilas(prev => prev.map(f => (f.puesto === puesto && f.pendiente ? { ...f, monto } : f)));
  }, []);

  /** «Calcular»: pone el monto en las tiendas marcadas a la vista que no tienen la deuda del mes. */
  const calcular = useCallback(() => {
    const base = num(montoBase);
    if (base <= 0) {
      showToast('warning', 'Escriba primero el monto que quiere poner.', 4000);
      return;
    }
    const puestos = new Set(filasVisibles.filter(f => f.pendiente && f.marcada).map(f => f.puesto));
    if (puestos.size === 0) {
      showToast('warning', 'No hay tiendas marcadas sin la deuda del mes a la vista: no hay dónde poner el monto.', 5000);
      return;
    }
    const sinMetraje = porMetro
      ? filasRef.current.filter(f => puestos.has(f.puesto) && num(f.metraje) <= 0).length
      : 0;
    setFilas(prev => prev.map(f => (
      puestos.has(f.puesto) ? { ...f, monto: calcularMonto(base, f.metraje, porMetro) } : f
    )));
    showToast('success',
      `Monto puesto en ${plural(puestos.size, 'tienda marcada', 'tiendas marcadas')}: S/ ${soles(base)}`
      + (porMetro ? ' por m², hacia arriba a soles enteros' : '')
      + (sinMetraje > 0
        ? `. ${plural(sinMetraje, 'tienda no tiene metraje y queda', 'tiendas no tienen metraje y quedan')} sin monto.`
        : '.'),
      5000);
  }, [montoBase, porMetro, filasVisibles, showToast]);

  /** «Cargar Datos del Mes Anterior»: el monto con que se generó el concepto el mes pasado, tienda por tienda. */
  const cargarMesAnterior = useCallback(async () => {
    if (!cconcepto) return;
    const mesPrevio = mes === 1 ? 12 : mes - 1;
    const annoPrevio = mes === 1 ? anno - 1 : anno;
    const periodoPrevio = nombrePeriodo(mesPrevio, annoPrevio);
    setProcesando('mesAnterior');
    try {
      const montos = await gastosMantenimientoService.getMesAnterior(mesPrevio, annoPrevio, cconcepto);
      const porPuesto = new Map(Object.entries(montos ?? {}).map(([p, v]) => [p.trim().toUpperCase(), num(v)]));
      const montoDe = (f) => (f.pendiente ? porPuesto.get(f.puesto.toUpperCase()) : undefined);
      const alcanzadas = filasRef.current.filter(f => montoDe(f) != null).length;
      if (alcanzadas === 0) {
        showToast('warning', porPuesto.size === 0
          ? `${periodoPrevio} no tiene deudas de ${concepto} que cargar.`
          : `Las tiendas con deuda de ${concepto} en ${periodoPrevio} ya tienen la de ${nombrePeriodo(mes, anno)} o están libres.`);
        return;
      }
      setFilas(prev => prev.map(f => {
        const monto = montoDe(f);
        return monto != null ? { ...f, monto } : f;
      }));
      showToast('success', `Se cargaron los montos de ${periodoPrevio} en ${plural(alcanzadas, 'tienda', 'tiendas')}.`, 5000);
    } catch (e) {
      showToast('danger', mensajeError(e, `No se pudieron leer los montos de ${periodoPrevio}.`));
    } finally {
      setProcesando(null);
    }
  }, [cconcepto, concepto, mes, anno, showToast]);

  /** Todo como al abrir: las tiendas sin la deuda del mes, marcadas y sin monto. */
  const deshacerCambios = useCallback(() => {
    const cambian = filasRef.current.filter(tieneCambios).length;
    if (cambian === 0) return;
    setFilas(prev => prev.map(f => (f.pendiente ? { ...f, marcada: true, monto: 0 } : f)));
    showToast('success',
      `Se deshicieron los cambios de ${plural(cambian, 'tienda', 'tiendas')}: marcadas y sin monto, como al abrir.`, 4000);
  }, [showToast]);

  /* ── lo que se va a generar ─────────────────────────────────────────────── */
  const resumen = useMemo(() => {
    const pendientes = filas.filter(f => f.pendiente);
    const aGenerar = filas.filter(seGenera);
    const generadas = filas.filter(f => f.yaGenerada);
    const sumar = (lista, campo) => lista.reduce((s, f) => s + num(f[campo]), 0);
    return {
      total: filas.length,
      pendientes: pendientes.length,
      marcadas: pendientes.filter(f => f.marcada).length,
      desmarcadas: pendientes.filter(f => !f.marcada).length,
      sinMonto: pendientes.filter(f => f.marcada && num(f.monto) <= 0).length,
      aGenerar: aGenerar.length,
      importeAGenerar: sumar(aGenerar, 'monto'),
      aGenerarSinCliente: aGenerar.filter(f => f.sinCliente).length,
      libres: filas.filter(f => !f.yaGenerada && !f.pendiente).length,
      generadas: generadas.length,
      importeGenerado: sumar(generadas, 'montoMes'),
      cobradas: generadas.filter(f => f.cobradaMes).length,
      cambios: filas.filter(tieneCambios).length,
    };
  }, [filas]);

  /** Lo usa el modal de generar: si falla, el modal muestra el motivo y sigue abierto. */
  const generar = useCallback(async () => {
    const lineas = filasRef.current.filter(seGenera);
    if (lineas.length === 0) throw new Error('Ninguna tienda marcada tiene monto sin su deuda del mes.');
    setProcesando('generar');
    try {
      const res = await gastosMantenimientoService.generar({
        cconcepto,
        concepto,
        mes,
        anno,
        fechaEmision: `${fechaEmision}T00:00:00`,
        fechaVencimiento: `${fechaVencimiento}T00:00:00`,
        lecturaHasta: `${lecturaHasta}T00:00:00`,
        // En cero el servidor numera a continuación del último recibo y con candado: dos generaciones a la
        // vez no repiten números.
        numeroInicial: 0,
        lineas: lineas.map(f => ({ puesto: f.puesto, reg: f.reg, piso: f.pisoNombre, monto: num(f.monto) })),
      });
      showToast(num(res?.insertadas) > 0 ? 'success' : 'warning',
        mensajeGeneracion(res, concepto, nombrePeriodo(mes, anno)), 12000);
      await refrescar();
      return res;
    } finally {
      setProcesando(null);
    }
  }, [cconcepto, concepto, mes, anno, fechaEmision, fechaVencimiento, lecturaHasta, refrescar, showToast]);

  return {
    // datos
    conceptos, cconcepto, concepto, mes, anno, fechaEmision, fechaVencimiento, lecturaHasta, proximoRecibo,
    filas, filasVisibles, conteos, resumen, filtro, vista, porMetro, montoBase,
    // estados
    loading, loadingGrilla, procesando, toast,
    // acciones
    setFiltro, setVista, setToast, avisar: showToast, setPorMetro, setMontoBase,
    setFechaEmision, setFechaVencimiento, setLecturaHasta,
    cambiarConcepto, cambiarPeriodo, refrescar,
    cambiarMarca, marcarVisibles, cambiarMonto, calcular, cargarMesAnterior, deshacerCambios, generar,
  };
}
