import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';
import padronTiendas from '../../data/padronTiendas.json';

function PadronTiendas() {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState('');
  const [tiendasConRegistro, setTiendasConRegistro] = useState(false);
  const [mostrarCancelados, setMostrarCancelados] = useState(false);

  const rows = useMemo(() => {
    const search = busqueda.trim().toLowerCase();
    return padronTiendas
      .filter((item) => {
        if (!mostrarCancelados && item.situacion.toUpperCase() === 'CANCELADO') {
          return false;
        }
        if (tiendasConRegistro && !item.reg) {
          return false;
        }

        if (!search) {
          return true;
        }

        return [item.tienda, item.reg, item.inquilino, item.situacion]
          .some((field) => String(field).toLowerCase().includes(search));
      })
      .sort((a, b) => a.tienda.localeCompare(b.tienda));
  }, [busqueda, tiendasConRegistro, mostrarCancelados]);

  const totals = useMemo(() => {
    return rows.reduce(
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
  }, [rows]);

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Padron de Tiendas', path: '/mantenimiento/padron-tiendas' }
  ];

  return (
    <div className="container-fluid">
      <Breadcrumb items={breadcrumbItems} />

      {/* Barra de búsqueda y filtros */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          {/* Primera fila: Input, Dropdown y Botones Primarios */}
          <div className="row g-2 mb-3 align-items-center">
            <div className="col-auto">
              <input
                type="text"
                className="form-control"
                placeholder="Buscar..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                style={{ width: '200px' }}
              />
            </div>
            <div className="col-auto">
              <select className="form-select" style={{ width: '250px' }}>
                <option value="">Seleccionar...</option>
                <option value="1">Opción 1</option>
                <option value="2">Opción 2</option>
              </select>
            </div>
            <div className="col d-flex justify-content-end gap-2">
              <button className="btn btn-primary px-4">MEMO</button>
              <button className="btn btn-primary px-4">Ver Todos</button>
              <button 
                className="btn btn-primary px-4"
                onClick={() => navigate('/mantenimiento/padron-tiendas/ver-padron')}
              >
                Ver Padron
              </button>
            </div>
          </div>

          {/* Segunda fila: Checkboxes y Botones Secundarios */}
          <div className="row g-2 align-items-center">
            <div className="col-auto">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="tiendasRegistro"
                  checked={tiendasConRegistro}
                  onChange={(e) => setTiendasConRegistro(e.target.checked)}
                />
                <label className="form-check-label" htmlFor="tiendasRegistro">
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
                <label className="form-check-label" htmlFor="mostrarCancelados">
                  Mostrar Cancelados
                </label>
              </div>
            </div>
            <div className="col d-flex justify-content-end gap-2">
              <button className="btn btn-outline-secondary px-4">Actualizar</button>
              <button className="btn btn-outline-secondary px-4">Imprimir</button>
              <button className="btn btn-outline-secondary px-4">EXCEL</button>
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
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan="19" className="text-center py-3">
                      No hay registros con los filtros seleccionados.
                    </td>
                  </tr>
                ) : (
                  rows.map((item) => (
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

          {/* Checkboxes inferiores */}
          <div className="border-top p-3 bg-light">
            <div className="row g-3">
              <div className="col-md-4">
                <div className="form-check">
                  <input className="form-check-input" type="checkbox" id="muestraTiendasAntiguos" />
                  <label className="form-check-label" htmlFor="muestraTiendasAntiguos">
                    Muestra tiendas con registro antiguo
                  </label>
                </div>
              </div>
              <div className="col-md-4">
                <div className="form-check">
                  <input className="form-check-input" type="checkbox" id="mostrarR3Descendente" />
                  <label className="form-check-label" htmlFor="mostrarR3Descendente">
                    Mostrar R3 en forma Descendente
                  </label>
                </div>
              </div>
              <div className="col-md-4 d-flex justify-content-end gap-2">
                <button className="btn btn-outline-secondary btn-sm">Actualizar</button>
                <button className="btn btn-outline-secondary btn-sm">EXCEL</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PadronTiendas;
