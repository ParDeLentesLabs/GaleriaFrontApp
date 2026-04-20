import React from 'react';
import { useNavigate } from 'react-router-dom';

function PadronTiendasToolbar({ onVerTodos, onImprimir, onMemoClick, onExportExcel, onActualizar }) {
  const navigate = useNavigate();

  return (
    <div className="row g-2 mb-3 align-items-center">
      <div className="col-12 col-md-2">
        <button className="btn btn-primary btn-sm w-100" style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }} onClick={onMemoClick}>
          <i className="bi bi-file-earmark-text me-1"></i>MEMO
        </button>
      </div>
      <div className="col-12 col-md-2">
        <button className="btn btn-primary btn-sm w-100" style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }} onClick={onVerTodos}>
          <i className="bi bi-list-check me-1"></i>Ver Todos
        </button>
      </div>
      <div className="col-12 col-md-2">
        <button
          className="btn btn-primary btn-sm w-100"
          style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }}
          onClick={() => navigate('/mantenimiento/padron-tiendas/ver-padron')}
        >
          <i className="bi bi-eye me-1"></i>Ver Padrón
        </button>
      </div>
      <div className="col-12 col-md-2">
        <button className="btn btn-outline-secondary btn-sm w-100" style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }} onClick={onActualizar}>
          <i className="bi bi-arrow-clockwise me-1"></i>Actualizar
        </button>
      </div>
      <div className="col-12 col-md-2">
        <button className="btn btn-outline-secondary btn-sm w-100" style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }} onClick={onImprimir}>
          <i className="bi bi-printer me-1"></i>Imprimir
        </button>
      </div>
      <div className="col-12 col-md-2">
        <button className="btn btn-outline-secondary btn-sm w-100" style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }} onClick={onExportExcel}>
          <i className="bi bi-file-earmark-excel me-1"></i>EXCEL
        </button>
      </div>
    </div>
  );
}

export default PadronTiendasToolbar;
