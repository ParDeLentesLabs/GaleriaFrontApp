import React, { useState, useEffect } from 'react';
import { SectionSpinner } from '../../../../components/Spinner';
import { MOTIVO_SOLO_CONSULTA } from '../../../../utils/roleUtils';

const PAGE_SIZE = 50;

// A FUTURO en amarillo, como en Contratos: no es una tienda libre.
const claseSituacion = (situacion) => (
  situacion === 'ACTUAL' ? 'bg-success'
    : situacion === 'FUTURO' ? 'bg-warning text-dark'
      : 'bg-secondary'
);

export default function TiendasTable({
  locales, loading, selectedPisoId, busqueda, handleOpenEdit, handleDeleteClick, pisoNombre,
  soloConsulta = false,
}) {
  const [page, setPage] = useState(1);

  // Resetear a página 1 cuando cambia el resultado filtrado
  useEffect(() => {
    setPage(1);
  }, [locales.length, busqueda, selectedPisoId]);

  if (loading) {
    return <SectionSpinner />;
  }

  const totalPages = Math.max(1, Math.ceil(locales.length / PAGE_SIZE));
  const safePage   = Math.min(page, totalPages);
  const start      = (safePage - 1) * PAGE_SIZE;
  const pageItems  = locales.slice(start, start + PAGE_SIZE);

  return (
    <div>
      <div className="table-responsive">
        <table className="table table-sm table-hover table-bordered align-middle">
          <thead className="table-dark">
            <tr>
              <th>Número de tienda</th>
              <th>Nombre</th>
              <th>Piso</th>
              <th>Metraje</th>
              <th>Pago Mensual</th>
              <th>Moneda</th>
              <th>Situación</th>
              <th>Activo</th>
              <th className="col-acciones" style={{ width: 100 }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center text-muted py-4">
                  {busqueda
                    ? `Sin resultados para "${busqueda}".`
                    : selectedPisoId
                      ? 'No hay locales registrados en este piso.'
                      : 'No hay locales registrados para esta galería.'}
                </td>
              </tr>
            ) : (
              pageItems.map((local) => (
                <tr key={local.tiendaId}>
                  <td className="fw-semibold">{local.codigo}</td>
                  <td>{local.nombre || <span className="text-muted">—</span>}</td>
                  <td>{local.pisoId ? pisoNombre(local.pisoId) : (local.pisoTexto || <span className="text-muted">—</span>)}</td>
                  <td>{local.metraje != null ? `${local.metraje} m²` : '—'}</td>
                  <td>{local.pagoMensual != null ? local.pagoMensual.toLocaleString('es-PE', { minimumFractionDigits: 2 }) : '—'}</td>
                  <td>{local.moneda || '—'}</td>
                  <td>
                    <span className={`badge ${claseSituacion(local.situacion)}`}>
                      {local.situacion || '—'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${local.activo === 'S' ? 'bg-primary' : 'bg-warning text-dark'}`}>
                      {local.activo === 'S' ? 'Sí' : 'No'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-outline-primary btn-sm me-1"
                      title={soloConsulta ? MOTIVO_SOLO_CONSULTA : 'Editar'}
                      aria-label="Editar"
                      disabled={soloConsulta}
                      onClick={() => handleOpenEdit(local)}
                    >
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button
                      className="btn btn-outline-danger btn-sm"
                      title={soloConsulta ? MOTIVO_SOLO_CONSULTA : 'Eliminar'}
                      aria-label="Eliminar"
                      disabled={soloConsulta}
                      onClick={() => handleDeleteClick(local)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pie: contador + paginador */}
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mt-1">
        <small className="text-muted">
          {locales.length === 0
            ? 'Sin resultados'
            : `${start + 1}–${Math.min(start + PAGE_SIZE, locales.length)} de ${locales.length} local(es)`}
          {busqueda && <span className="ms-1">— filtrando por "{busqueda}"</span>}
        </small>

        {totalPages > 1 && (
          <nav aria-label="Paginación locales">
            <ul className="pagination pagination-sm mb-0">
              <li className={`page-item ${safePage === 1 ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage(1)} title="Primera">«</button>
              </li>
              <li className={`page-item ${safePage === 1 ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage(p => Math.max(1, p - 1))}>‹</button>
              </li>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(p => p === 1 || p === totalPages || Math.abs(p - safePage) <= 2)
                .reduce((acc, p, idx, arr) => {
                  if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, i) =>
                  p === '...'
                    ? <li key={`e${i}`} className="page-item disabled"><span className="page-link">…</span></li>
                    : <li key={p} className={`page-item ${p === safePage ? 'active' : ''}`}>
                        <button className="page-link" onClick={() => setPage(p)}>{p}</button>
                      </li>
                )}

              <li className={`page-item ${safePage === totalPages ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage(p => Math.min(totalPages, p + 1))}>›</button>
              </li>
              <li className={`page-item ${safePage === totalPages ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage(totalPages)} title="Última">»</button>
              </li>
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
}
