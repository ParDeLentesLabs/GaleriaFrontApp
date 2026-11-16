import React from 'react';
import { formatDateTime, formatNumber } from '../../../../utils/formatters';

// La API manda la hora de Lima sin zona («2026-10-04T14:08:39»): se muestra tal cual, sin segundos.
const fechaHora = (valor) => (valor ? formatDateTime(valor).slice(0, 16) : '—');

/**
 * Cada cambio del factor del servicio: desde cuándo, cuánto y quién lo guardó. Se anota al guardar lecturas
 * con un factor distinto del último; el de arriba es el vigente, el que trae la pantalla al abrir.
 */
export default function ModalHistorialFactor({ show, onClose, servicio, historial = [] }) {
  if (!show) return null;

  return (
    <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true"
         aria-labelledby="titulo-historial-factor" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header text-white border-0 py-3" style={{ background: servicio.color }}>
            <h5 id="titulo-historial-factor" className="modal-title fs-6 fw-bold mb-0 d-flex align-items-center">
              <i className="bi bi-clock-history me-2" />Historial del factor de {servicio.nombreCorto}
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} aria-label="Cerrar" />
          </div>
          <div className="modal-body p-0">
            <table className="table table-sm table-striped align-middle mb-0" style={{ fontSize: '0.85rem' }}>
              <thead className="table-light">
                <tr>
                  <th className="ps-3">Desde</th>
                  <th className="text-end">S/ por {servicio.unidad}</th>
                  <th className="pe-3">Lo guardó</th>
                </tr>
              </thead>
              <tbody>
                {historial.map((h, i) => (
                  <tr key={`${h.fechaRegistro}-${i}`} className={i === 0 ? 'fw-semibold' : ''}>
                    <td className="ps-3">
                      {fechaHora(h.fechaRegistro)}
                      {i === 0 && <span className="badge bg-success ms-2">Vigente</span>}
                    </td>
                    <td className="text-end">{formatNumber(h.factor, 2)}</td>
                    <td className="pe-3">{h.usuario || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="modal-footer border-0 py-2">
            <small className="text-muted me-auto">Se anota al guardar lecturas con un factor distinto del último.</small>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onClose}>Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
