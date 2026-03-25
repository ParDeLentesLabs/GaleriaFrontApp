import React from 'react';
import { deudaAlquilerCabeceraMock, deudaAlquilerLineasMock } from '../../../data/comprobantesSubmodulosMock';
import { CardHeader, formatNumber } from './shared';

function DeudaAlquilerView({ onBack }) {
  return (
    <>
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <CardHeader
            title="Generacion de Deudas de Alquiler"
            description="Genera lineas de deuda mensual por tienda seleccionada"
          />
          <div className="comprobantes-legacy-hint mb-3">
            Seleccionar la tienda previamente para realizar la operacion.
          </div>

          <div className="row g-2">
            <div className="col-md-2"><input className="form-control" value={deudaAlquilerCabeceraMock.tienda} readOnly /></div>
            <div className="col-md-4"><input className="form-control" value={deudaAlquilerCabeceraMock.inquilino} readOnly /></div>
            <div className="col-md-2"><input className="form-control" value={deudaAlquilerCabeceraMock.codigoInquilino} readOnly /></div>
            <div className="col-md-2"><input className="form-control" value={deudaAlquilerCabeceraMock.documento} readOnly /></div>
            <div className="col-md-2"><input className="form-control" value={deudaAlquilerCabeceraMock.piso} readOnly /></div>
            <div className="col-md-2"><input className="form-control" value={formatNumber(deudaAlquilerCabeceraMock.metraje)} readOnly /></div>
            <div className="col-md-2"><input className="form-control" value={formatNumber(deudaAlquilerCabeceraMock.pagoMensual)} readOnly /></div>
            <div className="col-md-2"><input className="form-control" value={deudaAlquilerCabeceraMock.moneda} readOnly /></div>
            <div className="col-md-2"><input className="form-control" value={deudaAlquilerCabeceraMock.numeroMeses} readOnly /></div>
            <div className="col-md-2"><input className="form-control" value={deudaAlquilerCabeceraMock.desde} readOnly /></div>
            <div className="col-md-2"><input className="form-control" value={deudaAlquilerCabeceraMock.hasta} readOnly /></div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body p-0">
          <div className="row g-0">
            <div className="col-lg-9">
              <div className="table-responsive">
                <table className="table table-bordered table-sm mb-0 comprobantes-submodule-grid">
                  <thead className="table-light">
                    <tr>
                      <th>Tienda</th>
                      <th>Fecha Venc.</th>
                      <th>Desde</th>
                      <th>Hasta</th>
                      <th>Importe</th>
                      <th>Mes</th>
                      <th>Anio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deudaAlquilerLineasMock.map((item, idx) => (
                      <tr key={`${item.tienda}-${item.mes}-${idx}`}>
                        <td>{item.tienda}</td>
                        <td>{item.fechaVencimiento}</td>
                        <td>{item.desde}</td>
                        <td>{item.hasta}</td>
                        <td className="text-end">{formatNumber(item.importe)}</td>
                        <td>{item.mes}</td>
                        <td>{item.anio}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="col-lg-3">
              <div className="comprobantes-side-panel d-grid gap-2 p-3">
                <button className="btn btn-primary">Generar Deuda</button>
                <button className="btn btn-outline-secondary">Agregar Linea</button>
                <button className="btn btn-outline-danger">Eliminar Linea</button>
                <button className="btn btn-outline-dark" onClick={onBack}>Salir</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default DeudaAlquilerView;
