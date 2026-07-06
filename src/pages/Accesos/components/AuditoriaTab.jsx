import React, { useMemo, useState } from 'react';
import { formatDate } from '../utils';

export default function AuditoriaTab({
  refreshAuditoria, auditoriaPaginada, auditoriaPage,
  setAuditoriaPage, auditoriaTotalPages, usuarios
}) {
  const [filtroAccion, setFiltroAccion] = useState('');

  const usuarioMap = useMemo(() => {
    if (!Array.isArray(usuarios)) return {};
    return Object.fromEntries(usuarios.map((u) => [u.usuarioId, u.email || `#${u.usuarioId}`]));
  }, [usuarios]);

  const accionesUnicas = useMemo(() => {
    const set = new Set(auditoriaPaginada.map((r) => r.accion).filter(Boolean));
    return [...set].sort();
  }, [auditoriaPaginada]);

  const filasFiltradas = filtroAccion
    ? auditoriaPaginada.filter((r) => r.accion === filtroAccion)
    : auditoriaPaginada;

  return (
    <div className="tab-content-accesos">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div className="d-flex gap-2 align-items-center">
          <select
            className="form-select form-select-sm"
            style={{ width: 'auto', minWidth: 180 }}
            value={filtroAccion}
            onChange={(e) => setFiltroAccion(e.target.value)}
          >
            <option value="">Todas las acciones</option>
            {accionesUnicas.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
          {filtroAccion && (
            <button className="btn btn-outline-secondary btn-sm" onClick={() => setFiltroAccion('')}>
              <i className="bi bi-x-circle me-1"></i>Limpiar
            </button>
          )}
        </div>
        <button className="btn btn-outline-secondary btn-sm" onClick={refreshAuditoria}>
          <i className="bi bi-arrow-clockwise"></i> Refrescar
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
            {filasFiltradas.map((row) => (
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
            {filasFiltradas.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-muted py-4">Sin registros</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="d-flex justify-content-end align-items-center mt-3">
        <nav aria-label="Paginacion Auditoria">
          <ul className="pagination pagination-sm mb-0">
            <li className={`page-item${auditoriaPage === 1 ? ' disabled' : ''}`}>
              <button className="page-link" onClick={() => setAuditoriaPage((prev) => Math.max(1, prev - 1))} disabled={auditoriaPage === 1}>&laquo;</button>
            </li>
            {Array.from({ length: auditoriaTotalPages }, (_, i) => i + 1).map((num) => (
              <li key={num} className={`page-item${auditoriaPage === num ? ' active' : ''}`}>
                <button className="page-link" onClick={() => setAuditoriaPage(num)}>{num}</button>
              </li>
            ))}
            <li className={`page-item${auditoriaPage === auditoriaTotalPages ? ' disabled' : ''}`}>
              <button className="page-link" onClick={() => setAuditoriaPage((prev) => Math.min(auditoriaTotalPages, prev + 1))} disabled={auditoriaPage === auditoriaTotalPages}>&raquo;</button>
            </li>
          </ul>
        </nav>
        <span className="ms-3 small text-muted">Página {auditoriaPage} de {auditoriaTotalPages}</span>
      </div>
    </div>
  );
}
