import React from 'react';
import { useNavigate } from 'react-router-dom';

function NotImplementedSubmoduleView() {
  const navigate = useNavigate();

  return (
    <div className="card shadow-sm">
      <div className="card-body p-5 text-center">
        <i className="bi bi-tools text-secondary" style={{ fontSize: '3rem' }} />
        <h5 className="mt-3 fw-semibold text-secondary">Módulo en desarrollo</h5>
        <p className="text-muted mb-4">
          Esta sección está registrada en el sistema y será habilitada próximamente.
        </p>
        <button className="btn btn-outline-primary btn-sm" onClick={() => navigate('/comprobantes')}>
          <i className="bi bi-arrow-left me-1" />Volver a Comprobantes
        </button>
      </div>
    </div>
  );
}

export default NotImplementedSubmoduleView;
