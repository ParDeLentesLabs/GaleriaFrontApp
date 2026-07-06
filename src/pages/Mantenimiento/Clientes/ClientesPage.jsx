import React, { useState } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { useClientes } from './hooks/useClientes';
import ModalAyuda from '../../../components/ModalAyuda';
import { AYUDA } from '../../../data/ayudaContent';

import ClientesToolbar from './components/ClientesToolbar';
import ClientesTable from './components/ClientesTable';
import ClientesPagination from './components/ClientesPagination';
import ModalClienteForm from './components/Modals/ModalClienteForm';
import ModalEliminarCliente from './components/Modals/ModalEliminarCliente';

function ClientesPage() {
  const [showAyuda, setShowAyuda] = useState(false);
  const {
    selectedGaleria,
    loading,
    error,
    successMessage,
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
    handleDeleteConfirm,
  } = useClientes();

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Clientes', path: '/mantenimiento/clientes' },
  ];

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
      />

      {error && <div className="alert alert-danger py-2">{error}</div>}
      {successMessage && <div className="alert alert-success py-2">{successMessage}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : (
        <>
          <ClientesTable 
            pagedClientes={pagedClientes}
            pisos={pisos}
            handleOpenEdit={handleOpenEdit}
            handleDeleteClick={handleDeleteClick}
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

      <ModalEliminarCliente 
        show={showDeleteModal}
        deleteTarget={deleteTarget}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteConfirm}
      />

      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['clientes-mantenimiento']} />
    </div>
  );
}

export default ClientesPage;
