import React from 'react';
import { formatNumber } from '../../shared';

function Paginacion({ pagina, totalPaginas, totalRows, pageSize, setPagina }) {
  if (totalPaginas <= 1) return null;

  const desde = (pagina - 1) * pageSize + 1;
  const hasta = Math.min(pagina * pageSize, totalRows);

  // Genera rango de páginas visibles (máx 5, con elipsis)
  const genPaginas = () => {
    if (totalPaginas <= 7) return Array.from({ length: totalPaginas }, (_, i) => i + 1);
    const pages = [];
    if (pagina <= 4) {
      pages.push(1, 2, 3, 4, 5, '...', totalPaginas);
    } else if (pagina >= totalPaginas - 3) {
      pages.push(1, '...', totalPaginas - 4, totalPaginas - 3, totalPaginas - 2, totalPaginas - 1, totalPaginas);
    } else {
      pages.push(1, '...', pagina - 1, pagina, pagina + 1, '...', totalPaginas);
    }
    return pages;
  };

  return (
    <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
      <span className="text-muted small">
        Mostrando {desde}–{hasta} de <strong>{totalRows}</strong> registros
      </span>
      <nav>
        <ul className="pagination pagination-sm mb-0">
          <li className={`page-item ${pagina === 1 ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => setPagina(pagina - 1)}>‹</button>
          </li>
          {genPaginas().map((p, i) =>
            p === '...'
              ? <li key={`e${i}`} className="page-item disabled"><span className="page-link">…</span></li>
              : <li key={p} className={`page-item ${p === pagina ? 'active' : ''}`}>
                  <button className="page-link" onClick={() => setPagina(p)}>{p}</button>
                </li>
          )}
          <li className={`page-item ${pagina === totalPaginas ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => setPagina(pagina + 1)}>›</button>
          </li>
        </ul>
      </nav>
    </div>
  );
}

export default function ControlCobranzaTable({ rowsPagina, totalRows, buscado, error, pagina, setPagina, totalPaginas, pageSize }) {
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
        <span className="badge bg-secondary">{totalRows} registro{totalRows !== 1 ? 's' : ''}</span>
      </div>
      <div className="table-responsive">
        <table className="table table-bordered table-hover table-sm align-middle mb-0">
          <thead className="table-primary">
            <tr>
              <th>Fecha</th>
              <th>Recibo</th>
              <th>Tienda</th>
              <th className="text-center">Reg</th>
              <th>Piso</th>
              <th>Inquilino</th>
              <th>DNI</th>
              <th>Grupo</th>
              <th>Concepto</th>
              <th className="text-end">Monto</th>
              <th className="text-center">Moneda</th>
              <th className="text-center">Estado</th>
              <th>Usuario</th>
            </tr>
          </thead>
          <tbody>
            {totalRows === 0 ? (
              <tr>
                <td colSpan="13" className="text-center py-4 text-muted">
                  No se encontraron cobranzas para los filtros seleccionados.
                </td>
              </tr>
            ) : rowsPagina.map((r) => (
              <tr key={r.movimientoId}>
                <td className="text-nowrap">
                  {r.fecha ? new Date(r.fecha).toLocaleDateString('es-PE') : '-'}
                </td>
                <td className="fw-semibold text-nowrap">{r.recibo || '-'}</td>
                <td className="fw-semibold text-primary">{r.tienda || '-'}</td>
                <td className="text-center text-muted">{r.reg ?? '-'}</td>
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
                <td className="text-center">
                  <span className={`badge ${r.estado ? 'bg-success' : 'bg-danger'}`}>
                    {r.estado ? 'Pagado' : 'Anulado'}
                  </span>
                </td>
                <td className="text-muted small">{r.usuario || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Paginacion
        pagina={pagina}
        totalPaginas={totalPaginas}
        totalRows={totalRows}
        pageSize={pageSize}
        setPagina={setPagina}
      />
    </div>
  );
}
