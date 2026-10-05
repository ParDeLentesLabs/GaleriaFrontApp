import React from 'react';
import { ESTADOS, fechaCorta, fechaLocal, periodoCorto, soles } from '../hooks/useDescuentos';
import BotonQueGraba from '../../../../components/BotonQueGraba';

function Estado({ fila }) {
  const e = ESTADOS[fila.estado] ?? ESTADOS.SIN_MANTENIMIENTO;
  const detalle = {
    APLICADO: fila.fechaAplicacion
      ? `Aplicado el ${fechaLocal(fila.fechaAplicacion, true)}${fila.usuarioAplicacion ? ` por ${fila.usuarioAplicacion}` : ''}`
      : 'Aplicado',
    SIN_MANTENIMIENTO: 'No se generó el mantenimiento de ese mes para el contrato: genérelo en Gastos de Mantenimiento.',
    SIN_DEUDA_PENDIENTE: 'El mantenimiento del mes ya se cobró y no hay otra cuota pendiente que pueda recibir el descuento. '
      + 'Genere el mantenimiento del mes siguiente.',
    POR_APLICAR: 'Rebaja la cuota de mantenimiento que se cobra.',
  }[fila.estado];
  return <span className={`badge ${e.clase}`} title={detalle}>{e.texto}</span>;
}

/** Cuota que recibe (o recibió) el descuento. */
function Destino({ fila }) {
  if (!fila.mesDestino) return <span className="text-muted">—</span>;
  const inicio = fila.fechaInicio.slice(0, 7);
  const destino = `${fila.annoDestino}-${String(fila.mesDestino).padStart(2, '0')}`;
  return (
    <>
      <div>Mant. {periodoCorto(fila.mesDestino, fila.annoDestino)}</div>
      {fila.estado === 'POR_APLICAR' && (
        <div className="desc-sub">
          saldo S/ {soles(fila.saldoDestino)}
          {destino !== inicio && <span className="text-warning-emphasis"> · el mes de inicio ya se cobró</span>}
        </div>
      )}
    </>
  );
}

export default function TablaDescuentos({ d, onQuitar, deshabilitado }) {
  const { visibles, aplicables, marcados, importes, errores } = d;
  const todos = aplicables.length > 0 && aplicables.every(f => marcados.has(f.reg));

  return (
    <div className="table-responsive desc-tabla">
      <table className="table table-sm table-hover align-middle mb-0">
        <thead>
          <tr>
            <th className="text-center" style={{ width: 36 }}>
              <input type="checkbox" className="form-check-input" checked={todos}
                     disabled={aplicables.length === 0 || deshabilitado} onChange={d.toggleTodos}
                     aria-label="Marcar todos los descuentos por aplicar" />
            </th>
            <th>Tienda</th>
            <th>Inquilino</th>
            <th>Inicio</th>
            <th className="text-end">Mantenimiento del mes</th>
            <th className="text-end" style={{ minWidth: 130 }}>Descuento S/</th>
            <th className="text-end">Neto S/</th>
            <th>Se aplica a</th>
            <th>Estado</th>
            <th aria-label="Acciones" />
          </tr>
        </thead>
        <tbody>
          {visibles.map(f => {
            const porAplicar = f.estado === 'POR_APLICAR';
            const aplicado = f.estado === 'APLICADO';
            const marcado = marcados.has(f.reg);
            const error = porAplicar && marcado ? errores[f.reg] : '';
            const valor = importes[f.reg] ?? '';
            const descuento = aplicado ? Number(f.descuentoAplicado) : Number(String(valor).replace(',', '.')) || 0;
            const neto = f.mantenimiento - (porAplicar || aplicado ? descuento : 0);
            return (
              <tr key={f.reg}
                  className={marcado ? 'table-active' : (!porAplicar && !aplicado ? 'text-body-secondary' : '')}
                  onClick={() => !deshabilitado && d.toggle(f)}
                  style={{ cursor: porAplicar && !deshabilitado ? 'pointer' : 'default' }}>
                <td className="text-center" onClick={e => e.stopPropagation()}>
                  <input type="checkbox" className="form-check-input" checked={marcado}
                         disabled={!porAplicar || deshabilitado} onChange={() => d.toggle(f)}
                         aria-label={`Aplicar descuento a la tienda ${f.tienda}`} />
                </td>
                <td>
                  <div className="fw-semibold">{f.tienda}</div>
                  {f.piso && <div className="desc-sub">{f.piso}</div>}
                </td>
                <td>
                  <div>{f.inquilino || '—'}</div>
                  <div className="desc-sub">
                    Contrato {f.reg}
                    {f.esRenovacion && (
                      <span className="badge text-bg-light border ms-1"
                            title="El contrato anterior del mismo inquilino termina el día en que empieza este: la tienda no estuvo libre y normalmente no corresponde descuento.">
                        Renovación
                      </span>
                    )}
                  </div>
                </td>
                <td className="text-nowrap">
                  <div>{fechaCorta(f.fechaInicio)}</div>
                  <div className="desc-sub">{f.diasSinOcupar} de {f.diasMes} días libres</div>
                </td>
                <td className="text-end text-nowrap">
                  {f.mantenimiento > 0 ? soles(f.mantenimiento) : <span className="text-muted">—</span>}
                  {f.pagadoMes > 0 && (
                    <div className="desc-sub">{f.mesCancelado ? 'cobrado' : `a cuenta ${soles(f.pagadoMes)}`}</div>
                  )}
                </td>
                <td className="text-end" onClick={e => e.stopPropagation()}>
                  {porAplicar ? (
                    <>
                      <input type="text" inputMode="decimal"
                             className={`form-control form-control-sm text-end desc-importe ${error ? 'is-invalid' : ''}`}
                             value={valor} disabled={!marcado || deshabilitado}
                             onChange={e => d.cambiarImporte(f.reg, e.target.value)}
                             aria-label={`Descuento de la tienda ${f.tienda}`}
                             aria-invalid={!!error} title={`Sugerido S/ ${soles(f.sugerido)} · máximo S/ ${soles(f.maximoDescuento)}`} />
                      {error
                        ? <div className="invalid-feedback d-block text-end">{error}</div>
                        : Math.round(Number(String(valor).replace(',', '.')) * 100) !== Math.round(f.sugerido * 100) && (
                          <button type="button" className="btn btn-link btn-sm p-0 desc-sub"
                                  onClick={() => d.restaurarSugerido(f)} disabled={deshabilitado}>
                            sugerido {soles(f.sugerido)}
                          </button>
                        )}
                    </>
                  ) : aplicado ? (
                    <span className="fw-semibold text-success-emphasis">− {soles(f.descuentoAplicado)}</span>
                  ) : (
                    <span className="text-muted" title="Descuento que correspondería">{f.sugerido > 0 ? soles(f.sugerido) : '—'}</span>
                  )}
                </td>
                <td className="text-end text-nowrap fw-semibold">
                  {f.mantenimiento > 0 && (porAplicar || aplicado) ? soles(neto) : ''}
                </td>
                <td className="text-nowrap"><Destino fila={f} /></td>
                <td>
                  <Estado fila={f} />
                  {aplicado && f.fechaAplicacion && (
                    <div className="desc-sub">{fechaLocal(f.fechaAplicacion)}{f.usuarioAplicacion ? ` · ${f.usuarioAplicacion}` : ''}</div>
                  )}
                </td>
                <td className="text-end" onClick={e => e.stopPropagation()}>
                  {aplicado && f.descuentoId && (
                    <BotonQueGraba className="btn btn-outline-danger btn-sm text-nowrap"
                            onClick={() => onQuitar(f)} disabled={deshabilitado}>
                      <i className="bi bi-arrow-counterclockwise me-1" />Quitar
                    </BotonQueGraba>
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
