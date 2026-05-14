import React from 'react';
import { CardHeader } from '../shared';

function CuentaCorrienteView({ onBack }) {
  return (
    <div className="card shadow-sm">
      <div className="card-body p-4">
        <CardHeader title="Cuenta Corriente" description="Consulta y reporte de deudores por tipo de cargo" />
        <div className="row g-3 align-items-end">
          <div className="col-md-2"><label className="form-label">Tienda</label><input className="form-control" /></div>
          <div className="col-md-5"><label className="form-label">Inquilino</label><input className="form-control" /></div>
          <div className="col-md-3">
            <label className="form-label">Filtro</label>
            <div className="d-flex gap-3 mt-2">
              <div className="form-check"><input className="form-check-input" type="radio" name="tipoCta" defaultChecked /><label className="form-check-label">Alquileres</label></div>
              <div className="form-check"><input className="form-check-input" type="radio" name="tipoCta" /><label className="form-check-label">Mantenimiento</label></div>
              <div className="form-check"><input className="form-check-input" type="radio" name="tipoCta" /><label className="form-check-label">Ambos</label></div>
            </div>
          </div>
          <div className="col-md-2 d-grid gap-2">
            <button className="btn btn-outline-secondary">Imprimir</button>
            <button className="btn btn-outline-secondary">Deudores</button>
            <button className="btn btn-outline-dark" onClick={onBack}>Salir</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CuentaCorrienteView;
