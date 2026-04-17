import { useEffect, useMemo, useState } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import ModalImprimirPadron from '../../../components/ModalImprimirPadron';
import ModalMemo from '../../../components/ModalMemo';
import { mantenimientoService } from '../../../api/services';
import * as XLSX from 'xlsx';
import '../../../styles/pages/PadronTiendas.css';

import PadronTiendasToolbar from './components/PadronTiendasToolbar';
import PadronTiendasFiltros from './components/PadronTiendasFiltros';
import PadronTiendasTabla from './components/PadronTiendasTabla';
import PadronTiendasPaginacion from './components/PadronTiendasPaginacion';

const PAGE_SIZE = 10;

function PadronTiendas() {
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('');
  const [tiendasConRegistro, setTiendasConRegistro] = useState(false);
  const [mostrarCancelados, setMostrarCancelados] = useState(true);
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

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setIsLoading(true);
      setLoadError('');
      try {
        const data = await mantenimientoService.getSituacionActual();
        const mapped = (data || []).map((item) => ({
          tienda: item.tienda,
          reg: item.reg,
          inquilino: item.nombre,
          metraje: Number(item.area) || 0,
          situacion: item.situacion || '',
          feInicio: formatDate(item.fechaInicio),
          feFinal: formatDate(item.fechaFin),
          meses: item.meses || 0,
          pagoMes: Number(item.mensual) || 0,
          aCuenta: Number(item.aCuenta) || 0,
          soles: Number(item.totalSoles) || 0,
          dolares: Number(item.totalDolares) || 0,
          saldosSoles: Number(item.saldoSoles) || 0,
          saldosDolares: Number(item.saldoDolares) || 0,
          r1: Number(item.r1) || 0,
          r2: Number(item.r2) || 0,
          r3: Number(item.r3) || 0,
          saldosR3Soles: Number(item.r3Soles) || 0,
          saldosR3Dolares: Number(item.r3Dolares) || 0,
          estado: item.estado || '',
        }));
        if (isMounted) {
          setRows(mapped);
        }
      } catch (error) {
        if (isMounted) {
          setLoadError('No se pudo cargar la situacion actual.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();
    return () => {
      isMounted = false;
    };
  }, []);

  const rowsFiltradas = useMemo(() => {
    const search = busqueda.trim().toLowerCase();
    return rows
      .filter((item) => {
        if (!mostrarCancelados && item.estado.toUpperCase() === 'CANCELADO') {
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
  }, [busqueda, tiendasConRegistro, mostrarCancelados, filtro, rows]);

  // Paginación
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
        aCuenta: 0,
        soles: 0,
        dolares: 0,
        saldosSoles: 0,
        saldosDolares: 0,
        saldosR3Soles: 0,
        saldosR3Dolares: 0
      }
    );
  }, [rowsFiltradas]);

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Padron de Tiendas', path: '/mantenimiento/padron-tiendas' }
  ];

  const handleVerTodos = () => {
    setBusqueda('');
    setFiltro('');
    setTiendasConRegistro(false);
    setMostrarCancelados(true);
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
      Estado: item.estado,
    }));

    const worksheet = XLSX.utils.json_to_sheet(datosExportar);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Padron_Tiendas');
    XLSX.writeFile(workbook, 'Padron_Tiendas.xlsx');
  };

  // Opciones del dropdown (mock: tiendas únicas)
  const tiendaOptions = useMemo(() => {
    const set = new Set(rows.map(t => t.tienda));
    return Array.from(set);
  }, [rows]);

  useEffect(() => {
    setPage(1);
  }, [rows.length]);

  // Resetear página al filtrar
  const handleSearchChange = (e) => {
    setBusqueda(e.target.value);
    setPage(1);
  };
  const handleFiltroChange = (e) => {
    setFiltro(e.target.value);
    setPage(1);
  };

  return (
    <div className="container-fluid padron-tiendas-page">
      <div className="d-flex align-items-center gap-2 flex-wrap">
        <Breadcrumb items={breadcrumbItems} />
      </div>
      
      {/* Barra de búsqueda y filtros */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <PadronTiendasToolbar 
            onVerTodos={handleVerTodos} 
            onImprimir={() => setShowImprimirModal(true)} 
            onMemoClick={() => setShowMemoModal(true)}
            onExportExcel={handleExportExcel}
          />
          <PadronTiendasFiltros 
            busqueda={busqueda}
            onSearchChange={handleSearchChange}
            filtro={filtro}
            onFiltroChange={handleFiltroChange}
            tiendaOptions={tiendaOptions}
            tiendasConRegistro={tiendasConRegistro}
            setTiendasConRegistro={setTiendasConRegistro}
            mostrarCancelados={mostrarCancelados}
            setMostrarCancelados={setMostrarCancelados}
          />
        </div>
      </div>
      
      {/* Tabla de datos */}
      <div className="bg-transparent border-0">
        <div className="p-0">
          <PadronTiendasTabla 
            isLoading={isLoading}
            loadError={loadError}
            paginatedRows={paginatedRows}
            totals={totals}
          />
          
          <PadronTiendasPaginacion 
            page={page}
            setPage={setPage}
            totalPages={totalPages}
          />
        </div>
      </div>

      <ModalImprimirPadron show={showImprimirModal} onClose={() => setShowImprimirModal(false)} />
      <ModalMemo show={showMemoModal} onClose={() => setShowMemoModal(false)} />
    </div>
  );
}

export default PadronTiendas;

