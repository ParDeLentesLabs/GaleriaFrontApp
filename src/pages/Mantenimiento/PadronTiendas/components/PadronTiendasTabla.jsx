import React from 'react';
import { formatNumber } from '../../../../utils/formatters';

const formatAmount = (value) => formatNumber(value, 2);

function PadronTiendasTabla({ isLoading, loadError, paginatedRows, totals }) {
  return (
    <div className="table-responsive">
      <table className="table table-bordered table-sm mb-0 padron-table" style={{ fontSize: '0.75rem' }}>
        <thead className="table-light" style={{ fontSize: '0.75rem' }}>
          <tr>
            <th rowSpan="2" className="align-middle">Tienda</th>
            <th rowSpan="2" className="align-middle">Reg.</th>
            <th rowSpan="2" className="align-middle">Inquilino</th>
            <th rowSpan="2" className="align-middle">Metraje</th>
            <th rowSpan="2" className="align-middle">Situacion</th>
            <th rowSpan="2" className="align-middle">Fe. Inicio</th>
            <th rowSpan="2" className="align-middle">Fe. Final</th>
            <th rowSpan="2" className="align-middle">Meses</th>
            <th rowSpan="2" className="align-middle">Pago Mes</th>
            <th colSpan="3" className="text-center">TOTALES</th>
            <th colSpan="2" className="text-center">SALDOS</th>
            <th colSpan="3" className="text-center">RATIOS</th>
            <th colSpan="2" className="text-center">SALDOS R3</th>
          </tr>
          <tr>
            <th>A Cuenta</th>
            <th>Soles</th>
            <th>Dolares</th>
            <th>Soles</th>
            <th>Dolares</th>
            <th>R1</th>
            <th>R2</th>
            <th>R3</th>
            <th>Soles</th>
            <th>Dolares</th>
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            <tr>
              <td colSpan="19" className="text-center py-3">
                Cargando registros...
              </td>
            </tr>
          ) : loadError ? (
            <tr>
              <td colSpan="19" className="text-center py-3 text-danger">
                {loadError}
              </td>
            </tr>
          ) : paginatedRows.length === 0 ? (
            <tr>
              <td colSpan="19" className="text-center py-3">
                No hay registros con los filtros seleccionados.
              </td>
            </tr>
          ) : (
            paginatedRows.map((item, idx) => (
              <tr key={`${item.tienda}-${item.reg}-${idx}`}>
                <td>{item.tienda}</td>
                <td>{item.reg}</td>
                <td>{item.inquilino}</td>
                <td className="text-end">{formatAmount(item.metraje)}</td>
                <td>{item.situacion}</td>
                <td>{item.feInicio}</td>
                <td>{item.feFinal}</td>
                <td className="text-center">{item.meses}</td>
                <td className="text-end">{formatAmount(item.pagoMes)}</td>
                <td className="text-end">{formatAmount(item.aCuenta)}</td>
                <td className="text-end">{formatAmount(item.soles)}</td>
                <td className="text-end">{formatAmount(item.dolares)}</td>
                <td className="text-end">{formatAmount(item.saldosSoles)}</td>
                <td className="text-end">{formatAmount(item.saldosDolares)}</td>
                <td className="text-end">{formatAmount(item.r1)}</td>
                <td className="text-end">{formatAmount(item.r2)}</td>
                <td className="text-end">{formatAmount(item.r3)}</td>
                <td className="text-end">{formatAmount(item.saldosR3Soles)}</td>
                <td className="text-end">{formatAmount(item.saldosR3Dolares)}</td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot className="table-secondary fw-bold" style={{ fontSize: '0.75rem' }}>
          <tr>
            <td colSpan="9" className="text-end">TOTALES:</td>
            <td className="text-end">{totals.aCuenta.toFixed(2)}</td>
            <td className="text-end">{totals.soles.toFixed(2)}</td>
            <td className="text-end">{totals.dolares.toFixed(2)}</td>
            <td className="text-end">{totals.saldosSoles.toFixed(2)}</td>
            <td className="text-end">{totals.saldosDolares.toFixed(2)}</td>
            <td colSpan="3"></td>
            <td className="text-end">{totals.saldosR3Soles.toFixed(2)}</td>
            <td className="text-end">{totals.saldosR3Dolares.toFixed(2)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export default PadronTiendasTabla;
