import React, { useMemo, useState } from 'react';
import { formatDate } from '../utils';

const PAGE_SIZE_AUDIT = 20;

export default function AuditoriaTab({ refreshAuditoria, auditoria, usuarios }) {
  const [filtroAccion, setFiltroAccion] = useState('');
  const [page, setPage] = useState(1);

  const usuarioMap = useMemo(() => {
    if (!Array.isArray(usuarios)) return {};
    return Object.fromEntries(usuarios.map((u) => [u.usuarioId, u.email || `#${u.usuarioId}`]));
  }, [usuarios]);

  const accionesUnicas = useMemo(() => {
    const set = new Set((auditoria || []).map((r) => r.accion).filter(Boolean));
    return [...set].sort();
  }, [auditoria]);

  const filasFiltradas = useMemo(
    () => filtroAccion ? (auditoria || []).filter((r) => r.accion === filtroAccion) : (auditoria || []),
    [auditoria, filtroAccion]
  );

  const totalPages = Math.max(1, Math.ceil(filasFiltradas.length / PAGE_SIZE_AUDIT));
  const safePage = Math.min(page, totalPages);
  const filasPagina = filasFiltradas.slice((safePage - 1) * PAGE_SIZE_AUDIT, safePage * PAGE_SIZE_AUDIT);

  const handleFiltroChange = (valor) => {
    setFiltroAccion(valor);
    setPage(1);
  };

  return (
    <div className="tab-content-accesos">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div className="d-flex gap-2 align-items-center">
          <select
            className="form-select form-select-sm"
            style={{ width: 'auto', minWidth: 180 }}
            value={filtroAccion}
            onChange={(e) => handleFiltroChange(e.target.value)}
          >
            <option value="">Todas las acciones</option>
            {accionesUnicas.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
          {filtroAccion && (
            <button className="btn btn-outline-secondary btn-sm" onClick={() => handleFiltroChange('')}>
              <i className="bi bi-x-circle me-1" />Limpiar
            </button>
          )}
          <span className="small text-muted">{filasFiltradas.length} registro(s)</span>
        </div>
        <button className="btn btn-outline-secondary btn-sm" onClick={refreshAuditoria}>
          <i className="bi bi-arrow-clockwise" /> Refrescar
        </button>
      </div>

      <div className="table-responsive accesos-table-responsive">
        <table className="table table-striped table-hover accesos-table">
          <thead className="table-dark">
            <tr>
              <th>Fecha</th>
              <th>Actor</th>
              <th>Acción</th>
              <th>Entidad</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {filasPagina.map((row) => (
              <tr key={row.auditoriaSeguridadId}>
                <td className="text-nowrap">{formatDate(row.fechaUtc)}</td>
                <td>
                  <span title={`ID: ${row.actorUsuarioId}`}>
                    {row.actorUsuarioId ? (usuarioMap[row.actorUsuarioId] || `#${row.actorUsuarioId}`) : '-'}
                  </span>
                </td>
                <td><span className="badge bg-secondary">{row.accion}</span></td>
                <td>{`${row.entidad}${row.entidadId ? ` (${row.entidadId})` : ''}`}</td>
                <td className="text-muted small">{row.detalle || '-'}</td>
              </tr>
            ))}
            {filasPagina.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-muted py-4">
                  <i className="bi bi-inbox me-2" />Sin registros{filtroAccion ? ` para la acción "${filtroAccion}"` : ''}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="d-flex justify-content-end align-items-center mt-3">
        <nav aria-label="Paginación auditoría">
          <ul className="pagination pagination-sm mb-0">
            <li className={`page-item${safePage === 1 ? ' disabled' : ''}`}>
              <button className="page-link" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={safePage === 1}>&laquo;</button>
            </li>
            {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => {
              const start = Math.max(1, safePage - 4);
              const num = start + i;
              if (num > totalPages) return null;
              return (
                <li key={num} className={`page-item${safePage === num ? ' active' : ''}`}>
                  <button className="page-link" onClick={() => setPage(num)}>{num}</button>
                </li>
              );
            })}
            <li className={`page-item${safePage === totalPages ? ' disabled' : ''}`}>
              <button className="page-link" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={safePage === totalPages}>&raquo;</button>
            </li>
          </ul>
        </nav>
        <span className="ms-3 small text-muted">Página {safePage} de {totalPages}</span>
      </div>
    </div>
  );
}
