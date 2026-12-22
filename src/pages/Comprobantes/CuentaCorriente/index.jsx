import React, { useContext, useMemo, useState } from 'react';
import { CardHeader } from '../shared';
import cobranzasService from '../../../api/services/cobranzasService';
import mantenimientoService from '../../../api/services/mantenimientoService';
import { AuthContext } from '../../../context/AuthContext';
import VisorImpresion from '../../../components/impresion/VisorImpresion';
import { documentoEstadosCuenta } from '../../../components/impresion/reportes/estadoCuenta';
import ModalBuscarTienda from '../DeudaAlquiler/components/ModalBuscarTienda';
import { exportXlsx } from '../../../utils/exportXlsx';
import { formatNumber, simboloMoneda } from '../../../utils/formatters';
import { ButtonSpinner } from '../../../components/Spinner';
import useModulos from '../../../hooks/useModulos';
import { TIPOS_LINEA, conSaldoCorrido, ordenarLineas, tipoLinea, totalesPorMoneda } from '../../../utils/estadoCuenta';

const GRUPO_MAP = {
  alquiler:      'ALQUILER',
  mantenimiento: 'MANTENIMIENTO',
  ambos:         '',
};

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';
const fmtNum  = (v) => formatNumber(v, 2);

function CuentaCorrienteView({ onBack }) {
  // «Deudores» lee la lista del reporte de Deudores (módulo 4026): quien no lo tiene recibía 403 al pulsarlo.
  const { tiene } = useModulos();

  /* ── selección de tienda ── */
  const [showBuscar, setShowBuscar] = useState(false);
  const [tienda,    setTienda]    = useState('');
  const [inquilino, setInquilino] = useState('');
  const [reg,       setReg]       = useState('');
  const [piso,      setPiso]      = useState('');
  // CC-2 (P-05): los contratos de la tienda, para elegir uno (Reg) o ver todos.
  const [contratos, setContratos] = useState([]);

  /* ── impresión (CC-3 / P-05): estado de cuenta como FoxPro ctas.frx, suelto o en lote ── */
  const authCtx = useContext(AuthContext);
  const [visor, setVisor] = useState(null);
  const [imprimiendo, setImprimiendo] = useState(false);
  const [lote, setLote] = useState(null); // { grupo, piso, soloConSaldo }
  const [errorLote, setErrorLote] = useState('');

  /* ── filtro de grupo ── */
  const [tipoCta, setTipoCta] = useState('alquiler');

  /* ── resultado Estado de Cuenta ── */
  const [lineas,        setLineas]        = useState([]);
  const [cargandoCta,   setCargandoCta]   = useState(false);
  const [errorCta,      setErrorCta]      = useState('');
  const [consultado,    setConsultado]    = useState(false);

  /* ── resultado Deudores ── */
  const [deudores,       setDeudores]      = useState([]);
  const [cargandoDeu,    setCargandoDeu]   = useState(false);
  const [errorDeu,       setErrorDeu]      = useState('');
  const [vistaDeudores,  setVistaDeudores] = useState(false);

  /* ── selección desde modal ── */
  function handleSelectTienda(row) {
    setTienda(row.puesto ?? row.Puesto ?? '');
    setInquilino(row.nombre ?? row.Nombre ?? '');
    setReg('');           // «Todos»: la query devuelve todos los contratos de esa tienda; se puede elegir uno
    setPiso(row.piso ?? row.Piso ?? '');
    setContratos([]);
    const puesto = row.puesto ?? row.Puesto ?? '';
    if (puesto) {
      mantenimientoService.getSituacionActualByTienda(puesto)
        .then((data) => {
          const lista = Array.isArray(data) ? data : (data?.data ?? []);
          const vistos = new Set();
          // La búsqueda por tienda también trae parecidas (03 y 003): solo los de esta tienda.
          setContratos(lista.filter((c) => c?.reg && String(c.tienda ?? '').trim() === String(puesto).trim() && !vistos.has(c.reg) && vistos.add(c.reg))
            .sort((a, b) => Number(b.reg) - Number(a.reg)));
        })
        .catch(() => setContratos([]));
    }
    setLineas([]);
    setConsultado(false);
    setVistaDeudores(false);
  }

  /* ── consultar Estado de Cuenta ── */
  async function handleConsultar() {
    if (!tienda.trim()) { setErrorCta('Seleccione una tienda primero.'); return; }
    setErrorCta('');
    setCargandoCta(true);
    setVistaDeudores(false);
    setConsultado(false);
    try {
      const grupo = GRUPO_MAP[tipoCta];
      let result;
      if (grupo === '') {
        // Ambos: dos llamadas al API (ALQUILER + MANTENIMIENTO)
        const [alq, mant] = await Promise.all([
          cobranzasService.getEstadoCuenta(tienda.trim(), Number(reg) || 0, 'ALQUILER'),
          cobranzasService.getEstadoCuenta(tienda.trim(), Number(reg) || 0, 'MANTENIMIENTO'),
        ]);
        result = [...alq, ...mant];
      } else {
        result = await cobranzasService.getEstadoCuenta(tienda.trim(), Number(reg) || 0, grupo);
      }
      setLineas(ordenarLineas(result));
      setConsultado(true);
    } catch (e) {
      setErrorCta(e?.response?.data?.message ?? 'Error al consultar el estado de cuenta.');
    } finally {
      setCargandoCta(false);
    }
  }

  const opcionesImpresion = () => ({
    galeria: authCtx?.selectedGaleria?.nombreComercial || authCtx?.selectedGaleria?.razonSocial || '',
    usuario: authCtx?.user?.nombre || authCtx?.user?.username || '',
  });

  /** CC-3: imprime el estado de cuenta de la tienda (el contrato elegido o todos) en el formato de FoxPro. */
  async function handleImprimir() {
    if (!tienda.trim()) return;
    setImprimiendo(true);
    setErrorCta('');
    try {
      const grupos = GRUPO_MAP[tipoCta] ? [GRUPO_MAP[tipoCta]] : ['ALQUILER', 'MANTENIMIENTO'];
      const partes = await Promise.all(grupos.map((grupo) =>
        cobranzasService.getEstadosCuenta({ grupo, tienda: tienda.trim(), reg: Number(reg) || null })));
      const cartas = partes.flat();
      if (cartas.length === 0) { setErrorCta('No hay estado de cuenta para imprimir.'); return; }
      setVisor({
        documento: documentoEstadosCuenta(cartas, {
          ...opcionesImpresion(),
          titulo: `Estado de cuenta — tienda ${tienda.trim()}`,
          archivo: `estado_cuenta_${tienda.trim()}`,
        }),
        subtitulo: `Tienda ${tienda.trim()}${reg ? ` · Reg. ${reg}` : ''} · ${cartas.length} contrato(s)`,
      });
    } catch (e) {
      setErrorCta(e?.response?.data?.message ?? 'No se pudo armar el estado de cuenta.');
    } finally {
      setImprimiendo(false);
    }
  }

  /** P-05: estados de cuenta en lote (contratos vigentes, de un piso, solo los que deben), sin emitir memorándum. */
  async function handleImprimirLote() {
    if (!lote) return;
    setImprimiendo(true);
    setErrorLote('');
    try {
      const cartas = await cobranzasService.getEstadosCuenta({
        grupo: lote.grupo, piso: lote.piso.trim() || null, soloConSaldo: lote.soloConSaldo,
      });
      if (cartas.length === 0) { setErrorLote('Ningún contrato cumple con lo elegido.'); return; }
      setVisor({
        documento: documentoEstadosCuenta(cartas, {
          ...opcionesImpresion(),
          titulo: `Estados de cuenta — ${lote.grupo === 'MANTENIMIENTO' ? 'mantenimiento' : 'alquiler'}`,
          archivo: `estados_cuenta_${lote.grupo.toLowerCase()}`,
        }),
        subtitulo: `${cartas.length} contrato(s) · ${lote.grupo === 'MANTENIMIENTO' ? 'Mantenimiento' : 'Alquiler'}`
          + `${lote.piso.trim() ? ` · piso ${lote.piso.trim()}` : ''}${lote.soloConSaldo ? ' · solo los que deben' : ''}`,
      });
      setLote(null);
    } catch (e) {
      setErrorLote(e?.response?.data?.message ?? 'No se pudieron armar los estados de cuenta.');
    } finally {
      setImprimiendo(false);
    }
  }

  /* ── consultar Deudores ── */
  async function handleDeudores() {
    setErrorDeu('');
    setCargandoDeu(true);
    setVistaDeudores(true);
    setConsultado(false);
    try {
      const grupo = GRUPO_MAP[tipoCta];
      const result = await cobranzasService.getDeudores(grupo);
      setDeudores(result);
    } catch (e) {
      setErrorDeu(e?.response?.data?.message ?? 'Error al consultar deudores.');
    } finally {
      setCargandoDeu(false);
    }
  }

  /* ── totales Estado de Cuenta ──
     Cada línea va en su moneda: el alquiler puede estar en dólares y el mantenimiento en soles,
     así que el saldo se lleva por moneda y nunca se suman juntas. */
  const lineasConSaldo = useMemo(() => conSaldoCorrido(lineas), [lineas]);
  const totales = useMemo(() => totalesPorMoneda(lineas), [lineas]);

  return (
    <div className="card shadow-sm">
      {visor && <VisorImpresion documento={visor.documento} subtitulo={visor.subtitulo} onCerrar={() => setVisor(null)} />}
      {lote && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true" aria-labelledby="cta-lote-titulo"
          style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header py-2">
                <h5 className="modal-title fs-6" id="cta-lote-titulo"><i className="bi bi-printer me-2" />Estados de cuenta en lote</h5>
                <button type="button" className="btn-close" onClick={() => setLote(null)} aria-label="Cerrar" />
              </div>
              <div className="modal-body">
                <p className="small text-muted">Un estado de cuenta por contrato vigente, como el de FoxPro, sin emitir memorándum.</p>
                <div className="mb-2">
                  {['ALQUILER', 'MANTENIMIENTO'].map((g) => (
                    <div className="form-check form-check-inline" key={g}>
                      <input className="form-check-input" type="radio" name="cta-lote-grupo" id={`cta-lote-${g}`}
                        checked={lote.grupo === g} onChange={() => setLote({ ...lote, grupo: g })} />
                      <label className="form-check-label" htmlFor={`cta-lote-${g}`}>{g === 'ALQUILER' ? 'Alquiler' : 'Mantenimiento'}</label>
                    </div>
                  ))}
                </div>
                <div className="mb-2">
                  <label htmlFor="cta-lote-piso" className="form-label small fw-semibold mb-1">Piso <span className="fw-normal text-muted">(vacío: todos)</span></label>
                  <input id="cta-lote-piso" className="form-control form-control-sm" value={lote.piso}
                    onChange={(e) => setLote({ ...lote, piso: e.target.value })} placeholder="Ej.: Sotano 3" />
                </div>
                <div className="form-check">
                  <input className="form-check-input" type="checkbox" id="cta-lote-saldo" checked={lote.soloConSaldo}
                    onChange={(e) => setLote({ ...lote, soloConSaldo: e.target.checked })} />
                  <label className="form-check-label" htmlFor="cta-lote-saldo">Solo los que deben</label>
                </div>
                {errorLote && <div className="alert alert-warning py-2 mt-3 mb-0 small">{errorLote}</div>}
              </div>
              <div className="modal-footer py-2">
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setLote(null)}>Cancelar</button>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleImprimirLote} disabled={imprimiendo}>
                  {imprimiendo ? <><ButtonSpinner />Armando…</> : <><i className="bi bi-printer me-1" />Ver e imprimir</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="card-body p-4">
        <CardHeader
          title="Cuenta Corriente"
          description="Consulta de cargos y pagos por tienda. Equivale al reporte Cuenta Corriente del sistema anterior."
        />

        {/* ── Formulario de búsqueda ── */}
        <div className="bg-light rounded p-3 mb-3 border">
          <div className="row g-3 align-items-end">

            {/* Tienda */}
            <div className="col-md-2">
              <label htmlFor="cuenta-corriente-tienda" className="form-label fw-semibold" style={{ fontSize: '0.82rem' }}>
                Tienda
              </label>
              <div className="input-group input-group-sm">
                <input id="cuenta-corriente-tienda"
                  className="form-control"
                  value={tienda}
                  readOnly
                  placeholder="—"
                />
                <button
                  className="btn btn-outline-secondary"
                  type="button"
                  title="Buscar tienda"
                  onClick={() => setShowBuscar(true)}
                >
                  <i className="bi bi-search" />
                </button>
              </div>
            </div>

            {/* Inquilino */}
            <div className="col-md-4">
              <label htmlFor="cuenta-corriente-inquilino" className="form-label fw-semibold" style={{ fontSize: '0.82rem' }}>
                Inquilino
              </label>
              <input id="cuenta-corriente-inquilino" className="form-control form-control-sm" value={inquilino} readOnly placeholder="—" />
            </div>

            {/* Reg */}
            <div className="col-md-1">
              <label htmlFor="cuenta-corriente-reg" className="form-label fw-semibold" style={{ fontSize: '0.82rem' }}>
                Reg
              </label>
              <select id="cuenta-corriente-reg" className="form-select form-select-sm" value={reg} disabled={!tienda}
                      onChange={(e) => { setReg(e.target.value); setLineas([]); setConsultado(false); }}
                      title="El contrato de la tienda que se consulta e imprime (Todos: todos sus contratos)">
                <option value="">{tienda ? 'Todos' : '—'}</option>
                {contratos.map((c) => (
                  <option key={c.reg} value={c.reg}>{c.reg}{c.situacion ? ` · ${c.situacion}` : ''}</option>
                ))}
              </select>
            </div>

            {/* Piso */}
            <div className="col-md-1">
              <label htmlFor="cuenta-corriente-piso" className="form-label fw-semibold" style={{ fontSize: '0.82rem' }}>
                Piso
              </label>
              <input id="cuenta-corriente-piso" className="form-control form-control-sm" value={piso} readOnly placeholder="—" />
            </div>

            {/* Radios */}
            <div className="col-md-2">
              <label className="form-label fw-semibold" style={{ fontSize: '0.82rem' }}>
                Tipo
              </label>
              {['alquiler', 'mantenimiento', 'ambos'].map(opt => (
                <div className="form-check form-check-sm mb-0" key={opt}>
                  <input
                    className="form-check-input"
                    type="radio"
                    name="tipoCta"
                    id={`radio-${opt}`}
                    checked={tipoCta === opt}
                    onChange={() => { setTipoCta(opt); setLineas([]); setConsultado(false); setVistaDeudores(false); }}
                  />
                  <label className="form-check-label" htmlFor={`radio-${opt}`} style={{ fontSize: '0.82rem' }}>
                    {opt.charAt(0).toUpperCase() + opt.slice(1)}
                  </label>
                </div>
              ))}
            </div>

            {/* Botones */}
            <div className="col-md-2 d-grid gap-2">
              <button
                className="btn btn-primary btn-sm"
                onClick={handleConsultar}
                disabled={cargandoCta || !tienda}
              >
                {cargandoCta
                  ? <><ButtonSpinner />Consultando…</>
                  : <><i className="bi bi-eye me-1" />Ver Cta. Cte.</>
                }
              </button>
              {tiene(4026) && (
                <button
                  className="btn btn-warning btn-sm"
                  onClick={handleDeudores}
                  disabled={cargandoDeu}
                >
                  {cargandoDeu
                    ? <><ButtonSpinner />Cargando…</>
                    : <><i className="bi bi-exclamation-triangle me-1" />Deudores</>
                  }
                </button>
              )}
              <button className="btn btn-outline-secondary btn-sm" onClick={() => { setErrorLote(''); setLote({ grupo: 'ALQUILER', piso: '', soloConSaldo: true }); }}
                title="Estados de cuenta de varios contratos a la vez, sin emitir memorándum">
                <i className="bi bi-printer me-1" />Estados de cuenta en lote
              </button>
              <button className="btn btn-outline-dark btn-sm" onClick={onBack}>
                <i className="bi bi-box-arrow-left me-1" />Salir
              </button>
            </div>
          </div>
        </div>

        {/* ── Hint para usuario nuevo ── */}
        {!tienda && !consultado && !vistaDeudores && (
          <div className="alert alert-info py-2 px-3 mb-3 d-flex align-items-center gap-2" style={{ fontSize: '0.83rem' }}>
            <i className="bi bi-info-circle-fill text-info" />
            <span>
              <strong>¿Cómo usar?</strong> Haz clic en <i className="bi bi-search mx-1" /> para seleccionar una tienda,
              luego presiona <strong>Ver Cta. Cte.</strong> para ver el historial de cargos y pagos,
              o <strong>Deudores</strong> para ver todas las tiendas con saldo vencido.
            </span>
          </div>
        )}

        {/* ── Error ── */}
        {errorCta && (
          <div className="alert alert-danger py-2 px-3 mb-3" style={{ fontSize: '0.85rem' }}>
            <i className="bi bi-exclamation-circle me-2" />{errorCta}
          </div>
        )}
        {errorDeu && (
          <div className="alert alert-danger py-2 px-3 mb-3" style={{ fontSize: '0.85rem' }}>
            <i className="bi bi-exclamation-circle me-2" />{errorDeu}
          </div>
        )}

        {/* ── Tabla Estado de Cuenta ── */}
        {consultado && !vistaDeudores && (
          <div className="bg-white rounded border">
            <div className="d-flex align-items-center px-3 py-2 border-bottom gap-2">
              <span className="fw-semibold me-2" style={{ fontSize: '0.88rem' }}>
                Estado de cuenta — {tienda} {inquilino && `| ${inquilino}`}
              </span>
              <span className="badge bg-secondary ms-auto">
                {lineas.length} movimiento{lineas.length !== 1 ? 's' : ''}
              </span>
              {lineas.length > 0 && (
                <button
                  className="btn btn-outline-success btn-sm"
                  onClick={() => exportXlsx([
                    { label: 'Op',       value: l => TIPOS_LINEA[tipoLinea(l)].texto },
                    { label: 'Fecha',    value: l => fmtDate(l.fecha) },
                    { label: 'Recibo',   value: l => l.recibo ?? '' },
                    { label: 'Concepto', value: l => l.concepto ?? '' },
                    { label: 'Mes',      value: l => l.mes ?? '' },
                    { label: 'Año',      value: l => l.anno ?? '' },
                    { label: 'Moneda',   value: l => simboloMoneda(l.moneda) },
                    { label: 'Monto',    value: l => l.monto ?? 0 },
                    { label: 'Saldo',    value: l => l.saldo },
                    { label: 'Piso',     value: l => l.piso ?? '' },
                  ], lineasConSaldo, `CuentaCorriente_${tienda}.xlsx`, {
                    title: `Cuenta Corriente — ${tienda} ${inquilino}`,
                  })}
                  title="Exportar a Excel"
                >
                  <i className="bi bi-file-earmark-excel me-1" />Excel
                </button>
              )}
              {lineas.length > 0 && (
                <button className="btn btn-outline-primary btn-sm" onClick={handleImprimir} disabled={imprimiendo}
                  title="Estado de cuenta en el formato del sistema anterior: imprimir o bajar en PDF">
                  {imprimiendo ? <><ButtonSpinner />Armando…</> : <><i className="bi bi-printer me-1" />Imprimir</>}
                </button>
              )}
            </div>

            {lineas.length === 0 ? (
              <div className="text-center text-muted py-4" style={{ fontSize: '0.85rem' }}>
                <i className="bi bi-inbox me-2" />Sin movimientos para los filtros seleccionados.
              </div>
            ) : (
              <>
                <div className="table-responsive">
                  <table className="table table-sm table-hover mb-0" style={{ fontSize: '0.80rem' }}>
                    <thead className="table-light">
                      <tr>
                        <th>Op</th>
                        <th>Fecha</th>
                        <th>Recibo</th>
                        <th>Concepto</th>
                        <th className="text-center">Mes</th>
                        <th className="text-center">Año</th>
                        <th className="text-end">Monto</th>
                        <th className="text-end" title="Saldo acumulado en la moneda de la línea">Saldo</th>
                        <th>Piso</th>
                      </tr>
                    </thead>
                    <tbody style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {lineasConSaldo.map((l, i) => {
                        const badge = TIPOS_LINEA[tipoLinea(l)];
                        const simbolo = simboloMoneda(l.moneda);
                        return (
                          <tr key={i}>
                            <td>
                              <span className={`badge ${badge.clase}`} style={{ fontSize: '0.70rem' }}>
                                {badge.texto}
                              </span>
                            </td>
                            <td>{fmtDate(l.fecha)}</td>
                            <td>{l.recibo ?? '—'}</td>
                            <td>{l.concepto ?? '—'}</td>
                            <td className="text-center">{l.mes ?? '—'}</td>
                            <td className="text-center">{l.anno ?? '—'}</td>
                            <td className="text-end fw-semibold text-nowrap">
                              {l.op === 'E' ? '' : '− '}{simbolo} {fmtNum(l.monto)}
                            </td>
                            <td className={`text-end text-nowrap ${l.saldo > 0 ? 'text-danger' : 'text-success'}`}>
                              {simbolo} {fmtNum(l.saldo)}
                            </td>
                            <td>{l.piso ?? '—'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Totales: uno por moneda */}
                <div className="px-3 py-2 border-top bg-light" style={{ fontSize: '0.82rem', fontVariantNumeric: 'tabular-nums' }}>
                  {totales.map(t => (
                    <div key={t.codigo} className="d-flex flex-wrap gap-4 justify-content-end">
                      <span className="text-muted">{t.codigo === 'USD' ? 'Dólares' : 'Soles'}</span>
                      <span>Cargos: <strong>{t.simbolo} {fmtNum(t.cargos)}</strong></span>
                      <span>Pagos: <strong>{t.simbolo} {fmtNum(t.pagos)}</strong></span>
                      {t.descuentos > 0 && <span>Descuentos: <strong>{t.simbolo} {fmtNum(t.descuentos)}</strong></span>}
                      <span className={t.saldo > 0 ? 'text-danger fw-bold' : 'text-success fw-bold'}>
                        Saldo: {t.simbolo} {fmtNum(t.saldo)}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* ── Tabla Deudores ── */}
        {vistaDeudores && (
          <div className="bg-white rounded border">
            <div className="d-flex align-items-center px-3 py-2 border-bottom gap-2">
              <span className="fw-semibold" style={{ fontSize: '0.88rem' }}>
                Deudores — {tipoCta === 'ambos' ? 'Todos los grupos' : GRUPO_MAP[tipoCta] || '—'}
              </span>
              <span className="small text-secondary">solo lo vencido</span>
              <span className="badge bg-secondary ms-auto">
                {deudores.length} tienda{deudores.length !== 1 ? 's' : ''}
              </span>
              {deudores.length > 0 && (
                <button
                  className="btn btn-outline-success btn-sm"
                  onClick={() => exportXlsx([
                    { label: 'Tienda',   value: d => d.puesto },
                    { label: 'Piso',     value: d => d.piso ?? '' },
                    { label: 'Inquilino',value: d => d.nombre ?? '' },
                    { label: 'Soles',    value: d => d.soles > 0 ? d.soles : 0 },
                    { label: 'Dólares',  value: d => d.dolares > 0 ? d.dolares : 0 },
                  ], deudores, 'Deudores.xlsx', {
                    title: `Deudores — ${tipoCta === 'ambos' ? 'Todos' : GRUPO_MAP[tipoCta]}`,
                  })}
                  title="Exportar a Excel"
                >
                  <i className="bi bi-file-earmark-excel me-1" />Excel
                </button>
              )}
            </div>

            {deudores.length === 0 ? (
              <div className="text-center text-muted py-4" style={{ fontSize: '0.85rem' }}>
                <i className="bi bi-check-circle me-2 text-success" />Sin deudores con saldo vencido.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm table-hover mb-0" style={{ fontSize: '0.80rem' }}>
                  <thead className="table-light">
                    <tr>
                      <th>Tienda</th>
                      <th>Piso</th>
                      <th>Inquilino</th>
                      <th className="text-end">Soles</th>
                      <th className="text-end">Dólares</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deudores.map((d, i) => (
                      <tr key={i}>
                        <td className="fw-semibold">{d.puesto}</td>
                        <td>{d.piso ?? '—'}</td>
                        <td>{d.nombre ?? '—'}</td>
                        <td className="text-end text-danger fw-semibold">
                          {d.soles > 0 ? fmtNum(d.soles) : '—'}
                        </td>
                        <td className="text-end text-danger fw-semibold">
                          {d.dolares > 0 ? fmtNum(d.dolares) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Modal buscar tienda ── */}
      <ModalBuscarTienda
        show={showBuscar}
        onClose={() => setShowBuscar(false)}
        onSelect={handleSelectTienda}
      />
    </div>
  );
}

export default CuentaCorrienteView;

