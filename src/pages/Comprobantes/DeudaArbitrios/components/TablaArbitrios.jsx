import React from 'react';
import Spinner from '../../../../components/Spinner';
import { estadoFila, metros, soles } from '../hooks/useArbitrios';

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const ESTADOS = {
  SIN_CONTRATO: { clase: 'text-body-tertiary',    texto: 'Sin contrato'  },
  FALTA:        { clase: 'text-secondary',        texto: 'Falta generar' },
  PORCOBRAR:    { clase: 'text-primary',          texto: 'Por cobrar'    },
  PARCIAL:      { clase: 'text-warning-emphasis', texto: 'Cobro parcial' },
  COBRADO:      { clase: 'text-success',          texto: 'Cobrado'       },
};

export default function TablaArbitrios({ rows, rowsFiltrados, loadingGrilla, cambiarMonto, loadingGen }) {
  if (loadingGrilla) {
    return (
      <div className="bg-white rounded shadow-sm border py-5 text-center">
        <Spinner />
        <div className="text-muted small mt-2">Calculando los arbitrios de todas las tiendas…</div>
      </div>
    );
  }

  return (
    <div className="table-responsive bg-white rounded shadow-sm border"
         style={{ maxHeight: '58vh', overflowY: 'auto' }}>
      <table className="table table-hover table-sm align-middle mb-0" style={{ fontSize: '0.85rem' }}>
        <thead className="table-light sticky-top" style={{ top: 0 }}>
          <tr>
            <th style={{ width: 130 }}>Tienda</th>
            <th>Cliente</th>
            <th className="text-end" style={{ width: 90 }}>m²</th>
            <th className="text-end" style={{ width: 140 }}>Arbitrio S/</th>
            <th style={{ width: 170 }}>Estado</th>
          </tr>
        </thead>
        <tbody>
          {rowsFiltrados.length === 0 ? (
            <tr>
              <td colSpan={5} className="text-center text-secondary py-4">
                {rows.length === 0
                  ? 'No hay tiendas activas en el catálogo.'
                  : 'Ninguna tienda coincide con el filtro.'}
              </td>
            </tr>
          ) : rowsFiltrados.map(row => {
            const estado = estadoFila(row);
            const cfg = ESTADOS[estado];
            const falta = estado === 'FALTA';
            const sinContrato = estado === 'SIN_CONTRATO';
            const editado = falta && num(row.monto) !== num(row.montoCalculado);

            return (
              <tr key={row.tiendaId} className={falta ? '' : 'text-body-secondary'}>
                <td>
                  <span className="fw-semibold">{row.codigo}</span>
                  {row.piso && <div className="text-muted" style={{ fontSize: '0.72rem' }}>{row.piso}</div>}
                </td>

                <td>
                  {sinContrato
                    ? <span className="fst-italic text-body-tertiary">Libre</span>
                    : row.cliente || <span className="text-body-tertiary">—</span>}
                </td>

                <td className="text-end" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {metros(row.metraje)}
                </td>

                <td className="text-end p-1" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {falta ? (
                    <>
                      <input
                        type="number" step="0.01" min="0"
                        className={`form-control form-control-sm text-end ${editado ? 'border-warning' : ''}`}
                        style={{ fontSize: '0.85rem' }}
                        value={row.monto === 0 ? '' : row.monto}
                        placeholder="0.00"
                        disabled={loadingGen}
                        onChange={e => cambiarMonto(row.tiendaId, e.target.value)}
                        aria-label={`Arbitrio de la tienda ${row.codigo}`}
                      />
                      {editado && (
                        <div className="text-muted pe-1" style={{ fontSize: '0.68rem' }}>
                          calculado {soles(row.montoCalculado)}
                        </div>
                      )}
                    </>
                  ) : (
                    <span className={`pe-2 ${sinContrato ? '' : 'fw-semibold'}`}>
                      {soles(sinContrato ? row.montoCalculado : row.montoGenerado)}
                    </span>
                  )}
                </td>

                <td>
                  <span className={cfg.clase}>{cfg.texto}</span>
                  {sinContrato && (
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>a cargo de la galería</div>
                  )}
                  {!falta && !sinContrato && (
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                      Recibo {row.reciboGenerado || '—'}
                      {estado === 'PARCIAL' && ` · cobrado ${soles(row.pagadoMes)}`}
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
