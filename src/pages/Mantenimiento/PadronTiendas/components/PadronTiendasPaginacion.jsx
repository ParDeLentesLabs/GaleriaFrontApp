import React, { useMemo } from 'react';

function PadronTiendasPaginacion({ page, setPage, totalPages }) {
  const pages = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const windowSize = 5;
    const half = Math.floor(windowSize / 2);
    let start = Math.max(2, page - half);
    let end = Math.min(totalPages - 1, page + half);

    if (page <= 3) {
      start = 2;
      end = 6;
    } else if (page >= totalPages - 2) {
      start = totalPages - 5;
      end = totalPages - 1;
    }

    const result = [1];
    if (start > 2) result.push('...');
    for (let i = start; i <= end; i += 1) {
      result.push(i);
    }
    if (end < totalPages - 1) result.push('...');
    result.push(totalPages);
    return result;
  }, [page, totalPages]);

  return (
    <div className="d-flex flex-wrap justify-content-center align-items-center gap-2 p-2 border-top">
      <div className="d-flex align-items-center gap-2">
        <label className="small text-muted" htmlFor="padron-page-input">Ir a</label>
        <input
          id="padron-page-input"
          type="number"
          min="1"
          max={totalPages}
          value={page}
          onChange={(e) => {
            const next = Number(e.target.value);
            if (!Number.isNaN(next)) {
              setPage(Math.min(Math.max(1, next), totalPages));
            }
          }}
          className="form-control form-control-sm"
          style={{ width: '90px' }}
          aria-label="Ir a pagina"
        />
      </div>
      <nav className="overflow-auto">
        <ul className="pagination pagination-sm mb-0">
          <li className={`page-item${page === 1 ? ' disabled' : ''}`}>
            <button className="page-link" onClick={() => setPage(page - 1)} disabled={page === 1}>&laquo;</button>
          </li>
          {pages.map((item, index) => (
            item === '...'
              ? (
                <li key={`gap-${index}`} className="page-item disabled">
                  <span className="page-link">...</span>
                </li>
              )
              : (
                <li key={item} className={`page-item${page === item ? ' active' : ''}`}>
                  <button className="page-link" onClick={() => setPage(item)}>{item}</button>
                </li>
              )
          ))}
          <li className={`page-item${page === totalPages ? ' disabled' : ''}`}>
            <button className="page-link" onClick={() => setPage(page + 1)} disabled={page === totalPages}>&raquo;</button>
          </li>
        </ul>
      </nav>
      <span className="small text-muted">Página {page} de {totalPages}</span>
    </div>
  );
}

export default PadronTiendasPaginacion;
