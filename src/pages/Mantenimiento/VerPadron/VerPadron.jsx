import { useState } from 'react';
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
      <ModalImprimirPadron show={showImprimirModal} onClose={() => setShowImprimirModal(false)} data={filteredRows} />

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
