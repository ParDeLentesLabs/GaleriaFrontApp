import React, { useState } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { useInquilinos } from './hooks/useInquilinos';
import ModalAyuda from '../../../components/ModalAyuda';
import { AYUDA } from '../../../data/ayudaContent';
import useAuth from '../../../hooks/useAuth';
import { esSoloConsulta } from '../../../utils/roleUtils';

import InquilinosToolbar from './components/InquilinosToolbar';
import InquilinosTable from './components/InquilinosTable';
import InquilinosPagination from './components/InquilinosPagination';
import ModalInquilinoForm from './components/Modals/ModalInquilinoForm';
import ModalEliminarInquilino from './components/Modals/ModalEliminarInquilino';

function InquilinosPage() {
  const [showAyuda, setShowAyuda] = useState(false);
  const { user } = useAuth();
  // Consulta (Lector): ve los inquilinos; no los crea, edita, borra ni sincroniza (la API lo frena igual).
  const soloConsulta = esSoloConsulta(user);
  const {
    selectedGaleria,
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
    handleSyncFromPadron,
    syncing,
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
        filtrados={filteredInquilinos}
        busqueda={busqueda}
        setBusqueda={setBusqueda}
        filtroSituacion={filtroSituacion}
        setFiltroSituacion={setFiltroSituacion}
        filtroActivo={filtroActivo}
        setFiltroActivo={setFiltroActivo}
        handleOpenCreate={handleOpenCreate}
        handleSyncFromPadron={handleSyncFromPadron}
        syncing={syncing}
        onAyuda={() => setShowAyuda(true)}
        soloConsulta={soloConsulta}
      />

      <InquilinosTable
        pagedInquilinos={pagedInquilinos}
        handleOpenEdit={handleOpenEdit}
        handleDeleteClick={handleDeleteClick}
        soloConsulta={soloConsulta}
      />

      <InquilinosPagination
        currentPage={currentPage}
        pageSize={pageSize}
        totalPages={totalPages}
        filteredInquilinosLength={filteredInquilinos.length}
        setPage={setPage}
      />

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

      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['inquilinos']} />
    </div>
  );
}

export default InquilinosPage;
