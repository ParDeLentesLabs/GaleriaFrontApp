import React, { useState, useCallback } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { useClientes } from './hooks/useClientes';
import ModalAyuda from '../../../components/ModalAyuda';
import { AYUDA } from '../../../data/ayudaContent';
import { SectionSpinner } from '../../../components/Spinner';
import { exportXlsx } from '../../../utils/exportXlsx';
import useAuth from '../../../hooks/useAuth';
import { esAdministrador, esSoloConsulta } from '../../../utils/roleUtils';

import ClientesToolbar from './components/ClientesToolbar';
import ClientesTable from './components/ClientesTable';
import ClientesPagination from './components/ClientesPagination';
import ModalClienteForm from './components/Modals/ModalClienteForm';
import ModalAnularContrato from '../../../components/contratos/ModalAnularContrato';

function ClientesPage() {
  const [showAyuda, setShowAyuda] = useState(false);
  const { user } = useAuth();
  // Consulta (Lector): ve y exporta los clientes; no los crea, edita ni borra (la API lo frena igual).
  const soloConsulta = esSoloConsulta(user);
  // Anular un contrato lo hace la administración (la API también lo exige).
  const puedeAnular = esAdministrador(user);
  const {
    selectedGaleria,
    loading,
    pisos,
    busqueda,
    setBusqueda,
    filtroSituacion,
    setFiltroSituacion,
    filtroActivo,
    setFiltroActivo,
    showModal,
    setShowModal,
    editingId,
    form,
    formError,
    saving,
    showDeleteModal,
    setShowDeleteModal,
    deleteTarget,
    page,
    setPage,
    pageSize,
    filteredClientes,
    totalPages,
    currentPage,
    pagedClientes,
    handleOpenCreate,
    handleOpenEdit,
    handleChange,
    handleSave,
    handleDeleteClick,
    handleAnulado,
  } = useClientes();

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Clientes', path: '/mantenimiento/clientes' },
  ];

  const handleExport = useCallback(() => {
    exportXlsx([
      { label: 'Nombre',    value: r => r.nombre ?? '' },
      { label: 'Situación', value: r => r.situacion ?? '' },
      { label: 'RUC',       value: r => r.ruc ?? '' },
      { label: 'DNI',       value: r => r.dni ?? '' },
      { label: 'Teléfono',  value: r => r.telefono ?? '' },
      { label: 'Dirección', value: r => r.direccion ?? '' },
    ], filteredClientes, 'Clientes.xlsx');
  }, [filteredClientes]);

  if (!selectedGaleria) {
    return (
      <div className="container-fluid p-4">
        <div className="alert alert-warning">Selecciona una galería primero.</div>
      </div>
    );
  }

  return (
    <div className="container-fluid p-4">
      <Breadcrumb items={breadcrumbItems} />

      <ClientesToolbar
        busqueda={busqueda}
        setBusqueda={setBusqueda}
        filtroSituacion={filtroSituacion}
        setFiltroSituacion={setFiltroSituacion}
        filtroActivo={filtroActivo}
        setFiltroActivo={setFiltroActivo}
        handleOpenCreate={handleOpenCreate}
        onAyuda={() => setShowAyuda(true)}
        onExport={handleExport}
        exportCount={filteredClientes.length}
        soloConsulta={soloConsulta}
      />

      {loading ? (
        <SectionSpinner />
      ) : (
        <>
          <ClientesTable 
            pagedClientes={pagedClientes}
            pisos={pisos}
            handleOpenEdit={handleOpenEdit}
            handleDeleteClick={handleDeleteClick}
            soloConsulta={soloConsulta}
            puedeAnular={puedeAnular}
          />

          <ClientesPagination 
            currentPage={currentPage}
            pageSize={pageSize}
            totalPages={totalPages}
            filteredClientesLength={filteredClientes.length}
            setPage={setPage}
          />
        </>
      )}

      <ModalClienteForm 
        show={showModal}
        editingId={editingId}
        form={form}
        formError={formError}
        saving={saving}
        pisos={pisos}
        onClose={() => setShowModal(false)}
        onChange={handleChange}
        onSave={handleSave}
      />

      <ModalAnularContrato
        show={showDeleteModal && Boolean(deleteTarget)}
        contrato={deleteTarget}
        onClose={() => setShowDeleteModal(false)}
        onAnulado={handleAnulado}
      />

      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['clientes-mantenimiento']} />
    </div>
  );
}

export default ClientesPage;
