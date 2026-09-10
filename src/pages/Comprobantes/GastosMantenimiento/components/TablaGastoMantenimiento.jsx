import React from 'react';
import Spinner, { ButtonSpinner } from '../../../../components/Spinner';
import { estadoFila, puedeGenerar } from '../hooks/useGastosMantenimiento';

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const soles = (v) => num(v).toFixed(2);

/**
 * Cuatro palabras, no cuatro insignias de colores: lo único que el usuario necesita saber
 * de cada fila es si le falta el cargo del mes, y si ya se cobró.
 */
const ESTADOS = {
  FALTA:     { clase: 'text-secondary',       texto: 'Falta generar' },
  PORCOBRAR: { clase: 'text-primary',         texto: 'Por cobrar'    },
  PARCIAL:   { clase: 'text-warning-emphasis', texto: 'Cobro parcial' },
  COBRADO:   { clase: 'text-success',         texto: 'Cobrado'       },
};

export default function TablaGastoMantenimiento({
  rows, rowsFiltrados, loadingGrilla,
  cambiarMonto, generarUna, generandoPuesto, loadingGen,
}) {
  if (loadingGrilla) {
    return (
      <div className="bg-white rounded shadow-sm border py-5 text-center">
        <Spinner />
        <div className="text-muted small mt-2">Leyendo el padrón del período…</div>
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
            <th className="text-end" style={{ width: 80 }}>m²</th>
            <th className="text-end" style={{ width: 130 }}>Importe S/</th>
            <th style={{ width: 150 }}>Estado</th>
            <th style={{ width: 96 }} />
          </tr>
        </thead>
        <tbody>
          {rowsFiltrados.length === 0 ? (
            <tr>
              <td colSpan={6} className="text-center text-secondary py-4">
                {rows.length === 0
                  ? 'No hay tiendas activas en el padrón.'
                  : 'Ninguna tienda coincide con el filtro.'}
              </td>
            </tr>
          ) : rowsFiltrados.map(row => {
            const estado = estadoFila(row);
            const cfg = ESTADOS[estado];
            const falta = estado === 'FALTA';
            const generable = puedeGenerar(row);
            const generandoEsta = generandoPuesto === row.puesto;

            return (
              <tr key={row.reg} className={falta ? '' : 'text-body-secondary'}>
                <td>
                  <span className="fw-semibold">{row.puesto}</span>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>{row.pisoNombre}</div>
                </td>

                <td>{row.nombre}</td>

                <td className="text-end">{soles(row.metraje)}</td>

                <td className="text-end p-1">
                  {falta ? (
                    <input
                      type="number" step="0.01" min="0"
                      className="form-control form-control-sm text-end"
                      style={{ fontSize: '0.85rem' }}
                      value={row.monto === 0 ? '' : row.monto}
                      placeholder="0.00"
                      onChange={e => cambiarMonto(row.reg, e.target.value)}
                      aria-label={`Importe de la tienda ${row.puesto}`}
                    />
                  ) : (
                    <span className="fw-semibold pe-2">{soles(row.montoMes)}</span>
                  )}
                </td>

                <td>
                  <span className={cfg.clase}>{cfg.texto}</span>
                  {/* El recibo y lo ya cobrado son el detalle de ese estado, no otra columna */}
                  {!falta && (
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                      Recibo {row.reciboMes || '—'}
                      {estado === 'PARCIAL' && ` · cobrado ${soles(row.pagadoMes)}`}
                    </div>
                  )}
                </td>

                <td className="text-end">
                  {falta && (
                    <button
                      className="btn btn-sm btn-outline-success"
                      style={{ fontSize: '0.76rem' }}
                      disabled={!generable || generandoEsta || loadingGen}
                      onClick={() => generarUna(row)}
                      title={generable
                        ? `Generar el cargo solo de la tienda ${row.puesto}`
                        : 'Escriba el importe para poder generarlo'}
                    >
                      {generandoEsta ? <ButtonSpinner /> : 'Generar'}
                    </button>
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
