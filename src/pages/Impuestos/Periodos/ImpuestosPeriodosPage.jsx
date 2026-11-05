import React, { useState, useEffect, useCallback } from 'react';
import impuestosService from '../../../api/services/impuestosService';
import { formatNumber, formatDate } from '../../../utils/formatters';
import '../../../styles/pages/NuevosModulos.css';
import ModalConfirmar from '../../../components/ModalConfirmar';
import { ButtonSpinner } from '../../../components/Spinner';
import useAuth from '../../../hooks/useAuth';
import { esSoloConsulta, MOTIVO_SOLO_CONSULTA } from '../../../utils/roleUtils';

const MESES_FULL = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Setiembre','Octubre','Noviembre','Diciembre'];

// dd/mm/aaaa como en el resto de reportes (toLocaleDateString daba «4/9/2026»).
const fmtF = (d) => (d ? formatDate(String(d).slice(0, 10)) : '—');
const aInput = (d) => (d ? String(d).slice(0, 10) : '');
const nombreDe = (p) => p.descripcion || `${MESES_FULL[p.mes - 1]} ${p.anio}`;

export default function ImpuestosPeriodosPage() {
  const { user } = useAuth();
  // Consulta (Lector): ve los períodos; no los crea, corrige, cierra, reabre ni borra (la API lo frena igual).
  const soloConsulta = esSoloConsulta(user);
  const motivo = soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined;
  const anioActual = new Date().getFullYear();
  const [periodos, setPeriodos]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [success, setSuccess]       = useState('');
  const [showForm, setShowForm]     = useState(false);
  const [form, setForm]             = useState({ anio: anioActual, mes: new Date().getMonth() + 1, fechaVencimiento: '', tipoCambio: '' });
  const [creando, setCreando]       = useState(false);
  const [ocupadoId, setOcupadoId]   = useState(null);
  const [edicion, setEdicion]       = useState(null); // { periodoId, fechaVencimiento, tipoCambio }
  const [confirmDlg, setConfirmDlg] = useState({ show: false, titulo: '', mensaje: '', onConfirm: null, danger: false });

  const avisar = (texto) => { setSuccess(texto); setTimeout(() => setSuccess(''), 3500); };

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const data = await impuestosService.listarPeriodos();
      setPeriodos(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.message ?? 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const crear = async (e) => {
    e.preventDefault();
    setCreando(true);
    setError(null);
    try {
      await impuestosService.crearPeriodo({
        anio: Number(form.anio),
        mes: Number(form.mes),
        fechaVencimiento: form.fechaVencimiento || null,
        tipoCambio: form.tipoCambio === '' ? null : Number(form.tipoCambio),
      });
      await cargar();
      setShowForm(false);
      setForm(f => ({ ...f, fechaVencimiento: '', tipoCambio: '' }));
      avisar('Período creado.');
    } catch (e) {
      setError(e?.message ?? 'Error inesperado.');
    } finally {
      setCreando(false);
    }
  };

  const guardarEdicion = async () => {
    if (!edicion) return;
    setOcupadoId(edicion.periodoId);
    setError(null);
    try {
      await impuestosService.actualizarPeriodo(edicion.periodoId, {
        fechaVencimiento: edicion.fechaVencimiento || null,
        tipoCambio: edicion.tipoCambio === '' ? null : Number(edicion.tipoCambio),
      });
      setEdicion(null);
      await cargar();
      avisar('Período actualizado.');
    } catch (e) {
      setError(e?.message ?? 'Error inesperado.');
    } finally {
      setOcupadoId(null);
    }
  };

  const accion = (p, { titulo, mensaje, danger, ejecutar, hecho }) => {
    setConfirmDlg({
      show: true, titulo, mensaje, danger,
      onConfirm: async () => {
        setConfirmDlg(d => ({ ...d, show: false }));
        setOcupadoId(p.periodoId);
        setError(null);
        try {
          await ejecutar();
          await cargar();
          avisar(hecho);
        } catch (e) {
          setError(e?.message ?? 'Error inesperado.');
        } finally {
          setOcupadoId(null);
        }
      },
    });
  };

  const cerrar = (p) => accion(p, {
    titulo: 'Cerrar período',
    mensaje: `¿Cerrar "${nombreDe(p)}"? Cerrado ya no se puede volver a grabar ni corregir en Datos de SUNAT; podrás reabrirlo.`,
    danger: true,
    ejecutar: () => impuestosService.cerrarPeriodo(p.periodoId),
    hecho: `Período "${nombreDe(p)}" cerrado.`,
  });

  const reabrir = (p) => accion(p, {
    titulo: 'Reabrir período',
    mensaje: `¿Reabrir "${nombreDe(p)}"? Volverá a poder grabarse y corregirse.`,
    danger: false,
    ejecutar: () => impuestosService.reabrirPeriodo(p.periodoId),
    hecho: `Período "${nombreDe(p)}" reabierto.`,
  });

  const borrar = (p) => accion(p, {
    titulo: 'Borrar período',
    mensaje: `¿Borrar "${nombreDe(p)}"? Solo se borra un período sin filas grabadas.`,
    danger: true,
    ejecutar: () => impuestosService.eliminarPeriodo(p.periodoId),
    hecho: `Período "${nombreDe(p)}" borrado.`,
  });

  const periodosOrdenados = [...periodos].sort((a, b) => b.anio - a.anio || b.mes - a.mes);

  return (
    <div className="nm-page">
      <div className="nm-header d-flex align-items-center justify-content-between mb-3" style={{ flexWrap: 'wrap', gap: '.75rem' }}>
        <div>
          <h5 className="nm-header-title"><i className="bi bi-calendar3 me-2 text-primary" />Períodos de Impuestos</h5>
          <p className="nm-header-subtitle">
            Un período por mes, con su fecha de vencimiento del pago a SUNAT y el tipo de cambio con que se declara
            (si lo dejas vacío se usa la compra SUNAT del último día del mes).
          </p>
        </div>
        <div className="nm-header-actions d-flex gap-2 flex-wrap">
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(v => !v)} disabled={soloConsulta} title={motivo}>
            <i className={`bi bi-${showForm ? 'x' : 'plus-circle'} me-1`} />
            {showForm ? 'Cancelar' : 'Nuevo período'}
          </button>
        </div>
      </div>

      {error && (
        <div className="nm-alert-bar nm-alert-bar--danger mb-3">
          <span className="nm-alert-bar__icon"><i className="bi bi-exclamation-circle-fill" /></span>
          <div style={{ flex: 1 }}><p className="nm-alert-bar__title mb-0">{error}</p></div>
          <button className="btn-close" onClick={() => setError(null)} style={{ flexShrink: 0 }} />
        </div>
      )}
      {success && (
        <div className="nm-alert-bar mb-3" style={{ background: '#f0fdf4', border: '1px solid #86efac', color: '#065f46' }}>
          <span className="nm-alert-bar__icon"><i className="bi bi-check-circle-fill" /></span>
          <div><p className="nm-alert-bar__title mb-0">{success}</p></div>
        </div>
      )}

      {showForm && (
        <div className="nm-form-section mb-3" style={{ borderColor: '#0d6efd' }}>
          <div className="nm-form-section__header" style={{ background: '#eff6ff', color: '#1d4ed8' }}>
            <i className="bi bi-plus-square" />Crear nuevo período
          </div>
          <div className="nm-form-section__body">
            <form onSubmit={crear}>
              <div className="row g-3 align-items-end">
                <div className="col-6 col-md-2">
                  <label htmlFor="impuestos-periodos-ano" className="form-label form-label-sm fw-semibold">Año</label>
                  <input id="impuestos-periodos-ano" type="number" className="form-control form-control-sm" min={2000} max={2099}
                    value={form.anio} onChange={e => setForm(f => ({ ...f, anio: e.target.value }))} />
                </div>
                <div className="col-6 col-md-3">
                  <label htmlFor="impuestos-periodos-mes" className="form-label form-label-sm fw-semibold">Mes</label>
                  <select id="impuestos-periodos-mes" className="form-select form-select-sm" value={form.mes}
                    onChange={e => setForm(f => ({ ...f, mes: e.target.value }))}>
                    {MESES_FULL.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
                  </select>
                </div>
                <div className="col-6 col-md-3">
                  <label htmlFor="impuestos-periodos-vencimiento" className="form-label form-label-sm fw-semibold">Vencimiento</label>
                  <input id="impuestos-periodos-vencimiento" type="date" className="form-control form-control-sm"
                    value={form.fechaVencimiento} onChange={e => setForm(f => ({ ...f, fechaVencimiento: e.target.value }))} />
                </div>
                <div className="col-6 col-md-2">
                  <label htmlFor="impuestos-periodos-t-cambio" className="form-label form-label-sm fw-semibold">T. cambio</label>
                  <input id="impuestos-periodos-t-cambio" type="number" className="form-control form-control-sm" step="0.001" min="0" placeholder="SUNAT"
                    value={form.tipoCambio} onChange={e => setForm(f => ({ ...f, tipoCambio: e.target.value }))} />
                </div>
                <div className="col-12 col-md-2 d-flex gap-2">
                  <button type="submit" className="btn btn-success btn-sm flex-grow-1" disabled={creando}>
                    {creando ? <><ButtonSpinner />Creando...</> : <><i className="bi bi-check-lg me-1" />Crear</>}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="nm-table-card">
        <div className="nm-table-header">
          <h6 className="nm-table-title">Períodos registrados</h6>
          {!loading && <span className="nm-table-count">{periodos.length} período(s)</span>}
        </div>

        {loading ? (
          <div style={{ padding: '1rem' }}>
            {[1,2,3].map(n => <div key={n} className="nm-skeleton nm-skeleton-row" style={{ margin: '.6rem .85rem' }} />)}
          </div>
        ) : periodos.length === 0 ? (
          <div className="nm-empty">
            <span className="nm-empty__icon"><i className="bi bi-calendar-x" /></span>
            <p className="nm-empty__title">Sin períodos registrados</p>
            <p className="nm-empty__sub">Crea el primer período con el botón "Nuevo período".</p>
          </div>
        ) : (
          <div className="nm-table-scroll nm-table-scroll--movil">
            <table className="nm-table">
              <thead>
                <tr>
                  <th>Período</th>
                  <th className="text-center">Vencimiento</th>
                  <th className="text-end">T. cambio</th>
                  <th className="text-center" title="Tiendas declaradas / con el pago a SUNAT registrado">Declaradas</th>
                  <th className="text-end">Tributo</th>
                  <th className="text-center">Estado</th>
                  <th style={{ width: 210 }}></th>
                </tr>
              </thead>
              <tbody>
                {periodosOrdenados.map(p => {
                  const editando = edicion?.periodoId === p.periodoId;
                  const ocupado = ocupadoId === p.periodoId;
                  return (
                    <tr key={p.periodoId}>
                      <td>
                        <strong style={{ fontSize: '.88rem' }}>{p.periodo || `${String(p.mes).padStart(2, '0')}/${p.anio}`}</strong>
                        <small className="d-block text-muted">{nombreDe(p)}</small>
                      </td>
                      <td className="text-center">
                        {editando ? (
                          <input type="date" className="form-control form-control-sm" style={{ width: 150, margin: '0 auto' }}
                            value={edicion.fechaVencimiento}
                            onChange={e => setEdicion(x => ({ ...x, fechaVencimiento: e.target.value }))} />
                        ) : <small>{fmtF(p.fechaVencimiento)}</small>}
                      </td>
                      <td className="text-end">
                        {editando ? (
                          <input type="number" step="0.001" min="0" className="form-control form-control-sm text-end"
                            style={{ width: 100, marginLeft: 'auto' }} placeholder="SUNAT"
                            value={edicion.tipoCambio}
                            onChange={e => setEdicion(x => ({ ...x, tipoCambio: e.target.value }))} />
                        ) : p.tipoCambio ? formatNumber(p.tipoCambio, 3) : <small className="text-muted">SUNAT</small>}
                      </td>
                      <td className="text-center">
                        {p.filas > 0 ? (
                          <span title={`${p.pagadas} con el pago registrado`}>
                            {p.filas}
                            <small className={p.pagadas === p.filas ? 'text-success' : 'text-muted'}> · {p.pagadas} pagada(s)</small>
                          </span>
                        ) : <small className="text-muted">sin grabar</small>}
                      </td>
                      <td className="text-end">{p.filas > 0 ? `S/ ${formatNumber(p.totalTributo, 2)}` : '—'}</td>
                      <td className="text-center">
                        <span className={`nm-badge nm-badge--${p.estado === 'ABIERTO' ? 'abierto' : 'cerrado'}`}>{p.estado}</span>
                      </td>
                      <td className="text-end text-nowrap">
                        {editando ? (
                          <>
                            <button className="btn btn-success btn-sm py-0 px-2 me-1" onClick={guardarEdicion} disabled={ocupado}>
                              {ocupado ? <ButtonSpinner /> : <><i className="bi bi-check-lg me-1" />Guardar</>}
                            </button>
                            <button className="btn btn-outline-secondary btn-sm py-0 px-2" onClick={() => setEdicion(null)}>
                              <i className="bi bi-x" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button className="btn btn-outline-primary btn-sm py-0 px-2 me-1" style={{ fontSize: '.78rem' }}
                              title={motivo ?? 'Vencimiento y tipo de cambio'} disabled={soloConsulta}
                              onClick={() => setEdicion({ periodoId: p.periodoId, fechaVencimiento: aInput(p.fechaVencimiento), tipoCambio: p.tipoCambio ?? '' })}>
                              <i className="bi bi-pencil" />
                            </button>
                            {p.estado === 'ABIERTO' ? (
                              <button className="btn btn-outline-danger btn-sm py-0 px-2 me-1" style={{ fontSize: '.78rem' }}
                                onClick={() => cerrar(p)} disabled={ocupado || soloConsulta} title={motivo ?? 'Cerrar período'}>
                                {ocupado ? <ButtonSpinner /> : <><i className="bi bi-lock me-1" />Cerrar</>}
                              </button>
                            ) : (
                              <button className="btn btn-outline-secondary btn-sm py-0 px-2 me-1" style={{ fontSize: '.78rem' }}
                                onClick={() => reabrir(p)} disabled={ocupado || soloConsulta} title={motivo ?? 'Reabrir período'}>
                                {ocupado ? <ButtonSpinner /> : <><i className="bi bi-unlock me-1" />Reabrir</>}
                              </button>
                            )}
                            {p.filas === 0 && (
                              <button className="btn btn-outline-danger btn-sm py-0 px-2" style={{ fontSize: '.78rem' }}
                                onClick={() => borrar(p)} disabled={ocupado || soloConsulta} title={motivo ?? 'Borrar período vacío'}>
                                <i className="bi bi-trash" />
                              </button>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <ModalConfirmar
        show={confirmDlg.show}
        titulo={confirmDlg.titulo}
        mensaje={confirmDlg.mensaje}
        danger={confirmDlg.danger}
        onConfirm={confirmDlg.onConfirm}
        onCancel={() => setConfirmDlg(d => ({ ...d, show: false }))}
      />
    </div>
  );
}
