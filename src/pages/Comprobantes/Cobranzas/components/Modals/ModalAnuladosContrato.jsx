import React, { useMemo, useState } from 'react';
import { esDolares, formatDate, formatNumber } from '../../../../../utils/formatters';
import { fechaHora } from '../../../../../utils/anulaciones';
import { useConstanciaAnulacion } from '../../../../../components/recibos/useConstanciaAnulacion';

const GRUPOS = { ALQUILER: 'Alquiler', MANTENIMIENTO: 'Mantenimiento' };

const nombreGrupo = (grupo) => {
  const g = String(grupo ?? '').trim().toUpperCase();
  if (!g) return 'Cobro';
  return GRUPOS[g] ?? `${g.charAt(0)}${g.slice(1).toLowerCase()}`;
};

const claseGrupo = (grupo) => (
  String(grupo ?? '').trim().toUpperCase() === 'MANTENIMIENTO'
    ? 'text-bg-success'
    : 'text-bg-primary'
);

const importe = (monto, moneda) => `${esDolares(moneda) ? 'US$' : 'S/'} ${formatNumber(monto, 2)}`;

/**
 * Los recibos de cobro anulados de UN contrato (tienda + Reg): alquiler y mantenimiento. El botón que lo abre solo existe si el
 * contrato tuvo alguno. Cada fila dice cuánto era, qué meses pagaba y, si quedó registrado, quién lo anuló, cuándo y por qué.
 */
function ModalAnuladosContrato({ show, onClose, anulados = [], tienda, reg, inquilino, onReimprimir }) {
  const [filtro, setFiltro] = useState('TODOS');
  const constancia = useConstanciaAnulacion();

  const grupos = useMemo(
    () => [...new Set(anulados.map((a) => String(a.grupo ?? '').trim().toUpperCase()).filter(Boolean))],
    [anulados],
  );
  const visibles = useMemo(
    () => (filtro === 'TODOS'
      ? anulados
      : anulados.filter((a) => String(a.grupo ?? '').trim().toUpperCase() === filtro)),
    [anulados, filtro],
  );

  if (!show) return null;

  const cuenta = (grupo) => anulados.filter((a) => String(a.grupo ?? '').trim().toUpperCase() === grupo).length;

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="anulados-contrato-titulo"
      style={{ background: 'rgba(0,0,0,0.45)', zIndex: 1055 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-dialog modal-xl modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header py-2 bg-secondary text-white">
            <h6 className="modal-title fw-bold mb-0" id="anulados-contrato-titulo">
              <i className="bi bi-slash-circle me-2" />Recibos anulados de este contrato
            </h6>
            <button type="button" className="btn-close btn-close-white" aria-label="Cerrar" onClick={onClose} />
          </div>

          <div className="modal-body pb-2">
            <div className="d-flex flex-wrap gap-3 mb-2 small text-muted">
              <span><strong>Tienda:</strong> {tienda || '—'}</span>
              {reg ? <span><strong>Reg.:</strong> {reg}</span> : null}
              <span><strong>Inquilino:</strong> {inquilino || '—'}</span>
            </div>

            <div className="alert alert-light border small py-2 mb-3">
              <i className="bi bi-info-circle me-1" />
              Un recibo anulado no se borra y su número no se vuelve a usar: la deuda que pagaba volvió a quedar pendiente y se cobra
              de nuevo desde esta pantalla, con un recibo nuevo.
            </div>

            {grupos.length > 1 && (
              <div className="btn-group btn-group-sm mb-3" role="group" aria-label="Qué anulados ver">
                <button type="button" className={`btn ${filtro === 'TODOS' ? 'btn-secondary' : 'btn-outline-secondary'}`} onClick={() => setFiltro('TODOS')}>
                  Todos ({anulados.length})
                </button>
                {grupos.map((g) => (
                  <button key={g} type="button" className={`btn ${filtro === g ? 'btn-secondary' : 'btn-outline-secondary'}`} onClick={() => setFiltro(g)}>
                    {nombreGrupo(g)} ({cuenta(g)})
                  </button>
                ))}
              </div>
            )}

            <div className="table-responsive">
              <table className="table table-sm table-bordered align-middle mb-0" style={{ fontVariantNumeric: 'tabular-nums' }}>
                <thead className="table-light">
                  <tr>
                    <th>Recibo</th>
                    <th>Concepto</th>
                    <th>Cobrado el</th>
                    <th className="text-end">Importe</th>
                    <th>Meses que pagaba</th>
                    <th>Anulado</th>
                    <th>Por qué</th>
                    <th className="text-center">Reimprimir / constancia</th>
                  </tr>
                </thead>
                <tbody>
                  {visibles.length === 0 ? (
                    <tr><td colSpan={8} className="text-center text-muted py-3">Ningún anulado con ese filtro.</td></tr>
                  ) : visibles.map((a) => {
                    const cuando = fechaHora(a.anuladoEl) || formatDate(a.fechaAnulacion);
                    const pagoEnSoles = esDolares(a.moneda) && Number(a.soles) > 0;
                    return (
                      <tr key={a.movimientoId}>
                        <td className="text-nowrap fw-semibold">
                          <span style={{ textDecoration: 'line-through' }}>{a.recibo}</span>
                          <span className="badge text-bg-danger ms-2">Anulado</span>
                        </td>
                        <td><span className={`badge ${claseGrupo(a.grupo)}`}>{nombreGrupo(a.grupo)}</span></td>
                        <td className="text-nowrap">
                          {formatDate(a.fecha) || '—'}
                          {a.cajero ? <span className="d-block text-muted small">por {a.cajero}</span> : null}
                        </td>
                        <td className="text-end text-nowrap">
                          {importe(a.monto, a.moneda)}
                          {pagoEnSoles ? <span className="d-block text-muted small">pagó S/ {formatNumber(a.soles, 2)}</span> : null}
                        </td>
                        <td className="small">{a.periodo || <span className="text-muted">—</span>}</td>
                        <td className="text-nowrap">
                          {cuando || '—'}
                          {a.anuladoPor
                            ? <span className="d-block text-muted small">por {a.anuladoPor}</span>
                            : <span className="d-block text-muted small" title="Se anuló antes de que el sistema guardara quién y por qué">sin registro de quién</span>}
                        </td>
                        <td className="small" style={{ minWidth: 160 }}>
                          {a.motivo || <span className="text-muted">Sin motivo</span>}
                        </td>
                        <td className="text-center">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => onReimprimir?.(a.recibo)}
                            disabled={!onReimprimir}
                            title="Reimprimir el recibo (sale marcado como ANULADO)"
                            aria-label={`Reimprimir el recibo ${a.recibo}`}
                          >
                            <i className="bi bi-printer" />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary ms-1"
                            onClick={() => constancia.abrir({ recibo: a.recibo, tienda, reg, anulado: { ...a, tienda } })}
                            disabled={constancia.cargando}
                            title="Constancia de anulación (A4 / PDF)"
                            aria-label={`Constancia de anulación del recibo ${a.recibo}`}
                          >
                            <i className="bi bi-file-earmark-text" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="modal-footer py-2">
            <span className="small text-muted me-auto">{visibles.length} de {anulados.length} recibo(s) anulado(s)</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>Cerrar</button>
          </div>
        </div>
      </div>
      {constancia.visor}
      {constancia.error && <div className="alert alert-warning position-fixed bottom-0 end-0 m-3 py-2 small" style={{ zIndex: 1200 }}>{constancia.error}</div>}
    </div>
  );
}

export default ModalAnuladosContrato;
