import React from 'react';
import { MOTIVO_SOLO_CONSULTA } from '../../../../utils/roleUtils';
import { Link } from 'react-router-dom';

/** P-13: la clave de la persona en el Historial (la ficha del inquilino, si no su DNI o su RUC). */
const claveHistorial = (c) => (c.id > 0 ? `I:${c.id}` : c.dni ? `D:${c.dni}` : c.ruc ? `R:${c.ruc}` : null);

function InquilinosTable({ pagedInquilinos, handleOpenEdit, handleDeleteClick, soloConsulta = false }) {
  return (
    <div className="table-responsive">
      <table className="table table-sm table-hover table-bordered align-middle">
        <thead className="table-dark">
          <tr>
            <th>Nombre / Razón Social</th>
            <th>RUC / DNI</th>
            <th className="d-none d-md-table-cell">Representante Legal</th>
            <th className="d-none d-lg-table-cell">Teléfono / Celular</th>
            <th>Situación</th>
            <th>Activo</th>
            <th className="col-acciones" style={{ width: 90 }}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {pagedInquilinos.length === 0 ? (
            <tr>
              <td colSpan={7} className="text-center text-muted py-4">
                No se encontraron inquilinos con los filtros aplicados.
              </td>
            </tr>
          ) : (
            pagedInquilinos.map((c, i) => (
              // Los que vienen del padrón llegan con id 0: la clave no puede ser solo el id.
              <tr key={c.id > 0 ? c.id : `padron-${c.dni || c.ruc || c.nombre}-${i}`}>
                <td className="fw-semibold">
                  {claveHistorial(c)
                    ? <Link to={`/historial?persona=${encodeURIComponent(claveHistorial(c))}`} title="Ver su historial: contratos, cobros, cuotas y memorándums">
                        {c.nombre}<i className="bi bi-clock-history ms-1 small" />
                      </Link>
                    : c.nombre}
                </td>
                <td>
                  {c.ruc && <div><small className="text-muted">RUC: </small>{c.ruc}</div>}
                  {c.dni && <div><small className="text-muted">DNI: </small>{c.dni}</div>}
                  {!c.ruc && !c.dni && <span className="text-muted">—</span>}
                </td>
                <td className="d-none d-md-table-cell">{c.representanteLegal || <span className="text-muted">—</span>}</td>
                <td className="d-none d-lg-table-cell">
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
                  <span className={`badge ${String(c.activo).toUpperCase() !== 'N' ? 'bg-primary' : 'bg-warning text-dark'}`}>
                    {String(c.activo).toUpperCase() !== 'N' ? 'Sí' : 'No'}
                  </span>
                </td>
                <td>
                  {c.id === 0 ? (
                    <span
                      className="badge bg-light text-secondary border"
                      title="Proviene del Padrón. Para editar, usa Mantenimiento → Ver Padrón."
                      style={{ fontSize: '0.7rem', cursor: 'default' }}
                    >
                      <i className="bi bi-link-45deg me-1" />Padrón
                    </span>
                  ) : (
                    <>
                      <button
                        className="btn btn-outline-primary btn-sm me-1"
                        title={soloConsulta ? MOTIVO_SOLO_CONSULTA : 'Editar'}
                        aria-label="Editar"
                        disabled={soloConsulta}
                        onClick={() => handleOpenEdit(c)}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        className="btn btn-outline-danger btn-sm"
                        title={soloConsulta ? MOTIVO_SOLO_CONSULTA : 'Eliminar'}
                        aria-label="Eliminar"
                        disabled={soloConsulta}
                        onClick={() => handleDeleteClick(c)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </>
                  )}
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
