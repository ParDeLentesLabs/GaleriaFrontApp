import React from 'react';
import { MOTIVO_SOLO_CONSULTA, MOTIVO_SOLO_ADMINISTRACION } from '../../../../utils/roleUtils';

/** «2026-09-10T00:00:00» → «10/09/2026», sin pasar por Date (que la correría un día por la zona horaria). */
const fechaCorta = (iso) => {
  const [a, m, d] = String(iso).slice(0, 10).split('-');
  return d ? `${d}/${m}/${a}` : String(iso);
};

function ClientesTable({
  pagedClientes,
  pisos,
  handleOpenEdit,
  handleDeleteClick,
  soloConsulta = false,
  puedeAnular = false,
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
            <th className="col-acciones" style={{ width: 90 }}>Acciones</th>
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
                      {c.fechaInicio ? fechaCorta(c.fechaInicio) : '?'} →{' '}
                      {c.fechaFin ? fechaCorta(c.fechaFin) : '?'}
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
                    title={soloConsulta ? MOTIVO_SOLO_CONSULTA : 'Editar'}
                    aria-label="Editar"
                    disabled={soloConsulta}
                    onClick={() => handleOpenEdit(c)}
                  >
                    <i className="bi bi-pencil"></i>
                  </button>
                  <button
                    className="btn btn-outline-danger btn-sm"
                    title={soloConsulta ? MOTIVO_SOLO_CONSULTA : puedeAnular ? 'Anular contrato' : MOTIVO_SOLO_ADMINISTRACION}
                    aria-label="Anular contrato"
                    disabled={soloConsulta || !puedeAnular}
                    onClick={() => handleDeleteClick(c)}
                  >
                    <i className="bi bi-file-earmark-x"></i>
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
