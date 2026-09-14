import React, { useEffect, useMemo, useState } from 'react';
import arbitriosService from '../../../../api/services/arbitriosService';
import { ButtonSpinner } from '../../../../components/Spinner';
import { calcularArbitrio, factorTexto, fechaHora, metros, soles } from '../hooks/useArbitrios';

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

/**
 * Cambia el factor de arbitrios. Se monta al abrirse, así cada apertura empieza limpia.
 * Cada factor que se guarda queda en el histórico: nada se sobrescribe.
 */
export default function ModalFactorArbitrio({ factor, rows, redondear = false, onClose, onGuardar }) {
  const [valor, setValor] = useState(factor ? String(factor.valor) : '');
  const [observacion, setObservacion] = useState('');
  const [montoTotal, setMontoTotal] = useState('');
  const [historial, setHistorial] = useState([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let vivo = true;
    arbitriosService.getHistorialFactor()
      .then(data => { if (vivo) setHistorial(Array.isArray(data) ? data : []); })
      .catch(() => { if (vivo) setHistorial([]); })
      .finally(() => { if (vivo) setCargandoHistorial(false); });
    return () => { vivo = false; };
  }, []);

  useEffect(() => {
    const alPulsar = (e) => { if (e.key === 'Escape' && !guardando) onClose(); };
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, [onClose, guardando]);

  const valorNum = num(valor);
  const totalMetros = useMemo(() => rows.reduce((s, r) => s + num(r.metraje), 0), [rows]);

  // Efecto del factor escrito sobre la galería, antes de guardarlo.
  const vistaPrevia = useMemo(() => {
    if (valorNum <= 0) return null;
    let total = 0;
    let conContrato = 0;
    for (const r of rows) {
      const monto = calcularArbitrio(r.metraje, valorNum, redondear);
      total += monto;
      if (r.tieneContrato) conContrato += monto;
    }
    return { total, conContrato, galeria: total - conContrato };
  }, [rows, valorNum, redondear]);

  // «Costo x Metro» del sistema anterior: el monto total del recibo entre los metros.
  const factorDesdeTotal = num(montoTotal) > 0 && totalMetros > 0
    ? Math.round((num(montoTotal) / totalMetros) * 10000) / 10000
    : 0;

  const sinCambio = factor && valorNum === num(factor.valor);

  const guardar = async () => {
    if (valorNum <= 0) { setError('Escriba un factor mayor a cero.'); return; }
    setGuardando(true);
    setError('');
    try {
      await onGuardar(valorNum, observacion.trim());
      onClose();
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'No se pudo guardar el factor.');
      setGuardando(false);
    }
  };

  return (
    <div className="modal show d-block" tabIndex="-1" role="dialog" aria-modal="true"
         aria-labelledby="tituloFactorArbitrio"
         style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title" id="tituloFactorArbitrio">
              <i className="bi bi-sliders me-2" />Factor de arbitrios
            </h5>
            <button type="button" className="btn-close" onClick={onClose} disabled={guardando} aria-label="Cerrar" />
          </div>

          <div className="modal-body">
            <p className="text-muted small mb-3">
              El arbitrio de cada tienda es su metraje por este factor. Se guarda hasta que alguien lo
              cambie, y cada cambio queda en el histórico con su fecha y quién lo hizo.
            </p>

            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold small mb-1" htmlFor="arbFactorValor">
                  Soles por m²
                </label>
                <div className="input-group">
                  <span className="input-group-text">S/</span>
                  <input id="arbFactorValor" type="number" step="0.0001" min="0"
                         className="form-control text-end fw-semibold"
                         value={valor} onChange={e => setValor(e.target.value)} autoFocus />
                  <span className="input-group-text">por m²</span>
                </div>
                {factor && (
                  <div className="form-text">Vigente: S/ {factorTexto(factor.valor)} por m².</div>
                )}
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold small mb-1" htmlFor="arbFactorObs">
                  Motivo del cambio <span className="text-muted fw-normal">(opcional)</span>
                </label>
                <input id="arbFactorObs" type="text" maxLength={250} className="form-control"
                       placeholder="Ej.: ordenanza municipal 2026"
                       value={observacion} onChange={e => setObservacion(e.target.value)} />
              </div>

              <div className="col-12">
                <div className="rounded border p-2 px-3 bg-body-tertiary">
                  <div className="small fw-semibold mb-1">¿Tiene el monto total del recibo municipal?</div>
                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <div className="input-group input-group-sm" style={{ maxWidth: 200 }}>
                      <span className="input-group-text">S/</span>
                      <input type="number" step="0.01" min="0" className="form-control text-end"
                             placeholder="0.00" aria-label="Monto total de arbitrios"
                             value={montoTotal} onChange={e => setMontoTotal(e.target.value)} />
                    </div>
                    <span className="small text-muted">
                      ÷ {metros(totalMetros)} m² de la galería
                      {factorDesdeTotal > 0 && <> = <strong>S/ {factorTexto(factorDesdeTotal)}</strong> por m²</>}
                    </span>
                    <button type="button" className="btn btn-sm btn-outline-secondary"
                            disabled={factorDesdeTotal <= 0}
                            onClick={() => setValor(String(factorDesdeTotal))}>
                      Usar este factor
                    </button>
                  </div>
                </div>
              </div>

              {vistaPrevia && (
                <div className="col-12">
                  <div className="small">
                    Con <strong>S/ {factorTexto(valorNum)}</strong> por m² el total del mes sería{' '}
                    <strong>S/ {soles(vistaPrevia.total)}</strong>: S/ {soles(vistaPrevia.conContrato)} de
                    tiendas con contrato y S/ {soles(vistaPrevia.galeria)} de tiendas sin contrato.
                  </div>
                </div>
              )}

              {error && (
                <div className="col-12">
                  <div className="alert alert-danger py-2 mb-0 small">{error}</div>
                </div>
              )}
            </div>

            <h6 className="fw-semibold mt-4 mb-2">Histórico de factores</h6>
            {cargandoHistorial ? (
              <div className="text-muted small">Cargando…</div>
            ) : historial.length === 0 ? (
              <div className="text-muted small">Todavía no se registró ningún factor.</div>
            ) : (
              <div className="table-responsive border rounded" style={{ maxHeight: 220, overflowY: 'auto' }}>
                <table className="table table-sm mb-0 align-middle" style={{ fontSize: '0.82rem' }}>
                  <thead className="table-light sticky-top" style={{ top: 0 }}>
                    <tr>
                      <th>Desde</th>
                      <th className="text-end">Factor</th>
                      <th>Usuario</th>
                      <th>Motivo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historial.map((f, i) => (
                      <tr key={f.id}>
                        <td className="text-nowrap">
                          {fechaHora(f.vigenteDesde)}
                          {i === 0 && <span className="badge text-bg-primary ms-2">vigente</span>}
                        </td>
                        <td className="text-end text-nowrap" style={{ fontVariantNumeric: 'tabular-nums' }}>
                          S/ {factorTexto(f.valor)}
                        </td>
                        <td>{f.usuario || '—'}</td>
                        <td className="text-muted">{f.observacion || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={guardando}>
              Cancelar
            </button>
            <button type="button" className="btn btn-primary" onClick={guardar}
                    disabled={guardando || valorNum <= 0 || sinCambio}
                    title={sinCambio ? 'Es el factor vigente' : undefined}>
              {guardando ? <ButtonSpinner /> : <i className="bi bi-check2 me-1" />}
              Guardar factor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
