import { useEffect, useMemo, useState } from 'react';
import { mantenimientoService } from '../../../../api/services';
import * as XLSX from 'xlsx';

const PAGE_SIZE = 10;

const toNullableNumber = (value) => {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

export const usePadronTiendas = () => {
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('');
  const [tiendasConRegistro, setTiendasConRegistro] = useState(false);
  const [soloCancelados, setSoloCancelados] = useState(false);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [showImprimirModal, setShowImprimirModal] = useState(false);
  const [showMemoModal, setShowMemoModal] = useState(false);

  const formatDate = (value) => {
    if (!value) return '';
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return '';
    return parsed.toLocaleDateString('es-PE');
  };

  const cargarDatos = async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const data = await mantenimientoService.getSituacionActualPadron();
      const mapped = (data || []).map((item) => ({
        tienda: item.tienda,
        reg: item.reg,
        inquilino: item.nombre,
        metraje: toNullableNumber(item.area),
        situacion: item.situacion || '',
        feInicio: formatDate(item.fechaInicio),
        feFinal: formatDate(item.fechaFin),
        meses: toNullableNumber(item.meses),
        pagoMes: toNullableNumber(item.mensual),
        aCuenta: toNullableNumber(item.aCuenta),
        soles: toNullableNumber(item.totalSoles),
        dolares: toNullableNumber(item.totalDolares),
        saldosSoles: toNullableNumber(item.saldoSoles),
        saldosDolares: toNullableNumber(item.saldoDolares),
        r1: toNullableNumber(item.r1),
        r2: toNullableNumber(item.r2),
        r3: toNullableNumber(item.r3),
        saldosR3Soles: toNullableNumber(item.r3Soles),
        saldosR3Dolares: toNullableNumber(item.r3Dolares),
        periodo: toNullableNumber(item.periodo),
        vencimiento: formatDate(item.vencimiento),
        deuda: (toNullableNumber(item.saldoSoles) ?? 0) + (toNullableNumber(item.saldoDolares) ?? 0),
        estado: item.estado || '',
      }));
      setRows(mapped);
    } catch (error) {
      setLoadError('No se pudo cargar la situacion actual.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const rowsFiltradas = useMemo(() => {
    const search = busqueda.trim().toLowerCase();
    return rows
      .filter((item) => {
        if (soloCancelados && item.estado.toUpperCase() !== 'CANCELADO') {
          return false;
        }
        if (tiendasConRegistro && !item.reg) {
          return false;
        }
        if (filtro && String(item.tienda) !== filtro) {
          return false;
        }
        if (!search) {
          return true;
        }
        return [item.tienda, item.reg, item.inquilino, item.situacion]
          .some((field) => String(field).toLowerCase().includes(search));
      })
      .sort((a, b) => a.tienda.localeCompare(b.tienda));
  }, [busqueda, tiendasConRegistro, soloCancelados, filtro, rows]);

  const totalPages = Math.ceil(rowsFiltradas.length / PAGE_SIZE) || 1;
  const paginatedRows = useMemo(() => rowsFiltradas.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [rowsFiltradas, page]);

  const totals = useMemo(() => {
    return rowsFiltradas.reduce(
      (acc, item) => {
        acc.aCuenta += item.aCuenta || 0;
        acc.soles += item.soles || 0;
        acc.dolares += item.dolares || 0;
        acc.saldosSoles += item.saldosSoles || 0;
        acc.saldosDolares += item.saldosDolares || 0;
        acc.saldosR3Soles += item.saldosR3Soles || 0;
        acc.saldosR3Dolares += item.saldosR3Dolares || 0;
        return acc;
      },
      {
        aCuenta: 0, soles: 0, dolares: 0, saldosSoles: 0, saldosDolares: 0, saldosR3Soles: 0, saldosR3Dolares: 0
      }
    );
  }, [rowsFiltradas]);

  const handleVerTodos = () => {
    setBusqueda('');
    setFiltro('');
    setTiendasConRegistro(false);
    setSoloCancelados(false);
    setPage(1);
  };

  const handleExportExcel = () => {
    const datosExportar = rowsFiltradas.map((item) => ({
      Tienda: item.tienda,
      'Reg.': item.reg,
      Inquilino: item.inquilino,
      Metraje: item.metraje,
      Situacion: item.situacion,
      'F. Inicio': item.feInicio,
      'F. Final': item.feFinal,
      Meses: item.meses,
      'Pago Mes': item.pagoMes,
      'A Cuenta': item.aCuenta,
      Soles: item.soles,
      Dolares: item.dolares,
      'Saldos Soles': item.saldosSoles,
      'Saldos Dolares': item.saldosDolares,
      R1: item.r1,
      R2: item.r2,
      R3: item.r3,
      'Saldos R3 Soles': item.saldosR3Soles,
      'Saldos R3 Dolares': item.saldosR3Dolares,
      Periodo: item.periodo,
      Vencimiento: item.vencimiento,
      Deuda: item.deuda,
      Estado: item.estado,
    }));

    const worksheet = XLSX.utils.json_to_sheet(datosExportar);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Padron_Tiendas');
    XLSX.writeFile(workbook, 'Padron_Tiendas.xlsx');
  };

  const tiendaOptions = useMemo(() => {
    const set = new Set(rows.map(t => t.tienda));
    return Array.from(set);
  }, [rows]);

  useEffect(() => {
    setPage(1);
  }, [rows.length]);

  const handleSearchChange = (e) => {
    setBusqueda(e.target.value);
    setPage(1);
  };
  const handleFiltroChange = (e) => {
    setFiltro(e.target.value);
    setPage(1);
  };

  return {
    busqueda,
    filtro,
    tiendasConRegistro,
    setTiendasConRegistro,
    soloCancelados,
    setSoloCancelados,
    page,
    setPage,
    isLoading,
    loadError,
    showImprimirModal,
    setShowImprimirModal,
    showMemoModal,
    setShowMemoModal,
    cargarDatos,
    rowsFiltradas,
    totalPages,
    paginatedRows,
    totals,
    handleVerTodos,
    handleExportExcel,
    tiendaOptions,
    handleSearchChange,
    handleFiltroChange
  };
};
