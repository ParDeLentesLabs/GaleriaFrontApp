import { useCallback, useEffect, useMemo, useState } from 'react';
import { mantenimientoService } from '../../../../api/services';
import * as XLSX from 'xlsx';

const PAGE_SIZE = 25;

const num = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

/** 'AAAA-MM-DD…' → 'DD/MM/AAAA' sin pasar por la zona horaria del navegador. */
export const fechaCorta = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
};

const mapear = (item) => ({
  padronId: item.padronId,
  tienda: item.tienda,
  reg: item.reg,
  inquilino: item.nombre,
  metraje: num(item.area),
  situacion: item.situacion || '',
  estadoContrato: item.estadoContrato || '',
  feInicio: fechaCorta(item.fechaInicio),
  feFinal: fechaCorta(item.fechaFin),
  fechaInicio: item.fechaInicio,
  fechaFin: item.fechaFin,
  meses: num(item.meses),
  pagoMes: num(item.mensual),
  moneda: item.moneda || 'SOLES',
  aCuenta: num(item.aCuenta),
  soles: num(item.totalSoles),
  dolares: num(item.totalDolares),
  saldosSoles: num(item.saldoSoles),
  saldosDolares: num(item.saldoDolares),
  r1: num(item.r1),
  r2: num(item.r2),
  r3: num(item.r3),
  saldosR3Soles: num(item.r3Soles),
  saldosR3Dolares: num(item.r3Dolares),
  periodo: num(item.periodo),
  vencimiento: fechaCorta(item.vencimiento),
  proximoVencimiento: fechaCorta(item.proximoVencimiento),
  estado: item.estado || '',
  origen: item.origen || '',
  cuotas: num(item.cuotas),
  cuotasVencidas: num(item.cuotasVencidas),
  piso: item.piso || '',
  pisoOrden: item.pisoOrden ?? null,
  dni: item.dni || '',
  ruc: item.ruc || '',
  // Último memorándum de alquiler que recibió el contrato y lo que se le reclamó entonces.
  memoNumero: item.memoNumero || '',
  memoFecha: fechaCorta(item.memoFecha),
  memoSoles: num(item.memoSoles),
  memoDolares: num(item.memoDolares),
});

const conSaldo = (r) => r.estado === 'SALDO';

/** El contrato con saldo de mayor R3 de cada tienda (FoxPro «Mostrar el más antiguo R3»). */
const mayorR3PorTienda = (rows) => {
  const porTienda = new Map();
  rows.filter(conSaldo).forEach((r) => {
    const actual = porTienda.get(r.tienda);
    if (!actual || r.r3 > actual.r3) porTienda.set(r.tienda, r);
  });
  return [...porTienda.values()];
};

/** El Reg más antiguo de cada tienda (FoxPro «Muestra tiendas con registro antiguo»). */
const registroAntiguoPorTienda = (rows) => {
  const porTienda = new Map();
  rows.forEach((r) => {
    const actual = porTienda.get(r.tienda);
    if (!actual || (r.reg || 0) < (actual.reg || 0)) porTienda.set(r.tienda, r);
  });
  return [...porTienda.values()];
};

const ORDENES = {
  piso: (a, b) => (a.pisoOrden ?? 9999) - (b.pisoOrden ?? 9999)
    || String(a.tienda).localeCompare(String(b.tienda), 'es', { numeric: true })
    || (a.reg || 0) - (b.reg || 0),
  r3: (a, b) => b.r3 - a.r3 || String(a.tienda).localeCompare(String(b.tienda), 'es', { numeric: true }),
  tienda: (a, b) => String(a.tienda).localeCompare(String(b.tienda), 'es', { numeric: true }) || (a.reg || 0) - (b.reg || 0),
  inquilino: (a, b) => String(a.inquilino).localeCompare(String(b.inquilino), 'es') || (a.reg || 0) - (b.reg || 0),
};

export const VISTAS = [
  { valor: 'todos', etiqueta: 'Todos los contratos' },
  { valor: 'saldo', etiqueta: 'Solo con saldo (no cancelados)' },
  { valor: 'vencidos', etiqueta: 'Solo con deuda vencida (R3 > 0)' },
  { valor: 'cancelados', etiqueta: 'Solo cancelados' },
];

export const AGRUPACIONES = [
  { valor: '', etiqueta: 'Todos los contratos de cada tienda' },
  { valor: 'r3', etiqueta: 'El de mayor R3 de cada tienda' },
  { valor: 'antiguo', etiqueta: 'El registro más antiguo de cada tienda' },
];

export const ORDEN_OPCIONES = [
  { valor: 'piso', etiqueta: 'Piso y tienda' },
  { valor: 'r3', etiqueta: 'R3 (mayor primero)' },
  { valor: 'tienda', etiqueta: 'Tienda' },
  { valor: 'inquilino', etiqueta: 'Inquilino' },
];

/**
 * Situación Actual (FoxPro «Padrón de Tiendas»): la deuda de alquiler de cada contrato calculada
 * hoy desde sus cuotas y pagos, con las vistas de cobranza de FoxPro.
 */
export const usePadronTiendas = () => {
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('');
  const [vista, setVista] = useState('todos');
  const [agrupacion, setAgrupacion] = useState('');
  const [orden, setOrden] = useState('piso');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [calculadoEn, setCalculadoEn] = useState(null);
  const [showImprimirModal, setShowImprimirModal] = useState(false);
  const [showMemoModal, setShowMemoModal] = useState(false);
  const [historialPadronId, setHistorialPadronId] = useState(null);

  const cargarDatos = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const data = await mantenimientoService.getSituacionActualPadron();
      setRows((Array.isArray(data) ? data : []).map(mapear));
      setCalculadoEn(new Date());
    } catch {
      setLoadError('No se pudo calcular la situación actual.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let activo = true;
    mantenimientoService.getSituacionActualPadron()
      .then((data) => {
        if (!activo) return;
        setRows((Array.isArray(data) ? data : []).map(mapear));
        setCalculadoEn(new Date());
      })
      .catch(() => { if (activo) setLoadError('No se pudo calcular la situación actual.'); })
      .finally(() => { if (activo) setIsLoading(false); });
    return () => { activo = false; };
  }, []);

  const rowsFiltradas = useMemo(() => {
    const search = busqueda.trim().toLowerCase();
    let lista = rows;
    if (agrupacion === 'r3') lista = mayorR3PorTienda(lista);
    if (agrupacion === 'antiguo') lista = registroAntiguoPorTienda(lista);

    return lista
      .filter((item) => {
        if (vista === 'saldo' && !conSaldo(item)) return false;
        if (vista === 'vencidos' && !(conSaldo(item) && item.r3 > 0)) return false;
        if (vista === 'cancelados' && item.estado !== 'CANCELADO') return false;
        if (filtro && String(item.tienda) !== filtro) return false;
        if (!search) return true;
        return [item.tienda, item.reg, item.inquilino, item.situacion, item.dni, item.ruc, item.piso]
          .some((field) => String(field ?? '').toLowerCase().includes(search));
      })
      .sort(ORDENES[orden] ?? ORDENES.piso);
  }, [busqueda, vista, agrupacion, orden, filtro, rows]);

  const totalPages = Math.ceil(rowsFiltradas.length / PAGE_SIZE) || 1;
  const paginaActual = Math.min(page, totalPages);
  const paginatedRows = useMemo(
    () => rowsFiltradas.slice((paginaActual - 1) * PAGE_SIZE, paginaActual * PAGE_SIZE),
    [rowsFiltradas, paginaActual],
  );

  // Como FoxPro: totales y saldos de los contratos con saldo, y Saldos R3 solo con lo vencido.
  const totals = useMemo(() => rowsFiltradas.reduce(
    (acc, item) => {
      acc.aCuenta += item.aCuenta;
      if (conSaldo(item)) {
        acc.soles += item.soles;
        acc.dolares += item.dolares;
        acc.saldosSoles += Math.max(0, item.saldosSoles);
        acc.saldosDolares += Math.max(0, item.saldosDolares);
        acc.contratosConSaldo += 1;
      }
      acc.saldosR3Soles += Math.max(0, item.saldosR3Soles);
      acc.saldosR3Dolares += Math.max(0, item.saldosR3Dolares);
      if (item.r3 > 0) acc.morosos += 1;
      return acc;
    },
    {
      aCuenta: 0, soles: 0, dolares: 0, saldosSoles: 0, saldosDolares: 0,
      saldosR3Soles: 0, saldosR3Dolares: 0, contratosConSaldo: 0, morosos: 0,
    },
  ), [rowsFiltradas]);

  const descripcionFiltro = useMemo(() => {
    const partes = [VISTAS.find((v) => v.valor === vista)?.etiqueta];
    if (agrupacion) partes.push(AGRUPACIONES.find((a) => a.valor === agrupacion)?.etiqueta);
    partes.push(`Orden: ${ORDEN_OPCIONES.find((o) => o.valor === orden)?.etiqueta}`);
    if (filtro) partes.push(`Tienda ${filtro}`);
    if (busqueda.trim()) partes.push(`Búsqueda «${busqueda.trim()}»`);
    return partes.filter(Boolean).join(' · ');
  }, [vista, agrupacion, orden, filtro, busqueda]);

  const handleVerTodos = () => {
    setBusqueda('');
    setFiltro('');
    setVista('todos');
    setAgrupacion('');
    setOrden('piso');
    setPage(1);
  };

  const handleExportExcel = () => {
    const datosExportar = rowsFiltradas.map((item) => ({
      Tienda: item.tienda,
      'Reg.': item.reg,
      Inquilino: item.inquilino,
      Piso: item.piso,
      Metraje: item.metraje,
      Situacion: item.situacion,
      'F. Inicio': item.feInicio,
      'F. Final': item.feFinal,
      Meses: item.meses,
      'Pago Mes': item.pagoMes,
      Moneda: item.moneda,
      'Total Soles': item.soles,
      'Total Dolares': item.dolares,
      'A Cuenta': item.aCuenta,
      'Saldo Soles': item.saldosSoles,
      'Saldo Dolares': item.saldosDolares,
      R1: item.r1,
      R2: item.r2,
      R3: item.r3,
      'Ultimo memo': item.memoNumero ? `${item.memoNumero} (${item.memoFecha})` : '',
      'Saldos R3 Soles': item.saldosR3Soles,
      'Saldos R3 Dolares': item.saldosR3Dolares,
      'Proximo vencimiento': item.proximoVencimiento,
      Estado: item.estado,
      Origen: item.origen === 'CONTRATO' ? 'Sin cuotas (meses x mensual)' : 'Cuotas',
    }));

    const worksheet = XLSX.utils.json_to_sheet(datosExportar);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Situacion_Actual');
    XLSX.writeFile(workbook, 'Situacion_Actual.xlsx');
  };

  const tiendaOptions = useMemo(
    () => Array.from(new Set(rows.map((t) => t.tienda))).sort((a, b) => String(a).localeCompare(String(b), 'es', { numeric: true })),
    [rows],
  );

  const conPagina = (setter) => (valor) => { setter(valor); setPage(1); };

  return {
    busqueda,
    setBusqueda: conPagina(setBusqueda),
    filtro,
    setFiltro: conPagina(setFiltro),
    vista,
    setVista: conPagina(setVista),
    agrupacion,
    setAgrupacion: conPagina(setAgrupacion),
    orden,
    setOrden: conPagina(setOrden),
    page: paginaActual,
    setPage,
    isLoading,
    loadError,
    calculadoEn,
    showImprimirModal,
    setShowImprimirModal,
    showMemoModal,
    setShowMemoModal,
    historialPadronId,
    setHistorialPadronId,
    cargarDatos,
    rowsFiltradas,
    totalPages,
    paginatedRows,
    totals,
    descripcionFiltro,
    handleVerTodos,
    handleExportExcel,
    tiendaOptions,
  };
};
