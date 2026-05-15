import React from 'react';
import { CardHeader } from '../shared';

function AnulacionRecibosView({ onBack }) {
  return (
    <div className="card shadow-sm">
      <div className="card-body p-4">
        <CardHeader title="Anulacion de Recibos" description="Anulacion diferenciada por ingreso y egreso" />
        <div className="row g-3 align-items-end mb-4">
          <div className="col-md-4"><label className="form-label">N° de Recibo a Anular</label><input className="form-control" /></div>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button className="btn btn-outline-danger">Anular Ingreso</button>
          <button className="btn btn-outline-danger">Anular Egreso</button>
          <button className="btn btn-outline-dark" onClick={onBack}>Salir</button>
        </div>
      </div>
    </div>
  );
}

export default AnulacionRecibosView;
