import React from 'react';
import { useNavigate } from 'react-router-dom';

const VerPadronActions = ({ 
  setShowModal, 
  handleRenovar, 
  setShowImprimirModal, 
  setShowCobranzaModal, 
  handleCtaCteClick,
  onVerBase,
  handleCobranzaClick,
  selectedRow
}) => {
  const navigate = useNavigate();

  return (
    <div className="row g-2 mb-3 align-items-center ver-padron-actions">
      <div className="col-12 col-md-2">
        <button 
          className="btn btn-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" 
          style={{ fontSize: '0.82rem', height: '40px' }} 
          onClick={() => setShowModal(true)}
        >
          <i className="bi bi-plus-lg me-2 fs-6"></i>Agregar
        </button>
      </div>
      <div className="col-12 col-md-2">
        <button 
          className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" 
          style={{ fontSize: '0.82rem', height: '40px' }} 
          onClick={handleRenovar}
        >
          <i className="bi bi-arrow-repeat me-2 fs-6"></i>Renovar
        </button>
      </div>
      <div className="col-12 col-md-2">
        <button 
          className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" 
          style={{ fontSize: '0.82rem', height: '40px' }} 
          onClick={() => setShowImprimirModal(true)}
        >
          <i className="bi bi-printer me-2 fs-6"></i>Imprimir
        </button>
      </div>
      <div className="col-12 col-md-2">
        <button 
          className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" 
          style={{ fontSize: '0.82rem', height: '40px' }}
          onClick={onVerBase}
        >
          <i className="bi bi-database me-2 fs-6"></i>Ver Base
        </button>
      </div>
      <div className="col-12 col-md-2">
        <button 
          className="btn btn-outline-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-bold" 
          style={{ fontSize: '0.82rem', height: '40px' }} 
          onClick={() => {
            const pendiente = handleCobranzaClick ? handleCobranzaClick() : null;
            if (pendiente) {
              navigate('/mantenimiento/padron-tiendas/ver-padron/cobranza', { state: { tiendaData: pendiente } });
            }
          }}
        >
          <i className="bi bi-cash-coin me-2 fs-6"></i>Cobranza
        </button>
      </div>
      <div className="col-12 col-md-2">
        <button 
          className="btn btn-outline-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-bold" 
          style={{ fontSize: '0.82rem', height: '40px' }}
          onClick={handleCtaCteClick}
        >
          <i className="bi bi-receipt me-2 fs-6"></i>CTA. CTE.
        </button>
      </div>
    </div>
  );
};

export default VerPadronActions;
