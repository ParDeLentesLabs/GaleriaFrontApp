import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';
import ModalAgregarTienda from '../../components/ModalAgregarTienda';
import ModalModificarTienda from '../../components/ModalModificarTienda';
import GeneracionDeudasModal from '../../components/GeneracionDeudasModal';
import ConfirmRenovationModal from '../../components/ConfirmRenovationModal';
import { mantenimientoService } from '../../api/services';
import '../../styles/pages/VerPadron.css';

function VerPadron() {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState('');
  const [tiendasInactivas, setTiendasInactivas] = useState(false);
  const [soloMostrarActuales, setSoloMostrarActuales] = useState(false);
  
  const [rows, setRows] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showModificarModal, setShowModificarModal] = useState(false);
  const [showGeneracionDeudas, setShowGeneracionDeudas] = useState(false);
  const [showConfirmRenovation, setShowConfirmRenovation] = useState(false);
  
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setIsLoading(true);
      setLoadError('');
      try {
        const data = await mantenimientoService.getPadron();
        const mapped = (data || []).map((item) => ({
          reg: item.reg,
          tienda: item.puesto,
          piso: item.piso || '',
          inquilino: item.nombre,
          situacion: item.situacion || '',
          ruc: item.ruc || '',
          dni: item.dni || '',
          representante: item.representanteLegal || '',
          telefono: item.telefono || '',
          alquileres: item.cancelaAlquiler || '',
          mantenimiento: item.cancelaMantenimiento || '',
          upe: item.upe || '',
          activo: item.activo,
        }));
        if (isMounted) {
          setRows(mapped);
        }
      } catch (error) {
        if (isMounted) {
          setLoadError('No se pudo cargar el padron.');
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

  const filteredRows = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return rows.filter((item) => {
      if (!tiendasInactivas && (item.situacion?.toUpperCase() === 'INACTIVO' || !item.activo)) return false;
      if (soloMostrarActuales && item.situacion?.toUpperCase() !== 'ACTUAL') return false;
      if (!q) return true;
      return [item.reg, item.tienda, item.inquilino, item.situacion, item.ruc, item.dni]
        .some((value) => String(value).toLowerCase().includes(q));
    });
  }, [busqueda, tiendasInactivas, soloMostrarActuales, rows]);

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Padron de Tiendas', path: '/mantenimiento/padron-tiendas' },
    { label: 'Ver Padron', path: '/mantenimiento/padron-tiendas/ver-padron' }
  ];

  // Manejar click en Renovar
  const handleRenovar = () => {
    setShowConfirmRenovation(true);
  };

  // Confirmar renovación
  const handleConfirmRenovation = () => {
    setShowConfirmRenovation(false);
    setShowGeneracionDeudas(true);
  };

  // Abrir modal de modificación desde fila
  const handleModificarFila = (item) => {
    setSelectedRow(item);
    setShowModificarModal(true);
  };

  const handleGuardarModificacion = (updatedItem) => {
    setRows((prev) => prev.map((row) => (row.reg === updatedItem.reg ? { ...row, ...updatedItem } : row)));
    setShowModificarModal(false);
    setSelectedRow(null);
  };

  const handleEliminarFila = (item) => {
    setRows((prev) => prev.filter((row) => row.reg !== item.reg));
    if (selectedRow?.reg === item.reg) {
      setSelectedRow(null);
      setShowModificarModal(false);
    }
  };

  return (
    <div className="container-fluid ver-padron-page">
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
          <div className="d-flex gap-2 flex-wrap ver-padron-actions">
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <i className="bi bi-plus-lg me-1"></i>Agregar
            </button>
            <button className="btn btn-outline-secondary" onClick={handleRenovar}>
              <i className="bi bi-arrow-repeat me-1"></i>Renovar
            </button>
            <button className="btn btn-outline-secondary">
              <i className="bi bi-printer me-1"></i>Imprimir
            </button>
            <button className="btn btn-outline-secondary">
              <i className="bi bi-database me-1"></i>Ver Base
            </button>
          </div>
        </div>
      </div>

      {/* Tabla de datos */}
      <div className="card shadow-sm">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-bordered table-sm mb-0 ver-padron-table" style={{ fontSize: '10px' }}>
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
                  <th className="text-center">Acción</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan="13" className="text-center py-3">
                      Cargando registros...
                    </td>
                  </tr>
                ) : loadError ? (
                  <tr>
                    <td colSpan="13" className="text-center py-3 text-danger">
                      {loadError}
                    </td>
                  </tr>
                ) : filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan="13" className="text-center py-3">
                      No hay registros para mostrar.
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((item) => (
                    <tr key={`${item.reg}-${item.tienda}`} className={selectedRow?.reg === item.reg ? 'table-active' : ''}>
                      <td>{item.reg}</td>
                      <td>{item.tienda}</td>
                      <td>{item.piso}</td>
                      <td>{item.inquilino}</td>
                      <td>{item.situacion}</td>
                      <td>{item.ruc}</td>
                      <td>{item.dni}</td>
                      <td>{item.representante}</td>
                      <td>{item.telefono}</td>
                      <td className={item.alquileres === 'PENDIENTE' ? 'text-danger fw-bold' : 'text-success'}>
                        {item.alquileres}
                      </td>
                      <td className={item.mantenimiento === 'PENDIENTE' ? 'text-danger fw-bold' : 'text-success'}>
                        {item.mantenimiento}
                      </td>
                      <td>{item.upe}</td>
                      <td className="text-center">
                        <button
                          className="btn btn-sm btn-outline-primary me-1"
                          style={{ width: '32px', height: '32px', padding: '0.3rem' }}
                          title="Modificar"
                          onClick={() => handleModificarFila(item)}
                        >
                          <i className="bi bi-pencil-fill" style={{ fontSize: '0.85rem' }}></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          style={{ width: '32px', height: '32px', padding: '0.3rem' }}
                          title="Eliminar"
                          onClick={() => handleEliminarFila(item)}
                        >
                          <i className="bi bi-trash-fill" style={{ fontSize: '0.85rem' }}></i>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Confirmación de Renovación */}
      <ConfirmRenovationModal
        show={showConfirmRenovation}
        onConfirm={handleConfirmRenovation}
        onCancel={() => setShowConfirmRenovation(false)}
      />

      {/* Modal Agregar Tienda */}
      <ModalAgregarTienda show={showModal} onClose={() => setShowModal(false)} />

      {/* Modal Modificar Tienda */}
      <ModalModificarTienda
        show={showModificarModal}
        tiendaData={selectedRow}
        onClose={() => {
          setShowModificarModal(false);
          setSelectedRow(null);
        }}
        onSave={handleGuardarModificacion}
      />

      {/* Modal Generación de Deudas */}
      <GeneracionDeudasModal
        show={showGeneracionDeudas}
        onClose={() => setShowGeneracionDeudas(false)}
        tiendasData={rows}
      />
    </div>
  );
}

export default VerPadron;
