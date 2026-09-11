import React, { useEffect, useState } from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import {
  confirmacionValida, factorTexto, nombrePeriodo, plural, soles, textoConfirmacion,
} from '../hooks/useArbitrios';

function Linea({ texto, detalle, cantidad, importe, fuerte = false }) {
  return (
    <tr>
      <td className="ps-0">
        <span className={fuerte ? 'fw-semibold' : ''}>{texto}</span>
        {detalle && <div className="text-muted" style={{ fontSize: '0.75rem' }}>{detalle}</div>}
      </td>
      <td className="text-end text-nowrap">{cantidad}</td>
      <td className={`text-end text-nowrap pe-0 ${fuerte ? 'fw-bold' : ''}`}>{importe ?? ''}</td>
    </tr>
  );
}

/**
 * Guardar los arbitrios crea la deuda de todo un período de una vez. Antes se muestra qué va a
 * pasar con cada grupo de tiendas y se pide escribir el período; el servidor vuelve a comprobar
 * ese texto, así que no basta con saltarse la pantalla. Se monta al abrirse: cada apertura
 * empieza con la confirmación vacía.
 */
export default function ModalGuardarArbitrios({
  mes, anno, factor, resumen,
  fechaEmision, setFechaEmision, fechaVencimiento, setFechaVencimiento,
  onGuardar, onClose,
}) {
  const [texto, setTexto] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const periodo = nombrePeriodo(mes, anno);
  const clave = textoConfirmacion(mes, anno);
  const valida = confirmacionValida(texto, mes, anno);
  const noCoincide = !valida && texto.trim().length >= clave.length;
  const faltanFechas = !fechaEmision || !fechaVencimiento;
  const venceAntes = !faltanFechas && fechaVencimiento < fechaEmision;

  useEffect(() => {
    const alPulsar = (e) => { if (e.key === 'Escape' && !guardando) onClose(); };
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, [onClose, guardando]);

  const guardar = async (e) => {
    e.preventDefault();
    if (!valida || faltanFechas || guardando) return;
    setGuardando(true);
    setError('');
    try {
      await onGuardar(texto.trim());
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message ?? err?.message ?? 'No se pudieron guardar los arbitrios.');
      setGuardando(false);
    }
  };

  return (
    <div className="modal show d-block" tabIndex="-1" role="dialog" aria-modal="true"
         aria-labelledby="tituloGuardarArbitrios"
         style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable" style={{ maxWidth: 580 }}>
        <form className="modal-content" onSubmit={guardar}>
          <div className="modal-header">
            <h5 className="modal-title" id="tituloGuardarArbitrios">
              <i className="bi bi-shield-lock me-2" />Guardar arbitrios de {periodo}
            </h5>
            <button type="button" className="btn-close" onClick={onClose} disabled={guardando} aria-label="Cerrar" />
          </div>

          <div className="modal-body">
            <div className="alert alert-warning d-flex gap-2 py-2 small mb-3">
              <i className="bi bi-exclamation-triangle-fill mt-1" />
              <div>
                {resumen.aCobrar > 0 ? (
                  <>
                    Se creará la deuda de arbitrios de <strong>{plural(resumen.aCobrar, 'tienda', 'tiendas')}</strong>
                    {' '}por <strong>S/ {soles(resumen.importeACobrar)}</strong> y aparecerá en Cobranzas.
                  </>
                ) : (
                  <>No se crea ninguna deuda: solo queda registrado a qué tiendas no se les cobra.</>
                )}
                {' '}No se deshace desde esta pantalla.
              </div>
            </div>

            <table className="table table-sm small mb-2" style={{ fontVariantNumeric: 'tabular-nums' }}>
              <tbody>
                <Linea texto="Se les cobrará" fuerte
                       cantidad={plural(resumen.aCobrar, 'tienda', 'tiendas')}
                       importe={`S/ ${soles(resumen.importeACobrar)}`}
                       detalle={resumen.editados > 0
                         ? `${plural(resumen.editados, 'importe escrito', 'importes escritos')} a mano`
                         : null} />
                {resumen.desmarcadas > 0 && (
                  <Linea texto="No se les cobrará" detalle="desmarcadas; quedan así en el historial"
                         cantidad={plural(resumen.desmarcadas, 'tienda', 'tiendas')}
                         importe={`S/ ${soles(resumen.importeDesmarcadas)}`} />
                )}
                {resumen.sinImporte > 0 && (
                  <Linea texto="Importe cero" detalle="marcadas pero sin importe: no se les cobra"
                         cantidad={plural(resumen.sinImporte, 'tienda', 'tiendas')} />
                )}
                {resumen.guardadas > 0 && (
                  <Linea texto="Guardadas antes" detalle="ya tienen su cargo; no cambian"
                         cantidad={plural(resumen.guardadas, 'tienda', 'tiendas')}
                         importe={`S/ ${soles(resumen.importeGuardado)}`} />
                )}
                <Linea texto="Sin contrato" detalle="a cargo de la galería, sin deuda"
                       cantidad={plural(resumen.sinContrato, 'tienda', 'tiendas')}
                       importe={`S/ ${soles(resumen.aCargoGaleria)}`} />
              </tbody>
            </table>
            <p className="small text-muted mb-3">
              Factor S/ {factorTexto(factor?.valor)} por m². Las {resumen.total} tiendas quedan en el historial
              de este guardado con su metraje, su importe y lo que pasó con cada una.
            </p>

            <div className="row g-2 mb-3">
              <div className="col-6">
                <label className="form-label small fw-semibold mb-1" htmlFor="arbGuardarEmision">Fecha de emisión</label>
                <input id="arbGuardarEmision" type="date" className="form-control form-control-sm" required
                       value={fechaEmision} onChange={e => setFechaEmision(e.target.value)} disabled={guardando} />
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold mb-1" htmlFor="arbGuardarVence">Fecha de vencimiento</label>
                <input id="arbGuardarVence" type="date" className="form-control form-control-sm" required
                       value={fechaVencimiento} onChange={e => setFechaVencimiento(e.target.value)} disabled={guardando} />
              </div>
              {venceAntes && (
                <div className="col-12">
                  <div className="form-text text-warning-emphasis mt-0">
                    <i className="bi bi-exclamation-circle me-1" />Vence antes de la fecha de emisión.
                  </div>
                </div>
              )}
            </div>

            <label className="form-label small mb-1" htmlFor="arbGuardarConfirmacion">
              Para confirmar, escriba <strong className="font-monospace">{clave}</strong>
            </label>
            <input id="arbGuardarConfirmacion" type="text" autoComplete="off" spellCheck={false} autoFocus
                   className={`form-control ${valida ? 'is-valid' : noCoincide ? 'is-invalid' : ''}`}
                   value={texto} onChange={e => setTexto(e.target.value)} disabled={guardando}
                   aria-describedby="arbGuardarConfirmacionAyuda" />
            <div id="arbGuardarConfirmacionAyuda"
                 className={noCoincide ? 'invalid-feedback d-block' : 'form-text'}>
              {noCoincide ? `No coincide: escriba ${clave}.` : 'Da igual si lo escribe en mayúsculas o minúsculas.'}
            </div>

            {error && <div className="alert alert-danger py-2 small mt-3 mb-0">{error}</div>}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={guardando}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={!valida || faltanFechas || guardando}>
              {guardando ? <ButtonSpinner /> : <i className="bi bi-shield-check me-1" />}
              Guardar arbitrios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
