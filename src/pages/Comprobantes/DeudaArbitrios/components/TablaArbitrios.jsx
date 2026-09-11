import React, { useRef, useState } from 'react';
import Spinner from '../../../../components/Spinner';
import { estadoFila, estaEditado, esEditable, metros, sinMetraje, soles } from '../hooks/useArbitrios';

const ESTADOS = {
  SIN_CONTRATO: { clase: 'text-body-tertiary',    texto: 'Sin contrato' },
  COBRAR:       { clase: 'text-primary',          texto: 'Se le cobrará' },
  NO_COBRAR:    { clase: 'text-body-secondary',   texto: 'Desmarcada' },
  SIN_IMPORTE:  { clase: 'text-warning-emphasis', texto: 'Importe cero' },
  PORCOBRAR:    { clase: 'text-primary',          texto: 'Guardada · por cobrar' },
  PARCIAL:      { clase: 'text-warning-emphasis', texto: 'Guardada · cobro parcial' },
  COBRADO:      { clase: 'text-success',          texto: 'Guardada · cobrada' },
};

const VACIO = {
  pendientes:  'No queda ninguna tienda con contrato por guardar en este período.',
  desmarcadas: 'No hay tiendas desmarcadas: al guardar se les cobra a todas las que tienen importe.',
  guardadas:   'Todavía no se guardó el arbitrio de ninguna tienda en este período.',
  sin:         'Todas las tiendas tienen contrato.',
  sinMetraje:  'Todas las tiendas tienen metraje.',
};

/** El metraje solo se cambia en el mantenimiento de tiendas: el enlace abre esa tienda allí. */
const enlaceTienda = (tiendaId) => `/mantenimiento/tiendas?editar=${tiendaId}`;

const aTexto = (v) => (Number(v) > 0 ? Number(v).toFixed(2) : '');

function detalleEstado(estado, row) {
  switch (estado) {
    case 'SIN_CONTRATO': return 'a cargo de la galería';
    case 'COBRAR':       return estaEditado(row) ? 'importe escrito a mano' : null;
    case 'NO_COBRAR':    return row.excluidaEnPeriodo ? 'así quedó en el último guardado' : 'no se le cobrará';
    case 'SIN_IMPORTE':  return 'no se le cobrará';
    case 'PARCIAL':      return `Recibo ${row.reciboGenerado || '—'} · pagado ${soles(row.pagadoMes)}`;
    default:             return `Recibo ${row.reciboGenerado || '—'}`;
  }
}

/**
 * Importe a pagar. Se escribe como texto (hasta dos decimales, con punto o coma) para no pelear
 * con el cursor mientras se teclea; al salir del campo queda con sus dos decimales. Enter y las
 * flechas pasan a la tienda siguiente o a la anterior.
 */
function CampoMonto({ tienda, valor, editado, disabled, onCambiar, onMover }) {
  // Mientras se escribe manda el borrador; fuera del campo se ve el importe de la fila, que
  // puede cambiar por «Copiar del mes anterior» o «Volver al calculado».
  const [borrador, setBorrador] = useState(null);
  const texto = borrador ?? aTexto(valor);

  return (
    <input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      data-arb-monto=""
      className={`form-control form-control-sm text-end ${editado ? 'border-warning bg-warning-subtle' : ''}`}
      style={{ fontSize: '0.85rem', fontVariantNumeric: 'tabular-nums' }}
      value={texto}
      placeholder="0.00"
      disabled={disabled}
      aria-label={`Arbitrio a pagar de la tienda ${tienda}`}
      onFocus={e => { setBorrador(aTexto(valor)); e.target.select(); }}
      onBlur={() => setBorrador(null)}
      onChange={e => {
        const t = e.target.value.replace(',', '.').trim();
        if (!/^\d{0,7}(\.\d{0,2})?$/.test(t)) return;
        setBorrador(t);
        onCambiar(t === '' || t === '.' ? 0 : Number(t));
      }}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); onMover(e.currentTarget, 1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); onMover(e.currentTarget, -1); }
      }}
    />
  );
}

export default function TablaArbitrios({
  rows, rowsFiltrados, vista, filtro, loadingGrilla, loadingGen,
  cambiarCobrar, cambiarMonto, restablecerMonto,
}) {
  const cuerpo = useRef(null);

  if (loadingGrilla) {
    return (
      <div className="bg-white rounded shadow-sm border py-5 text-center">
        <Spinner />
        <div className="text-muted small mt-2">Calculando los arbitrios de todas las tiendas…</div>
      </div>
    );
  }

  const moverFoco = (actual, paso) => {
    const campos = Array.from(cuerpo.current?.querySelectorAll('input[data-arb-monto]:not(:disabled)') ?? []);
    campos[campos.indexOf(actual) + paso]?.focus();
  };

  const mensajeVacio = rows.length === 0
    ? 'No hay tiendas activas en el catálogo.'
    : filtro.trim()
      ? 'Ninguna tienda coincide con el filtro.'
      : VACIO[vista] ?? 'No hay tiendas que mostrar.';

  return (
    <div className="table-responsive bg-white rounded shadow-sm border"
         style={{ maxHeight: 'max(280px, calc(100vh - 555px))', overflowY: 'auto' }}>
      <table className="table table-hover table-sm align-middle mb-0" style={{ fontSize: '0.85rem' }}>
        <thead className="table-light sticky-top" style={{ top: 0, zIndex: 2 }}>
          <tr>
            <th className="text-center" style={{ width: 64 }}>Cobrar</th>
            <th style={{ width: 120 }}>Tienda</th>
            <th>Cliente</th>
            <th className="text-end" style={{ width: 110 }}
                title="Del catálogo de tiendas: se cambia en Mantenimiento → Tiendas">m²</th>
            <th className="text-end" style={{ width: 110 }}>Calculado S/</th>
            <th className="text-end" style={{ width: 150 }}>A pagar S/</th>
            <th style={{ width: 210 }}>Estado</th>
          </tr>
        </thead>
        <tbody ref={cuerpo} style={{ fontVariantNumeric: 'tabular-nums' }}>
          {rowsFiltrados.length === 0 ? (
            <tr>
              <td colSpan={7} className="text-center text-secondary py-4">{mensajeVacio}</td>
            </tr>
          ) : rowsFiltrados.map(row => {
            const estado = estadoFila(row);
            const cfg = ESTADOS[estado];
            const editable = esEditable(row);
            const editado = estaEditado(row);
            const desmarcada = estado === 'NO_COBRAR';
            const sinM = sinMetraje(row);
            const detalle = detalleEstado(estado, row);

            return (
              <tr key={row.tiendaId}
                  className={!editable ? 'text-body-secondary' : desmarcada ? 'table-light text-body-secondary' : ''}>
                <td className="text-center">
                  {editable ? (
                    <input type="checkbox" className="form-check-input m-0"
                           style={{ width: '1.15rem', height: '1.15rem', cursor: 'pointer' }}
                           checked={row.cobrar} disabled={loadingGen}
                           onChange={e => cambiarCobrar(row.tiendaId, e.target.checked)}
                           aria-label={`Cobrar el arbitrio a la tienda ${row.codigo}`} />
                  ) : row.tieneContrato ? (
                    <i className="bi bi-lock-fill text-body-tertiary" title="Ya guardada: su deuda está en Cobranzas" />
                  ) : null}
                </td>

                <td>
                  <span className="fw-semibold">{row.codigo}</span>
                  {row.piso && <div className="text-muted" style={{ fontSize: '0.72rem' }}>{row.piso}</div>}
                </td>

                <td>
                  {row.tieneContrato
                    ? row.cliente || <span className="text-body-tertiary">—</span>
                    : <span className="fst-italic text-body-tertiary">Libre</span>}
                </td>

                <td className="text-end">
                  <a href={enlaceTienda(row.tiendaId)} target="_blank" rel="noopener noreferrer"
                     className={`text-decoration-none ${sinM ? 'text-warning-emphasis fw-semibold' : 'link-body-emphasis'}`}
                     style={{ borderBottom: '1px dotted currentColor' }}
                     title="Abrir la tienda en Mantenimiento → Tiendas para cambiar su metraje">
                    {sinM ? <><i className="bi bi-exclamation-triangle me-1" />Sin metraje</> : metros(row.metraje)}
                  </a>
                </td>

                <td className="text-end text-body-secondary">{soles(row.montoCalculado)}</td>

                <td className="text-end py-1">
                  {editable ? (
                    <div className="d-flex align-items-center justify-content-end gap-1">
                      {editado && row.cobrar && (
                        <button type="button" className="btn btn-link btn-sm p-0 text-secondary"
                                onClick={() => restablecerMonto(row.tiendaId)} disabled={loadingGen}
                                title={`Volver al calculado: S/ ${soles(row.montoCalculado)}`}
                                aria-label={`Volver al importe calculado de la tienda ${row.codigo}`}>
                          <i className="bi bi-arrow-counterclockwise" />
                        </button>
                      )}
                      <div style={{ width: 104 }}>
                        <CampoMonto tienda={row.codigo} valor={row.monto} editado={editado}
                                    disabled={loadingGen || !row.cobrar}
                                    onCambiar={(monto) => cambiarMonto(row.tiendaId, monto)}
                                    onMover={moverFoco} />
                      </div>
                    </div>
                  ) : row.tieneContrato ? (
                    <span className="pe-2 fw-semibold text-body">{soles(row.montoGenerado)}</span>
                  ) : (
                    <span className="pe-2 text-body-tertiary">—</span>
                  )}
                </td>

                <td>
                  <span className={cfg.clase}>{cfg.texto}</span>
                  {detalle && <div className="text-muted" style={{ fontSize: '0.72rem' }}>{detalle}</div>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
