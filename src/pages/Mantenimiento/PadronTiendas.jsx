import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';
import padronTiendas from '../../data/padronTiendas.json';

const PAGE_SIZE = 10;

function PadronTiendas() {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('');
  const [tiendasConRegistro, setTiendasConRegistro] = useState(false);
  const [mostrarCancelados, setMostrarCancelados] = useState(false);
  const [page, setPage] = useState(1);

  const rowsFiltradas = useMemo(() => {
    const search = busqueda.trim().toLowerCase();
    return padronTiendas
      .filter((item) => {
        if (!mostrarCancelados && item.situacion.toUpperCase() === 'CANCELADO') {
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
  }, [busqueda, tiendasConRegistro, mostrarCancelados, filtro]);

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

  // Opciones del dropdown (mock: tiendas únicas)
  const tiendaOptions = useMemo(() => {
    const set = new Set(padronTiendas.map(t => t.tienda));
    return Array.from(set);
  }, []);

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
    <div className="container-fluid">
      <Breadcrumb items={breadcrumbItems} />
      {/* Barra de búsqueda y filtros */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          {/* Botones arriba */}
          <div className="row g-2 mb-3 align-items-center">
            <div className="col d-flex flex-wrap gap-2">
              <button className="btn btn-primary btn-sm" style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }}>MEMO</button>
              <button className="btn btn-primary btn-sm" style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }}>Ver Todos</button>
              <button
                className="btn btn-primary btn-sm"
                style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }}
                onClick={() => navigate('/mantenimiento/padron-tiendas/ver-padron')}
              >
                Ver Padrón
              </button>
              <button className="btn btn-outline-secondary btn-sm" style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }}>Actualizar</button>
              <button className="btn btn-outline-secondary btn-sm" style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }}>Imprimir</button>
              <button className="btn btn-outline-secondary btn-sm" style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }}>EXCEL</button>
            </div>
          </div>

          {/* Filtros abajo */}
          <div className="row g-2 align-items-center">
            <div className="col-auto">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Buscar..."
                value={busqueda}
                onChange={handleSearchChange}
                style={{ width: '200px',height: '35px', fontSize: '0.85rem' }}
              />
            </div>
            
            <div className="col-auto">
              <select
                className="form-select form-select-sm"
                style={{ width: '220px', height: '35px', fontSize: '0.85rem' }}
                value={filtro}
                onChange={handleFiltroChange}
              >
                <option value="">Seleccionar...</option>
                {tiendaOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div className="col-auto">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="tiendasRegistro"
                  checked={tiendasConRegistro}
                  onChange={(e) => setTiendasConRegistro(e.target.checked)}
                />
                <label className="form-check-label" htmlFor="tiendasRegistro" style={{ fontSize: '0.85rem' }}>
                  Tiendas con registro
                </label>
              </div>
            </div>

            <div className="col-auto">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="mostrarCancelados"
                  checked={mostrarCancelados}
                  onChange={(e) => setMostrarCancelados(e.target.checked)}
                />
                <label className="form-check-label" htmlFor="mostrarCancelados" style={{ fontSize: '0.85rem' }}>
                  Mostrar Cancelados
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Tabla de datos */}
      <div className="card shadow-sm">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-bordered table-sm mb-0" style={{ fontSize: '10px' }}>
              <thead className="table-light" style={{ fontSize: '10px' }}>
                <tr>
                  <th rowSpan="2" className="align-middle">Tienda</th>
                  <th rowSpan="2" className="align-middle">Reg.</th>
                  <th rowSpan="2" className="align-middle">Inquilino</th>
                  <th rowSpan="2" className="align-middle">Metraje</th>
                  <th rowSpan="2" className="align-middle">Situacion</th>
                  <th rowSpan="2" className="align-middle">Fe. Inicio</th>
                  <th rowSpan="2" className="align-middle">Fe. Final</th>
                  <th rowSpan="2" className="align-middle">Meses</th>
                  <th rowSpan="2" className="align-middle">Pago Mes</th>
                  <th colSpan="3" className="text-center">TOTALES</th>
                  <th colSpan="2" className="text-center">SALDOS</th>
                  <th colSpan="3" className="text-center">RATIOS</th>
                  <th colSpan="2" className="text-center">SALDOS R3</th>
                </tr>
                <tr>
                  <th>A Cuenta</th>
                  <th>Soles</th>
                  <th>Dolares</th>
                  <th>Soles</th>
                  <th>Dolares</th>
                  <th>R1</th>
                  <th>R2</th>
                  <th>R3</th>
                  <th>Soles</th>
                  <th>Dolares</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRows.length === 0 ? (
                  <tr>
                    <td colSpan="19" className="text-center py-3">
                      No hay registros con los filtros seleccionados.
                    </td>
                  </tr>
                ) : (
                  paginatedRows.map((item) => (
                    <tr key={`${item.tienda}-${item.reg}`}>
                      <td>{item.tienda}</td>
                      <td>{item.reg}</td>
                      <td>{item.inquilino}</td>
                      <td className="text-end">{item.metraje.toFixed(2)}</td>
                      <td>{item.situacion}</td>
                      <td>{item.feInicio}</td>
                      <td>{item.feFinal}</td>
                      <td className="text-center">{item.meses}</td>
                      <td className="text-end">{item.pagoMes.toFixed(2)}</td>
                      <td className="text-end">{item.aCuenta.toFixed(2)}</td>
                      <td className="text-end">{item.soles.toFixed(2)}</td>
                      <td className="text-end">{item.dolares.toFixed(2)}</td>
                      <td className="text-end">{item.saldosSoles.toFixed(2)}</td>
                      <td className="text-end">{item.saldosDolares.toFixed(2)}</td>
                      <td className="text-end">{item.r1.toFixed(2)}</td>
                      <td className="text-end">{item.r2.toFixed(2)}</td>
                      <td className="text-end">{item.r3.toFixed(2)}</td>
                      <td className="text-end">{item.saldosR3Soles.toFixed(2)}</td>
                      <td className="text-end">{item.saldosR3Dolares.toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot className="table-secondary fw-bold" style={{ fontSize: '10px' }}>
                <tr>
                  <td colSpan="9" className="text-end">TOTALES:</td>
                  <td className="text-end">{totals.aCuenta.toFixed(2)}</td>
                  <td className="text-end">{totals.soles.toFixed(2)}</td>
                  <td className="text-end">{totals.dolares.toFixed(2)}</td>
                  <td className="text-end">{totals.saldosSoles.toFixed(2)}</td>
                  <td className="text-end">{totals.saldosDolares.toFixed(2)}</td>
                  <td colSpan="3"></td>
                  <td className="text-end">{totals.saldosR3Soles.toFixed(2)}</td>
                  <td className="text-end">{totals.saldosR3Dolares.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          {/* Paginación */}
          <div className="d-flex justify-content-end align-items-center p-2 border-top bg-light">
            <nav>
              <ul className="pagination pagination-sm mb-0">
                <li className={`page-item${page === 1 ? ' disabled' : ''}`}>
                  <button className="page-link" onClick={() => setPage(page - 1)} disabled={page === 1}>&laquo;</button>
                </li>
                {Array.from({ length: totalPages }, (_, i) => (
                  <li key={i + 1} className={`page-item${page === i + 1 ? ' active' : ''}`}>
                    <button className="page-link" onClick={() => setPage(i + 1)}>{i + 1}</button>
                  </li>
                ))}
                <li className={`page-item${page === totalPages ? ' disabled' : ''}`}>
                  <button className="page-link" onClick={() => setPage(page + 1)} disabled={page === totalPages}>&raquo;</button>
                </li>
              </ul>
            </nav>
            <span className="ms-3 small text-muted">Página {page} de {totalPages}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PadronTiendas;
