import React from 'react';
import { SectionSpinner } from '../../../../components/Spinner';

export default function TiendasTable({
  locales, loading, selectedPisoId, busqueda, handleOpenEdit, handleDeleteClick, pisoNombre
}) {
  if (loading) {
    return <SectionSpinner />;
  }

  return (
    <div className="table-responsive">
      <table className="table table-sm table-hover table-bordered align-middle">
        <thead className="table-dark">
          <tr>
            <th>Código</th>
            <th>Nombre</th>
            <th>Piso</th>
            <th>Metraje</th>
            <th>Pago Mensual</th>
            <th>Moneda</th>
            <th>Situación</th>
            <th>Activo</th>
            <th style={{ width: 100 }}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {locales.length === 0 ? (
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
            locales.map((local) => (
              <tr key={local.tiendaId}>
                <td className="fw-semibold">{local.codigo}</td>
                <td>{local.nombre || <span className="text-muted">—</span>}</td>
                <td>{local.pisoId ? pisoNombre(local.pisoId) : (local.pisoTexto || <span className="text-muted">—</span>)}</td>
                <td>{local.metraje != null ? `${local.metraje} m²` : '—'}</td>
                <td>{local.pagoMensual != null ? local.pagoMensual.toLocaleString('es-PE', { minimumFractionDigits: 2 }) : '—'}</td>
                <td>{local.moneda || '—'}</td>
                <td>
                  <span className={`badge ${local.situacion === 'ACTUAL' ? 'bg-success' : 'bg-secondary'}`}>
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
                    title="Editar"
                    aria-label="Editar"
                    onClick={() => handleOpenEdit(local)}
                  >
                    <i className="bi bi-pencil"></i>
                  </button>
                  <button
                    className="btn btn-outline-danger btn-sm"
                    title="Eliminar"
                    aria-label="Eliminar"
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
      <small className="pagination-info">
        {locales.length} local(es) encontrado(s)
        {busqueda && <span className="ms-1">— filtrando por "{busqueda}"</span>}
      </small>
    </div>
  );
}