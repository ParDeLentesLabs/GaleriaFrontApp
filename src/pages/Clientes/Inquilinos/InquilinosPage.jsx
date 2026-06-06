import React from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { useInquilinos } from './hooks/useInquilinos';

import InquilinosToolbar from './components/InquilinosToolbar';
import InquilinosTable from './components/InquilinosTable';
import InquilinosPagination from './components/InquilinosPagination';
import ModalInquilinoForm from './components/Modals/ModalInquilinoForm';
import ModalEliminarInquilino from './components/Modals/ModalEliminarInquilino';

function InquilinosPage() {
  const {
    selectedGaleria,
    loading,
    error,
    successMessage,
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
    filteredInquilinos,
    totalPages,
    currentPage,
    pagedInquilinos,
    handleOpenCreate,
    handleOpenEdit,
    handleChange,
    handleSave,
    handleDeleteClick,
    handleDeleteConfirm,
  } = useInquilinos();

  const breadcrumbItems = [
    { label: 'Clientes', path: '/clientes' },
    { label: 'Inquilinos', path: '/clientes/inquilinos' },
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

      <InquilinosToolbar 
        busqueda={busqueda}
        setBusqueda={setBusqueda}
        filtroSituacion={filtroSituacion}
        setFiltroSituacion={setFiltroSituacion}
        filtroActivo={filtroActivo}
        setFiltroActivo={setFiltroActivo}
        handleOpenCreate={handleOpenCreate}
      />

      {error && <div className="alert alert-danger py-2">{error}</div>}
      {successMessage && <div className="alert alert-success py-2">{successMessage}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : (
        <>
          <InquilinosTable 
            pagedInquilinos={pagedInquilinos}
            handleOpenEdit={handleOpenEdit}
            handleDeleteClick={handleDeleteClick}
          />

          <InquilinosPagination 
            currentPage={currentPage}
            pageSize={pageSize}
            totalPages={totalPages}
            filteredInquilinosLength={filteredInquilinos.length}
            setPage={setPage}
          />
        </>
      )}

      <ModalInquilinoForm 
        show={showModal}
        editingId={editingId}
        form={form}
        formError={formError}
        saving={saving}
        onClose={() => setShowModal(false)}
        onChange={handleChange}
        onSave={handleSave}
      />

      <ModalEliminarInquilino 
        show={showDeleteModal}
        deleteTarget={deleteTarget}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}

export default InquilinosPage;
