import React from 'react';
import { formatNumber } from '../../../../utils/formatters';

const fmt2 = (n) => (n != null && n !== '' ? formatNumber(n, 2) : '—');

/** La hoja de FoxPro (lectura.frx): puesto, nombre, lectura anterior y la actual para anotar. */
export default function LecturaLuzTable({ rows, onLecturaChange }) {
  return (
    <div className="table-responsive mb-3">
      <table className="table table-bordered lectura-luz-table mb-0">
        <thead className="table-light">
          <tr>
            <th style={{ width: '100px' }}>Puesto</th>
            <th>Nombre y Apellido</th>
            <th className="text-end" style={{ width: '140px' }}>Lectura Anterior</th>
            <th className="text-end" style={{ width: '160px' }}>Lectura Actual</th>
            <th className="text-end" style={{ width: '120px' }}>Consumo (kW)</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={5} className="text-center text-muted py-4">
                Sin tiendas activas en el padrón.
              </td>
            </tr>
          ) : rows.map(row => (
            <tr key={row.padronId} className={row.advertencia ? 'table-warning' : ''}>
              <td>{row.puesto}</td>
              <td>{row.socio}</td>
              <td className="text-end">{fmt2(row.anterior)}</td>
              <td className="text-end p-1">
                <div className="d-flex align-items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className={`form-control form-control-sm text-end lectura-input ${row.advertencia ? 'border-warning' : ''}`}
                    value={row.texto}
                    onChange={e => onLecturaChange(row.padronId, e.target.value)}
                    aria-label={`Lectura actual de la tienda ${row.puesto}`}
                  />
                  {row.advertencia && (
                    <span title="La lectura es menor que la anterior" style={{ cursor: 'help' }}>
                      <i className="bi bi-exclamation-triangle-fill text-warning" />
                    </span>
                  )}
                </div>
              </td>
              <td className="text-end">{fmt2(row.consumoPreview)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
