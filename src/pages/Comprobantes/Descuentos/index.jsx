import React from 'react';
import { descuentosRowsMock } from '../../../data/comprobantesSubmodulosMock';
import { CardHeader, formatNumber } from '../shared';

function DescuentosView({ onBack }) {
  return (
    <div className="card shadow-sm">
      <div className="card-body p-3">
        <CardHeader
          title="Descuentos"
          description="Gestor de descuentos mensuales para mantenimiento y arbitrios"
        />

        <div className="comprobantes-form-box mb-3">
          <div className="row g-2 align-items-end">
            <div className="col-md-3">
              <label className="form-label">Fecha</label>
              <input className="form-control" value="2026-03-24" readOnly />
            </div>
            <div className="col-md-9 d-flex flex-wrap gap-2 justify-content-md-end">
              <button className="btn btn-outline-secondary">Mostrar</button>
              <button className="btn btn-primary">Grabar</button>
              <button className="btn btn-outline-danger">Eliminar</button>
              <button className="btn btn-outline-dark" onClick={onBack}>Salir</button>
            </div>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-bordered table-sm mb-0 comprobantes-submodule-grid">
            <thead className="table-light">
              <tr>
                <th>Tienda</th>
                <th>Reg.</th>
                <th>Inquilino</th>
                <th>Fecha Inicio</th>
                <th className="text-end">Mantenimie.</th>
                <th className="text-end">Arbitrio</th>
                <th className="text-end">Total Mantenimiento</th>
                <th className="text-end">Dscto. Manten.</th>
              </tr>
            </thead>
            <tbody>
              {descuentosRowsMock.map((r, i) => (
                <tr key={`${r.tienda}-${i}`}>
                  <td>{r.tienda}</td>
                  <td>{r.reg}</td>
                  <td>{r.inquilino}</td>
                  <td>{r.fechaInicio}</td>
                  <td className="text-end">{formatNumber(r.mantenimiento)}</td>
                  <td className="text-end">{formatNumber(r.arbitrio)}</td>
                  <td className="text-end">{formatNumber(r.totalMantenimiento)}</td>
                  <td className="text-end">{formatNumber(r.descuentoMantenimiento)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default DescuentosView;
