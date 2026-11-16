import { useEffect, useRef, useState } from 'react';
import padronService from '../../api/services/padronService';
import { formatNumber } from '../../utils/formatters';
import { ButtonSpinner, SectionSpinner } from '../Spinner';

const MOTIVO_MINIMO = 10;
const MOTIVO_MAXIMO = 400;

const fecha = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '—';
};

const importes = (soles, dolares) => {
  const partes = [];
  if (soles || !dolares) partes.push(`S/ ${formatNumber(soles || 0)}`);
  if (dolares) partes.push(`US$ ${formatNumber(dolares)}`);
  return partes.join(' y ');
};

/**
 * Anular un contrato (N-01). Antes de pedir el motivo se le dice al operador qué va a pasar: qué cuotas y cargos pendientes
 * se quitan (con sus totales), qué queda de la tienda y qué queda registrado; y si el contrato tiene cobros, por qué no se
 * puede y qué hacer antes. Reemplaza al «Eliminar», que borraba el contrato sin mirar cuotas ni cobros y dejaba deuda
 * pendiente sin contrato. Solo lo hace la administración (la API también lo exige).
 *
 * @param {boolean} show
 * @param {{ id: number, tienda?: string, puesto?: string, nombre?: string }} contrato - la fila elegida
 * @param {() => void} onClose
 * @param {(respuesta: object) => void} onAnulado - se llama con la respuesta de la API (message, anulacion)
 */
export default function ModalAnularContrato({ show, contrato, onClose, onAnulado }) {
  if (!show || !contrato?.id) return null;
  // La key reinicia todo (resumen, motivo, casilla) al abrirlo para otro contrato.
  return <ContenidoAnulacion key={contrato.id} contrato={contrato} onClose={onClose} onAnulado={onAnulado} />;
}

function ContenidoAnulacion({ contrato, onClose, onAnulado }) {
  const [resumen, setResumen] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [motivo, setMotivo] = useState('');
  const [entiendo, setEntiendo] = useState(false);
  const [anulando, setAnulando] = useState(false);
  const motivoRef = useRef(null);

  const id = contrato.id;

  useEffect(() => {
    let vivo = true;
    padronService.anulacion(id)
      .then((r) => { if (vivo) setResumen(r); })
      .catch((e) => {
        if (vivo) setError(e?.response?.data?.message ?? e?.message ?? 'No se pudo revisar el contrato.');
      })
      .finally(() => { if (vivo) setCargando(false); });
    return () => { vivo = false; };
  }, [id]);

  useEffect(() => {
    if (resumen?.puedeAnular) motivoRef.current?.focus();
  }, [resumen]);

  const motivoLimpio = motivo.trim();
  const motivoValido = motivoLimpio.length >= MOTIVO_MINIMO;
  const puede = resumen?.puedeAnular && motivoValido && entiendo && !anulando;
  const tienda = resumen?.tienda || contrato.tienda || contrato.puesto || '';

  const anular = async () => {
    if (!puede) return;
    setAnulando(true);
    setError('');
    try {
      const respuesta = await padronService.anular(id, motivoLimpio);
      onAnulado?.(respuesta);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'No se pudo anular el contrato.');
      setAnulando(false);
    }
  };

  return (
    <div className="modal show d-block" tabIndex="-1" role="dialog" aria-modal="true" aria-labelledby="anular-contrato-titulo"
         style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header bg-danger text-white py-2">
            <h6 id="anular-contrato-titulo" className="modal-title">
              <i className="bi bi-file-earmark-x me-2" />Anular el contrato de la tienda {tienda}
            </h6>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} disabled={anulando} aria-label="Cerrar" />
          </div>

          <div className="modal-body">
            {cargando && <SectionSpinner message="Revisando cuotas y cobros del contrato…" />}

            {error && (
              <div className="alert alert-danger py-2 small">
                <i className="bi bi-exclamation-triangle-fill me-1" />{error}
              </div>
            )}

            {resumen && (
              <>
                <div className="border rounded p-2 mb-3 bg-light small">
                  <div className="fw-semibold">{resumen.inquilino || contrato.nombre || 'Sin inquilino'}</div>
                  <div className="text-muted">
                    Tienda {resumen.tienda} · Reg {resumen.reg ?? '—'} · {resumen.situacion || 'sin situación'}
                    {' · '}{fecha(resumen.fechaInicio)} al {fecha(resumen.fechaFin)}
                    {resumen.pagoMensual ? ` · ${String(resumen.moneda).toUpperCase().startsWith('D') ? 'US$' : 'S/'} ${formatNumber(resumen.pagoMensual)} por mes` : ''}
                  </div>
                </div>

                {!resumen.puedeAnular && (
                  <div className="alert alert-warning mb-3" role="alert">
                    <div className="fw-semibold mb-1"><i className="bi bi-slash-circle me-1" />Este contrato no se puede anular</div>
                    <ul className="mb-0 ps-3">
                      {resumen.impedimentos.map((texto) => <li key={texto}>{texto}</li>)}
                    </ul>
                  </div>
                )}

                {resumen.puedeAnular && (
                  <>
                    <div className="fw-semibold mb-1"><i className="bi bi-info-circle me-1 text-primary" />Qué va a pasar</div>
                    <ul className="ps-3 mb-3">
                      {resumen.efectos.map((texto) => <li key={texto} className="mb-1">{texto}</li>)}
                    </ul>

                    {resumen.cuotasTotal > 0 && (
                      <details className="mb-3">
                        <summary className="small text-muted">
                          Ver las {resumen.cuotasTotal} cuotas que se quitan ({importes(resumen.totalSoles, resumen.totalDolares)})
                        </summary>
                        <div className="table-responsive mt-2" style={{ maxHeight: 200 }}>
                          <table className="table table-sm table-striped mb-0 small">
                            <thead><tr><th>Cuota</th><th>Concepto</th><th className="text-end">Importe</th></tr></thead>
                            <tbody>
                              {resumen.cuotas.map((c, i) => (
                                <tr key={`${c.periodo}-${c.grupo}-${i}`}>
                                  <td>{c.periodo}</td>
                                  <td>{c.grupo || '—'}</td>
                                  <td className="text-end">{String(c.moneda).toUpperCase().startsWith('D') ? 'US$' : 'S/'} {formatNumber(c.importe)}</td>
                                </tr>
                              ))}
                              {resumen.cuotasTotal > resumen.cuotas.length && (
                                <tr><td colSpan={3} className="text-muted text-center">… y {resumen.cuotasTotal - resumen.cuotas.length} más</td></tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </details>
                    )}

                    <label htmlFor="anular-contrato-motivo" className="form-label fw-semibold mb-1">
                      Motivo de la anulación <span className="text-danger">*</span>
                    </label>
                    <textarea
                      id="anular-contrato-motivo"
                      ref={motivoRef}
                      className={`form-control${motivo && !motivoValido ? ' is-invalid' : ''}`}
                      rows={2}
                      maxLength={MOTIVO_MAXIMO}
                      value={motivo}
                      onChange={(e) => setMotivo(e.target.value)}
                      placeholder="Por ejemplo: se registró en la tienda equivocada; el inquilino no firmó."
                      disabled={anulando}
                    />
                    <div className={`form-text${motivo && !motivoValido ? ' text-danger' : ''}`}>
                      Queda registrado con su nombre y la fecha (al menos {MOTIVO_MINIMO} letras).
                    </div>

                    <div className="form-check mt-3">
                      <input id="anular-contrato-entiendo" type="checkbox" className="form-check-input"
                             checked={entiendo} onChange={(e) => setEntiendo(e.target.checked)} disabled={anulando} />
                      <label htmlFor="anular-contrato-entiendo" className="form-check-label">
                        Entiendo que esto no se puede deshacer.
                      </label>
                    </div>
                  </>
                )}
              </>
            )}
          </div>

          <div className="modal-footer py-2">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose} disabled={anulando}>
              {resumen && !resumen.puedeAnular ? 'Cerrar' : 'Cancelar'}
            </button>
            {resumen?.puedeAnular && (
              <button type="button" className="btn btn-danger btn-sm" onClick={anular} disabled={!puede}>
                {anulando ? <ButtonSpinner /> : <i className="bi bi-file-earmark-x me-1" />}Anular contrato
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
