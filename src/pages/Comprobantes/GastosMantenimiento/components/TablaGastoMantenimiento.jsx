import React from 'react';
import Spinner, { ButtonSpinner } from '../../../../components/Spinner';
import { estadoFila, puedeGenerar } from '../hooks/useGastosMantenimiento';

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const ESTADOS = {
  PENDIENTE: { clase: 'bg-light text-dark border', icono: 'bi-circle',        texto: 'Sin generar' },
  GENERADA:  { clase: 'bg-info text-dark',         icono: 'bi-receipt',       texto: 'Generada'    },
  PARCIAL:   { clase: 'bg-warning text-dark',      icono: 'bi-hourglass-split', texto: 'Parcial'   },
  COBRADA:   { clase: 'bg-success',                icono: 'bi-check-circle-fill', texto: 'Cobrada' },
};

function CeldaEstado({ row }) {
  const estado = estadoFila(row);
  const cfg = ESTADOS[estado];
  const titulo = row.yaGenerada
    ? `Recibo ${row.reciboMes || '—'} · S/ ${num(row.montoMes).toFixed(2)}`
      + (num(row.pagadoMes) > 0 ? ` · cobrado S/ ${num(row.pagadoMes).toFixed(2)}` : '')
    : 'Todavía no se generó el cargo de este mes para esta tienda.';

  return (
    <div title={titulo}>
      <span className={`badge ${cfg.clase}`} style={{ fontSize: '0.68rem' }}>
        <i className={`bi ${cfg.icono} me-1`} />{cfg.texto}
      </span>
      {row.yaGenerada && row.reciboMes && (
        <div className="text-muted" style={{ fontSize: '0.68rem' }}>N° {row.reciboMes}</div>
      )}
    </div>
  );
}

export default function TablaGastoMantenimiento({
  rows, rowsFiltrados, loadingGrilla,
  seleccionada, setSeleccionada, onGrillaKeyDown,
  toggleMarca, marcarTodo, cambiarMonto,
  generarUna, generandoPuesto, loadingGen,
}) {
  const marcablesVisibles = rowsFiltrados.filter(r => !r.yaGenerada);
  const todasMarcadas = marcablesVisibles.length > 0 && marcablesVisibles.every(r => r.marcado);

  if (loadingGrilla) {
    return (
      <div className="bg-white rounded shadow-sm border py-5 text-center">
        <Spinner />
        <div className="text-muted small mt-2">Leyendo el padrón del período…</div>
      </div>
    );
  }

  return (
    <>
      <div className="table-responsive bg-white rounded shadow-sm border"
           style={{ maxHeight: '58vh', overflowY: 'auto' }}
           tabIndex={0} onKeyDown={onGrillaKeyDown}>
        <table className="table table-bordered table-hover table-sm align-middle mb-0"
               style={{ fontSize: '0.82rem' }}>
          <thead className="table-dark text-center sticky-top" style={{ top: 0 }}>
            <tr>
              <th style={{ width: 42 }}>
                <input
                  type="checkbox"
                  className="form-check-input mt-0"
                  checked={todasMarcadas}
                  disabled={marcablesVisibles.length === 0}
                  onChange={() => marcarTodo(!todasMarcadas)}
                  title={todasMarcadas ? 'Desmarcar las visibles' : 'Marcar las visibles pendientes'}
                />
              </th>
              <th style={{ width: 78 }}>Tienda</th>
              <th style={{ width: 110 }}>Piso</th>
              <th>Cliente</th>
              <th style={{ width: 78 }}>Metraje</th>
              <th style={{ width: 120 }}>Monto S/.</th>
              <th style={{ width: 110 }}>Estado</th>
              <th style={{ width: 62 }}>Generar</th>
            </tr>
          </thead>
          <tbody>
            {rowsFiltrados.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center text-secondary py-4">
                  {rows.length === 0
                    ? 'No hay tiendas activas en el padrón.'
                    : 'Ninguna tienda coincide con el filtro.'}
                </td>
              </tr>
            ) : rowsFiltrados.map(row => {
              const enFoco = row.reg === seleccionada;
              const generable = puedeGenerar(row);
              const generandoEsta = generandoPuesto === row.puesto;
              return (
                <tr key={row.reg}
                    onClick={() => setSeleccionada(row.reg)}
                    style={{
                      cursor: 'pointer',
                      background: enFoco ? '#cfe2ff' : (row.yaGenerada ? '#f6f8fa' : '#fff'),
                      opacity: row.yaGenerada ? 0.85 : 1,
                    }}>
                  <td className="text-center" onClick={e => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      className="form-check-input mt-0"
                      checked={!!row.marcado}
                      disabled={row.yaGenerada}
                      onChange={() => toggleMarca(row.reg)}
                      title={row.yaGenerada
                        ? 'Ya tiene el cargo de este mes'
                        : 'Incluir en la generación masiva'}
                    />
                  </td>
                  <td className="text-center fw-medium">{row.puesto}</td>
                  <td>{row.pisoNombre}</td>
                  <td>
                    {row.nombre}
                    {row.sinCliente && (
                      <span className="badge bg-warning-subtle text-warning-emphasis border ms-2"
                            style={{ fontSize: '0.62rem' }}
                            title="La tienda no tiene cliente registrado: solo se conoce la etiqueta del local.">
                        sin cliente
                      </span>
                    )}
                    {row.tieneCliente && row.local && row.local !== row.nombre && (
                      <div className="text-muted" style={{ fontSize: '0.68rem' }}>{row.local}</div>
                    )}
                  </td>
                  <td className="text-end">{num(row.metraje).toFixed(2)}</td>
                  <td className="p-0">
                    {row.yaGenerada ? (
                      <div className="text-end pe-2 text-secondary fw-semibold">
                        {num(row.montoMes).toFixed(2)}
                      </div>
                    ) : (
                      <input
                        type="number" step="0.01" min="0"
                        className="form-control form-control-sm text-end border-0 fw-semibold text-primary h-100"
                        style={{ fontSize: '0.82rem', background: 'transparent', width: '100%' }}
                        value={row.monto === 0 ? '' : row.monto}
                        placeholder="0.00"
                        onChange={e => cambiarMonto(row.reg, e.target.value)}
                        onClick={e => e.stopPropagation()}
                        title="Importe de esta tienda. Puede editarlo antes de generar."
                      />
                    )}
                  </td>
                  <td className="text-center"><CeldaEstado row={row} /></td>
                  <td className="text-center" onClick={e => e.stopPropagation()}>
                    <button
                      className={`btn btn-sm ${generable ? 'btn-outline-success' : 'btn-outline-secondary'}`}
                      style={{ padding: '0 .4rem', lineHeight: 1.6 }}
                      disabled={!generable || generandoEsta || loadingGen}
                      onClick={() => generarUna(row)}
                      title={row.yaGenerada
                        ? 'Esta tienda ya tiene el cargo del período'
                        : (generable
                            ? `Generar solo el cargo de la tienda ${row.puesto}`
                            : 'Escriba el importe para poder generarlo')}
                    >
                      {generandoEsta ? <ButtonSpinner /> : <i className="bi bi-lightning-charge" />}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-2 text-muted mb-0" style={{ fontSize: '0.75rem' }}>
        <i className="bi bi-info-circle me-1" />
        Clic en la fila para enfocarla · <kbd>Espacio</kbd> marca o desmarca · <kbd>↑</kbd><kbd>↓</kbd> navega ·
        el rayo genera el cargo de una sola tienda.
      </p>
    </>
  );
}
