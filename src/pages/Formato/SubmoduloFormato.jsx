import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';

const LABELS = {
  'recibos':  'Formato de Recibos',
  'reportes': 'Formato de Reportes',
};

function SubmoduloFormato() {
  const { submoduloId } = useParams();
  const navigate = useNavigate();
  const label = LABELS[submoduloId] || submoduloId;

  const breadcrumbItems = [
    { label: 'Formato', path: '/formato' },
    { label, path: `/formato/${submoduloId}` },
  ];

  return (
    <div className="container-fluid">
      <Breadcrumb items={breadcrumbItems} />
      <div className="card shadow-sm mb-4">
        <div className="card-body d-flex justify-content-between align-items-center">
          <div>
            <h1 className="h4 mb-1">{label}</h1>
            <p className="text-muted mb-0">Módulo de formato</p>
          </div>
          <button className="btn btn-outline-secondary" onClick={() => navigate('/formato')}>
            <i className="bi bi-arrow-left me-1" /> Volver
          </button>
        </div>
      </div>
      <div className="card shadow-sm">
        <div className="card-body text-center p-5">
          <i className="bi bi-cone-striped display-1 text-warning mb-3 d-block" />
          <h3>Submódulo en Desarrollo</h3>
          <p className="text-muted">Esta sección estará disponible próximamente.</p>
        </div>
      </div>
    </div>
  );
}

export default SubmoduloFormato;
