import React from 'react';
import { cuadroVencimientoMock } from '../../../data/comprobantesSubmodulosMock';
import { CardHeader, formatNumber } from '../shared';

function RecibosMantenimientoView({ onBack }) {
  return (
    <div className="card shadow-sm">
      <div className="card-body p-0">
        <div className="p-3 border-bottom">
          <CardHeader title="Cuadro de Vencimiento" description="Submodulo de Recibos de Mantenimiento" />
          <div className="row g-2 align-items-end">
            <div className="col-md-3"><label className="form-label">Lectura de medidor hasta</label><input className="form-control" value="2026-03-23" readOnly /></div>
            <div className="col-md-9 d-flex justify-content-end gap-2 flex-wrap">
              <button className="btn btn-outline-secondary">Mostrar</button>
              <button className="btn btn-outline-secondary">Imprimir Recibos</button>
              <button className="btn btn-outline-secondary">Imprimir</button>
              <button className="btn btn-outline-primary">MEMO</button>
            </div>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-bordered table-sm mb-0 comprobantes-submodule-grid">
            <thead className="table-light">
              <tr>
                <th>Tienda</th>
                <th>Nombre</th>
                <th>L. Anterior</th>
                <th>L. Actual</th>
                <th>Consumo</th>
                <th>S/</th>
                <th>Total Mes</th>
                <th>Saldo Anterior</th>
                <th>Total Deuda</th>
                <th>Cobrado</th>
                <th>S.A. Real</th>
                <th>Por Cobrar</th>
              </tr>
            </thead>
            <tbody>
              {cuadroVencimientoMock.map((row, i) => (
                <tr key={`${row.tienda}-${i}`}>
                  <td>{row.tienda}</td>
                  <td>{row.nombre}</td>
                  <td className="text-end">{row.lAnterior}</td>
                  <td className="text-end">{row.lActual}</td>
                  <td className="text-end">{row.consumo}</td>
                  <td>{row.moneda}</td>
                  <td className="text-end">{formatNumber(row.totalMes)}</td>
                  <td className="text-end">{formatNumber(row.saldoAnterior)}</td>
                  <td className="text-end">{formatNumber(row.totalDeuda)}</td>
                  <td className="text-end">{formatNumber(row.cobrado)}</td>
                  <td className="text-end">{formatNumber(row.saldoReal)}</td>
                  <td className="text-end">{formatNumber(row.porCobrar)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-3 border-top d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex flex-wrap gap-3">
            <div className="form-check"><input className="form-check-input" type="checkbox" id="soloCancelados" /><label className="form-check-label" htmlFor="soloCancelados">Mostrar solo cancelados</label></div>
            <div className="form-check"><input className="form-check-input" type="checkbox" id="noMostrarCancelados" /><label className="form-check-label" htmlFor="noMostrarCancelados">No mostrar cancelados</label></div>
          </div>
          <button className="btn btn-outline-dark" onClick={onBack}>Salir</button>
        </div>
      </div>
    </div>
  );
}

export default RecibosMantenimientoView;
