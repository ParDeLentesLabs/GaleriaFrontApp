import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function AccesoDenegado({ modulo = 'este módulo', backPath = '/', backLabel = 'Volver' }) {
  const navigate = useNavigate();
  return (
    <div className="container-fluid py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5 text-center">
          <i className="bi bi-shield-lock display-1 text-warning mb-3 d-block" />
          <h4 className="mb-2">Acceso no autorizado</h4>
          <p className="text-muted mb-4">
            No tienes permiso para acceder a <strong>{modulo}</strong>.<br />
            Contacta al administrador si necesitas acceso.
          </p>
          <button className="btn btn-outline-secondary px-4" onClick={() => navigate(backPath)}>
            <i className="bi bi-arrow-left me-2" />{backLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ModuloNoEncontrado({ backPath = '/', backLabel = 'Volver' }) {
  const navigate = useNavigate();
  return (
    <div className="container-fluid py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5 text-center">
          <i className="bi bi-question-circle display-1 text-secondary mb-3 d-block" />
          <h4 className="mb-2">Módulo no encontrado</h4>
          <p className="text-muted mb-4">La URL no corresponde a ningún módulo del sistema.</p>
          <button className="btn btn-outline-secondary px-4" onClick={() => navigate(backPath)}>
            <i className="bi bi-arrow-left me-2" />{backLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
