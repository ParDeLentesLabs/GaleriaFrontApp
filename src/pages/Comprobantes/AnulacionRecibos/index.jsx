import React, { useState, useCallback, useContext } from 'react';
import { CardHeader } from '../shared';
import cobranzasService from '../../../api/services/cobranzasService';
import egresoCajaService from '../../../api/services/egresoCajaService';
import ModalSeleccionTienda from './ModalSeleccionTienda';
import ModalSeleccionPiso from './ModalSeleccionPiso';
import { formatNumber, esDolares } from '../../../utils/formatters';
import { ButtonSpinner } from '../../../components/Spinner';
import { useReimpresionRecibo } from '../../../components/recibos/useReimpresionRecibo';
import BotonQueGraba from '../../../components/BotonQueGraba';
import { egresoParaImprimir, imprimirReciboEgreso } from '../../../components/recibos/imprimirReciboEgreso';
import { AuthContext } from '../../../context/AuthContext';
import { useConstanciaAnulacion } from '../../../components/recibos/useConstanciaAnulacion';

const fmt = (v) => formatNumber(v, 2);
// El motivo queda registrado con quién anula y la hora: se exige uno con algo de contenido (el API acepta hasta 400).
const MOTIVO_MINIMO = 5;
const MOTIVO_MAXIMO = 400;
// La API manda la fecha sin hora: new Date('AAAA-MM-DD') es medianoche UTC y en Lima
// mostraba el día anterior.
const fmtFecha = (f) => {
  const [y, m, d] = String(f ?? '').slice(0, 10).split('-');
  return y && m && d ? `${d}/${m}/${y}` : '—';
};

function AnulacionRecibosView({ onBack }) {
  const reimpresion = useReimpresionRecibo();
  const authCtx = useContext(AuthContext);
  const galeria = authCtx?.selectedGaleria?.nombreComercial || authCtx?.selectedGaleria?.razonSocial || 'Galería Exportadores';
  const [imprimiendoEgreso, setImprimiendoEgreso] = useState(null);
  const [errorEgreso, setErrorEgreso] = useState(null);
  // ── Filtros ────────────────────────────────────────────────────────────────
  const [filtros, setFiltros] = useState({ recibo: '', tienda: '', piso: '', cliente: '', grupo: '' });
  const setF = (k) => (e) => setFiltros((prev) => ({ ...prev, [k]: e.target.value }));

  // ── Modales de selección ───────────────────────────────────────────────────
  const [modalTienda, setModalTienda] = useState(false);
  const [modalPiso,   setModalPiso]   = useState(false);

  // ── Estado tabla ───────────────────────────────────────────────────────────
  const [rows, setRows]       = useState([]);
  const [buscado, setBuscado] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  // ── Confirmación ──────────────────────────────────────────────────────────
  const [confirmRow, setConfirmRow]     = useState(null);   // fila del historial
  const [movDetail, setMovDetail]       = useState(null);   // detalle completo del recibo
  const [anulando, setAnulando]         = useState(false);
  const [errorModal, setErrorModal]     = useState(null);
  const [successMsg, setSuccessMsg]     = useState(null);
  // Constancia de anulación (A4/PDF): al anular un cobro y para volver a sacarla después.
  const constancia = useConstanciaAnulacion();
  const [ultimaAnulada, setUltimaAnulada] = useState(null);
  const [resumen, setResumen]           = useState(null);   // qué pasaría al anular (cuotas, caja), del API
  const [cargandoResumen, setCargandoResumen] = useState(false);
  const [motivo, setMotivo]             = useState('');

  // ── Buscar ─────────────────────────────────────────────────────────────────
  const handleBuscar = useCallback(async () => {
    const { recibo, tienda, piso, cliente, grupo } = filtros;
    const hayFiltro = recibo.trim() || tienda.trim() || piso.trim() || cliente.trim() || grupo;
    if (!hayFiltro) { setError('Ingresa al menos un filtro.'); return; }

    setLoading(true); setError(null); setSuccessMsg(null); setBuscado(false);
    try {
      // Si hay número de recibo exacto: buscar directamente
      if (recibo.trim()) {
        const mov = await cobranzasService.getMovimientoByRecibo(recibo.trim());
        setRows([{
          movimientoId: mov.id,
          recibo: mov.recibo,
          fecha: mov.fecha,
          tienda: mov.codigo ?? mov.tienda,
          inquilino: mov.afiliado,
          dni: mov.dni,
          concepto: mov.concepto,
          grupo: mov.grupo,
          // La API devuelve 'DOLARES' (nunca 'D'): se mostraba «S/» y el monto vacío.
          monto: esDolares(mov.moneda) ? (mov.montoD ?? mov.montoS) : (mov.montoS ?? mov.montoD),
          moneda: mov.moneda,
          piso: mov.piso,
          estado: mov.estado ?? true,
          op: mov.op,
          _raw: mov,
        }]);
      } else {
        const esEgreso = grupo === 'EC';
        const data = await cobranzasService.getHistorial({
          tienda: tienda.trim() || undefined,
          piso: piso.trim() || undefined,
          busqueda: cliente.trim() || undefined,
          grupo: esEgreso ? undefined : (grupo || undefined),
          tipoOp: esEgreso ? 'EC' : 'I',
          // Esta pantalla es la unica que necesita ver los anulados: para eso esta.
          incluirAnulados: true,
        });
        setRows(data.map((i) => ({ ...i, op: esEgreso ? 'EC' : 'I', _raw: null })));
      }
      setBuscado(true);
    } catch (err) {
      const msg = err?.response?.data?.message ?? err?.response?.data ?? 'No se encontraron resultados.';
      setError(msg); setRows([]);
    } finally {
      setLoading(false);
    }
  }, [filtros]);

  const handleLimpiar = () => {
    setFiltros({ recibo: '', tienda: '', piso: '', cliente: '', grupo: '' });
    setRows([]); setBuscado(false); setError(null); setSuccessMsg(null);
  };

  // ── Seleccionar recibo para anular ────────────────────────────────────────
  const handleSeleccionar = useCallback(async (row) => {
    setErrorModal(null);
    setMotivo('');
    setResumen(null);
    // Lo que pasará al anular (cuotas que vuelven a deberse, caja del día): si no llega, se anula igual como antes.
    setCargandoResumen(true);
    cobranzasService.getResumenAnulacion(row.recibo)
      .then(setResumen)
      .catch(() => setResumen(null))
      .finally(() => setCargandoResumen(false));
    if (row._raw) {
      setMovDetail(row._raw); setConfirmRow(row); return;
    }
    try {
      const mov = await cobranzasService.getMovimientoByRecibo(row.recibo);
      setMovDetail(mov); setConfirmRow(row);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? `No se pudo obtener el detalle del recibo ${row.recibo}.`);
    }
  }, []);

  // ── Confirmar anulación ───────────────────────────────────────────────────
  const handleConfirmar = useCallback(async () => {
    if (!confirmRow) return;
    if (motivo.trim().length < MOTIVO_MINIMO) {
      setErrorModal(`Escriba el motivo de la anulación (al menos ${MOTIVO_MINIMO} letras): queda registrado con su nombre y la hora.`);
      return;
    }
    setAnulando(true); setErrorModal(null);
    try {
      const result = await cobranzasService.anularRecibo(confirmRow.recibo, motivo.trim());
      setSuccessMsg(result.mensaje);
      setUltimaAnulada(String(confirmRow.op ?? '').toUpperCase() === 'EC' ? null : { recibo: confirmRow.recibo, tienda: confirmRow.tienda, reg: confirmRow.reg });
      setRows((prev) => prev.map((r) =>
        r.recibo === confirmRow.recibo ? { ...r, estado: false } : r
      ));
      setConfirmRow(null); setMovDetail(null); setResumen(null); setMotivo('');
    } catch (err) {
      const msg = err?.response?.data?.message ?? err?.response?.data ?? 'Error al anular el recibo.';
      setErrorModal(msg);
    } finally {
      setAnulando(false);
    }
  }, [confirmRow, motivo]);

  // ── Reimprimir ─────────────────────────────────────────────────────────────
  const handleReimprimir = useCallback(async (row) => {
    setErrorEgreso(null);
    if (String(row.op ?? '').toUpperCase() !== 'EC') { reimpresion.reimprimir(row.recibo); return; }
    setImprimiendoEgreso(row.recibo);
    try {
      const egreso = await egresoCajaService.getByRecibo(row.recibo);
      if (!imprimirReciboEgreso(egresoParaImprimir(egreso), { galeria, reimpresion: true }))
        setErrorEgreso('El navegador bloqueó la ventana de impresión: permita las ventanas emergentes de este sitio.');
    } catch (e) {
      setErrorEgreso(e?.response?.data?.message ?? `No se pudo leer el egreso ${row.recibo} para imprimirlo.`);
    } finally {
      setImprimiendoEgreso(null);
    }
  }, [reimpresion, galeria]);

  const handleCerrarModal = () => { setConfirmRow(null); setMovDetail(null); setErrorModal(null); setResumen(null); setMotivo(''); };

  const esEgreso = resumen?.op === 'EC';
  const motivoListo = motivo.trim().length >= MOTIVO_MINIMO;
  const puedeAnular = resumen ? resumen.puedeAnular : true;

  const onKeyDown = (e) => { if (e.key === 'Enter') handleBuscar(); };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="card shadow-sm">
      <div className="card-body p-4">
        <CardHeader
          title="Anulación de Recibos"
          description="Busca por recibo, tienda, piso o cliente y selecciona el recibo a anular"
        />

        {/* ── Panel de filtros ── */}
        <div className="bg-light border rounded p-3 mb-4">
          <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom small">FILTROS DE BÚSQUEDA</h6>
          <div className="row g-3 align-items-end">
            <div className="col-md-2">
              <label htmlFor="anulacion-recibos-n-recibo" className="form-label fw-semibold small mb-1">N° Recibo</label>
              <input id="anulacion-recibos-n-recibo" className="form-control form-control-sm" placeholder="000123"
                value={filtros.recibo} onChange={setF('recibo')} onKeyDown={onKeyDown} />
            </div>
            <div className="col-md-2">
              <label htmlFor="anulacion-recibos-tienda" className="form-label fw-semibold small mb-1">Tienda</label>
              <div className="input-group input-group-sm">
                <input id="anulacion-recibos-tienda" className="form-control form-control-sm" placeholder="Número de tienda"
                  value={filtros.tienda}
                  onChange={(e) => setFiltros((p) => ({ ...p, tienda: e.target.value.toUpperCase() }))}
                  onKeyDown={onKeyDown} />
                <button className="btn btn-outline-secondary" type="button"
                  title="Elegir tienda de una lista" aria-label="Elegir tienda de una lista"
                  onClick={() => setModalTienda(true)}>
                  <i className="bi bi-list-ul" />
                </button>
              </div>
            </div>
            <div className="col-md-2">
              <label htmlFor="anulacion-recibos-piso" className="form-label fw-semibold small mb-1">Piso</label>
              <div className="input-group input-group-sm">
                <input id="anulacion-recibos-piso" className="form-control form-control-sm" placeholder="Piso"
                  value={filtros.piso} onChange={setF('piso')} onKeyDown={onKeyDown} />
                <button className="btn btn-outline-secondary" type="button"
                  title="Elegir piso de una lista" aria-label="Elegir piso de una lista"
                  onClick={() => setModalPiso(true)}>
                  <i className="bi bi-list-ul" />
                </button>
              </div>
            </div>
            <div className="col-md-2">
              <label htmlFor="anulacion-recibos-cliente-dni" className="form-label fw-semibold small mb-1">Cliente / DNI</label>
              <input id="anulacion-recibos-cliente-dni" className="form-control form-control-sm" placeholder="Nombre o DNI"
                value={filtros.cliente} onChange={setF('cliente')} onKeyDown={onKeyDown} />
            </div>
            <div className="col-md-2">
              <label htmlFor="anulacion-recibos-grupo" className="form-label fw-semibold small mb-1">Grupo</label>
              <select id="anulacion-recibos-grupo" className="form-select form-select-sm" value={filtros.grupo} onChange={setF('grupo')}>
                <option value="">Todos (cobros)</option>
                <option value="ALQUILER">Alquiler</option>
                <option value="MANTENIMIENTO">Mantenimiento</option>
                <option value="EC">Egreso Caja</option>
              </select>
            </div>
            <div className="col-md-2 d-flex gap-2">
              <button
                className="btn btn-primary btn-sm flex-fill d-flex align-items-center justify-content-center gap-1"
                onClick={handleBuscar}
                disabled={loading}
                title="Buscar los recibos que cumplan los filtros"
              >
                {loading
                  ? <ButtonSpinner />
                  : <i className="bi bi-search" />}
                Buscar
              </button>
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={handleLimpiar}
                title="Limpiar filtros"
                aria-label="Limpiar filtros"
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>
          </div>
        </div>

        {/* ── Mensajes ── */}
        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 py-2 mb-3">
            <i className="bi bi-exclamation-triangle-fill" />{error}
          </div>
        )}
        {errorEgreso && (
          <div className="alert alert-danger d-flex align-items-center gap-2 py-2 mb-3">
            <i className="bi bi-exclamation-triangle-fill" />{errorEgreso}
          </div>
        )}
        {successMsg && (
          <div className="alert alert-success d-flex align-items-center gap-2 py-2 mb-3">
            <i className="bi bi-check-circle-fill" />{successMsg}
            {ultimaAnulada && (
              <button type="button" className="btn btn-sm btn-outline-success ms-2" disabled={constancia.cargando}
                onClick={() => constancia.abrir(ultimaAnulada)}>
                <i className="bi bi-file-earmark-text me-1" />Constancia de anulación
              </button>
            )}
          </div>
        )}

        {/* ── Tabla de resultados ── */}
        {buscado && (
          rows.length === 0 ? (
            <div className="text-center text-muted py-4">
              <i className="bi bi-inbox fs-3 d-block mb-2" />Sin resultados para los filtros indicados.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-sm table-hover table-bordered align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Recibo</th>
                    <th>Fecha</th>
                    <th>Tienda</th>
                    <th>Piso</th>
                    <th>Cliente</th>
                    <th>Grupo</th>
                    <th>Concepto</th>
                    <th className="text-end">Monto</th>
                    <th className="text-center">Estado</th>
                    <th className="col-acciones text-center">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => {
                    const anulado = row.estado === false || row.estado === 0;
                    return (
                      <tr key={row.movimientoId ?? i} className={anulado ? 'table-secondary text-muted' : ''}>
                        <td className="fw-semibold">{row.recibo ?? '—'}</td>
                        <td>{fmtFecha(row.fecha)}</td>
                        <td>{row.tienda ?? '—'}</td>
                        <td>{row.piso ?? '—'}</td>
                        <td>{row.inquilino || row.dni || '—'}</td>
                        <td>{row.grupo ?? '—'}</td>
                        <td>{row.concepto ?? '—'}</td>
                        <td className="text-end">
                          {esDolares(row.moneda)
                            ? `$ ${fmt(row.monto)}`
                            : `S/ ${fmt(row.monto)}`}
                        </td>
                        <td className="text-center">
                          {anulado
                            ? <span className="badge bg-secondary">ANULADO</span>
                            : <span className="badge bg-success">ACTIVO</span>}
                        </td>
                        <td className="text-center text-nowrap">
                          <button
                            className="btn btn-sm btn-outline-secondary me-1"
                            onClick={() => handleReimprimir(row)}
                            disabled={!row.recibo || reimpresion.buscando || imprimiendoEgreso === row.recibo}
                            title={String(row.op ?? '').toUpperCase() === 'EC' ? 'Reimprimir el recibo de egreso' : 'Reimprimir el recibo'}
                          >
                            {imprimiendoEgreso === row.recibo ? <ButtonSpinner /> : <i className="bi bi-printer" />}
                          </button>
                          {anulado && String(row.op ?? '').toUpperCase() !== 'EC' && (
                            <button
                              className="btn btn-sm btn-outline-secondary me-1"
                              onClick={() => constancia.abrir({ recibo: row.recibo, tienda: row.tienda, reg: row.reg })}
                              disabled={constancia.cargando}
                              title="Constancia de anulación: quién, cuándo, por qué y qué deuda volvió a quedar pendiente"
                            >
                              <i className="bi bi-file-earmark-text" />
                            </button>
                          )}
                          <BotonQueGraba
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleSeleccionar(row)}
                            disabled={anulado}
                            title={anulado ? 'Ya anulado' : 'Anular recibo'}
                          >
                            <i className="bi bi-trash3" />
                          </BotonQueGraba>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="text-muted small mt-2">{rows.length} registro(s) encontrado(s)</div>
            </div>
          )
        )}

        {/* ── Botón Salir ── */}
        <div className="d-flex justify-content-end mt-4">
          <button className="btn btn-outline-dark" onClick={onBack}>
            <i className="bi bi-arrow-left me-1" />Volver
          </button>
        </div>
      </div>

      {/* ── Modales de selección ── */}
      <ModalSeleccionTienda
        open={modalTienda}
        onClose={() => setModalTienda(false)}
        onSelect={(item) => setFiltros((p) => ({ ...p, tienda: item.tienda ?? '' }))}
      />
      <ModalSeleccionPiso
        open={modalPiso}
        onClose={() => setModalPiso(false)}
        onSelect={(item) => setFiltros((p) => ({ ...p, piso: String(item.nivel ?? item.nombre ?? '') }))}
      />

      {/* ── Modal de confirmación ── */}
      {confirmRow && (
        <div className="modal d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,.45)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-warning-subtle">
                <h5 className="modal-title">
                  <i className="bi bi-exclamation-triangle-fill text-warning me-2" />
                  Confirmar Anulación
                </h5>
                <button type="button" className="btn-close" onClick={handleCerrarModal} disabled={anulando} />
              </div>
              <div className="modal-body">
                <p className="mb-3">¿Está seguro que desea anular el siguiente recibo?</p>
                {movDetail ? (
                  <table className="table table-sm table-bordered mb-0">
                    <tbody>
                      <tr><th style={{ width: '40%' }}>Recibo</th><td>{movDetail.recibo}</td></tr>
                      <tr><th>Fecha</th><td>{fmtFecha(movDetail.fecha)}</td></tr>
                      <tr><th>Tienda</th><td>{movDetail.codigo ?? movDetail.tienda ?? '—'}</td></tr>
                      <tr><th>Piso</th><td>{movDetail.piso ?? confirmRow.piso ?? '—'}</td></tr>
                      <tr><th>Grupo</th><td>{movDetail.grupo ?? '—'}</td></tr>
                      <tr><th>Concepto</th><td>{movDetail.concepto ?? '—'}</td></tr>
                      <tr>
                        <th>Monto</th>
                        <td>
                          {esDolares(movDetail.moneda)
                            ? `$ ${fmt(movDetail.montoD)}`
                            : `S/ ${fmt(movDetail.montoS)}`}
                        </td>
                      </tr>
                      <tr><th>Cliente / DNI</th><td>{movDetail.afiliado ?? movDetail.dni ?? '—'}</td></tr>
                    </tbody>
                  </table>
                ) : (
                  <table className="table table-sm table-bordered mb-0">
                    <tbody>
                      <tr><th style={{ width: '40%' }}>Recibo</th><td>{confirmRow.recibo}</td></tr>
                      <tr><th>Tienda</th><td>{confirmRow.tienda ?? '—'}</td></tr>
                      <tr><th>Grupo</th><td>{confirmRow.grupo ?? '—'}</td></tr>
                      <tr>
                        <th>Monto</th>
                        <td>
                          {esDolares(confirmRow.moneda)
                            ? `$ ${fmt(confirmRow.monto)}`
                            : `S/ ${fmt(confirmRow.monto)}`}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                )}
                {cargandoResumen && (
                  <div className="small text-muted mt-3"><ButtonSpinner />Calculando qué pasará…</div>
                )}
                {resumen && !resumen.puedeAnular && (
                  <div className="alert alert-danger mt-3 py-2 mb-0" role="alert">
                    <i className="bi bi-x-octagon me-1" />{(resumen.impedimentos ?? []).join(' ')}
                  </div>
                )}
                {resumen && resumen.puedeAnular && (resumen.efectos ?? []).length > 0 && (
                  <div className="border rounded p-2 mt-3 small bg-light" data-testid="anulacion-efectos">
                    <div className="fw-semibold mb-1"><i className="bi bi-list-check me-1" />Qué pasará al anular</div>
                    <ul className="mb-0 ps-3">
                      {resumen.efectos.map((e) => (
                        <li key={e} className={/otro día/.test(e) ? 'text-danger fw-semibold' : undefined}>{e}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="mt-3">
                  <label htmlFor="anulacion-motivo" className="form-label small fw-semibold mb-1">
                    Motivo de la anulación <span className="text-danger">*</span>
                  </label>
                  <textarea
                    id="anulacion-motivo"
                    className="form-control form-control-sm"
                    rows={2}
                    maxLength={MOTIVO_MAXIMO}
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    placeholder="Ej.: cobro duplicado, monto mal digitado, se cobró a otra tienda…"
                    disabled={anulando || !puedeAnular}
                  />
                  <div className="d-flex justify-content-between form-text">
                    <span>Queda registrado con su nombre y la hora.</span>
                    <span>{motivo.trim().length}/{MOTIVO_MAXIMO}</span>
                  </div>
                </div>
                {errorModal && (
                  <div className="alert alert-danger mt-3 py-2 mb-0">
                    <i className="bi bi-exclamation-circle me-1" />{errorModal}
                  </div>
                )}
                <div className="alert alert-warning mt-3 py-2 mb-0">
                  <i className="bi bi-info-circle me-1" />
                  {esEgreso
                    ? <>Esta acción deja el egreso sin efecto en la caja y <strong>no se puede deshacer</strong>.</>
                    : <>Esta acción devuelve la deuda que el recibo pagó y <strong>no se puede deshacer</strong>.</>}
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={handleCerrarModal} disabled={anulando}>
                  Cancelar
                </button>
                <BotonQueGraba
                  className="btn btn-danger"
                  onClick={handleConfirmar}
                  disabled={anulando || !motivoListo || !puedeAnular}
                  title={!puedeAnular ? 'Este recibo ya no se puede anular' : !motivoListo ? 'Escriba primero el motivo de la anulación' : undefined}
                >
                  {anulando
                    ? <><ButtonSpinner />Anulando…</>
                    : <><i className="bi bi-trash3 me-1" />Confirmar Anulación</>}
                </BotonQueGraba>
              </div>
            </div>
          </div>
        </div>
      )}
      {reimpresion.error && (
        <div className="alert alert-danger py-2 small mt-2 mb-0">{reimpresion.error}</div>
      )}
      {reimpresion.modales}
      {constancia.visor}
      {constancia.error && (
        <div className="alert alert-warning position-fixed bottom-0 end-0 m-3 py-2 small" style={{ zIndex: 1200 }}>{constancia.error}</div>
      )}
    </div>
  );
}

export default AnulacionRecibosView;
