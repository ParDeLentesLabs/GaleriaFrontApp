import { useState } from 'react';
import padronService from '../../../../api/services/padronService';
import { ButtonSpinner } from '../../../../components/Spinner';
import { formatNumber, simboloMoneda } from '../../../../utils/formatters';

const fmt2 = (n) => formatNumber(n, 2);

/**
 * Se pregunta apenas se crea el contrato porque el alta no genera la deuda: hasta
 * ahora el inquilino quedaba registrado pero sin nada que cobrarle en Cobranzas, y
 * eso solo se notaba cuando alguien iba a cobrarle y no encontraba la cuota.
 */
export default function ModalGenerarDeudaContrato({ contrato, onTerminar }) {
  const [generando, setGenerando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState('');

  if (!contrato) return null;

  const { padronId, puesto, nombre, pagoMensual, moneda, numeroMeses, fechaInicio, fechaFin } = contrato;
  const meses = Number(numeroMeses) || 0;
  const pago = Number(pagoMensual) || 0;
  const total = meses * pago;
  const sim = simboloMoneda(moneda);
  const sinDatos = meses <= 0 || pago <= 0;

  const generar = async () => {
    setGenerando(true);
    setError('');
    try {
      const resp = await padronService.generarCuotas(padronId);
      setResultado(resp?.resultado ?? resp?.data?.resultado ?? { mensaje: resp?.message });
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'No se pudo generar la deuda.');
    } finally {
      setGenerando(false);
    }
  };

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 480 }}>
        <div className="modal-content">
          <div className="modal-body text-center px-4 py-4">
            <i className="bi bi-cash-coin text-success" style={{ fontSize: 44 }} />

            {!resultado ? (
              <>
                <h5 className="fw-bold mt-2 mb-1">¿Generar la deuda de alquiler?</h5>
                <p className="text-muted small mb-3">
                  Contrato de <strong>{nombre || puesto}</strong> — tienda <strong>{puesto}</strong>
                </p>

                {sinDatos ? (
                  <div className="alert alert-warning py-2 small text-start mb-3">
                    <i className="bi bi-exclamation-triangle me-1" />
                    El contrato no tiene plazo o pago mensual, así que no hay cuotas que generar.
                    Complete esos datos y genérelas desde Comprobantes → Generación de Deudas Alquiler.
                  </div>
                ) : (
                  <div className="border rounded bg-light px-3 py-2 mb-3 text-start" style={{ fontSize: '.86rem' }}>
                    <div className="d-flex justify-content-between">
                      <span className="text-muted">Cuotas</span>
                      <strong>{meses} × {sim} {fmt2(pago)}</strong>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-muted">Periodo</span>
                      <strong>{String(fechaInicio || '').slice(0, 10)} → {String(fechaFin || '').slice(0, 10)}</strong>
                    </div>
                    <div className="d-flex justify-content-between border-top mt-1 pt-1">
                      <span className="text-muted">Total a cobrar</span>
                      <strong className="text-success">{sim} {fmt2(total)}</strong>
                    </div>
                  </div>
                )}

                <p className="text-muted mb-3" style={{ fontSize: '.8rem' }}>
                  Sin la deuda generada, el inquilino no aparece en Cobranzas.
                  Siempre puede generarla después desde Comprobantes.
                </p>

                {error && (
                  <div className="alert alert-danger py-2 small text-start">
                    <i className="bi bi-exclamation-triangle-fill me-1" />{error}
                  </div>
                )}

                <div className="d-flex gap-2 justify-content-center">
                  <button
                    className="btn btn-outline-secondary px-4"
                    onClick={() => onTerminar(null)}
                    disabled={generando}
                  >
                    Ahora no
                  </button>
                  <button
                    className="btn btn-success px-4"
                    onClick={generar}
                    disabled={generando || sinDatos}
                  >
                    {generando ? <ButtonSpinner /> : <i className="bi bi-check-lg me-1" />}
                    Generar deuda
                  </button>
                </div>
              </>
            ) : (
              <>
                <h5 className="fw-bold mt-2 mb-2">Deuda generada</h5>
                <div className="border rounded bg-light px-3 py-2 mb-3 text-start" style={{ fontSize: '.86rem' }}>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Cuotas nuevas</span>
                    <strong>{resultado.insertadas ?? 0}</strong>
                  </div>
                  {resultado.omitidas > 0 && (
                    <div className="d-flex justify-content-between">
                      <span className="text-muted">Ya existían</span>
                      <strong>{resultado.omitidas}</strong>
                    </div>
                  )}
                  {resultado.fueraDeContrato > 0 && (
                    <div className="d-flex justify-content-between">
                      <span className="text-muted">Fuera del contrato</span>
                      <strong>{resultado.fueraDeContrato}</strong>
                    </div>
                  )}
                  <div className="d-flex justify-content-between border-top mt-1 pt-1">
                    <span className="text-muted">Total generado</span>
                    <strong className="text-success">{sim} {fmt2(resultado.totalGenerado ?? 0)}</strong>
                  </div>
                </div>
                <p className="text-muted small mb-3">{resultado.mensaje}</p>
                <button className="btn btn-primary px-4" onClick={() => onTerminar(resultado)}>
                  Continuar
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
