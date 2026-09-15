import React, { useEffect, useState } from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import {
  confirmacionValida, nombrePeriodo, padRecibo, plural, soles, textoConfirmacion,
} from '../hooks/useGastosMantenimiento';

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
 * Generar carga la deuda del concepto a cada tienda marcada con monto (CtaCte y su cuota en Cobranzas).
 * Antes se muestra el resumen y se pide escribir el período, como al generar la energía. Se monta al
 * abrirse: cada apertura empieza con la confirmación vacía.
 */
export default function ModalGenerarGastoMantenimiento({ gm, onClose }) {
  const [texto, setTexto] = useState('');
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState('');

  const { mes, anno, resumen, concepto, cconcepto } = gm;
  const periodo = nombrePeriodo(mes, anno);
  const clave = textoConfirmacion(mes, anno);
  const valida = confirmacionValida(texto, mes, anno);
  const noCoincide = !valida && texto.trim().length >= clave.length;
  const cantidad = (n) => plural(n, 'tienda', 'tiendas');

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
      await gm.generar();
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message ?? err?.message ?? 'No se pudo generar la deuda.');
      setGenerando(false);
    }
  };

  return (
    <div className="modal show d-block" tabIndex="-1" role="dialog" aria-modal="true" aria-labelledby="tituloGenerarGastoMant"
         style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable" style={{ maxWidth: 580 }}>
        <form className="modal-content" onSubmit={generar}>
          <div className="modal-header">
            <h5 className="modal-title" id="tituloGenerarGastoMant">
              <i className="bi bi-tools me-2" />Generar {concepto} de {periodo}
            </h5>
            <button type="button" className="btn-close" onClick={onClose} disabled={generando} aria-label="Cerrar" />
          </div>

          <div className="modal-body">
            <div className="alert alert-warning d-flex gap-2 py-2 small mb-3">
              <i className="bi bi-exclamation-triangle-fill mt-1" />
              <div>
                Se cargará a <strong>{cantidad(resumen.aGenerar)}</strong> la deuda de {concepto}{' '}
                <span className="text-nowrap">({cconcepto})</span> de {periodo} por{' '}
                <strong>S/ {soles(resumen.importeAGenerar)}</strong>. Cada deuda aparece en Cobranzas con su recibo.
              </div>
            </div>

            <table className="table table-sm small mb-2" style={{ fontVariantNumeric: 'tabular-nums' }}>
              <tbody>
                <Linea texto="Se generan" fuerte cantidad={cantidad(resumen.aGenerar)}
                       importe={`S/ ${soles(resumen.importeAGenerar)}`}
                       detalle="marcadas, con monto y sin la deuda del mes" />
                {resumen.generadas > 0 && (
                  <Linea texto="Ya generadas" detalle="tienen la deuda del mes: no se tocan"
                         cantidad={cantidad(resumen.generadas)} importe={`S/ ${soles(resumen.importeGenerado)}`} />
                )}
                {resumen.sinMonto > 0 && (
                  <Linea texto="Sin monto" detalle="marcadas, pero sin monto: no generan" cantidad={cantidad(resumen.sinMonto)} />
                )}
                {resumen.desmarcadas > 0 && (
                  <Linea texto="Desmarcadas" detalle="no generan" cantidad={cantidad(resumen.desmarcadas)} />
                )}
                {resumen.libres > 0 && (
                  <Linea texto="Libres" detalle="libres en el padrón: no generan" cantidad={cantidad(resumen.libres)} />
                )}
              </tbody>
            </table>
            {resumen.aGenerarSinCliente > 0 && (
              <p className="small text-warning-emphasis mb-2">
                <i className="bi bi-person-exclamation me-1" />
                {plural(resumen.aGenerarSinCliente, 'de ellas no tiene', 'de ellas no tienen')} cliente (etiqueta «Sin
                cliente» en la grilla): revise si corresponde cobrarles.
              </p>
            )}
            {gm.fechaVencimiento && gm.fechaEmision && gm.fechaVencimiento < gm.fechaEmision && (
              <div className="alert alert-warning py-2 small mb-2">
                <i className="bi bi-calendar-x me-1" />
                El vencimiento ({fecha(gm.fechaVencimiento)}) es anterior a la emisión ({fecha(gm.fechaEmision)}): la deuda
                nacería vencida. Corríjalo en el panel si no es lo que quiere.
              </div>
            )}
            <p className="small text-muted mb-3">
              Emisión {fecha(gm.fechaEmision)}, vencimiento {fecha(gm.fechaVencimiento)}, lectura hasta {fecha(gm.lecturaHasta)}.
              {' '}Los recibos se numeran a continuación del último emitido
              {gm.proximoRecibo ? ` (N° ${padRecibo(gm.proximoRecibo)})` : ''}.
            </p>

            <label className="form-label small mb-1" htmlFor="gastoMantConfirmacion">
              Para confirmar, escriba <strong className="font-monospace">{clave}</strong>
            </label>
            <input id="gastoMantConfirmacion" type="text" autoComplete="off" spellCheck={false} autoFocus
                   className={`form-control ${valida ? 'is-valid' : noCoincide ? 'is-invalid' : ''}`}
                   value={texto} onChange={e => setTexto(e.target.value)} disabled={generando}
                   aria-describedby="gastoMantConfirmacionAyuda" />
            <div id="gastoMantConfirmacionAyuda" className={noCoincide ? 'invalid-feedback d-block' : 'form-text'}>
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
