import React, { useState } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { usePisos } from './hooks/usePisos';
import ModalAyuda from '../../../components/ModalAyuda';
import { AYUDA } from '../../../data/ayudaContent';
import PisosActionPanel from './components/PisosActionPanel';
import PanelRangoPisos from './components/PanelRangoPisos';
import PisosTable from './components/PisosTable';
import ModalAddPiso from './components/ModalAddPiso';
import ModalDeletePiso from './components/ModalDeletePiso';
import ModalViewPiso from './components/ModalViewPiso';
import '../../../styles/pages/Pisos.css';

function Pisos() {
  const hooks = usePisos();
  const [showAyuda, setShowAyuda] = useState(false);

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Pisos', path: '/mantenimiento/pisos' }
  ];

  if (!hooks.selectedGaleria) {
    return (
      <div className="container-fluid p-4">
        <Breadcrumb items={breadcrumbItems} />
        <div className="alert alert-warning mt-4" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          <strong>Galeria no seleccionada</strong>
          <p className="mt-2 mb-0">Por favor, selecciona una Galeria/empresa antes de acceder a este módulo.</p>
          <small className="text-muted mt-2 d-block">Verifica que el localStorage contenga 'selectedGaleria'.</small>
        </div>
      </div>
    );
  }

  if (!hooks.selectedGaleria?.id && !hooks.selectedGaleria?.ID) {
    return (
      <div className="container-fluid p-4">
        <Breadcrumb items={breadcrumbItems} />
        <div className="alert alert-danger mt-4" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          <strong>Error de configuración</strong>
          <p className="mt-2 mb-0">La Galeria seleccionada no tiene un ID válido. Intenta seleccionar nuevamente.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid pisos-container">
      <Breadcrumb items={breadcrumbItems} />

      {hooks.error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {hooks.error}
          <button type="button" className="btn-close" onClick={() => hooks.setError(null)}></button>
        </div>
      )}

      {hooks.successMessage && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {hooks.successMessage}
          <button type="button" className="btn-close" onClick={() => hooks.setSuccessMessage('')}></button>
        </div>
      )}

      <div className="card shadow-sm mb-4">
        <div className="card-body d-flex align-items-center justify-content-between">
          <h5 className="card-title mb-0">
            <i className="bi bi-building me-2"></i>Galeria: <strong>{hooks.selectedGaleria.nombre || hooks.selectedGaleria.name}</strong>
          </h5>
          <button className="btn btn-outline-info btn-sm" onClick={() => setShowAyuda(true)} title="Manual del módulo">
            <i className="bi bi-question-circle me-1" />Ayuda
          </button>
        </div>
      </div>

      <PisosActionPanel {...hooks} />

      {hooks.showCrearRango && (
        <PanelRangoPisos {...hooks} />
      )}

      <div className="card shadow-sm">
        <div className="card-header">
          <h6 className="mb-0">
            <i className="bi bi-list-ul me-2"></i>
            Pisos Configurados ({hooks.pisos.length})
          </h6>
        </div>
        <div className="card-body p-0">
          <PisosTable {...hooks} />
        </div>
      </div>

      <ModalDeletePiso {...hooks} show={hooks.showDeleteModal} />
      <ModalAddPiso {...hooks} show={hooks.showAddPisoModal} />
      <ModalViewPiso {...hooks} show={hooks.showViewModal} />
      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['pisos']} />
    </div>
  );
}

export default Pisos;
