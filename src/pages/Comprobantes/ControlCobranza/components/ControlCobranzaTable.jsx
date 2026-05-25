import React from 'react';
import { formatNumber } from '../../shared';

export default function ControlCobranzaTable({ rows, buscado, error }) {
  if (!buscado) {
    return (
      <div className="bg-white p-4 rounded shadow-sm border border-light text-center text-muted">
        <i className="bi bi-search fs-2 d-block mb-2" />
        Use los filtros y presione <strong>Buscar</strong> para ver el historial de cobranzas.
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger">
        <i className="bi bi-exclamation-triangle me-2" />{error}
      </div>
    );
  }

  return (
    <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
      <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
        <h6 className="fw-bold text-primary mb-0">RESULTADOS</h6>
        <span className="badge bg-secondary">{rows.length} registro{rows.length !== 1 ? 's' : ''}</span>
      </div>
      <div className="table-responsive">
        <table className="table table-bordered table-hover table-sm align-middle mb-0">
          <thead className="table-primary">
            <tr>
              <th className="text-center">#ID</th>
              <th>Fecha</th>
              <th>Recibo</th>
              <th>Tienda</th>
              <th>Piso</th>
              <th>Inquilino</th>
              <th>DNI</th>
              <th>Grupo</th>
              <th>Concepto</th>
              <th className="text-end">Monto</th>
              <th className="text-center">Moneda</th>
              <th>Usuario</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan="12" className="text-center py-4 text-muted">
                  No se encontraron cobranzas para los filtros seleccionados.
                </td>
              </tr>
            ) : rows.map((r) => (
              <tr key={r.movimientoId}>
                <td className="text-center text-muted small">{r.movimientoId}</td>
                <td className="text-nowrap">
                  {r.fecha ? new Date(r.fecha).toLocaleDateString('es-PE') : '-'}
                </td>
                <td className="fw-semibold text-nowrap">{r.recibo || '-'}</td>
                <td className="fw-semibold text-primary">{r.tienda || '-'}</td>
                <td>{r.piso || '-'}</td>
                <td>{r.inquilino || '-'}</td>
                <td className="text-nowrap">{r.dni || '-'}</td>
                <td className="text-center">
                  <span className={`badge ${
                    r.grupo?.toUpperCase() === 'ALQUILER'
                      ? 'bg-info text-dark'
                      : r.grupo?.toUpperCase() === 'MANTENIMIENTO'
                        ? 'bg-warning text-dark'
                        : 'bg-secondary'
                  }`}>
                    {r.grupo || '-'}
                  </span>
                </td>
                <td className="small">{r.concepto || '-'}</td>
                <td className="text-end fw-bold text-nowrap">{formatNumber(r.monto)}</td>
                <td className="text-center">
                  <span className={`badge ${r.moneda?.trim().toUpperCase() === 'DOLARES' ? 'bg-success' : 'bg-primary'}`}>
                    {r.moneda || '-'}
                  </span>
                </td>
                <td className="text-muted small">{r.usuario || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

