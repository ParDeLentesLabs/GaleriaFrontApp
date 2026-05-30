import React from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { useTiendas } from './hooks/useTiendas';
import TiendasTable from './components/TiendasTable';
import ModalCreateEditTienda from './components/Modals/ModalCreateEditTienda';
import ModalDeleteTienda from './components/Modals/ModalDeleteTienda';

function Tiendas() {
  const hooks = useTiendas();

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Tiendas', path: '/mantenimiento/tiendas' },
  ];

  if (!hooks.selectedGaleria) {
    return (
      <div className="container-fluid p-4">
        <div className="alert alert-warning">
          Selecciona una galería primero.
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid p-4">
      <Breadcrumb items={breadcrumbItems} />
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h4 className="mb-0">
          <i className="bi bi-shop me-2"></i>
          Tiendas — {hooks.selectedGaleria.nombre || hooks.selectedGaleria.nombreComercial || `Galería ${hooks.selectedGaleria.id}`}
        </h4>
        <button className="btn btn-primary btn-sm" onClick={hooks.handleOpenCreate}>
          <i className="bi bi-plus-lg me-1"></i> Nuevo Local
        </button>
      </div>

      <div className="row mb-3">
        <div className="col-md-4">
          <label className="form-label fw-semibold">Filtrar por piso</label>
          <select
            className="form-select form-select-sm"
            value={hooks.selectedPisoId}
            onChange={(e) => hooks.setSelectedPisoId(e.target.value)}
          >
            <option value="">— Todos los pisos —</option>
            {hooks.pisos.map((p) => (
              <option key={p.pisoId ?? p.id} value={p.pisoId ?? p.id}>
                {p.nombre} (N° {p.numero})
              </option>
            ))}
          </select>
        </div>
      </div>

      {hooks.error && <div className="alert alert-danger py-2">{hooks.error}</div>}
      {hooks.successMessage && <div className="alert alert-success py-2">{hooks.successMessage}</div>}

      <TiendasTable 
        locales={hooks.locales}
        loading={hooks.loading}
        selectedPisoId={hooks.selectedPisoId}
        handleOpenEdit={hooks.handleOpenEdit}
        handleDeleteClick={hooks.handleDeleteClick}
        pisoNombre={hooks.pisoNombre}
      />

      <ModalCreateEditTienda 
        showModal={hooks.showModal}
        setShowModal={hooks.setShowModal}
        editingId={hooks.editingId}
        form={hooks.form}
        formError={hooks.formError}
        handleChange={hooks.handleChange}
        handleSave={hooks.handleSave}
        saving={hooks.saving}
        pisos={hooks.pisos}
        upeConflict={hooks.upeConflict}
        propietarios={hooks.propietarios}
        loadingProps={hooks.loadingProps}
        propForm={hooks.propForm}
        editingPropId={hooks.editingPropId}
        showPropForm={hooks.showPropForm}
        setShowPropForm={hooks.setShowPropForm}
        savingProp={hooks.savingProp}
        propError={hooks.propError}
        handlePropChange={hooks.handlePropChange}
        handleAddPropClick={hooks.handleAddPropClick}
        handleEditPropClick={hooks.handleEditPropClick}
        handleSaveProp={hooks.handleSaveProp}
        handleDeleteProp={hooks.handleDeleteProp}
      />

      <ModalDeleteTienda 
        showDeleteModal={hooks.showDeleteModal}
        setShowDeleteModal={hooks.setShowDeleteModal}
        deleteTarget={hooks.deleteTarget}
        handleDeleteConfirm={hooks.handleDeleteConfirm}
      />
    </div>
  );
}

export default Tiendas;
