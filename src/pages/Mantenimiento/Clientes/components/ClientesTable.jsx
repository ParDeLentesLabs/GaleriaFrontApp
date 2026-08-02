import React from 'react';

function ClientesTable({
  pagedClientes,
  pisos,
  handleOpenEdit,
  handleDeleteClick
}) {
  const pisoNombre = (pisoId) => {
    const p = pisos.find((x) => (x.pisoId ?? x.id) === pisoId);
    return p ? p.nombre : `Piso ${pisoId}`;
  };

  return (
    <div className="table-responsive">
      <table className="table table-sm table-hover table-bordered align-middle">
        <thead className="table-dark">
          <tr>
            <th>Tienda</th>
            <th>Nombre / Razón Social</th>
            <th>RUC / DNI</th>
            <th>Piso</th>
            <th>Contrato</th>
            <th>Moneda</th>
            <th>Situación</th>
            <th style={{ width: 90 }}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {pagedClientes.length === 0 ? (
            <tr>
              <td colSpan={8} className="text-center text-muted py-4">
                No se encontraron clientes con los filtros aplicados.
              </td>
            </tr>
          ) : (
            pagedClientes.map((c) => (
              <tr key={c.id}>
                <td className="fw-semibold">{c.puesto}</td>
                <td>{c.nombre}</td>
                <td>
                  {c.ruc && <div><small className="text-muted">RUC: </small>{c.ruc}</div>}
                  {c.dni && <div><small className="text-muted">DNI: </small>{c.dni}</div>}
                  {!c.ruc && !c.dni && <span className="text-muted">—</span>}
                </td>
                <td>
                  {c.pisoId ? pisoNombre(c.pisoId) : (c.pisoTexto || c.piso || <span className="text-muted">—</span>)}
                </td>
                <td>
                  {c.fechaInicio || c.fechaFin ? (
                    <small>
                      {c.fechaInicio ? c.fechaInicio.substring(0, 10) : '?'} →{' '}
                      {c.fechaFin ? c.fechaFin.substring(0, 10) : '?'}
                    </small>
                  ) : <span className="text-muted">—</span>}
                </td>
                <td>{c.moneda || '—'}</td>
                <td>
                  <span className={`badge ${c.situacion === 'ACTUAL' ? 'bg-success' : 'bg-secondary'}`}>
                    {c.situacion || '—'}
                  </span>
                </td>
                <td>
                  <button
                    className="btn btn-outline-primary btn-sm me-1"
                    title="Editar"
                    aria-label="Editar"
                    onClick={() => handleOpenEdit(c)}
                  >
                    <i className="bi bi-pencil"></i>
                  </button>
                  <button
                    className="btn btn-outline-danger btn-sm"
                    title="Eliminar"
                    aria-label="Eliminar"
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

export default ClientesTable;
