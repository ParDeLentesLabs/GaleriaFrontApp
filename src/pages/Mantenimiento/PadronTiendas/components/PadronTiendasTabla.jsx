import React from 'react';
import { formatNumber } from '../../../../utils/formatters';

const fmt = (value) => formatNumber(value, 2);
const cero = (value) => (Math.abs(Number(value) || 0) < 0.005 ? '' : fmt(value));

function EstadoBadge({ item }) {
  if (item.estado === 'CANCELADO') return <span className="badge bg-success-subtle text-success-emphasis">CANCELADO</span>;
  if (item.r3 > 0) return <span className="badge bg-danger">VENCIDO</span>;
  return <span className="badge bg-warning-subtle text-warning-emphasis">AL DÍA</span>;
}

/**
 * Tabla de la Situación Actual con las columnas de FoxPro (situacion.frx). Un clic en la fila
 * abre el historial del cliente.
 */
function PadronTiendasTabla({ isLoading, loadError, paginatedRows, totals, onVerHistorial }) {
  return (
    <div className="table-responsive">
      <table className="table table-bordered table-hover table-sm mb-0 padron-table align-middle" style={{ fontSize: '0.75rem' }}>
        <thead className="table-light" style={{ fontSize: '0.72rem' }}>
          <tr>
            <th rowSpan="2" className="align-middle">Tienda</th>
            <th rowSpan="2" className="align-middle">Reg.</th>
            <th rowSpan="2" className="align-middle">Inquilino</th>
            <th rowSpan="2" className="align-middle text-end">Área</th>
            <th rowSpan="2" className="align-middle">Situación</th>
            <th rowSpan="2" className="align-middle">F. Inicio</th>
            <th rowSpan="2" className="align-middle">F. Final</th>
            <th rowSpan="2" className="align-middle text-center">Meses</th>
            <th rowSpan="2" className="align-middle text-end">Mensual</th>
            <th colSpan="2" className="text-center">TOTALES</th>
            <th rowSpan="2" className="align-middle text-end">A Cta</th>
            <th colSpan="2" className="text-center">SALDOS</th>
            <th colSpan="3" className="text-center" title="R1 meses pagados · R2 meses que faltan · R3 meses vencidos sin pagar">RATIOS</th>
            <th colSpan="2" className="text-center" title="Lo vencido sin pagar">SALDOS R3</th>
            <th rowSpan="2" className="align-middle text-center">Estado</th>
          </tr>
          <tr>
            <th className="text-end">Soles</th>
            <th className="text-end">Dólares</th>
            <th className="text-end">Soles</th>
            <th className="text-end">Dólares</th>
            <th className="text-end">R1</th>
            <th className="text-end">R2</th>
            <th className="text-end">R3</th>
            <th className="text-end">Soles</th>
            <th className="text-end">Dólares</th>
          </tr>
        </thead>
        <tbody>
          {isLoading && paginatedRows.length === 0 ? (
            <tr><td colSpan="20" className="text-center py-3">Calculando la situación de cada contrato…</td></tr>
          ) : loadError ? (
            <tr><td colSpan="20" className="text-center py-3 text-danger">{loadError}</td></tr>
          ) : paginatedRows.length === 0 ? (
            <tr><td colSpan="20" className="text-center py-3">No hay contratos con los filtros seleccionados.</td></tr>
          ) : (
            paginatedRows.map((item) => (
              <tr
                key={item.padronId ?? `${item.tienda}-${item.reg}`}
                onClick={() => onVerHistorial?.(item)}
                style={{ cursor: 'pointer' }}
                title="Ver el historial del cliente"
                className={item.r3 >= 1 ? 'table-danger' : undefined}
              >
                <td className="fw-semibold">{item.tienda}</td>
                <td>{item.reg}</td>
                <td>
                  {item.inquilino}
                  {item.origen === 'CONTRATO' && (
                    <i className="bi bi-info-circle text-muted ms-1" title="Contrato sin cuotas: se calcula como FoxPro (meses × mensual menos pagos)" />
                  )}
                </td>
                <td className="text-end">{cero(item.metraje)}</td>
                <td>{item.situacion}</td>
                <td className="text-nowrap">{item.feInicio}</td>
                <td className="text-nowrap">{item.feFinal}</td>
                <td className="text-center">{item.meses}</td>
                <td className="text-end">{fmt(item.pagoMes)}</td>
                <td className="text-end">{cero(item.soles)}</td>
                <td className="text-end">{cero(item.dolares)}</td>
                <td className="text-end">{fmt(item.aCuenta)}</td>
                <td className="text-end">{cero(item.saldosSoles)}</td>
                <td className="text-end">{cero(item.saldosDolares)}</td>
                <td className="text-end">{fmt(item.r1)}</td>
                <td className="text-end">{fmt(item.r2)}</td>
                <td className={`text-end ${item.r3 > 0 ? 'fw-bold text-danger' : ''}`}>{fmt(item.r3)}</td>
                <td className={`text-end ${item.saldosR3Soles > 0 ? 'fw-semibold text-danger' : ''}`}>{cero(item.saldosR3Soles)}</td>
                <td className={`text-end ${item.saldosR3Dolares > 0 ? 'fw-semibold text-danger' : ''}`}>{cero(item.saldosR3Dolares)}</td>
                <td className="text-center"><EstadoBadge item={item} /></td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot className="table-secondary fw-bold" style={{ fontSize: '0.75rem' }}>
          <tr>
            <td colSpan="9" className="text-end">TOTALES (contratos con saldo):</td>
            <td className="text-end">{fmt(totals.soles)}</td>
            <td className="text-end">{fmt(totals.dolares)}</td>
            <td className="text-end">{fmt(totals.aCuenta)}</td>
            <td className="text-end">{fmt(totals.saldosSoles)}</td>
            <td className="text-end">{fmt(totals.saldosDolares)}</td>
            <td colSpan="3"></td>
            <td className="text-end text-danger">{fmt(totals.saldosR3Soles)}</td>
            <td className="text-end text-danger">{fmt(totals.saldosR3Dolares)}</td>
            <td></td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export default PadronTiendasTabla;
