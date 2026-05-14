import React from 'react';
import { formatDate } from '../utils';

export default function AuditoriaTab({
  refreshAuditoria, auditoriaPaginada, auditoriaPage,
  setAuditoriaPage, auditoriaTotalPages
}) {
  return (
    <div className="tab-content-accesos">
      <div className="d-flex justify-content-end mb-3">
        <button className="btn btn-outline-secondary btn-sm" onClick={refreshAuditoria}>
          <i className="bi bi-arrow-clockwise"></i> Refrescar
        </button>
      </div>

      <div className="table-responsive accesos-table-responsive">
        <table className="table table-striped table-hover accesos-table">
          <thead className="table-dark">
            <tr>
              <th>Fecha UTC</th>
              <th>Actor</th>
              <th>Acción</th>
              <th>Entidad</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {auditoriaPaginada.map((row) => (
              <tr key={row.auditoriaSeguridadId}>
                <td>{formatDate(row.fechaUtc)}</td>
                <td>{row.actorUsuarioId ?? '-'}</td>
                <td>{row.accion}</td>
                <td>{`${row.entidad}${row.entidadId ? ` (${row.entidadId})` : ''}`}</td>
                <td>{row.detalle || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="d-flex justify-content-end align-items-center mt-3">
        <nav aria-label="Paginacion Auditoria">
          <ul className="pagination pagination-sm mb-0">
            <li className={`page-item${auditoriaPage === 1 ? ' disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setAuditoriaPage((prev) => Math.max(1, prev - 1))}
                disabled={auditoriaPage === 1}
              >
                &laquo;
              </button>
            </li>
            {Array.from({ length: auditoriaTotalPages }, (_, i) => i + 1).map((num) => (
              <li key={num} className={`page-item${auditoriaPage === num ? ' active' : ''}`}>
                <button className="page-link" onClick={() => setAuditoriaPage(num)}>{num}</button>
              </li>
            ))}
            <li className={`page-item${auditoriaPage === auditoriaTotalPages ? ' disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setAuditoriaPage((prev) => Math.min(auditoriaTotalPages, prev + 1))}
                disabled={auditoriaPage === auditoriaTotalPages}
              >
                &raquo;
              </button>
            </li>
          </ul>
        </nav>
        <span className="ms-3 small text-muted">Página {auditoriaPage} de {auditoriaTotalPages}</span>
      </div>
    </div>
  );
}