import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import energiaService from '../../../../api/services/energiaService';
import {
  ANNO_MAX, ANNO_MIN, MESES_NOMBRE, confirmacionValida, nombrePeriodo, plural, soles, textoConfirmacion,
} from '../../DeudaArbitrios/hooks/useArbitrios';

// El período y su confirmación escrita son los mismos que en arbitrios (y el servidor los valida igual).
export { ANNO_MAX, ANNO_MIN, MESES_NOMBRE, confirmacionValida, nombrePeriodo, plural, soles, textoConfirmacion };

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

/** Lecturas y kW, con dos decimales. */
export const lectura = (v) =>
  num(v).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const factorTexto = (v) =>
  num(v).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 4 });

/**
 * Lo mismo que calcula el servidor: (L. Actual − L. Anterior) × factor, hacia arriba a soles enteros
 * con «Redondear» (como FoxPro) o a céntimos. En enteros: céntimos de kW por diezmilésimas de sol.
 */
export const calcularConsumo = (anterior, actual, factor, redondear) => {
  const dif = Math.round(num(actual) * 100) - Math.round(num(anterior) * 100);
  const f = Math.round(num(factor) * 10000);
  if (dif <= 0 || f <= 0) return 0;
  const millonesimas = dif * f;
  return redondear ? Math.ceil(millonesimas / 1000000) : Math.floor((millonesimas + 5000) / 10000) / 100;
};

/** Fecha ISO local (el input date la quiere así). */
export const fechaIso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** FoxPro proponía el 28 del mes para la emisión y para «Lectura Hasta». */
export const dia28 = (mes, anno) => `${anno}-${String(mes).padStart(2, '0')}-28`;

/** Qué tiendas ver. */
export const VISTAS = [
  { valor: 'todas',       texto: 'Todas' },
  { valor: 'sinManual',   texto: 'Sin lectura manual' },
  { valor: 'avisos',      texto: 'Con avisos' },
  { valor: 'generadas',   texto: 'Con deuda del mes' },
  { valor: 'desmarcadas', texto: 'Desmarcadas' },
];

const FILTROS = {
  todas:       () => true,
  sinManual:   (f) => !(num(f.lecturaManual) > 0),
  avisos:      (f) => f.avisos.length > 0,
  generadas:   (f) => f.generada,
  desmarcadas: (f) => !f.marcada,
};

/** Avisos de una fila: lo que conviene revisar antes de convertir o generar. */
function avisosDe(f) {
  const anterior = num(f.lecturaAnterior);
  const actual = num(f.lecturaActual);
  const manual = num(f.lecturaManual);
  const avisos = [];
  if (actual > 0 && actual < anterior) avisos.push('La L. Actual es menor que la L. Anterior: no hay consumo.');
  if (actual > 0 && anterior === 0) avisos.push('L. Anterior en cero: se cobraría toda la lectura del medidor.');
  if (manual > 0 && manual < (actual > 0 ? actual : anterior)) {
    avisos.push(`La lectura manual es menor que la ${actual > 0 ? 'L. Actual' : 'L. Anterior'}.`);
  }
  return avisos;
}

const mensajeError = (e, alterno) => e?.response?.data?.message ?? e?.message ?? alterno;

export function useEnergia() {
  const hoy = new Date();
  const [mes, setMes] = useState(hoy.getMonth() + 1);
  const [anno, setAnno] = useState(hoy.getFullYear());
  const [fechaEmision, setFechaEmision] = useState(dia28(hoy.getMonth() + 1, hoy.getFullYear()));
  const [lecturaHasta, setLecturaHasta] = useState(dia28(hoy.getMonth() + 1, hoy.getFullYear()));
  const [fechaVencimiento, setFechaVencimiento] = useState(fechaIso(hoy));

  const [filas, setFilas] = useState([]);
  const [factorGuardado, setFactorGuardado] = useState(1);
  const [factorBorrador, setFactorBorrador] = useState('1.00');
  const [redondear, setRedondear] = useState(true);
  const [excluidas, setExcluidas] = useState(() => new Set());
  const [filtro, setFiltro] = useState('');
  const [vista, setVista] = useState('todas');

  const [loading, setLoading] = useState(true);
  const [loadingGrilla, setLoadingGrilla] = useState(false);
  const [procesando, setProcesando] = useState(null);
  const [guardandoCeldas, setGuardandoCeldas] = useState(() => new Set());
  const [toast, setToast] = useState(null);

  const periodoRef = useRef({ mes, anno });
  useEffect(() => { periodoRef.current = { mes, anno }; }, [mes, anno]);

  const toastTimer = useRef(null);
  const showToast = useCallback((type, msg, ms = 7000) => {
    setToast({ type, msg });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), ms);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const ultimoPedido = useRef(0);
  const cargar = useCallback(async (m, a, { silencioso = false } = {}) => {
    const pedido = ++ultimoPedido.current;
    if (!silencioso) setLoadingGrilla(true);
    try {
      const data = await energiaService.getCalculo(m, a);
      if (pedido !== ultimoPedido.current) return;
      setFilas(data?.filas ?? []);
      setFactorGuardado(num(data?.factor) || 1);
      setFactorBorrador(num(data?.factor).toFixed(2));
      setRedondear(Boolean(data?.redondear));
    } catch (e) {
      if (pedido === ultimoPedido.current) {
        showToast('danger', mensajeError(e, 'No se pudieron leer las lecturas de energía.'));
      }
    } finally {
      if (pedido === ultimoPedido.current) setLoadingGrilla(false);
    }
  }, [showToast]);

  useEffect(() => {
    let vivo = true;
    (async () => {
      await cargar(periodoRef.current.mes, periodoRef.current.anno, { silencioso: true });
      if (vivo) setLoading(false);
    })();
    return () => { vivo = false; };
  }, [cargar]);

  const refrescar = useCallback(() => cargar(mes, anno), [cargar, mes, anno]);

  /** Como el combo de FoxPro: cambiar el mes o el año propone el 28 para la emisión y la lectura. */
  const cambiarPeriodo = useCallback((m, a) => {
    if (!(m >= 1 && m <= 12) || !(a >= ANNO_MIN && a <= ANNO_MAX)) return;
    setMes(m);
    setAnno(a);
    setFechaEmision(dia28(m, a));
    setLecturaHasta(dia28(m, a));
    cargar(m, a);
  }, [cargar]);

  /* ── factor y redondeo ──────────────────────────────────────────────────── */
  const factorBorradorNum = Number(String(factorBorrador).replace(',', '.'));
  const factorValido = Number.isFinite(factorBorradorNum) && factorBorradorNum > 0;
  const factor = factorValido ? factorBorradorNum : factorGuardado;

  const guardarConfiguracion = useCallback(async (nuevoFactor, nuevoRedondeo) => {
    try {
      const r = await energiaService.guardarConfiguracion(nuevoFactor, nuevoRedondeo);
      setFactorGuardado(num(r?.factor));
      setFactorBorrador(num(r?.factor).toFixed(2));
      setRedondear(Boolean(r?.redondear));
    } catch (e) {
      setFactorBorrador(Number(factorGuardado).toFixed(2));
      showToast('danger', mensajeError(e, 'No se pudo guardar el factor.'));
    }
  }, [factorGuardado, showToast]);

  const confirmarFactor = useCallback(() => {
    if (!factorValido) {
      setFactorBorrador(Number(factorGuardado).toFixed(2));
      showToast('warning', 'El factor debe ser mayor a cero: se dejó el que estaba.', 4000);
      return;
    }
    if (factorBorradorNum !== factorGuardado) guardarConfiguracion(factorBorradorNum, redondear);
    else setFactorBorrador(factorBorradorNum.toFixed(2));
  }, [factorValido, factorBorradorNum, factorGuardado, redondear, guardarConfiguracion, showToast]);

  const cambiarRedondeo = useCallback((valor) => {
    setRedondear(valor);
    guardarConfiguracion(factor, valor);
  }, [factor, guardarConfiguracion]);

  /* ── lecturas ───────────────────────────────────────────────────────────── */
  const guardarLectura = useCallback(async (padronId, campo, valor) => {
    const clave = `${padronId}:${campo}`;
    const columna = { anterior: 'lecturaAnterior', actual: 'lecturaActual', manual: 'lecturaManual' }[campo];
    const previa = filas.find(f => f.padronId === padronId);
    if (!previa || num(previa[columna]) === num(valor) && (valor != null) === (previa[columna] != null)) return true;

    setFilas(prev => prev.map(f => (f.padronId === padronId ? { ...f, [columna]: valor } : f)));
    setGuardandoCeldas(prev => new Set(prev).add(clave));
    try {
      const { mes: m, anno: a } = periodoRef.current;
      const fila = await energiaService.guardarLectura(padronId, m, a, campo, valor);
      setFilas(prev => prev.map(f => (f.padronId === padronId ? fila : f)));
      return true;
    } catch (e) {
      setFilas(prev => prev.map(f => (f.padronId === padronId ? previa : f)));
      showToast('danger', `Tienda ${previa.puesto}: ${mensajeError(e, 'no se pudo guardar la lectura.')}`);
      return false;
    } finally {
      setGuardandoCeldas(prev => {
        const siguiente = new Set(prev);
        siguiente.delete(clave);
        return siguiente;
      });
    }
  }, [filas, showToast]);

  /* ── filas con el cálculo al día ────────────────────────────────────────── */
  const filasCalc = useMemo(() => filas.map(f => {
    const consumo = calcularConsumo(f.lecturaAnterior, f.lecturaActual, factor, redondear);
    const marcada = !excluidas.has(f.padronId);
    const generada = f.reciboMes != null;
    return {
      ...f,
      diferencia: Math.round((num(f.lecturaActual) - num(f.lecturaAnterior)) * 100) / 100,
      consumo,
      marcada,
      generada,
      seGenera: marcada && !generada && !f.libre && consumo > 0,
      avisos: avisosDe(f),
    };
  }), [filas, factor, redondear, excluidas]);

  const filasVisibles = useMemo(() => {
    const q = filtro.trim().toLowerCase();
    const enVista = FILTROS[vista] ?? FILTROS.todas;
    return filasCalc.filter(f => enVista(f) && (!q
      || f.puesto?.toLowerCase().includes(q)
      || f.socio?.toLowerCase().includes(q)
      || f.piso?.toLowerCase().includes(q)));
  }, [filasCalc, filtro, vista]);

  const conteos = useMemo(
    () => Object.fromEntries(Object.entries(FILTROS).map(([clave, fn]) => [clave, filasCalc.filter(fn).length])),
    [filasCalc]);

  const resumen = useMemo(() => {
    const aGenerar = filasCalc.filter(f => f.seGenera);
    const generadas = filasCalc.filter(f => f.generada);
    const marcadas = filasCalc.filter(f => f.marcada);
    const manual = (f) => num(f.lecturaManual) > 0;
    return {
      total: filasCalc.length,
      marcadas: marcadas.length,
      aGenerar: aGenerar.length,
      importeAGenerar: aGenerar.reduce((s, f) => s + f.consumo, 0),
      kwAGenerar: aGenerar.reduce((s, f) => s + Math.max(0, f.diferencia), 0),
      generadas: generadas.length,
      importeGenerado: generadas.reduce((s, f) => s + num(f.montoMes), 0),
      libresMarcadas: marcadas.filter(f => f.libre && f.consumo > 0 && !f.generada).length,
      conManual: filasCalc.filter(manual).length,
      paso2: filasCalc.filter(f => num(f.lecturaActual) > 0).length,
      paso3: filasCalc.filter(f => manual(f) && num(f.lecturaActual) === 0).length,
      paso3Bloqueadas: filasCalc.filter(f => manual(f) && num(f.lecturaActual) > 0).length,
      consumoSinDeuda: filasCalc.filter(f => f.consumo > 0 && !f.generada && !f.libre).length,
      conAvisos: filasCalc.filter(f => f.avisos.length > 0).length,
      // Contratos que terminaron antes del mes y siguen «ACTUAL»: se les genera luz igual; se avisa para renovarlos o cerrarlos.
      vencidosSinRenovar: filasCalc.filter(f => f.vencidoSinRenovar && !f.libre).map(f => f.puesto),
    };
  }, [filasCalc]);

  /* ── marcas (FoxPro: todas marcadas al abrir, barra espaciadora) ────────── */
  const cambiarMarca = useCallback((padronId) => {
    setExcluidas(prev => {
      const siguiente = new Set(prev);
      if (siguiente.has(padronId)) siguiente.delete(padronId);
      else siguiente.add(padronId);
      return siguiente;
    });
  }, []);

  /** Marca o desmarca lo que se ve: con un filtro puesto no toca las tiendas ocultas. */
  const marcarVisibles = useCallback((marcar) => {
    const ids = filasVisibles.map(f => f.padronId);
    setExcluidas(prev => {
      const siguiente = new Set(prev);
      ids.forEach(id => (marcar ? siguiente.delete(id) : siguiente.add(id)));
      return siguiente;
    });
  }, [filasVisibles]);

  /* ── pasos y deuda ──────────────────────────────────────────────────────── */
  const ejecutar = useCallback(async (nombre, accion) => {
    setProcesando(nombre);
    try {
      const r = await accion();
      showToast('success', r?.message ?? 'Listo.', 12000);
      await cargar(periodoRef.current.mes, periodoRef.current.anno);
      return r;
    } finally {
      setProcesando(null);
    }
  }, [cargar, showToast]);

  const convertirActualEnAnterior = useCallback(
    () => ejecutar('paso2', () => energiaService.convertirActualEnAnterior()), [ejecutar]);

  const convertirManualEnActual = useCallback(
    () => ejecutar('paso3', () => energiaService.convertirManualEnActual(periodoRef.current.mes, periodoRef.current.anno)),
    [ejecutar]);

  const generar = useCallback((confirmacion) => ejecutar('generar', () => energiaService.generar({
    mes, anno, factor, redondear, confirmacion,
    fechaEmision: `${fechaEmision}T00:00:00`,
    fechaVencimiento: `${fechaVencimiento}T00:00:00`,
    lecturaHasta: `${lecturaHasta}T00:00:00`,
    excluidas: [...excluidas],
  })), [ejecutar, mes, anno, factor, redondear, fechaEmision, fechaVencimiento, lecturaHasta, excluidas]);

  return {
    // datos
    mes, anno, fechaEmision, fechaVencimiento, lecturaHasta,
    filas: filasCalc, filasVisibles, conteos, resumen,
    factor, factorBorrador, factorGuardado, redondear, filtro, vista,
    // estados
    loading, loadingGrilla, procesando, guardandoCeldas, toast,
    // acciones
    setFiltro, setVista, setToast, setFechaEmision, setFechaVencimiento, setLecturaHasta,
    setFactorBorrador, confirmarFactor, cambiarRedondeo,
    cambiarPeriodo, refrescar, guardarLectura, cambiarMarca, marcarVisibles,
    convertirActualEnAnterior, convertirManualEnActual, generar,
  };
}
