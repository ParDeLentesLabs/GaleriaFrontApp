import React, { useState, useEffect, useCallback } from 'react';
import impuestosService from '../../../api/services/impuestosService';
import '../../../styles/pages/NuevosModulos.css';
import ModalConfirmar from '../../../components/ModalConfirmar';
import { ButtonSpinner } from '../../../components/Spinner';

const MESES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const MESES_FULL = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

const fmtF = (d) => d ? new Date(d).toLocaleDateString('es-PE') : '—';

export default function ImpuestosPeriodosPage() {
  const anioActual = new Date().getFullYear();
  const [periodos, setPeriodos]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [success, setSuccess]         = useState('');
  const [showForm, setShowForm]       = useState(false);
  const [form, setForm]               = useState({ anio: anioActual, mes: new Date().getMonth() + 1 });
  const [creando, setCreando]         = useState(false);
  const [cerrandoId, setCerrandoId]   = useState(null);
  const [cargandoHist, setCargandoHist] = useState(false);
  const [resultadoHist, setResultadoHist] = useState(null);
  const [confirmDlg, setConfirmDlg]   = useState({ show: false, titulo: '', mensaje: '', onConfirm: null, danger: false });

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const data = await impuestosService.listarPeriodos();
      setPeriodos(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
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
      await impuestosService.crearPeriodo({ anio: Number(form.anio), mes: Number(form.mes) });
      await cargar();
      setShowForm(false);
      setSuccess('Período creado correctamente.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setCreando(false);
    }
  };

  const cargarHistoricos = () => {
    setConfirmDlg({
      show: true,
      titulo: 'Cargar períodos históricos',
      mensaje: 'Se detectarán los meses con alquiler devengado y se crearán los períodos faltantes, calculando el impuesto de cada uno. Quedarán abiertos para que puedas revisarlos. ¿Continuar?',
      danger: false,
      onConfirm: async () => {
        setConfirmDlg(d => ({ ...d, show: false }));
        setCargandoHist(true);
        setError(null);
        setResultadoHist(null);
        try {
          const res = await impuestosService.cargarHistoricos();
          setResultadoHist(res);
          await cargar();
        } catch (e) {
          setError(e?.message ?? 'Error inesperado.');
        } finally {
          setCargandoHist(false);
        }
      },
    });
  };

  const cerrar = (id, desc) => {
    setConfirmDlg({
      show: true,
      titulo: 'Cerrar período',
      mensaje: `¿Cerrar el período "${desc}"? Podrás reabrirlo si necesitas recalcularlo.`,
      danger: true,
      onConfirm: async () => {
        setConfirmDlg(d => ({ ...d, show: false }));
        setCerrandoId(id);
        try {
          await impuestosService.cerrarPeriodo(id);
          await cargar();
          setSuccess(`Período "${desc}" cerrado.`);
          setTimeout(() => setSuccess(''), 3000);
        } catch (e) {
          setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
        } finally {
          setCerrandoId(null);
        }
      },
    });
  };

  const reabrir = (id, desc) => {
    setConfirmDlg({
      show: true,
      titulo: 'Reabrir período',
      mensaje: `¿Reabrir el período "${desc}"? Volverá a estar disponible para recalcular el arrendamiento.`,
      danger: false,
      onConfirm: async () => {
        setConfirmDlg(d => ({ ...d, show: false }));
        setCerrandoId(id);
        try {
          await impuestosService.reabrirPeriodo(id);
          await cargar();
          setSuccess(`Período "${desc}" reabierto.`);
          setTimeout(() => setSuccess(''), 3000);
        } catch (e) {
          setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
        } finally {
          setCerrandoId(null);
        }
      },
    });
  };

  const periodosOrdenados = [...periodos].sort((a, b) => b.anio - a.anio || b.mes - a.mes);

  return (
    <div className="nm-page">
      {/* Header */}
      <div className="nm-header d-flex align-items-center justify-content-between mb-3" style={{ flexWrap: 'wrap', gap: '.75rem' }}>
        <div>
          <h5 className="nm-header-title"><i className="bi bi-calendar3 me-2 text-primary" />Períodos de Impuestos</h5>
          <p className="nm-header-subtitle">Gestión de períodos mensuales para el PDT de arrendamiento.</p>
        </div>
        <div className="nm-header-actions d-flex gap-2 flex-wrap">
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={cargarHistoricos}
            disabled={cargandoHist || loading}
            title="Detecta todos los meses con cobros y crea los períodos faltantes"
          >
            {cargandoHist
              ? <><ButtonSpinner />Cargando...</>
              : <><i className="bi bi-clock-history me-1" />Cargar históricos</>
            }
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(v => !v)}>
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

      {/* Resultado cargar históricos */}
      {resultadoHist && (
        <div className="nm-form-section mb-3" style={{ borderColor: resultadoHist.periodosCreados > 0 ? '#059669' : '#6b7280' }}>
          <div className="nm-form-section__header" style={{ background: resultadoHist.periodosCreados > 0 ? '#f0fdf4' : '#f9fafb', color: resultadoHist.periodosCreados > 0 ? '#065f46' : '#374151' }}>
            <i className={`bi bi-${resultadoHist.periodosCreados > 0 ? 'check-circle-fill' : 'info-circle'} me-1`} />
            Resultado — {resultadoHist.periodosCreados} período(s) creado(s)
          </div>
          <div className="nm-form-section__body">
            <div className="d-flex gap-3 mb-3 flex-wrap">
              <div className="text-center">
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#059669' }}>{resultadoHist.periodosCreados}</div>
                <small className="text-muted">Creados</small>
              </div>
              <div className="text-center">
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0d6efd' }}>{resultadoHist.periodosCalculados}</div>
                <small className="text-muted">Calculados</small>
              </div>
              <div className="text-center">
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#6b7280' }}>{resultadoHist.periodosOmitidos}</div>
                <small className="text-muted">Omitidos (ya existían)</small>
              </div>
            </div>
            {resultadoHist.detalle?.length > 0 && (
              <ul className="mb-0" style={{ fontSize: '.83rem', color: '#374151', paddingLeft: '1.2rem' }}>
                {resultadoHist.detalle.map((d, i) => <li key={i}>{d}</li>)}
              </ul>
            )}
            {resultadoHist.periodosCreados === 0 && resultadoHist.periodosOmitidos === 0 && (
              <p className="mb-0 text-muted fst-italic" style={{ fontSize: '.85rem' }}>
                No se encontraron cobros de alquiler en la base de datos.
              </p>
            )}
            <button className="btn btn-sm btn-outline-secondary mt-2" onClick={() => setResultadoHist(null)}>
              <i className="bi bi-x me-1" />Cerrar
            </button>
          </div>
        </div>
      )}

      {/* Formulario crear período */}
      {showForm && (
        <div className="nm-form-section mb-3" style={{ borderColor: '#0d6efd' }}>
          <div className="nm-form-section__header" style={{ background: '#eff6ff', color: '#1d4ed8' }}>
            <i className="bi bi-plus-square" />Crear nuevo período
          </div>
          <div className="nm-form-section__body">
            <form onSubmit={crear}>
              <div className="row g-3 align-items-end">
                <div className="col-6 col-sm-3">
                  <label className="form-label form-label-sm fw-semibold">Año</label>
                  <input type="number" className="form-control form-control-sm"
                    min={2000} max={2099}
                    value={form.anio}
                    onChange={e => setForm(f => ({ ...f, anio: e.target.value }))} />
                </div>
                <div className="col-6 col-sm-4">
                  <label className="form-label form-label-sm fw-semibold">Mes</label>
                  <select className="form-select form-select-sm" value={form.mes}
                    onChange={e => setForm(f => ({ ...f, mes: e.target.value }))}>
                    {MESES_FULL.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
                  </select>
                </div>
                <div className="col-12 col-sm-5 d-flex gap-2">
                  <button type="submit" className="btn btn-success btn-sm flex-grow-1" disabled={creando}>
                    {creando
                      ? <><ButtonSpinner />Creando...</>
                      : <><i className="bi bi-check-lg me-1" />Crear período</>
                    }
                  </button>
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setShowForm(false)}>
                    <i className="bi bi-x" />
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tabla */}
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
          <>
            {/* Tabla ≥576px */}
            <div className="nm-table-scroll">
              <table className="nm-table">
                <thead>
                  <tr>
                    <th>Período</th>
                    <th className="text-center">Año</th>
                    <th className="text-center">Mes</th>
                    <th className="text-center">Estado</th>
                    <th>Creación</th>
                    <th>Cierre</th>
                    <th style={{ width: 110 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {periodosOrdenados.map(p => (
                    <tr key={p.periodoId}>
                      <td><strong style={{ fontSize: '.88rem' }}>{p.descripcion || `${MESES_FULL[p.mes-1]} ${p.anio}`}</strong></td>
                      <td className="text-center">{p.anio}</td>
                      <td className="text-center"><small>{MESES_FULL[p.mes - 1]}</small></td>
                      <td className="text-center">
                        <span className={`nm-badge nm-badge--${p.estado === 'ABIERTO' ? 'abierto' : 'cerrado'}`}>
                          {p.estado}
                        </span>
                      </td>
                      <td><small style={{ color: '#6b7280' }}>{fmtF(p.fechaCreacion)}</small></td>
                      <td><small style={{ color: '#9ca3af' }}>{fmtF(p.fechaCierre)}</small></td>
                      <td>
                        {p.estado === 'ABIERTO' && (
                          <button
                            className="btn btn-outline-danger btn-sm py-0 px-2"
                            style={{ fontSize: '.78rem' }}
                            onClick={() => cerrar(p.periodoId, p.descripcion || `${MESES_FULL[p.mes-1]} ${p.anio}`)}
                            disabled={cerrandoId === p.periodoId}
                            title="Cerrar período"
                          >
                            {cerrandoId === p.periodoId
                              ? <ButtonSpinner />
                              : <><i className="bi bi-lock me-1" />Cerrar</>
                            }
                          </button>
                        )}
                        {p.estado === 'CERRADO' && (
                          <button
                            className="btn btn-outline-secondary btn-sm py-0 px-2"
                            style={{ fontSize: '.78rem' }}
                            onClick={() => reabrir(p.periodoId, p.descripcion || `${MESES_FULL[p.mes-1]} ${p.anio}`)}
                            disabled={cerrandoId === p.periodoId}
                            title="Reabrir período para recalcularlo"
                          >
                            {cerrandoId === p.periodoId
                              ? <ButtonSpinner />
                              : <><i className="bi bi-unlock me-1" />Reabrir</>
                            }
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cards móvil <576px */}
            <div className="nm-mobile-list">
              {periodosOrdenados.map(p => (
                <div key={p.periodoId} className="nm-mobile-card"
                  style={{ borderLeft: `3px solid ${p.estado === 'ABIERTO' ? '#059669' : '#6366f1'}` }}>
                  <div className="nm-mobile-card__header">
                    <span className="nm-mobile-card__title">
                      {p.descripcion || `${MESES_FULL[p.mes-1]} ${p.anio}`}
                    </span>
                    <span className={`nm-badge nm-badge--${p.estado === 'ABIERTO' ? 'abierto' : 'cerrado'}`}>
                      {p.estado}
                    </span>
                  </div>
                  <div className="nm-mobile-card__row">
                    <span className="nm-mobile-card__key">Año</span>
                    <span className="nm-mobile-card__val">{p.anio}</span>
                  </div>
                  <div className="nm-mobile-card__row">
                    <span className="nm-mobile-card__key">Creación</span>
                    <span className="nm-mobile-card__val">{fmtF(p.fechaCreacion)}</span>
                  </div>
                  {p.fechaCierre && (
                    <div className="nm-mobile-card__row">
                      <span className="nm-mobile-card__key">Cierre</span>
                      <span className="nm-mobile-card__val">{fmtF(p.fechaCierre)}</span>
                    </div>
                  )}
                  <div className="nm-mobile-card__actions">
                    {p.estado === 'ABIERTO' ? (
                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => cerrar(p.periodoId, p.descripcion || `${MESES_FULL[p.mes-1]} ${p.anio}`)}
                        disabled={cerrandoId === p.periodoId}
                      >
                        {cerrandoId === p.periodoId
                          ? <ButtonSpinner />
                          : <><i className="bi bi-lock me-1" />Cerrar período</>
                        }
                      </button>
                    ) : (
                      <button
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() => reabrir(p.periodoId, p.descripcion || `${MESES_FULL[p.mes-1]} ${p.anio}`)}
                        disabled={cerrandoId === p.periodoId}
                      >
                        {cerrandoId === p.periodoId
                          ? <ButtonSpinner />
                          : <><i className="bi bi-unlock me-1" />Reabrir período</>
                        }
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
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
