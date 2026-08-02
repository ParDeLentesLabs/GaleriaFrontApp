import React, { useState } from 'react';
import { CardHeader } from '../shared';
import cobranzasService from '../../../api/services/cobranzasService';
import ModalBuscarTienda from '../DeudaAlquiler/components/ModalBuscarTienda';
import { exportXlsx } from '../../../utils/exportXlsx';
import { formatNumber } from '../../../utils/formatters';
import { ButtonSpinner } from '../../../components/Spinner';

const GRUPO_MAP = {
  alquiler:      'ALQUILER',
  mantenimiento: 'MANTENIMIENTO',
  ambos:         '',
};

const OP_BADGE = {
  E: { cls: 'bg-danger',  label: 'Cargo' },
  S: { cls: 'bg-success', label: 'Pago'  },
};

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';
const fmtNum  = (v) => formatNumber(v, 2);

function CuentaCorrienteView({ onBack }) {
  /* ── selección de tienda ── */
  const [showBuscar, setShowBuscar] = useState(false);
  const [tienda,    setTienda]    = useState('');
  const [inquilino, setInquilino] = useState('');
  const [reg,       setReg]       = useState('');
  const [piso,      setPiso]      = useState('');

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
    setReg('');           // limpia Reg → la query devuelve todos los registros de esa tienda
    setPiso(row.piso ?? row.Piso ?? '');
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
        result = [...alq, ...mant].sort((a, b) => {
          const da = a.fecha ? new Date(a.fecha) : new Date(0);
          const db = b.fecha ? new Date(b.fecha) : new Date(0);
          return da - db;
        });
      } else {
        result = await cobranzasService.getEstadoCuenta(tienda.trim(), Number(reg) || 0, grupo);
      }
      setLineas(result);
      setConsultado(true);
    } catch (e) {
      setErrorCta(e?.response?.data?.message ?? 'Error al consultar el estado de cuenta.');
    } finally {
      setCargandoCta(false);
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

  /* ── totales Estado de Cuenta ── */
  const totalCargos = lineas.filter(l => l.op === 'E').reduce((s, l) => s + (l.monto ?? 0), 0);
  const totalPagos  = lineas.filter(l => l.op === 'S').reduce((s, l) => s + (l.monto ?? 0), 0);
  const saldo       = totalCargos - totalPagos;

  return (
    <div className="card shadow-sm">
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
              <label className="form-label fw-semibold" style={{ fontSize: '0.82rem' }}>
                Tienda
              </label>
              <div className="input-group input-group-sm">
                <input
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
              <label className="form-label fw-semibold" style={{ fontSize: '0.82rem' }}>
                Inquilino
              </label>
              <input className="form-control form-control-sm" value={inquilino} readOnly placeholder="—" />
            </div>

            {/* Reg */}
            <div className="col-md-1">
              <label className="form-label fw-semibold" style={{ fontSize: '0.82rem' }}>
                Reg
              </label>
              <input className="form-control form-control-sm" value={reg} readOnly placeholder="—" />
            </div>

            {/* Piso */}
            <div className="col-md-1">
              <label className="form-label fw-semibold" style={{ fontSize: '0.82rem' }}>
                Piso
              </label>
              <input className="form-control form-control-sm" value={piso} readOnly placeholder="—" />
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
              o <strong>Deudores</strong> para ver todas las tiendas con saldo pendiente.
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
                    { label: 'Op',       value: l => l.op === 'E' ? 'Cargo' : 'Pago' },
                    { label: 'Fecha',    value: l => fmtDate(l.fecha) },
                    { label: 'Recibo',   value: l => l.recibo ?? '' },
                    { label: 'Concepto', value: l => l.concepto ?? '' },
                    { label: 'Mes',      value: l => l.mes ?? '' },
                    { label: 'Año',      value: l => l.anno ?? '' },
                    { label: 'Monto',    value: l => l.monto ?? 0 },
                    { label: 'Moneda',   value: l => l.moneda ?? '' },
                    { label: 'Piso',     value: l => l.piso ?? '' },
                  ], lineas, `CuentaCorriente_${tienda}.xlsx`, {
                    title: `Cuenta Corriente — ${tienda} ${inquilino}`,
                  })}
                  title="Exportar a Excel"
                >
                  <i className="bi bi-file-earmark-excel me-1" />Excel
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
                        <th>Moneda</th>
                        <th>Piso</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lineas.map((l, i) => {
                        const badge = OP_BADGE[l.op] ?? { cls: 'bg-secondary', label: l.op };
                        return (
                          <tr key={i}>
                            <td>
                              <span className={`badge ${badge.cls}`} style={{ fontSize: '0.70rem' }}>
                                {badge.label}
                              </span>
                            </td>
                            <td>{fmtDate(l.fecha)}</td>
                            <td>{l.recibo ?? '—'}</td>
                            <td>{l.concepto ?? '—'}</td>
                            <td className="text-center">{l.mes ?? '—'}</td>
                            <td className="text-center">{l.anno ?? '—'}</td>
                            <td className="text-end fw-semibold">{fmtNum(l.monto)}</td>
                            <td>{l.moneda ?? '—'}</td>
                            <td>{l.piso ?? '—'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Totales */}
                <div className="d-flex gap-4 justify-content-end px-3 py-2 border-top bg-light" style={{ fontSize: '0.82rem' }}>
                  <span>Cargos: <strong>{fmtNum(totalCargos)}</strong></span>
                  <span>Pagos: <strong>{fmtNum(totalPagos)}</strong></span>
                  <span className={saldo > 0 ? 'text-danger fw-bold' : 'text-success fw-bold'}>
                    Saldo: {fmtNum(saldo)}
                  </span>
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
                <i className="bi bi-check-circle me-2 text-success" />Sin deudores con saldo pendiente.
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

