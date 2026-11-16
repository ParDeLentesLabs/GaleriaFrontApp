import React, { useEffect, useState } from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import { MESES, periodoCorto, soles } from '../hooks/useDescuentos';
import BotonQueGraba from '../../../../components/BotonQueGraba';

/**
 * Confirma los descuentos marcados antes de rebajar las cuotas. Se monta al abrirse.
 */
export default function ModalAplicarDescuentos({ d, onClose, onAplicado }) {
  const [aplicando, setAplicando] = useState(false);
  const [error, setError] = useState('');
  const { seleccion, resumen, mes, anno } = d;
  const renovaciones = seleccion.filter(s => s.fila.esRenovacion).length;

  useEffect(() => {
    const alPulsar = (e) => { if (e.key === 'Escape' && !aplicando) onClose(); };
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, [onClose, aplicando]);

  const aplicar = async () => {
    setAplicando(true);
    setError('');
    try {
      const r = await d.aplicar();
      onAplicado(r);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'No se pudieron aplicar los descuentos.');
      setAplicando(false);
    }
  };

  return (
    <div className="modal show d-block" tabIndex="-1" role="dialog" aria-modal="true" aria-labelledby="tituloAplicarDescuentos"
         style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable" style={{ maxWidth: 620 }}>
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title" id="tituloAplicarDescuentos">
              <i className="bi bi-percent me-2" />Aplicar descuentos de {MESES[mes - 1]} {anno}
            </h5>
            <button type="button" className="btn-close" onClick={onClose} disabled={aplicando} aria-label="Cerrar" />
          </div>

          <div className="modal-body">
            <p className="mb-3">
              Se rebajará la cuota de mantenimiento de <strong>{seleccion.length}</strong> contrato(s) por un total de{' '}
              <strong>S/ {soles(resumen.totalSeleccion)}</strong>. Cobranza cobrará el importe rebajado y el estado de
              cuenta mostrará el descuento aparte.
            </p>

            <table className="table table-sm small mb-3 desc-tabla-modal">
              <thead>
                <tr>
                  <th>Tienda</th>
                  <th>Inquilino</th>
                  <th>Cuota</th>
                  <th className="text-end">Descuento</th>
                  <th className="text-end">Queda</th>
                </tr>
              </thead>
              <tbody>
                {seleccion.map(({ fila, descuento }) => (
                  <tr key={fila.reg}>
                    <td className="fw-semibold">{fila.tienda}</td>
                    <td>
                      {fila.inquilino || '—'}
                      {fila.esRenovacion && <span className="badge text-bg-light border ms-1">Renovación</span>}
                    </td>
                    <td className="text-nowrap">Mant. {periodoCorto(fila.mesDestino, fila.annoDestino)}</td>
                    <td className="text-end text-nowrap">S/ {soles(descuento)}</td>
                    <td className="text-end text-nowrap">S/ {soles(Number(fila.saldoDestino) - descuento)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th colSpan={3} className="text-end">Total</th>
                  <th className="text-end text-nowrap">S/ {soles(resumen.totalSeleccion)}</th>
                  <th />
                </tr>
              </tfoot>
            </table>

            {renovaciones > 0 && (
              <div className="alert alert-warning py-2 small mb-2">
                <i className="bi bi-exclamation-triangle me-1" />
                {renovaciones === 1 ? 'Un contrato es una renovación' : `${renovaciones} contratos son renovaciones`}:
                la tienda no estuvo libre. Aplíquelo solo si corresponde.
              </div>
            )}
            <p className="small text-muted mb-0">
              Puede quitar un descuento después, mientras su cuota no se cobre.
            </p>

            {error && <div className="alert alert-danger py-2 small mt-3 mb-0" role="alert">{error}</div>}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={aplicando}>Cancelar</button>
            <BotonQueGraba className="btn btn-primary" onClick={aplicar} disabled={aplicando}>
              {aplicando ? <ButtonSpinner /> : <i className="bi bi-check2-circle me-1" />}
              Aplicar {seleccion.length} descuento(s)
            </BotonQueGraba>
          </div>
        </div>
      </div>
    </div>
  );
}
