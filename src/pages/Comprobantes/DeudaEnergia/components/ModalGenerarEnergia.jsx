import React, { useEffect, useState } from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import {
  confirmacionValida, factorTexto, lectura, nombrePeriodo, plural, soles, textoConfirmacion,
} from '../hooks/useEnergia';

const fecha = (iso) => (iso ? iso.split('-').reverse().join('/') : '—');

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
 * Generar carga la deuda de energía del período a cada inquilino (CtaCte E004 y su cuota en
 * Cobranzas). Antes se muestra el resumen y se pide escribir el período; el servidor vuelve a
 * comprobar ese texto. Se monta al abrirse: cada apertura empieza con la confirmación vacía.
 */
export default function ModalGenerarEnergia({ en, onClose }) {
  const [texto, setTexto] = useState('');
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState('');

  const { mes, anno, resumen } = en;
  const periodo = nombrePeriodo(mes, anno);
  const clave = textoConfirmacion(mes, anno);
  const valida = confirmacionValida(texto, mes, anno);
  const noCoincide = !valida && texto.trim().length >= clave.length;
  const desmarcadas = resumen.total - resumen.marcadas;

  useEffect(() => {
    const alPulsar = (e) => { if (e.key === 'Escape' && !generando) onClose(); };
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, [onClose, generando]);

  const generar = async (e) => {
    e.preventDefault();
    if (!valida || generando) return;
    setGenerando(true);
    setError('');
    try {
      await en.generar(texto.trim());
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message ?? err?.message ?? 'No se pudo generar la deuda de energía.');
      setGenerando(false);
    }
  };

  return (
    <div className="modal show d-block" tabIndex="-1" role="dialog" aria-modal="true" aria-labelledby="tituloGenerarEnergia"
         style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable" style={{ maxWidth: 580 }}>
        <form className="modal-content" onSubmit={generar}>
          <div className="modal-header">
            <h5 className="modal-title" id="tituloGenerarEnergia">
              <i className="bi bi-lightning-charge-fill me-2 text-warning" />Generar deuda de energía de {periodo}
            </h5>
            <button type="button" className="btn-close" onClick={onClose} disabled={generando} aria-label="Cerrar" />
          </div>

          <div className="modal-body">
            <div className="alert alert-warning d-flex gap-2 py-2 small mb-3">
              <i className="bi bi-exclamation-triangle-fill mt-1" />
              <div>
                Se cargará a <strong>{plural(resumen.aGenerar, 'inquilino', 'inquilinos')}</strong> la energía de {periodo}
                {' '}por <strong>S/ {soles(resumen.importeAGenerar)}</strong>. Cada deuda aparece en Cobranzas con su recibo.
              </div>
            </div>

            <table className="table table-sm small mb-2" style={{ fontVariantNumeric: 'tabular-nums' }}>
              <tbody>
                <Linea texto="Se generan" fuerte cantidad={plural(resumen.aGenerar, 'tienda', 'tiendas')}
                       importe={`S/ ${soles(resumen.importeAGenerar)}`}
                       detalle={`${lectura(resumen.kwAGenerar)} kW · marcadas, con consumo y sin deuda del mes`} />
                {resumen.generadas > 0 && (
                  <Linea texto="Ya generadas" detalle="tienen su deuda del mes: se omiten"
                         cantidad={plural(resumen.generadas, 'tienda', 'tiendas')} importe={`S/ ${soles(resumen.importeGenerado)}`} />
                )}
                {desmarcadas > 0 && (
                  <Linea texto="Desmarcadas" detalle="no generan deuda" cantidad={plural(desmarcadas, 'tienda', 'tiendas')} />
                )}
                {resumen.libresMarcadas > 0 && (
                  <Linea texto="Libres" detalle="con consumo, pero libres en el padrón: no generan deuda"
                         cantidad={plural(resumen.libresMarcadas, 'tienda', 'tiendas')} />
                )}
              </tbody>
            </table>
            {resumen.conAvisos > 0 && (
              <p className="small text-warning-emphasis mb-2">
                <i className="bi bi-exclamation-triangle me-1" />
                {plural(resumen.conAvisos, 'tienda tiene', 'tiendas tienen')} avisos en sus lecturas (pestaña «Con avisos»):
                revíselas antes de generar.
              </p>
            )}
            {en.fechaVencimiento && en.fechaEmision && en.fechaVencimiento < en.fechaEmision && (
              <div className="alert alert-warning py-2 small mb-2">
                <i className="bi bi-calendar-x me-1" />
                El vencimiento ({fecha(en.fechaVencimiento)}) es anterior a la emisión ({fecha(en.fechaEmision)}): la deuda
                nacería vencida. Corríjalo en el panel si no es lo que quiere.
              </div>
            )}
            <p className="small text-muted mb-3">
              Factor S/ {factorTexto(en.factor)} por kW{en.redondear ? ', hacia arriba a soles enteros' : ', con céntimos'}.
              Emisión {fecha(en.fechaEmision)}, vencimiento {fecha(en.fechaVencimiento)}, lectura hasta {fecha(en.lecturaHasta)}.
            </p>

            <label className="form-label small mb-1" htmlFor="energiaConfirmacion">
              Para confirmar, escriba <strong className="font-monospace">{clave}</strong>
            </label>
            <input id="energiaConfirmacion" type="text" autoComplete="off" spellCheck={false} autoFocus
                   className={`form-control ${valida ? 'is-valid' : noCoincide ? 'is-invalid' : ''}`}
                   value={texto} onChange={e => setTexto(e.target.value)} disabled={generando}
                   aria-describedby="energiaConfirmacionAyuda" />
            <div id="energiaConfirmacionAyuda" className={noCoincide ? 'invalid-feedback d-block' : 'form-text'}>
              {noCoincide ? `No coincide: escriba ${clave}.` : 'Da igual si lo escribe en mayúsculas o minúsculas.'}
            </div>

            {error && <div className="alert alert-danger py-2 small mt-3 mb-0">{error}</div>}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={generando}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={!valida || generando}>
              {generando ? <ButtonSpinner /> : <i className="bi bi-gear-fill me-1" />}Generar deuda
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
