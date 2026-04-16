import React from 'react';
import { cobranzasResumenMock } from '../../../data/comprobantesSubmodulosMock';
import { CardHeader, formatNumber } from './shared';

function CobranzasView({ onBack }) {
  return (
    <div className="card shadow-sm">
      <div className="card-body p-4">
        <CardHeader title="Cobranzas" description="Registro de pagos y control de saldos del cliente" />

        <div className="comprobantes-form-box mb-3">
          <div className="row g-2">
            <div className="col-md-2"><label className="form-label">Recibo</label><input className="form-control" placeholder="000001" /></div>
            <div className="col-md-2"><label className="form-label">Fecha</label><input className="form-control" value="2026-03-23" readOnly /></div>
            <div className="col-md-2"><label className="form-label">Tienda</label><input className="form-control" placeholder="0001" /></div>
            <div className="col-md-2"><label className="form-label">DNI</label><input className="form-control" placeholder="44386699" /></div>
            <div className="col-md-4"><label className="form-label">Inquilino</label><input className="form-control" placeholder="Buscar cliente..." /></div>
          </div>
        </div>

        <div className="table-responsive mb-3">
          <table className="table table-bordered table-sm comprobantes-submodule-grid mb-0">
            <thead className="table-light">
              <tr>
                <th>Grupo</th>
                <th>Total</th>
                <th>A Cta.</th>
                <th>Saldo</th>
                <th>Pagos</th>
                <th>Moneda</th>
                <th>T. Cambio</th>
                <th>Soles</th>
                <th>Accion</th>
              </tr>
            </thead>
            <tbody>
              {cobranzasResumenMock.map((item) => (
                <tr key={item.grupo}>
                  <td className="fw-semibold">{item.grupo}</td>
                  <td className="text-end">{formatNumber(item.total)}</td>
                  <td className="text-end">{formatNumber(item.aCta)}</td>
                  <td className="text-end">{formatNumber(item.saldo)}</td>
                  <td className="text-end">{formatNumber(item.pagos)}</td>
                  <td>{item.moneda}</td>
                  <td className="text-end">{formatNumber(item.tipoCambio)}</td>
                  <td className="text-end">{formatNumber(item.soles)}</td>
                  <td><button className="btn btn-sm btn-outline-primary">Grabar</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="comprobantes-ratios-box mb-3">
          <h5 className="mb-2">Ratios</h5>
          <p>R1: Lo que pago</p>
          <p>R2: Lo que falta pagar</p>
          <p className="mb-0">R3: Lo que falta para estar al dia en el periodo actual</p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button className="btn btn-primary">Nuevo</button>
          <button className="btn btn-outline-secondary">Ver deudas del cliente (Alquileres)</button>
          <button className="btn btn-outline-secondary">Ver deudas del cliente (Mantenimiento)</button>
          <button className="btn btn-outline-secondary">Impresion de Sobre</button>
          <button className="btn btn-outline-dark" onClick={onBack}>Salir</button>
        </div>
      </div>
    </div>
  );
}

export default CobranzasView;
