import React from 'react';

function PadronTiendasPaginacion({ page, setPage, totalPages }) {
  return (
    <div className="d-flex justify-content-center align-items-center p-2 border-top">
      <nav>
        <ul className="pagination pagination-sm mb-0">
          <li className={`page-item${page === 1 ? ' disabled' : ''}`}>
            <button className="page-link" onClick={() => setPage(page - 1)} disabled={page === 1}>&laquo;</button>
          </li>
          {Array.from({ length: totalPages }, (_, i) => (
            <li key={i + 1} className={`page-item${page === i + 1 ? ' active' : ''}`}>
              <button className="page-link" onClick={() => setPage(i + 1)}>{i + 1}</button>
            </li>
          ))}
          <li className={`page-item${page === totalPages ? ' disabled' : ''}`}>
            <button className="page-link" onClick={() => setPage(page + 1)} disabled={page === totalPages}>&raquo;</button>
          </li>
        </ul>
      </nav>
      <span className="ms-3 small text-muted">Página {page} de {totalPages}</span>
    </div>
  );
}

export default PadronTiendasPaginacion;
