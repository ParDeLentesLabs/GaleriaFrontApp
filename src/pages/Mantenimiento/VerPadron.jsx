import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';
import ModalAgregarTienda from '../../components/ModalAgregarTienda';

function VerPadron() {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState('');
  const [tiendasInactivas, setTiendasInactivas] = useState(false);
  const [soloMostrarActuales, setSoloMostrarActuales] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Padron de Tiendas', path: '/mantenimiento/padron-tiendas' },
    { label: 'Ver Padron', path: '/mantenimiento/padron-tiendas/ver-padron' }
  ];

  return (
    <div className="container-fluid">
      <Breadcrumb items={breadcrumbItems} />

      {/* Barra de controles */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3 align-items-center mb-3">
            <div className="col-md-3">
              <input
                type="text"
                className="form-control"
                placeholder="Buscar..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <select className="form-select">
                <option value="">Ver Todos los Niveles</option>
                <option value="1">Nivel 1</option>
                <option value="2">Nivel 2</option>
                <option value="3">Nivel 3</option>
              </select>
            </div>
            <div className="col-md-3">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="tiendasInactivas"
                  checked={tiendasInactivas}
                  onChange={(e) => setTiendasInactivas(e.target.checked)}
                />
                <label className="form-check-label" htmlFor="tiendasInactivas">
                  Tiendas Inactivas
                </label>
              </div>
            </div>
            <div className="col-md-3">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="soloMostrarActuales"
                  checked={soloMostrarActuales}
                  onChange={(e) => setSoloMostrarActuales(e.target.checked)}
                />
                <label className="form-check-label" htmlFor="soloMostrarActuales">
                  Solo Mostrar Actuales
                </label>
              </div>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="d-flex gap-2 flex-wrap">
            <button className="btn btn-primary">Eliminar</button>
            <button className="btn btn-primary">Modificar</button>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>Agregar</button>
            <button className="btn btn-outline-secondary">Renovar</button>
            <button className="btn btn-outline-secondary">Imprimir</button>
            <button className="btn btn-outline-secondary">Ver Base</button>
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
                  <th>Reg.</th>
                  <th>Tienda</th>
                  <th>Piso</th>
                  <th>Inquilino</th>
                  <th>Situacion</th>
                  <th>Ruc</th>
                  <th>Dni</th>
                  <th>Representante Legal</th>
                  <th>Telefono</th>
                  <th>Alquileres</th>
                  <th>Mantenimiento</th>
                  <th>U.P.E</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>4639</td>
                  <td>0001</td>
                  <td>3er SOTANO</td>
                  <td>ROGER DOMINGO CASTAÑEDA AYAY</td>
                  <td>ACTUAL</td>
                  <td></td>
                  <td>44386699</td>
                  <td></td>
                  <td></td>
                  <td className="text-danger fw-bold">PENDIENTE</td>
                  <td className="text-primary fw-bold">CANCELADO</td>
                  <td>1</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Agregar Tienda */}
      <ModalAgregarTienda show={showModal} onClose={() => setShowModal(false)} />
    </div>
  );
}

export default VerPadron;
