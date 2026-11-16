import React, { useState, useEffect, useCallback } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import constantesService from '../../../api/services/constantesService';
import ModalAyuda from '../../../components/ModalAyuda';
import ModalConfirmar from '../../../components/ModalConfirmar';
import { AYUDA } from '../../../data/ayudaContent';
import '../../../styles/pages/NuevosModulos.css';
import { ButtonSpinner } from '../../../components/Spinner';

const GRUPOS_META = {
  EMPRESA:   { label: 'Empresa',   icon: 'bi-building',   color: '#1d4ed8', bg: '#eff6ff', border: '#bfdbfe' },
  TRIBUTOS:  { label: 'Tributos',  icon: 'bi-calculator', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  OPERACION: { label: 'Operación', icon: 'bi-gear',       color: '#6b7280', bg: '#f9fafb', border: '#e5e7eb' },
  GENERAL:   { label: 'General',   icon: 'bi-sliders',    color: '#0891b2', bg: '#f0f9ff', border: '#bae6fd' },
};

const getMeta = (g) => GRUPOS_META[g] ?? { label: g, icon: 'bi-circle', color: '#6b7280', bg: '#f9fafb', border: '#e5e7eb' };

const breadcrumbItems = [
  { label: 'Mantenimiento', path: '/mantenimiento' },
  { label: 'Constantes del Sistema', path: '/mantenimiento/constantes' },
];

function ConstantesPage() {
  const [constantes, setConstantes]   = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [editando, setEditando]       = useState(null);
  const [valorEdit, setValorEdit]     = useState('');
  const [savingKey, setSavingKey]     = useState(null);
  const [successMsg, setSuccessMsg]   = useState('');
  const [showCrear, setShowCrear]     = useState(false);
  const [formCrear, setFormCrear]     = useState({ clave: '', valor: '', descripcion: '', grupo: 'GENERAL' });
  const [creando, setCreando]         = useState(false);
  const [filtroGrupo, setFiltroGrupo] = useState('');
  const [showAyuda, setShowAyuda]     = useState(false);
  const [confirmDlg, setConfirmDlg]   = useState({ show: false, titulo: '', mensaje: '', onConfirm: null, danger: false });

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const data = await constantesService.listar();
      setConstantes(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const startEdit  = (c) => { setEditando(c.clave); setValorEdit(c.valor); };
  const cancelEdit = () => { setEditando(null); setValorEdit(''); };

  const guardar = async (clave) => {
    setSavingKey(clave);
    try {
      await constantesService.actualizar(clave, valorEdit);
      setConstantes(prev => prev.map(c => c.clave === clave ? { ...c, valor: valorEdit } : c));
      setEditando(null);
      setSuccessMsg(`Constante ${clave} actualizada.`);
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setSavingKey(null);
    }
  };

  const crear = async () => {
    if (!formCrear.clave.trim()) return;
    setCreando(true);
    try {
      await constantesService.crear(formCrear);
      await cargar();
      setShowCrear(false);
      setFormCrear({ clave: '', valor: '', descripcion: '', grupo: 'GENERAL' });
      setSuccessMsg('Constante creada correctamente.');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setCreando(false);
    }
  };

  const eliminar = (id, clave) => {
    setConfirmDlg({
      show: true,
      titulo: 'Eliminar constante',
      mensaje: `¿Eliminar la constante "${clave}"?`,
      danger: true,
      onConfirm: async () => {
        setConfirmDlg(d => ({ ...d, show: false }));
        try {
          await constantesService.eliminar(id);
          setConstantes(prev => prev.filter(c => c.constanteId !== id));
          setSuccessMsg(`Constante ${clave} eliminada.`);
          setTimeout(() => setSuccessMsg(''), 3000);
        } catch (e) {
          setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
        }
      },
    });
  };

  const grupos = [...new Set(constantes.map(c => c.grupo))].sort();
  const constsFiltradas = filtroGrupo ? constantes.filter(c => c.grupo === filtroGrupo) : constantes;

  return (
    <div className="nm-page">
      <Breadcrumb items={breadcrumbItems} />

      {error && (
        <div className="nm-alert-bar nm-alert-bar--danger mb-3">
          <span className="nm-alert-bar__icon"><i className="bi bi-exclamation-circle-fill" /></span>
          <div style={{ flex: 1 }}><p className="nm-alert-bar__title mb-0">{error}</p></div>
          <button className="btn-close" onClick={() => setError(null)} style={{ flexShrink: 0 }} />
        </div>
      )}
      {successMsg && (
        <div className="nm-alert-bar mb-3" style={{ background: '#f0fdf4', border: '1px solid #86efac', color: '#065f46' }}>
          <span className="nm-alert-bar__icon"><i className="bi bi-check-circle-fill" /></span>
          <div><p className="nm-alert-bar__title mb-0">{successMsg}</p></div>
        </div>
      )}

      {/* Header */}
      <div className="nm-header d-flex align-items-center justify-content-between mb-3" style={{ flexWrap: 'wrap', gap: '.75rem' }}>
        <div>
          <h5 className="nm-header-title"><i className="bi bi-sliders me-2 text-primary" />Constantes del Sistema</h5>
          <p className="nm-header-subtitle">Parámetros globales de configuración — tabla <code>consta</code> del sistema FoxPro.</p>
        </div>
        <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <button className="btn btn-outline-info btn-sm" onClick={() => setShowAyuda(true)} title="Manual del módulo">
            <i className="bi bi-question-circle me-1" />Ayuda
          </button>
          <select className="form-select form-select-sm" style={{ width: 160 }}
            value={filtroGrupo} onChange={e => setFiltroGrupo(e.target.value)}>
            <option value="">Todos los grupos</option>
            {grupos.map(g => <option key={g} value={g}>{getMeta(g).label}</option>)}
          </select>
          <button className="btn btn-primary btn-sm" onClick={() => setShowCrear(v => !v)}>
            <i className={`bi bi-${showCrear ? 'x' : 'plus-circle'} me-1`} />
            {showCrear ? 'Cancelar' : 'Nueva constante'}
          </button>
        </div>
      </div>

      {/* Form crear */}
      {showCrear && (
        <div className="nm-form-section mb-3" style={{ borderColor: '#0d6efd' }}>
          <div className="nm-form-section__header" style={{ background: '#eff6ff', color: '#1d4ed8' }}>
            <i className="bi bi-plus-square" />Nueva constante
          </div>
          <div className="nm-form-section__body">
            <div className="row g-2 align-items-end">
              <div className="col-12 col-sm-6 col-lg-2">
                <label htmlFor="constantes-clave" className="form-label form-label-sm fw-semibold">Clave *</label>
                <input id="constantes-clave" className="form-control form-control-sm text-uppercase"
                  placeholder="MI_CLAVE"
                  value={formCrear.clave}
                  onChange={e => setFormCrear(f => ({ ...f, clave: e.target.value.toUpperCase() }))} />
              </div>
              <div className="col-12 col-sm-6 col-lg-2">
                <label htmlFor="constantes-valor" className="form-label form-label-sm fw-semibold">Valor</label>
                <input id="constantes-valor" className="form-control form-control-sm"
                  value={formCrear.valor}
                  onChange={e => setFormCrear(f => ({ ...f, valor: e.target.value }))} />
              </div>
              <div className="col-12 col-sm-6 col-lg-3">
                <label htmlFor="constantes-descripcion" className="form-label form-label-sm fw-semibold">Descripción</label>
                <input id="constantes-descripcion" className="form-control form-control-sm"
                  value={formCrear.descripcion}
                  onChange={e => setFormCrear(f => ({ ...f, descripcion: e.target.value }))} />
              </div>
              <div className="col-12 col-sm-4 col-lg-2">
                <label htmlFor="constantes-grupo" className="form-label form-label-sm fw-semibold">Grupo</label>
                <select id="constantes-grupo" className="form-select form-select-sm" value={formCrear.grupo}
                  onChange={e => setFormCrear(f => ({ ...f, grupo: e.target.value }))}>
                  <option value="GENERAL">General</option>
                  <option value="EMPRESA">Empresa</option>
                  <option value="TRIBUTOS">Tributos</option>
                  <option value="OPERACION">Operación</option>
                </select>
              </div>
              <div className="col-12 col-sm-auto d-flex gap-2">
                <button className="btn btn-success btn-sm flex-grow-1 flex-sm-grow-0"
                  onClick={crear} disabled={creando || !formCrear.clave.trim()}>
                  {creando ? <ButtonSpinner /> : <><i className="bi bi-check-lg me-1" />Crear</>}
                </button>
                <button className="btn btn-outline-secondary btn-sm" onClick={() => setShowCrear(false)}>
                  <i className="bi bi-x" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tablas por grupo */}
      {loading ? (
        <div className="nm-table-card">
          <div style={{ padding: '1rem' }}>
            {[1,2,3,4,5].map(n => <div key={n} className="nm-skeleton nm-skeleton-row" style={{ margin: '.6rem .85rem' }} />)}
          </div>
        </div>
      ) : constsFiltradas.length === 0 ? (
        <div className="nm-table-card">
          <div className="nm-empty">
            <span className="nm-empty__icon"><i className="bi bi-inbox" /></span>
            <p className="nm-empty__title">Sin constantes configuradas</p>
            <p className="nm-empty__sub">Crea la primera con el botón "Nueva constante".</p>
          </div>
        </div>
      ) : (
        grupos.filter(g => !filtroGrupo || g === filtroGrupo).map(grupo => {
          const items = constsFiltradas.filter(c => c.grupo === grupo);
          if (items.length === 0) return null;
          const meta = getMeta(grupo);
          return (
            <div key={grupo} className="nm-table-card mb-3">
              {/* Grupo header */}
              <div style={{
                padding: '.625rem 1.25rem',
                background: meta.bg,
                borderBottom: `1px solid ${meta.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <span style={{ fontWeight: 700, fontSize: '.88rem', color: meta.color }}>
                  <i className={`bi ${meta.icon} me-2`} />{meta.label}
                </span>
                <span className="nm-table-count">{items.length} constante(s)</span>
              </div>

              {/* Tabla ≥576px */}
              <div className="nm-table-scroll">
                <table className="nm-table">
                  <thead>
                    <tr>
                      <th style={{ width: '22%' }}>Clave</th>
                      <th style={{ width: '30%' }}>Valor</th>
                      <th>Descripción</th>
                      <th style={{ width: 80 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map(c => (
                      <tr key={c.clave}>
                        <td><code style={{ color: meta.color, fontWeight: 600, fontSize: '.82rem' }}>{c.clave}</code></td>
                        <td>
                          {editando === c.clave ? (
                            <div className="input-group input-group-sm">
                              <input className="form-control"
                                value={valorEdit}
                                onChange={e => setValorEdit(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Enter') guardar(c.clave); if (e.key === 'Escape') cancelEdit(); }}
                                autoFocus />
                              <button className="btn btn-success btn-sm" onClick={() => guardar(c.clave)} disabled={savingKey === c.clave}>
                                {savingKey === c.clave ? <ButtonSpinner /> : <i className="bi bi-check-lg" />}
                              </button>
                              <button className="btn btn-outline-secondary btn-sm" onClick={cancelEdit}>
                                <i className="bi bi-x-lg" />
                              </button>
                            </div>
                          ) : (
                            <span style={{ color: c.valor ? '#2c3347' : '#9ca3af', fontStyle: c.valor ? 'normal' : 'italic' }}>
                              {c.valor || '(vacío)'}
                            </span>
                          )}
                        </td>
                        <td><small style={{ color: '#6b7280' }}>{c.descripcion}</small></td>
                        <td>
                          {editando !== c.clave && (
                            <div style={{ display: 'flex', gap: '.25rem' }}>
                              <button className="btn btn-outline-primary btn-sm py-0 px-2" title="Editar" onClick={() => startEdit(c)}>
                                <i className="bi bi-pencil" />
                              </button>
                              <button className="btn btn-outline-danger btn-sm py-0 px-2" title="Eliminar"
                                onClick={() => eliminar(c.constanteId, c.clave)}>
                                <i className="bi bi-trash" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Cards móvil <576px */}
              <div className="nm-mobile-list">
                {items.map(c => (
                  <div key={c.clave} className="nm-mobile-card" style={{ borderLeft: `3px solid ${meta.color}` }}>
                    <div className="nm-mobile-card__header">
                      <code style={{ color: meta.color, fontWeight: 600 }}>{c.clave}</code>
                      <div style={{ display: 'flex', gap: '.25rem' }}>
                        <button className="btn btn-outline-primary btn-sm py-0 px-2" onClick={() => startEdit(c)}>
                          <i className="bi bi-pencil" />
                        </button>
                        <button className="btn btn-outline-danger btn-sm py-0 px-2" onClick={() => eliminar(c.constanteId, c.clave)}>
                          <i className="bi bi-trash" />
                        </button>
                      </div>
                    </div>
                    {editando === c.clave ? (
                      <div style={{ marginTop: '.5rem' }}>
                        <div className="input-group input-group-sm">
                          <input className="form-control" value={valorEdit}
                            onChange={e => setValorEdit(e.target.value)} autoFocus />
                          <button className="btn btn-success btn-sm" onClick={() => guardar(c.clave)} disabled={savingKey === c.clave}>
                            {savingKey === c.clave ? <ButtonSpinner /> : <i className="bi bi-check-lg" />}
                          </button>
                          <button className="btn btn-outline-secondary btn-sm" onClick={cancelEdit}>
                            <i className="bi bi-x" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="nm-mobile-card__row">
                          <span className="nm-mobile-card__key">Valor</span>
                          <span className="nm-mobile-card__val" style={{ fontStyle: c.valor ? 'normal' : 'italic', color: c.valor ? '#2c3347' : '#9ca3af' }}>
                            {c.valor || '(vacío)'}
                          </span>
                        </div>
                        {c.descripcion && (
                          <div className="nm-mobile-card__row">
                            <span className="nm-mobile-card__key">Descripción</span>
                            <span className="nm-mobile-card__val" style={{ textAlign: 'right' }}>{c.descripcion}</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })
      )}

      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['constantes-sistema']} />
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

export default ConstantesPage;
