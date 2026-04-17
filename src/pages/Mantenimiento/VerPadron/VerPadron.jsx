import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Breadcrumb from '../../../components/Breadcrumb';
import ModalAgregarTienda from '../../../components/ModalAgregarTienda';
import ModalModificarTienda from '../../../components/ModalModificarTienda';
import GeneracionDeudasModal from '../../../components/GeneracionDeudasModal';
import ConfirmRenovationModal from '../../../components/ConfirmRenovationModal';
import ModalImprimirPadron from '../../../components/ModalImprimirPadron';
import ModalCobranza from '../../../components/ModalCobranza';
import ModalCtaCte from '../../../components/ModalCtaCte';
import ModalAlerta from '../../../components/ModalAlerta';
import { mantenimientoService } from '../../../api/services';
import '../../../styles/pages/VerPadron.css';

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
  const [showImprimirModal, setShowImprimirModal] = useState(false);
  const [showCobranzaModal, setShowCobranzaModal] = useState(false);
  const [showCtaCteModal, setShowCtaCteModal] = useState(false);
  const [alertaConfig, setAlertaConfig] = useState({ show: false, mensaje: '' });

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
          {/* Botones arriba */}
          <div className="row g-2 mb-3 align-items-center ver-padron-actions">
            <div className="col-12 col-md-2">
              <button className="btn btn-primary btn-sm w-100" style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }} onClick={() => setShowModal(true)}>
                <i className="bi bi-plus-lg me-1"></i>Agregar
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-secondary btn-sm w-100" style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }} onClick={handleRenovar}>
                <i className="bi bi-arrow-repeat me-1"></i>Renovar
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-secondary btn-sm w-100" style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }} onClick={() => setShowImprimirModal(true)}>
                <i className="bi bi-printer me-1"></i>Imprimir
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-secondary btn-sm w-100" style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }}>
                <i className="bi bi-database me-1"></i>Ver Base
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-primary btn-sm w-100 fw-bold" style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }} onClick={() => setShowCobranzaModal(true)}>
                <i className="bi bi-cash-coin me-1"></i>Cobranza
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button 
                className="btn btn-outline-primary btn-sm w-100 fw-bold" 
                style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }}
                onClick={() => {
                  if (selectedRow) {
                    setShowCtaCteModal(true);
                  } else {
                    setAlertaConfig({ show: true, mensaje: 'Por favor, selecciona una fila primero.' });
                  }
                }}
              >
                <i className="bi bi-receipt me-1"></i>CTA. CTE.
              </button>
            </div>
          </div>

          {/* Filtros abajo */}
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-3">
              <input
                type="text"
                className="form-control form-control-sm w-100"
                placeholder="Buscar..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                style={{ height: '35px', fontSize: '0.85rem' }}
              />
            </div>
            <div className="col-12 col-md-3">
              <select className="form-select form-select-sm w-100" style={{ height: '35px', fontSize: '0.85rem' }}>
                <option value="">Ver Todos los Niveles</option>
                <option value="1">Nivel 1</option>
                <option value="2">Nivel 2</option>
                <option value="3">Nivel 3</option>
              </select>
            </div>
            <div className="col-12 col-md-6 d-flex justify-content-end align-items-center gap-3">
              <div className="form-check mb-0">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="tiendasInactivas"
                  checked={tiendasInactivas}
                  onChange={(e) => setTiendasInactivas(e.target.checked)}
                />
                <label className="form-check-label" htmlFor="tiendasInactivas" style={{ fontSize: '0.85rem' }}>
                  Tiendas Inactivas
                </label>
              </div>
              <div className="form-check mb-0">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="soloMostrarActuales"
                  checked={soloMostrarActuales}
                  onChange={(e) => setSoloMostrarActuales(e.target.checked)}
                />
                <label className="form-check-label" htmlFor="soloMostrarActuales" style={{ fontSize: '0.85rem' }}>
                  Solo Mostrar Actuales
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
                    <tr 
                      key={`${item.reg}-${item.tienda}`} 
                      className={selectedRow?.reg === item.reg ? 'table-primary' : ''}
                      onClick={() => setSelectedRow(item)}
                      style={{ cursor: 'pointer' }}
                    >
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
                          onClick={(e) => { e.stopPropagation(); handleModificarFila(item); }}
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

      {/* Modal Imprimir */}
      <ModalImprimirPadron show={showImprimirModal} onClose={() => setShowImprimirModal(false)} />

      {/* Modal Cobranza */}
      <ModalCobranza show={showCobranzaModal} onClose={() => setShowCobranzaModal(false)} tiendaData={selectedRow} />

      {/* Modal Cuenta Corriente */}
      <ModalCtaCte show={showCtaCteModal} onClose={() => setShowCtaCteModal(false)} tiendaData={selectedRow} />

      {/* Alerta */}
      <ModalAlerta 
        show={alertaConfig.show} 
        mensaje={alertaConfig.mensaje} 
        onClose={() => setAlertaConfig({ ...alertaConfig, show: false })} 
      />
    </div>
  );
}

export default VerPadron;

