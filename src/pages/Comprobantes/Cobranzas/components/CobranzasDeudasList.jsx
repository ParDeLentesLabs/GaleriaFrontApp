import React from 'react';

const MONTH_NAMES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

function formatPeriodo(deuda) {
  if (deuda.fInicio) {
    const d = new Date(deuda.fInicio);
    if (!isNaN(d)) return `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
  }
  if (deuda.mes && deuda.anno) return `${MONTH_NAMES[deuda.mes - 1]} ${deuda.anno}`;
  if (deuda.fecha) {
    const d = new Date(deuda.fecha);
    if (!isNaN(d)) return `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
  }
  return '—';
}

function CobranzasDeudasList({ deudas, seleccionadas, onToggle, onToggleAll, cargando }) {
  if (cargando) {
    return (
      <div className="d-flex align-items-center gap-2 text-muted small py-2">
        <span className="spinner-border spinner-border-sm" role="status" />
        Cargando deudas pendientes…
      </div>
    );
  }

  if (!deudas || deudas.length === 0) return null;

  const todasSeleccionadas = deudas.length > 0 && deudas.every(d => seleccionadas.has(d.movimientoId));

  return (
    <div className="mb-3">
      <div className="d-flex align-items-center justify-content-between mb-1">
        <span className="text-muted small fw-semibold">
          <i className="bi bi-calendar3 me-1"></i>Cuotas pendientes ({deudas.length})
        </span>
        <button
          type="button"
          className="btn btn-link btn-sm py-0 text-decoration-none"
          onClick={onToggleAll}
        >
          {todasSeleccionadas ? 'Deseleccionar todo' : 'Seleccionar todo'}
        </button>
      </div>
      <div style={{ maxHeight: 160, overflowY: 'auto' }} className="border rounded">
        <table className="table table-sm table-hover mb-0" style={{ fontSize: '0.8rem' }}>
          <thead className="table-light sticky-top" style={{ top: 0 }}>
            <tr>
              <th style={{ width: 32 }}></th>
              <th>Período</th>
              <th className="text-end">Monto</th>
              <th className="text-center" style={{ width: 60 }}>Mon.</th>
            </tr>
          </thead>
          <tbody>
            {deudas.map(d => {
              const isChecked = seleccionadas.has(d.movimientoId);
              // La DB puede guardar 'Soles'/'SOLES' — comparar sin distinguir mayúsculas
              const esSoles = String(d.moneda || 'SOLES').toUpperCase() === 'SOLES';
              const monto = esSoles
                ? (d.montoS != null ? d.montoS : (d.montoD ?? 0))
                : (d.montoD != null && d.montoD !== 0 ? d.montoD : (d.montoS ?? 0));
              const moneda = esSoles ? 'S/' : '$';
              return (
                <tr
                  key={d.movimientoId}
                  className={isChecked ? 'table-primary' : ''}
                  style={{ cursor: 'pointer' }}
                  onClick={() => onToggle(d.movimientoId, monto, d.moneda)}
                >
                  <td className="text-center align-middle">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={isChecked}
                      onChange={() => onToggle(d.movimientoId, monto, d.moneda)}
                      onClick={e => e.stopPropagation()}
                    />
                  </td>
                  <td className="align-middle">{formatPeriodo(d)}</td>
                  <td className="text-end align-middle fw-semibold">
                    {moneda} {Number(monto).toFixed(2)}
                  </td>
                  <td className="text-center align-middle text-muted">{d.moneda === 'SOLES' ? 'S/' : '$'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CobranzasDeudasList;
