import React from 'react';

function InquilinosTable({ pagedInquilinos, handleOpenEdit, handleDeleteClick }) {
  return (
    <div className="table-responsive">
      <table className="table table-sm table-hover table-bordered align-middle">
        <thead className="table-dark">
          <tr>
            <th>Nombre / Razón Social</th>
            <th>RUC / DNI</th>
            <th>Representante Legal</th>
            <th>Teléfono / Celular</th>
            <th>Situación</th>
            <th style={{ width: 90 }}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {pagedInquilinos.length === 0 ? (
            <tr>
              <td colSpan={6} className="text-center text-muted py-4">
                No se encontraron inquilinos con los filtros aplicados.
              </td>
            </tr>
          ) : (
            pagedInquilinos.map((c) => (
              <tr key={c.id}>
                <td className="fw-semibold">{c.nombre}</td>
                <td>
                  {c.ruc && <div><small className="text-muted">RUC: </small>{c.ruc}</div>}
                  {c.dni && <div><small className="text-muted">DNI: </small>{c.dni}</div>}
                  {!c.ruc && !c.dni && <span className="text-muted">—</span>}
                </td>
                <td>{c.representanteLegal || <span className="text-muted">—</span>}</td>
                <td>
                  {c.telefono && <div><small className="text-muted">Tel: </small>{c.telefono}</div>}
                  {c.celular && <div><small className="text-muted">Cel: </small>{c.celular}</div>}
                  {!c.telefono && !c.celular && <span className="text-muted">—</span>}
                </td>
                <td>
                  <span className={`badge ${c.situacion === 'ACTUAL' ? 'bg-success' : 'bg-secondary'}`}>
                    {c.situacion || '—'}
                  </span>
                </td>
                <td>
                  <button
                    className="btn btn-outline-primary btn-sm me-1"
                    title="Editar"
                    onClick={() => handleOpenEdit(c)}
                  >
                    <i className="bi bi-pencil"></i>
                  </button>
                  <button
                    className="btn btn-outline-danger btn-sm"
                    title="Eliminar"
                    onClick={() => handleDeleteClick(c)}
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
  );
}

export default InquilinosTable;
