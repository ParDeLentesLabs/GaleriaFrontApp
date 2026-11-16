import React, { useEffect, useMemo, useState } from 'react';
import arbitriosService from '../../../../api/services/arbitriosService';
import { factorTexto, fechaHora, metros, soles } from '../hooks/useArbitrios';

// En el orden en que se revisan. Los dos últimos solo aparecen en guardados de cuando el
// arbitrio se cargaba como deuda al inquilino.
const RESULTADOS = {
  GENERADA:     { texto: 'Registrada',             clase: 'text-success' },
  EXCLUIDA:     { texto: 'Desmarcada',             clase: 'text-danger-emphasis' },
  SIN_MONTO:    { texto: 'Importe cero',           clase: 'text-warning-emphasis' },
  YA_GENERADA:  { texto: 'Con cargo (antiguo)',    clase: 'text-secondary' },
  SIN_CONTRATO: { texto: 'Sin contrato (antiguo)', clase: 'text-body-tertiary' },
};

const mensajeError = (e, alterno) => e?.response?.data?.message ?? e?.message ?? alterno;

/**
 * Cada guardado de arbitrios con la foto de todas las tiendas: qué metraje y qué factor tenían,
 * cuánto dio el cálculo y cuánto quedó a pagar. El vigente de cada período es el último.
 */
export default function ModalHistorialArbitrios({ onClose }) {
  const [generaciones, setGeneraciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [seleccion, setSeleccion] = useState(null);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);
  const [resultado, setResultado] = useState('TODOS');
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    let vivo = true;
    arbitriosService.getGeneraciones()
      .then(data => { if (vivo) setGeneraciones(Array.isArray(data) ? data : []); })
      .catch(e => { if (vivo) setError(mensajeError(e, 'No se pudo leer el historial.')); })
      .finally(() => { if (vivo) setCargando(false); });
    return () => { vivo = false; };
  }, []);

  useEffect(() => {
    const alPulsar = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, [onClose]);

  // La lista viene del más nuevo al más viejo: el primero de cada período es el vigente.
  const vigentes = useMemo(() => {
    const vistos = new Set();
    const ids = new Set();
    for (const g of generaciones) {
      const clave = `${g.anno}-${g.mes}`;
      if (!vistos.has(clave)) {
        vistos.add(clave);
        ids.add(g.id);
      }
    }
    return ids;
  }, [generaciones]);

  const abrir = async (id) => {
    setCargandoDetalle(true);
    setError('');
    try {
      const data = await arbitriosService.getGeneracion(id);
      setSeleccion(data);
      setResultado('TODOS');
      setBusqueda('');
    } catch (e) {
      setError(mensajeError(e, 'No se pudo abrir ese guardado.'));
    } finally {
      setCargandoDetalle(false);
    }
  };

  const conteos = useMemo(() => {
    const c = { TODOS: 0 };
    for (const d of seleccion?.detalle ?? []) {
      c.TODOS += 1;
      c[d.resultado] = (c[d.resultado] ?? 0) + 1;
    }
    return c;
  }, [seleccion]);

  const detalleVisible = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return (seleccion?.detalle ?? []).filter(d =>
      (resultado === 'TODOS' || d.resultado === resultado)
      && (!q || d.codigo?.toLowerCase().includes(q) || d.cliente?.toLowerCase().includes(q)));
  }, [seleccion, resultado, busqueda]);

  const cab = seleccion?.cabecera;

  return (
    <div className="modal show d-block" tabIndex="-1" role="dialog" aria-modal="true"
         aria-labelledby="tituloHistorialArbitrios"
         style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-xl">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title" id="tituloHistorialArbitrios">
              <i className="bi bi-clock-history me-2" />
              {cab
                ? `Arbitrios de ${cab.periodo} · guardado el ${fechaHora(cab.fechaRegistro)}`
                : 'Historial de guardados de arbitrios'}
              {cab && vigentes.has(cab.id) && <span className="badge text-bg-success ms-2 align-middle">vigente</span>}
            </h5>
            <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar" />
          </div>

          <div className="modal-body">
            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            {!seleccion ? (
              cargando ? (
                <div className="text-muted small">Cargando…</div>
              ) : generaciones.length === 0 ? (
                <div className="text-muted small">Todavía no se guardaron arbitrios.</div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover table-sm align-middle mb-0" style={{ fontSize: '0.84rem' }}>
                    <thead className="table-light">
                      <tr>
                        <th>Guardado</th>
                        <th>Período</th>
                        <th className="text-end">Factor</th>
                        <th className="text-end">Tiendas</th>
                        <th className="text-end">Registradas</th>
                        <th className="text-end">A pagar</th>
                        <th className="text-end">Desmarcadas</th>
                        <th>Usuario</th>
                      </tr>
                    </thead>
                    <tbody style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {generaciones.map(g => (
                        <tr key={g.id} role="button" style={{ cursor: 'pointer' }}
                            onClick={() => !cargandoDetalle && abrir(g.id)}>
                          <td className="text-nowrap">{fechaHora(g.fechaRegistro)}</td>
                          <td className="fw-semibold text-nowrap">
                            {g.periodo}
                            {vigentes.has(g.id) && <span className="badge text-bg-success ms-2">vigente</span>}
                            {g.redondeo && (
                              <span className="badge text-bg-light border ms-1" title="Importes en soles enteros">redondeado</span>
                            )}
                          </td>
                          <td className="text-end">S/ {factorTexto(g.factor)}</td>
                          <td className="text-end">{g.totalTiendas}</td>
                          <td className="text-end">{g.generadas}</td>
                          <td className="text-end">S/ {soles(g.totalGenerado)}</td>
                          <td className="text-end">{g.excluidas || '—'}</td>
                          <td>{g.usuario || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="form-text">
                    Pulse un guardado para ver la foto de cada tienda. Volver a guardar un mes reemplaza al vigente.
                  </div>
                </div>
              )
            ) : (
              <>
                <div className="d-flex flex-wrap gap-3 small mb-3" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  <span>
                    Factor <strong>S/ {factorTexto(cab.factor)}</strong> por m²
                    {cab.redondeo ? ' · en soles enteros' : ' · con céntimos'}
                  </span>
                  <span>{cab.totalTiendas} tiendas · {metros(cab.totalMetros)} m²</span>
                  <span>Calculado <strong>S/ {soles(cab.totalCalculado)}</strong></span>
                  <span>A pagar <strong>S/ {soles(cab.totalGenerado)}</strong> ({cab.generadas} tiendas)</span>
                  {cab.excluidas > 0 && <span>Desmarcadas <strong>{cab.excluidas}</strong></span>}
                  {cab.sinContrato > 0 && (
                    <span>Sin contrato <strong>S/ {soles(cab.totalSinContrato)}</strong> ({cab.sinContrato})</span>
                  )}
                  <span className="text-muted">{cab.usuario || '—'}</span>
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                  <div className="btn-group btn-group-sm flex-wrap" role="group" aria-label="Filtrar por resultado">
                    {['TODOS', ...Object.keys(RESULTADOS).filter(r => conteos[r])].map(r => (
                      <button key={r} type="button"
                              className={`btn ${resultado === r ? 'btn-secondary' : 'btn-outline-secondary'}`}
                              onClick={() => setResultado(r)}>
                        {r === 'TODOS' ? 'Todas' : RESULTADOS[r].texto} ({conteos[r] ?? 0})
                      </button>
                    ))}
                  </div>
                  <input type="text" className="form-control form-control-sm" style={{ maxWidth: 260 }}
                         placeholder="Buscar tienda o cliente…" aria-label="Buscar tienda o cliente"
                         value={busqueda} onChange={e => setBusqueda(e.target.value)} />
                </div>

                <div className="table-responsive border rounded" style={{ maxHeight: '50vh', overflowY: 'auto' }}>
                  <table className="table table-sm align-middle mb-0" style={{ fontSize: '0.82rem' }}>
                    <thead className="table-light sticky-top" style={{ top: 0 }}>
                      <tr>
                        <th>Tienda</th>
                        <th>Cliente</th>
                        <th className="text-end">m²</th>
                        <th className="text-end">Calculado</th>
                        <th className="text-end">A pagar</th>
                        <th>Resultado</th>
                      </tr>
                    </thead>
                    <tbody style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {detalleVisible.map(d => {
                        const cfg = RESULTADOS[d.resultado] ?? { texto: d.resultado, clase: '' };
                        return (
                          <tr key={d.tiendaId}>
                            <td>
                              <span className="fw-semibold">{d.codigo}</span>
                              {d.piso && <div className="text-muted" style={{ fontSize: '0.7rem' }}>{d.piso}</div>}
                            </td>
                            <td>{d.cliente || <span className="fst-italic text-body-tertiary">Sin contrato</span>}</td>
                            <td className="text-end">{metros(d.metraje)}</td>
                            <td className="text-end">{soles(d.montoCalculado)}</td>
                            <td className={`text-end ${d.montoFinal !== d.montoCalculado ? 'fw-semibold' : ''}`}>
                              {soles(d.montoFinal)}
                            </td>
                            <td className={cfg.clase}>{cfg.texto}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          <div className="modal-footer">
            {seleccion && (
              <button type="button" className="btn btn-outline-secondary me-auto" onClick={() => setSeleccion(null)}>
                <i className="bi bi-arrow-left me-1" />Todos los guardados
              </button>
            )}
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
