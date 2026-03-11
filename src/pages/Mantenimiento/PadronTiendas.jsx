import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';

function PadronTiendas() {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState('');
  const [tiendasConRegistro, setTiendasConRegistro] = useState(false);
  const [mostrarCancelados, setMostrarCancelados] = useState(false);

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
                <tr>
                  <td>MU-0241</td>
                  <td>3427</td>
                  <td>MOISES PADILLA LIZANA</td>
                  <td className="text-end">34.00</td>
                  <td>ACTUAL</td>
                  <td>03/04/2023</td>
                  <td>03/10/2023</td>
                  <td className="text-center">6</td>
                  <td className="text-end">340.00</td>
                  <td className="text-end">0.00</td>
                  <td className="text-end">2,040.00</td>
                  <td className="text-end">0.00</td>
                  <td className="text-end">1,500.00</td>
                  <td className="text-end">0.00</td>
                  <td className="text-end">0.85</td>
                  <td className="text-end">0.73</td>
                  <td className="text-end">0.62</td>
                  <td className="text-end">1,850.00</td>
                  <td className="text-end">0.00</td>
                </tr>
              </tbody>
              <tfoot className="table-secondary fw-bold" style={{ fontSize: '10px' }}>
                <tr>
                  <td colSpan="9" className="text-end">TOTALES:</td>
                  <td className="text-end">4,400.00</td>
                  <td className="text-end">147,575.00</td>
                  <td className="text-end">3,400.00</td>
                  <td className="text-end">90,502.00</td>
                  <td colSpan="5"></td>
                  <td className="text-end">7,600.00</td>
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
