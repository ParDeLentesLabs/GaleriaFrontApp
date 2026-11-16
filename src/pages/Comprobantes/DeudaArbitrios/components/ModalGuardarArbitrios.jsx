import React, { useEffect, useState } from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import {
  confirmacionValida, factorTexto, fechaHora, nombrePeriodo, plural, soles, textoConfirmacion,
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
 * Guardar registra lo que la administración paga de arbitrios por cada tienda del período y
 * reemplaza al guardado anterior del mismo período. Antes se muestra el resumen y se pide escribir
 * el período; el servidor vuelve a comprobar ese texto. Se monta al abrirse: cada apertura empieza
 * con la confirmación vacía.
 */
export default function ModalGuardarArbitrios({
  mes, anno, factor, resumen, ultimoGuardado, redondear, onGuardar, onClose,
}) {
  const [texto, setTexto] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const periodo = nombrePeriodo(mes, anno);
  const clave = textoConfirmacion(mes, anno);
  const valida = confirmacionValida(texto, mes, anno);
  const noCoincide = !valida && texto.trim().length >= clave.length;

  useEffect(() => {
    const alPulsar = (e) => { if (e.key === 'Escape' && !guardando) onClose(); };
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, [onClose, guardando]);

  const guardar = async (e) => {
    e.preventDefault();
    if (!valida || guardando) return;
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

  const conContrato = resumen.aRegistrar - resumen.aRegistrarSinContrato;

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
                Se registrará lo que la administración paga de arbitrios por{' '}
                <strong>{plural(resumen.aRegistrar, 'tienda', 'tiendas')}</strong>:{' '}
                <strong>S/ {soles(resumen.importeARegistrar)}</strong>. No se les cobra nada a los inquilinos.
                {ultimoGuardado && (
                  <>
                    {' '}Reemplaza al guardado del {fechaHora(ultimoGuardado.fechaRegistro)}
                    {' '}(S/ {soles(ultimoGuardado.totalGenerado)}), que queda en el historial.
                  </>
                )}
              </div>
            </div>

            <table className="table table-sm small mb-2" style={{ fontVariantNumeric: 'tabular-nums' }}>
              <tbody>
                <Linea texto="Se registran" fuerte
                       cantidad={plural(resumen.aRegistrar, 'tienda', 'tiendas')}
                       importe={`S/ ${soles(resumen.importeARegistrar)}`}
                       detalle={[
                         `${conContrato} con contrato · ${resumen.aRegistrarSinContrato} sin contrato`,
                         resumen.editados > 0
                           ? `${plural(resumen.editados, 'importe escrito', 'importes escritos')} a mano`
                           : null,
                       ].filter(Boolean).join(' · ')} />
                {resumen.desmarcadas > 0 && (
                  <Linea texto="Desmarcadas" detalle="sin arbitrio este mes; quedan así en el historial"
                         cantidad={plural(resumen.desmarcadas, 'tienda', 'tiendas')} />
                )}
                {resumen.sinImporte > 0 && (
                  <Linea texto="Importe cero" detalle="sin metraje o puestas en cero"
                         cantidad={plural(resumen.sinImporte, 'tienda', 'tiendas')} />
                )}
              </tbody>
            </table>
            <p className="small text-muted mb-3">
              Factor S/ {factorTexto(factor?.valor)} por m², importes {redondear ? 'en soles enteros' : 'con céntimos'}.
              Las {resumen.total} tiendas quedan en el historial
              de este guardado con su metraje y su importe.
            </p>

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
            <button type="submit" className="btn btn-primary" disabled={!valida || guardando}>
              {guardando ? <ButtonSpinner /> : <i className="bi bi-shield-check me-1" />}
              Guardar arbitrios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
