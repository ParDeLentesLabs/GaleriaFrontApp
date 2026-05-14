import React from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { useLecturaLuz } from './hooks/useLecturaLuz';
import LecturaLuzHeader from './components/LecturaLuzHeader';
import LecturaLuzTable from './components/LecturaLuzTable';
import '../../../styles/pages/LecturaLuz.css';

function LecturaLuz() {
  const hooks = useLecturaLuz();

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

          <LecturaLuzTable data={hooks.data} />

          <div className="lectura-luz-actions">
            <button className="btn btn-outline-secondary" onClick={hooks.handleImprimir}>
              <i className="bi bi-printer me-1" /> Imprimir Vista Previa
            </button>
            <button className="btn btn-outline-dark" onClick={hooks.handleSalir}>
              <i className="bi bi-box-arrow-left me-1" /> Salir
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LecturaLuz;
