import React from 'react';

export default function LecturaLuzTable({ data }) {
  return (
    <div className="table-responsive mb-3">
      <table className="table table-bordered lectura-luz-table mb-0">
        <thead className="table-light">
          <tr>
            <th style={{ width: '120px' }}>Puesto</th>
            <th>Nombre y Apellido</th>
            <th className="text-end" style={{ width: '150px' }}>Lectura Anterior</th>
            <th className="text-end" style={{ width: '150px' }}>Lectura Actual</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={row.puesto + '-' + idx}>
              <td>{row.puesto}</td>
              <td>{row.nombreApellido}</td>
              <td className="text-end">{Number(row.lecturaAnterior || 0).toFixed(2)}</td>
              <td className="text-end">{Number(row.lecturaActual || 0).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
