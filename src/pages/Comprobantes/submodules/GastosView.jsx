import React from 'react';
import { CardHeader } from './shared';

function GastosView({ onBack }) {
  return (
    <div className="card shadow-sm">
      <div className="card-body p-4">
        <CardHeader title="Gastos" description="Registro de documentos de gasto del modulo" />
        <div className="comprobantes-form-box mb-4">
          <div className="row g-2">
            <div className="col-md-3"><label className="form-label">Documento</label><input className="form-control" /></div>
            <div className="col-md-2"><label className="form-label">Numero</label><input className="form-control" /></div>
            <div className="col-md-2"><label className="form-label">Fecha</label><input className="form-control" value="2026-03-23" readOnly /></div>
            <div className="col-md-5"><label className="form-label">Proveedor</label><input className="form-control" /></div>
            <div className="col-md-4"><label className="form-label">Concepto</label><input className="form-control" /></div>
            <div className="col-md-2"><label className="form-label">Monto</label><input className="form-control text-end" value="0.00" /></div>
            <div className="col-md-2"><label className="form-label">Moneda</label><select className="form-select"><option>DOLARES</option><option>SOLES</option></select></div>
            <div className="col-md-12"><label className="form-label">Obs.</label><input className="form-control" /></div>
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button className="btn btn-primary">Grabar</button>
          <button className="btn btn-outline-secondary">Nuevo</button>
          <button className="btn btn-outline-danger">Eliminar</button>
          <button className="btn btn-outline-dark" onClick={onBack}>Salir</button>
        </div>
      </div>
    </div>
  );
}

export default GastosView;
