import React from 'react';
import { formatNumber } from '../../shared';

export default function ControlCobranzaTable({ rows }) {
  return (
    <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
      <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">RESULTADOS</h6>
      <div className="table-responsive">
        <table className="table table-bordered table-hover table-sm align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th>Fecha</th>
              <th>Recibo</th>
              <th>Tienda</th>
              <th>Nombre</th>
              <th>Concepto</th>
              <th className="text-end">Monto</th>
              <th className="text-center">Moneda</th>
              <th className="text-center">Marcar</th>
              <th className="text-center">Fecha Control</th>
              <th className="text-center">Hora Control</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan="10" className="text-center py-4 text-muted">No hay resultados para los filtros seleccionados</td></tr>
            ) : rows.map((r, i) => (
              <tr key={`${r.recibo}-${i}`}>
                <td>{r.fecha}</td>
                <td className="fw-semibold">{r.recibo}</td>
                <td>{r.tienda}</td>
                <td>{r.nombre}</td>
                <td><span className={`badge ${r.concepto.toUpperCase() === 'ALQUILER' ? 'bg-info' : 'bg-warning text-dark'}`}>{r.concepto}</span></td>
                <td className="text-end fw-bold">{formatNumber(r.monto)}</td>
                <td className="text-center">{r.moneda}</td>
                <td className="text-center"><input className="form-check-input" type="checkbox" checked={r.marcar} readOnly /></td>
                <td className="text-center text-muted small">{r.fechaControl}</td>
                <td className="text-center text-muted small">{r.horaControl}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
