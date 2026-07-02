import React from 'react';
import { useNavigate } from 'react-router-dom';

function PadronTiendasToolbar({ onVerTodos, onImprimir, onMemoClick, onExportExcel, onActualizar }) {
  const navigate = useNavigate();

  return (
    <div className="row g-2 mb-3 align-items-center">
      <div className="col-6 col-md-2">
        <button className="btn btn-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-medium toolbar-btn" onClick={onMemoClick}>
          <i className="bi bi-file-earmark-text me-2"></i>MEMO
        </button>
      </div>
      <div className="col-6 col-md-2">
        <button className="btn btn-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-medium toolbar-btn" onClick={onVerTodos}>
          <i className="bi bi-list-check me-2"></i>Ver Todos
        </button>
      </div>
      <div className="col-6 col-md-2">
        <button
          className="btn btn-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-medium toolbar-btn"
          onClick={() => navigate('/mantenimiento/padron-tiendas/ver-padron')}
        >
          <i className="bi bi-eye me-2"></i>Ver Padrón
        </button>
      </div>
      <div className="col-6 col-md-2">
        <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium toolbar-btn" onClick={onActualizar}>
          <i className="bi bi-arrow-clockwise me-2"></i>Actualizar
        </button>
      </div>
      <div className="col-6 col-md-2">
        <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium toolbar-btn" onClick={onImprimir}>
          <i className="bi bi-printer me-2"></i>Imprimir
        </button>
      </div>
      <div className="col-6 col-md-2">
        <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium toolbar-btn" onClick={onExportExcel}>
          <i className="bi bi-file-earmark-excel me-2"></i>EXCEL
        </button>
      </div>
    </div>
  );
}

export default PadronTiendasToolbar;
