import React from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';

export default function EliminarRecibosForm({
  reciboDesde, setReciboDesde,
  reciboHasta, setReciboHasta,
  filas,
  seleccionados,
  buscando,
  eliminando,
  confirmar,
  error,
  handleBuscar,
  toggleFila,
  toggleTodos,
  handleEliminar,
  handleConfirmar,
  handleCancelarConfirmar,
  handleSalir,
}) {
  const todosSeleccionados = filas.length > 0 && seleccionados.size === filas.length;

  return (
    <>
      {/* Formulario de búsqueda */}
      <div className="row g-3 mb-3">
        <div className="col-md-3">
          <label className="form-label fw-semibold">N° Recibo Inicial</label>
          <input
            type="text"
            className="form-control"
            value={reciboDesde}
            onChange={(e) => setReciboDesde(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleBuscar()}
            placeholder="Ej: 1000"
          />
        </div>
        <div className="col-md-3">
          <label className="form-label fw-semibold">N° Recibo Final</label>
          <input
            type="text"
            className="form-control"
            value={reciboHasta}
            onChange={(e) => setReciboHasta(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleBuscar()}
            placeholder="Ej: 1200"
          />
        </div>
        <div className="col-md-3 d-flex align-items-end">
          <button
            className="btn btn-primary px-4"
            onClick={handleBuscar}
            disabled={buscando || eliminando}
          >
            {buscando
              ? <><ButtonSpinner />Buscando...</>
              : <><i className="bi bi-search me-1" />Buscar</>
            }
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="alert alert-danger py-2 mb-3">{error}</div>
      )}

      {/* Tabla de resultados */}
      {filas.length > 0 && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="text-muted small">
              {filas.length} registro(s) encontrado(s) — {seleccionados.size} seleccionado(s)
            </span>
            <div className="d-flex gap-2">
              <button
                className="btn btn-danger px-4"
                onClick={handleEliminar}
                disabled={eliminando || seleccionados.size === 0}
              >
                {eliminando
                  ? <><ButtonSpinner />Eliminando...</>
                  : <><i className="bi bi-trash3 me-1" />Eliminar seleccionados ({seleccionados.size})</>
                }
              </button>
              <button className="btn btn-outline-dark px-4" onClick={handleSalir}>
                <i className="bi bi-box-arrow-left me-1" />Salir
              </button>
            </div>
          </div>

          <div className="table-responsive" style={{ maxHeight: '420px', overflowY: 'auto' }}>
            <table className="table table-sm table-hover table-bordered align-middle mb-0">
              <thead className="table-dark sticky-top">
                <tr>
                  <th className="text-center" style={{ width: '40px' }}>
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={todosSeleccionados}
                      onChange={toggleTodos}
                    />
                  </th>
                  <th>Recibo</th>
                  <th>Puesto</th>
                  <th>Nombre</th>
                  <th>Grupo</th>
                  <th>Concepto</th>
                  <th>Mes</th>
                  <th>Año</th>
                  <th className="text-end">Monto</th>
                  <th>Moneda</th>
                </tr>
              </thead>
              <tbody>
                {filas.map((f) => (
                  <tr
                    key={f.id}
                    className={seleccionados.has(f.id) ? 'table-danger' : ''}
                    style={{ cursor: 'pointer' }}
                    onClick={() => toggleFila(f.id)}
                  >
                    <td className="text-center" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={seleccionados.has(f.id)}
                        onChange={() => toggleFila(f.id)}
                      />
                    </td>
                    <td>{f.recibo}</td>
                    <td>{f.puesto}</td>
                    <td>{f.nombre ?? '—'}</td>
                    <td>{f.grupo ?? '—'}</td>
                    <td>
                      {/* Se elige aqui que borrar: con solo el codigo de cuenta (VA002)
                          no habia forma de saber que era cada fila. */}
                      <div>{f.concepto ?? '—'}</div>
                      {f.cConcepto && (
                        <div className="text-muted" style={{ fontSize: '0.72rem' }}>{f.cConcepto}</div>
                      )}
                    </td>
                    <td>{f.mes ?? '—'}</td>
                    <td>{f.anno ?? '—'}</td>
                    <td className="text-end">{f.montoD?.toFixed(2) ?? '0.00'}</td>
                    <td>{f.moneda ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Botón salir cuando no hay resultados */}
      {filas.length === 0 && (
        <div className="mt-3">
          <button className="btn btn-outline-dark px-4" onClick={handleSalir}>
            <i className="bi bi-box-arrow-left me-1" />Salir
          </button>
        </div>
      )}

      {/* Modal de confirmación */}
      {confirmar && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title">
                  <i className="bi bi-exclamation-triangle-fill me-2" />
                  Confirmar eliminación
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={handleCancelarConfirmar}
                  aria-label="Cancelar"
                />
              </div>
              <div className="modal-body">
                <p className="mb-0">
                  ¿Está seguro de borrar <strong>{seleccionados.size}</strong> registro(s) de CtaCte?
                  <br />
                  <span className="text-danger small">Esta acción no se puede deshacer.</span>
                </p>
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={handleCancelarConfirmar}>
                  No borrar
                </button>
                <button className="btn btn-danger" onClick={handleConfirmar}>
                  Sí, eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
