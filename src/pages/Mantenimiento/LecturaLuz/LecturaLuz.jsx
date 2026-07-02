import React, { useState } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { useLecturaLuz } from './hooks/useLecturaLuz';
import LecturaLuzHeader from './components/LecturaLuzHeader';
import LecturaLuzTable from './components/LecturaLuzTable';
import Spinner from '../../../components/Spinner';
import ModalAyuda from '../../../components/ModalAyuda';
import { AYUDA } from '../../../data/ayudaContent';
import '../../../styles/pages/LecturaLuz.css';

function LecturaLuz() {
  const hooks = useLecturaLuz();
  const [showAyuda, setShowAyuda] = useState(false);

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Impresión de Lectura de Luz', path: '/mantenimiento/lectura-luz' }
  ];

  return (
    <div className="container-fluid lectura-luz-wrapper">
      <Breadcrumb items={breadcrumbItems} />

      <div className="card shadow-sm">
        <div className="card-body p-4">
          <LecturaLuzHeader
            selectedGaleria={hooks.selectedGaleria}
            user={hooks.user}
            fecha={hooks.fecha}
            hora={hooks.hora}
          />

          <div className="lectura-luz-actions mb-3">
            <button className="btn btn-outline-info btn-sm" onClick={() => setShowAyuda(true)}>
              <i className="bi bi-question-circle me-1" />Ayuda
            </button>
            <button className="btn btn-outline-secondary" onClick={hooks.handleImprimir} disabled={hooks.loading}>
              <i className="bi bi-printer me-1" /> Imprimir Vista Previa
            </button>
            <button className="btn btn-outline-dark" onClick={hooks.handleSalir}>
              <i className="bi bi-box-arrow-left me-1" /> Salir
            </button>
          </div>

          {hooks.loading ? (
            <Spinner />
          ) : hooks.error ? (
            <div className="alert alert-danger">{hooks.error}</div>
          ) : (
            <LecturaLuzTable data={hooks.data} />
          )}
        </div>
      </div>

      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['lectura-luz']} />
    </div>
  );
}

export default LecturaLuz;
