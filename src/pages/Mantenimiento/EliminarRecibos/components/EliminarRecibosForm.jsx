import React from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import { formatNumber, simboloMoneda } from '../../../../utils/formatters';
import { ESTADOS_COBRO } from '../hooks/useEliminarRecibos';
import BotonQueGraba from '../../../../components/BotonQueGraba';

const soles = (n) => `S/ ${formatNumber(n, 2)}`;

function EstadoCobro({ fila }) {
  const estado = ESTADOS_COBRO[fila.estadoCobro] ?? ESTADOS_COBRO.SIN_CUOTA;
  let texto = estado.texto;
  if (fila.estadoCobro === 'A_CUENTA') texto = `A cuenta ${soles(fila.pagado)}`;
  if (fila.estadoCobro === 'COBRADA' && fila.reciboCan) texto = `Cobrado (${fila.reciboCan})`;
  return (
    <span className={`badge ${estado.clase}`} title={estado.detalle}>
      {texto}
    </span>
  );
}

export default function EliminarRecibosForm({
  reciboDesde, setReciboDesde,
  reciboHasta, setReciboHasta,
  filas,
  eliminables,
  seleccionados,
  resumen,
  buscando,
  buscado,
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
  const todosSeleccionados = eliminables.length > 0 && seleccionados.size === eliminables.length;
  const bloqueados = filas.length - eliminables.length;

  return (
    <>
      {/* Formulario de búsqueda */}
      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3">
          <label className="form-label fw-semibold" htmlFor="recibo-desde">N° Recibo Inicial</label>
          <input
            id="recibo-desde"
            type="text"
            inputMode="numeric"
            className="form-control"
            value={reciboDesde}
            onChange={(e) => setReciboDesde(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleBuscar()}
            placeholder="Ej: 1000"
          />
        </div>
        <div className="col-6 col-md-3">
          <label className="form-label fw-semibold" htmlFor="recibo-hasta">N° Recibo Final</label>
          <input
            id="recibo-hasta"
            type="text"
            inputMode="numeric"
            className="form-control"
            value={reciboHasta}
            onChange={(e) => setReciboHasta(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleBuscar()}
            placeholder="Ej: 1200"
          />
        </div>
        <div className="col-12 col-md-3 d-flex align-items-end">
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
        <div className="alert alert-danger py-2 mb-3" role="alert">{error}</div>
      )}

      {buscado && filas.length === 0 && !error && (
        <div className="alert alert-light border py-2 mb-3">
          No hay recibos en ese rango.
        </div>
      )}

      {/* Tabla de resultados */}
      {filas.length > 0 && (
        <>
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
            <span className="text-muted small">
              {filas.length} recibo(s) · {eliminables.length} se pueden eliminar
              {bloqueados > 0 && <> · <span className="text-body">{bloqueados} con cobros o descuento</span></>}
              {' '}— {seleccionados.size} seleccionado(s)
            </span>
            <div className="d-flex gap-2">
              <BotonQueGraba
                className="btn btn-danger px-4"
                onClick={handleEliminar}
                disabled={eliminando || seleccionados.size === 0}
              >
                {eliminando
                  ? <><ButtonSpinner />Eliminando...</>
                  : <><i className="bi bi-trash3 me-1" />Eliminar seleccionados ({seleccionados.size})</>
                }
              </BotonQueGraba>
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
                      disabled={eliminables.length === 0}
                      onChange={toggleTodos}
                      aria-label="Seleccionar todos los que se pueden eliminar"
                      title="Selecciona los que se pueden eliminar"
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
                  <th>Cobranza</th>
                </tr>
              </thead>
              <tbody>
                {filas.map((f) => {
                  const marcada = seleccionados.has(f.id);
                  const estado = ESTADOS_COBRO[f.estadoCobro];
                  return (
                    <tr
                      key={f.id}
                      className={marcada ? 'table-danger' : (!f.eliminable ? 'text-body-secondary' : '')}
                      style={{ cursor: f.eliminable ? 'pointer' : 'not-allowed' }}
                      onClick={() => toggleFila(f)}
                      title={f.eliminable ? undefined : estado?.detalle}
                    >
                      <td className="text-center" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={marcada}
                          disabled={!f.eliminable}
                          onChange={() => toggleFila(f)}
                          aria-label={`Recibo ${f.recibo}`}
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
                      <td>{f.moneda ? simboloMoneda(f.moneda) : '—'}</td>
                      <td><EstadoCobro fila={f} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="text-muted small mt-2 mb-0">
            <i className="bi bi-info-circle me-1" />
            Al eliminar un recibo <strong>por cobrar</strong> también se quita su deuda de Cobranza y se descuenta del
            saldo de mantenimiento. Los cobrados, con pagos a cuenta o con descuento no se pueden eliminar.
          </p>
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
        <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true"
             style={{ background: 'rgba(0,0,0,0.5)' }}>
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
                <p>
                  Se eliminarán <strong>{resumen.recibos}</strong> recibo(s) de{' '}
                  <strong>{resumen.tiendas}</strong> tienda(s) por <strong>{soles(resumen.total)}</strong>.
                </p>
                <ul className="small mb-3 ps-3">
                  {resumen.cuotas > 0 && (
                    <li>
                      {resumen.cuotas} deuda(s) por {soles(resumen.totalCuotas)} dejarán de aparecer en Cobranza
                      y se restarán del saldo de mantenimiento.
                    </li>
                  )}
                  {resumen.soloCtaCte > 0 && (
                    <li>{resumen.soloCtaCte} recibo(s) solo están en la cuenta corriente.</li>
                  )}
                </ul>
                <p className="text-danger small mb-0">Esta acción no se puede deshacer.</p>
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={handleCancelarConfirmar}>
                  No borrar
                </button>
                <BotonQueGraba className="btn btn-danger" onClick={handleConfirmar}>
                  Sí, eliminar {resumen.recibos}
                </BotonQueGraba>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
