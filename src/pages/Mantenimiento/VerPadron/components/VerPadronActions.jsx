import React from 'react';

const VerPadronActions = ({ 
  setShowModal, 
  handleRenovar, 
  setShowImprimirModal, 
  setShowCobranzaModal, 
  handleCtaCteClick 
}) => {
  return (
    <div className="row g-2 mb-3 align-items-center ver-padron-actions">
      <div className="col-12 col-md-2">
        <button 
          className="btn btn-primary btn-sm w-100" 
          style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }} 
          onClick={() => setShowModal(true)}
        >
          <i className="bi bi-plus-lg me-1"></i>Agregar
        </button>
      </div>
      <div className="col-12 col-md-2">
        <button 
          className="btn btn-outline-secondary btn-sm w-100" 
          style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }} 
          onClick={handleRenovar}
        >
          <i className="bi bi-arrow-repeat me-1"></i>Renovar
        </button>
      </div>
      <div className="col-12 col-md-2">
        <button 
          className="btn btn-outline-secondary btn-sm w-100" 
          style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }} 
          onClick={() => setShowImprimirModal(true)}
        >
          <i className="bi bi-printer me-1"></i>Imprimir
        </button>
      </div>
      <div className="col-12 col-md-2">
        <button 
          className="btn btn-outline-secondary btn-sm w-100" 
          style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }}
        >
          <i className="bi bi-database me-1"></i>Ver Base
        </button>
      </div>
      <div className="col-12 col-md-2">
        <button 
          className="btn btn-outline-primary btn-sm w-100 fw-bold" 
          style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }} 
          onClick={() => setShowCobranzaModal(true)}
        >
          <i className="bi bi-cash-coin me-1"></i>Cobranza
        </button>
      </div>
      <div className="col-12 col-md-2">
        <button 
          className="btn btn-outline-primary btn-sm w-100 fw-bold" 
          style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }}
          onClick={handleCtaCteClick}
        >
          <i className="bi bi-receipt me-1"></i>CTA. CTE.
        </button>
      </div>
    </div>
  );
};

export default VerPadronActions;
