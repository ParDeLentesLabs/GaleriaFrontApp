import React from 'react';

const fmt2 = (n) => (n != null && n !== '' ? Number(n).toFixed(2) : '—');

export default function LecturaLuzTable({ rows, lecturas, onLecturaChange }) {
  return (
    <div className="table-responsive mb-3">
      <table className="table table-bordered lectura-luz-table mb-0">
        <thead className="table-light">
          <tr>
            <th style={{ width: '100px' }}>Puesto</th>
            <th>Nombre y Apellido</th>
            <th className="text-end" style={{ width: '130px' }}>Lect. Anterior</th>
            <th className="text-end" style={{ width: '150px' }}>Nueva Lectura</th>
            <th className="text-end" style={{ width: '110px' }}>Consumo</th>
            <th className="text-end" style={{ width: '110px' }}>Importe Luz</th>
            <th style={{ width: '90px' }}>Marca</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={7} className="text-center text-muted py-4">
                Sin registros activos.
              </td>
            </tr>
          ) : rows.map((row, idx) => (
            <tr key={row.puesto + '-' + idx}>
              <td>{row.puesto}</td>
              <td>{row.nombreApellido}</td>
              <td className="text-end">{fmt2(row.lecturaAnterior)}</td>
              <td className="text-end p-1">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="form-control form-control-sm text-end lectura-input"
                  value={lecturas[row.puesto] ?? ''}
                  onChange={e => onLecturaChange(row.puesto, e.target.value)}
                />
              </td>
              <td className="text-end">{fmt2(row.consumoPreview)}</td>
              <td className="text-end">{fmt2(row.luzPreview)}</td>
              <td className="text-muted" style={{ fontSize: '0.8rem' }}>{row.marcaLuz || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
