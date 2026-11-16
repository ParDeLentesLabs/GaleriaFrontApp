import React, { useState, useEffect, useCallback } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import seriesService from '../../../api/services/seriesService';
import ModalAyuda from '../../../components/ModalAyuda';
import ModalConfirmar from '../../../components/ModalConfirmar';
import { AYUDA } from '../../../data/ayudaContent';
import '../../../styles/pages/NuevosModulos.css';
import { ButtonSpinner } from '../../../components/Spinner';

const breadcrumbItems = [
  { label: 'Mantenimiento', path: '/mantenimiento' },
  { label: 'Series de Recibos', path: '/mantenimiento/series' },
];

const FORM_INICIAL = { codigo: '', descripcion: '', prefijo: '', numeroActual: 0, activa: true };

function SeriesPage() {
  const [series, setSeries]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modoEdit, setModoEdit]   = useState(null);
  const [form, setForm]           = useState(FORM_INICIAL);
  const [saving, setSaving]       = useState(false);
  const [showAyuda, setShowAyuda] = useState(false);
  const [confirmDlg, setConfirmDlg] = useState({ show: false, titulo: '', mensaje: '', onConfirm: null, danger: false });

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const data = await seriesService.listar();
      setSeries(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const openCrear = () => { setModoEdit(null); setForm(FORM_INICIAL); setShowModal(true); };
  const openEdit  = (s) => {
    setModoEdit(s.serieId);
    setForm({ codigo: s.codigo, descripcion: s.descripcion, prefijo: s.prefijo, numeroActual: s.numeroActual, activa: s.activa });
    setShowModal(true);
  };

  const guardar = async () => {
    if (!form.codigo.trim()) return;
    setSaving(true);
    try {
      if (modoEdit) {
        await seriesService.actualizar(modoEdit, {
          descripcion: form.descripcion,
          prefijo: form.prefijo,
          numeroActual: Number(form.numeroActual),
          activa: form.activa ?? true,
        });
      } else {
        await seriesService.crear({
          codigo: form.codigo,
          descripcion: form.descripcion,
          prefijo: form.prefijo || form.codigo,
          numeroActual: Number(form.numeroActual),
        });
      }
      await cargar();
      setShowModal(false);
      setSuccessMsg(modoEdit ? 'Serie actualizada correctamente.' : 'Serie creada correctamente.');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setSaving(false);
    }
  };

  const eliminar = (id, codigo) => {
    setConfirmDlg({
      show: true,
      titulo: 'Eliminar serie',
      mensaje: `¿Eliminar la serie "${codigo}"?`,
      danger: true,
      onConfirm: async () => {
        setConfirmDlg(d => ({ ...d, show: false }));
        try {
          await seriesService.eliminar(id);
          setSeries(prev => prev.filter(s => s.serieId !== id));
          setSuccessMsg(`Serie ${codigo} eliminada.`);
          setTimeout(() => setSuccessMsg(''), 3000);
        } catch (e) {
          setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
        }
      },
    });
  };

  // El recibo lo numera la cobranza con el correlativo real de los recibos ya emitidos
  // (MAX + 1, cinco dígitos); el contador de esta tabla es solo informativo.
  const proximoRecibo = (s) => `${s.prefijo || s.codigo}-${String(s.proximoNumero || 1).padStart(5, '0')}`;

  // Prefijos que el sistema usa de verdad al grabar: cobranza (CO/CM) y egresos de caja (EC/EC1).
  const PREFIJOS_EN_USO = ['CO', 'CM', 'EC', 'EC1'];
  const enUso = (s) => PREFIJOS_EN_USO.includes((s.prefijo || s.codigo || '').toUpperCase());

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
          <h5 className="nm-header-title"><i className="bi bi-123 me-2 text-primary" />Series de Recibos</h5>
          <p className="nm-header-subtitle">Numeración correlativa por tipo de comprobante — tabla <code>serie</code> del sistema FoxPro.</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-info btn-sm" onClick={() => setShowAyuda(true)} title="Manual del módulo">
            <i className="bi bi-question-circle me-1" />Ayuda
          </button>
          <button className="btn btn-primary btn-sm" onClick={openCrear}>
            <i className="bi bi-plus-circle me-1" />Nueva serie
          </button>
        </div>
      </div>

      {/* Tabla */}
      <div className="nm-table-card">
        <div className="nm-table-header">
          <h6 className="nm-table-title">Series configuradas</h6>
          {!loading && <span className="nm-table-count">{series.length} serie(s)</span>}
        </div>

        {loading ? (
          <div style={{ padding: '1rem' }}>
            {[1,2,3].map(n => <div key={n} className="nm-skeleton nm-skeleton-row" style={{ margin: '.6rem .85rem' }} />)}
          </div>
        ) : series.length === 0 ? (
          <div className="nm-empty">
            <span className="nm-empty__icon"><i className="bi bi-123" /></span>
            <p className="nm-empty__title">Sin series configuradas</p>
            <p className="nm-empty__sub">Crea la primera serie con el botón "Nueva serie".</p>
          </div>
        ) : (
          <>
            {/* Tabla ≥576px */}
            <div className="nm-table-scroll">
              <table className="nm-table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Descripción</th>
                    <th>Prefijo</th>
                    <th className="text-end" title="Último recibo emitido con este prefijo">Último emitido</th>
                    <th className="text-center">Estado</th>
                    <th>Próximo recibo</th>
                    <th style={{ width: 80 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {series.map(s => (
                    <tr key={s.serieId}>
                      <td>
                        <span style={{ fontWeight: 800, fontSize: '1rem', color: '#0d6efd' }}>{s.codigo}</span>
                      </td>
                      <td>{s.descripcion}</td>
                      <td><code style={{ color: '#374151' }}>{s.prefijo || s.codigo}</code></td>
                      <td className="text-end fw-semibold">{Math.max((s.proximoNumero || 1) - 1, 0).toLocaleString()}</td>
                      <td className="text-center">
                        <span className={`nm-badge nm-badge--${s.activa ? 'abierto' : 'inactivo'}`}>
                          {s.activa ? 'Activa' : 'Inactiva'}
                        </span>
                      </td>
                      <td>
                        <span className="nm-recibo-preview">{proximoRecibo(s)}</span>
                        {!enUso(s) && (
                          <div className="small text-warning-emphasis mt-1" title="El sistema numera los recibos con los prefijos CO, CM y EC">
                            <i className="bi bi-exclamation-triangle me-1" />prefijo sin uso
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '.25rem' }}>
                          <button className="btn btn-outline-primary btn-sm py-0 px-2" onClick={() => openEdit(s)} title="Editar">
                            <i className="bi bi-pencil" />
                          </button>
                          <button className="btn btn-outline-danger btn-sm py-0 px-2" onClick={() => eliminar(s.serieId, s.codigo)} title="Eliminar">
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cards móvil <576px */}
            <div className="nm-mobile-list">
              {series.map(s => (
                <div key={s.serieId} className="nm-mobile-card"
                  style={{ borderLeft: `3px solid ${s.activa ? '#0d6efd' : '#9ca3af'}` }}>
                  <div className="nm-mobile-card__header">
                    <span style={{ fontWeight: 800, fontSize: '1rem', color: '#0d6efd' }}>{s.codigo}</span>
                    <span className={`nm-badge nm-badge--${s.activa ? 'abierto' : 'inactivo'}`}>
                      {s.activa ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>
                  <div className="nm-mobile-card__row">
                    <span className="nm-mobile-card__key">Descripción</span>
                    <span className="nm-mobile-card__val">{s.descripcion}</span>
                  </div>
                  <div className="nm-mobile-card__row">
                    <span className="nm-mobile-card__key">N.° Actual</span>
                    <span className="nm-mobile-card__val fw-semibold">{Math.max((s.proximoNumero || 1) - 1, 0).toLocaleString()}</span>
                  </div>
                  <div className="nm-mobile-card__row">
                    <span className="nm-mobile-card__key">Próximo</span>
                    <span className="nm-recibo-preview" style={{ fontSize: '.72rem' }}>{proximoRecibo(s)}</span>
                  </div>
                  <div className="nm-mobile-card__actions">
                    <button className="btn btn-outline-primary btn-sm" onClick={() => openEdit(s)}>
                      <i className="bi bi-pencil me-1" />Editar
                    </button>
                    <button className="btn btn-outline-danger btn-sm" onClick={() => eliminar(s.serieId, s.codigo)}>
                      <i className="bi bi-trash me-1" />Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Modal crear/editar */}
      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,.45)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow-lg" style={{ borderRadius: 12, border: 'none' }}>
              <div className="modal-header" style={{ borderBottom: '1px solid #e4e9f0' }}>
                <h5 className="modal-title" style={{ fontWeight: 700 }}>
                  <i className={`bi bi-${modoEdit ? 'pencil-square' : 'plus-circle'} me-2 text-primary`} />
                  {modoEdit ? 'Editar serie' : 'Nueva serie de recibos'}
                </h5>
                <button className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-6">
                    <label htmlFor="series-codigo" className="form-label form-label-sm fw-semibold">Código *</label>
                    <input id="series-codigo" className="form-control text-uppercase"
                      value={form.codigo}
                      disabled={!!modoEdit}
                      onChange={e => setForm(f => ({ ...f, codigo: e.target.value.toUpperCase() }))}
                      placeholder="Ej: CO" />
                  </div>
                  <div className="col-6">
                    <label htmlFor="series-prefijo" className="form-label form-label-sm fw-semibold">Prefijo</label>
                    <input id="series-prefijo" className="form-control text-uppercase"
                      value={form.prefijo}
                      onChange={e => setForm(f => ({ ...f, prefijo: e.target.value.toUpperCase() }))}
                      placeholder="Igual al código si vacío" />
                  </div>
                  <div className="col-12">
                    <label htmlFor="series-descripcion" className="form-label form-label-sm fw-semibold">Descripción</label>
                    <input id="series-descripcion" className="form-control"
                      value={form.descripcion}
                      onChange={e => setForm(f => ({ ...f, descripcion: e.target.value }))}
                      placeholder="Cobros Alquiler..." />
                  </div>
                  <div className="col-6">
                    <label htmlFor="series-numero-actual" className="form-label form-label-sm fw-semibold">Número actual</label>
                    <input id="series-numero-actual" type="number" className="form-control text-end" min={0}
                      value={form.numeroActual}
                      onChange={e => setForm(f => ({ ...f, numeroActual: e.target.value }))} />
                    <div className="form-text">El próximo recibo usará N+1.</div>
                  </div>
                  <div className="col-6 d-flex align-items-end">
                    {modoEdit && (
                      <div>
                        <label className="form-label form-label-sm fw-semibold d-block">Estado</label>
                        <div className="form-check form-switch">
                          <input className="form-check-input" type="checkbox" id="activaSwitch"
                            checked={form.activa ?? true}
                            onChange={e => setForm(f => ({ ...f, activa: e.target.checked }))} />
                          <label className="form-check-label" htmlFor="activaSwitch">Activa</label>
                        </div>
                      </div>
                    )}
                    {!modoEdit && (form.prefijo || form.codigo) && (
                      <div>
                        <label className="form-label form-label-sm fw-semibold d-block">Vista previa</label>
                        <span className="nm-recibo-preview">
                          {form.prefijo || form.codigo}-{String((Number(form.numeroActual) || 0) + 1).padStart(8, '0')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="modal-footer" style={{ borderTop: '1px solid #e4e9f0' }}>
                <button className="btn btn-outline-secondary btn-sm" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
                <button className="btn btn-primary btn-sm" onClick={guardar}
                  disabled={saving || !form.codigo.trim()}>
                  {saving
                    ? <><ButtonSpinner />Guardando...</>
                    : <><i className="bi bi-check-lg me-1" />Guardar</>
                  }
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['series']} />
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

export default SeriesPage;
