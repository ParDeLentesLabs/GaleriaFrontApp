import React from 'react';

function InquilinosPagination({
  currentPage,
  pageSize,
  totalPages,
  filteredInquilinosLength,
  setPage
}) {
  if (filteredInquilinosLength === 0) {
    return <small className="pagination-info">Sin resultados.</small>;
  }

  const from = (currentPage - 1) * pageSize + 1;
  const to = Math.min(currentPage * pageSize, filteredInquilinosLength);

  return (
    <div className="d-flex align-items-center justify-content-between mt-2">
      <small className="pagination-info">
        Mostrando {from}–{to} de {filteredInquilinosLength} inquilino(s)
      </small>
      {totalPages > 1 && (
        <nav>
          <ul className="pagination pagination-sm mb-0">
            <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
              <button className="page-link" onClick={() => setPage((p) => Math.max(1, p - 1))}>‹</button>
            </li>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
              const p = currentPage <= 4 ? i + 1 : currentPage - 3 + i;
              if (p < 1 || p > totalPages) return null;
              return (
                <li key={p} className={`page-item ${p === currentPage ? 'active' : ''}`}>
                  <button className="page-link" onClick={() => setPage(p)}>{p}</button>
                </li>
              );
            })}
            <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
              <button className="page-link" onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>›</button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}

export default InquilinosPagination;
