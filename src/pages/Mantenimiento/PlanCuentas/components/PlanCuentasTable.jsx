import React from 'react';

export default function PlanCuentasTable({
  columns, paginatedRows, handleModificar, handleEliminar, page, setPage, totalPages
}) {
  return (
    <div className="card shadow-sm">
      <div className="card-body p-0">
        <div className="table-responsive plan-cuentas-table-wrapper">
          <table className="table table-hover table-bordered mb-0">
            <thead className="table-light">
              <tr>
                {columns.map((col) => <th key={col.key}>{col.label}</th>)}
                <th className="col-acciones text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {paginatedRows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="text-center py-4">
                    No hay registros para mostrar.
                  </td>
                </tr>
              ) : (
                paginatedRows.flatMap((row, i) => [
                  // C1: encabezado de cada grupo (el primero de la página también, para saber dónde se está).
                  ...(i === 0 || String(paginatedRows[i - 1].grupo ?? '') !== String(row.grupo ?? '')
                    ? [<tr key={`grupo-${row.grupo}-${i}`} className="table-secondary"><td colSpan={columns.length + 1} className="fw-semibold small">{row.grupo || 'Sin grupo'}</td></tr>]
                    : []),
                  <tr key={row.codigo}>
                    {columns.map((col) => <td key={col.key}>{row[col.key]}</td>)}
                    <td className="text-center plan-cuentas-actions-cell">
                      <button
                        className="btn btn-sm btn-warning me-2"
                        title="Editar"
                        aria-label="Editar"
                        onClick={() => handleModificar(row)}
                      >
                        <i className="bi bi-pencil" />
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        title="Eliminar"
                        aria-label="Eliminar"
                        onClick={() => handleEliminar(row)}
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>,
                ])
              )}
            </tbody>
          </table>
        </div>

        <div className="d-flex justify-content-end align-items-center p-2 border-top bg-light">
          <nav aria-label="Paginacion Plan de Cuentas">
            <ul className="pagination pagination-sm mb-0">
              <li className={`page-item${page === 1 ? ' disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage(1)} disabled={page === 1}>«</button>
              </li>
              <li className={`page-item${page === 1 ? ' disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>‹</button>
              </li>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const start = Math.max(1, Math.min(page - 2, totalPages - 4));
                const num = start + i;
                return num <= totalPages ? (
                  <li key={num} className={`page-item${page === num ? ' active' : ''}`}>
                    <button className="page-link" onClick={() => setPage(num)}>{num}</button>
                  </li>
                ) : null;
              })}
              <li className={`page-item${page === totalPages ? ' disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>›</button>
              </li>
              <li className={`page-item${page === totalPages ? ' disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage(totalPages)} disabled={page === totalPages}>»</button>
              </li>
            </ul>
          </nav>
          <span className="ms-3 small text-muted">Página {page} de {totalPages}</span>
        </div>
      </div>
    </div>
  );
}
