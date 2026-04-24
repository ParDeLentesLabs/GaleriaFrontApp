import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Breadcrumb from '../../../components/Breadcrumb';
import ModalAgregarTienda from '../../../components/ModalAgregarTienda';
import ModalModificarTienda from '../../../components/ModalModificarTienda';
import GeneracionDeudasModal from '../../../components/GeneracionDeudasModal';
import ConfirmRenovationModal from '../../../components/ConfirmRenovationModal';
import ModalImpresionGenerico from '../../../components/shared/ModalImpresionGenerico';
import ModalCobranza from '../../../components/ModalCobranza';
import ModalCtaCte from '../../../components/ModalCtaCte';
import ModalAlerta from '../../../components/ModalAlerta';

// Subcomponentes y custom hooks
import { usePadron } from './hooks/usePadron';
import VerPadronActions from './components/VerPadronActions';
import VerPadronFilters from './components/VerPadronFilters';
import VerPadronTable from './components/VerPadronTable';

import '../../../styles/pages/VerPadron.css';

function VerPadron() {
  const navigate = useNavigate();
  
  // Extraemos estado y lógica del hook
  const { 
    rows, 
    filteredRows, 
    isLoading, 
    loadError, 
    filtros,
    updateRow,
    deleteRow
  } = usePadron();

  // Estados locales para selección y modales
  const [selectedRow, setSelectedRow] = useState(null);
  
  const [showModal, setShowModal] = useState(false);
  const [showModificarModal, setShowModificarModal] = useState(false);
  const [showGeneracionDeudas, setShowGeneracionDeudas] = useState(false);
  const [showConfirmRenovation, setShowConfirmRenovation] = useState(false);
  const [showImprimirModal, setShowImprimirModal] = useState(false);
  const [showCobranzaModal, setShowCobranzaModal] = useState(false);
  const [showCtaCteModal, setShowCtaCteModal] = useState(false);
  const [alertaConfig, setAlertaConfig] = useState({ show: false, mensaje: '' });

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Padron de Tiendas', path: '/mantenimiento/padron-tiendas' },
    { label: 'Ver Padron', path: '/mantenimiento/padron-tiendas/ver-padron' }
  ];

  // Manejadores de acciones
  const handleRenovar = () => {
    setShowConfirmRenovation(true);
  };

  const handleConfirmRenovation = () => {
    setShowConfirmRenovation(false);
    setShowGeneracionDeudas(true);
  };

  const handleModificarFila = (item) => {
    setSelectedRow(item);
    setShowModificarModal(true);
  };

  const handleGuardarModificacion = (updatedItem) => {
    updateRow(updatedItem);
    setShowModificarModal(false);
    setSelectedRow(null);
  };

  const handleEliminarFila = (item) => {
    deleteRow(item.reg);
    if (selectedRow?.reg === item.reg) {
      setSelectedRow(null);
      setShowModificarModal(false);
    }
  };

  const handleCtaCteClick = () => {
    if (selectedRow) {
      setShowCtaCteModal(true);
    } else {
      setAlertaConfig({ show: true, mensaje: 'Por favor, selecciona una fila primero.' });
    }
  };

  return (
    <div className="container-fluid ver-padron-page">
      <Breadcrumb items={breadcrumbItems} />

      {/* Barra de controles: Acciones y Filtros */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <VerPadronActions 
            setShowModal={setShowModal}
            handleRenovar={handleRenovar}
            setShowImprimirModal={setShowImprimirModal}
            setShowCobranzaModal={setShowCobranzaModal}
            handleCtaCteClick={handleCtaCteClick}
          />
          <VerPadronFilters filtros={filtros} />
        </div>
      </div>

      {/* Tabla de datos */}
      <VerPadronTable 
        filteredRows={filteredRows}
        isLoading={isLoading}
        loadError={loadError}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
        handleModificarFila={handleModificarFila}
        handleEliminarFila={handleEliminarFila}
      />

      {/* --- MODALES --- */}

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
      <ModalImpresionGenerico 
        show={showImprimirModal} 
        onClose={() => setShowImprimirModal(false)}
        modalTitle="Vista Previa - Ver Padrón"
        docTitle="PADRON DE TIENDAS"
      >
        <thead className="text-center align-middle" style={{ position: 'sticky', top: 0, zIndex: 1, backgroundColor: '#f8f9fa' }}>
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
          {!filteredRows || filteredRows.length === 0 ? (
            <tr>
              <td colSpan="12" className="text-center text-secondary py-3">No hay registros disponibles.</td>
            </tr>
          ) : (
            filteredRows.map((row, index) => (
              <tr key={index}>
                <td className="text-center">{row.reg}</td>
                <td className="text-center">{row.tienda}</td>
                <td className="text-center">{row.piso}</td>
                <td>{row.inquilino}</td>
                <td className="text-center">{row.situacion}</td>
                <td className="text-center">{row.ruc}</td>
                <td className="text-center">{row.dni}</td>
                <td>{row.representante}</td>
                <td className="text-center">{row.telefono}</td>
                <td className="text-center">{row.alquileres}</td>
                <td className="text-center">{row.mantenimiento}</td>
                <td className="text-center">{row.upe}</td>
              </tr>
            ))
          )}
        </tbody>
      </ModalImpresionGenerico>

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
