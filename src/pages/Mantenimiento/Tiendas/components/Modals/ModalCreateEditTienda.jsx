import React, { useState } from 'react';
import { MONEDAS, SITUACIONES } from '../../hooks/useTiendas';

export default function ModalCreateEditTienda({
  showModal, setShowModal, editingId, form, formError,
  handleChange, handleSave, saving, pisos,
  upeConflict,
  // Propietarios
  propietarios, loadingProps, propForm, editingPropId, showPropForm, setShowPropForm,
  savingProp, propError,
  handlePropChange, handleAddPropClick, handleEditPropClick, handleSaveProp, handleDeleteProp,
}) {
  const [showUpeDetail, setShowUpeDetail] = useState(false);
  if (!showModal) return null;

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-xl modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className="bi bi-shop me-2"></i>
              {editingId ? 'Editar Local Comercial' : 'Nuevo Local Comercial'}
            </h5>
            <button className="btn-close" onClick={() => setShowModal(false)} />
          </div>
          <div className="modal-body">
            {formError && <div className="alert alert-danger py-2">{formError}</div>}

            {/* ── Datos del local ── */}
            <h6 className="text-muted fw-semibold mb-2">
              <i className="bi bi-info-circle me-1"></i>Datos del local
            </h6>
            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <label className="form-label">Código <span className="text-danger">*</span></label>
                <input className="form-control" name="codigo" value={form.codigo} onChange={handleChange} maxLength={20} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Reg</label>
                <input className="form-control" name="reg" type="number" value={form.reg} onChange={handleChange} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Piso</label>
                <select className="form-select" name="pisoId" value={form.pisoId} onChange={handleChange}>
                  <option value="">— Sin piso asignado —</option>
                  {pisos.map((p) => (
                    <option key={p.pisoId ?? p.id} value={p.pisoId ?? p.id}>
                      {p.nombre} (N° {p.numero})
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label">Piso (texto libre)</label>
                <input className="form-control" name="pisoTexto" value={form.pisoTexto} onChange={handleChange} maxLength={50} placeholder="Ej: Piso 1, Semisótano..." />
              </div>
              <div className="col-md-8">
                <label className="form-label">Nombre del local</label>
                <input className="form-control" name="nombre" value={form.nombre} onChange={handleChange} maxLength={200} />
              </div>
              <div className="col-md-3">
                <label className="form-label">Metraje (m²)</label>
                <input className="form-control" name="metraje" type="number" step="0.01" value={form.metraje} onChange={handleChange} />
              </div>
              <div className="col-md-3">
                <label className="form-label">Pago Mensual</label>
                <input className="form-control" name="pagoMensual" type="number" step="0.01" value={form.pagoMensual} onChange={handleChange} />
              </div>
              <div className="col-md-3">
                <label className="form-label">Moneda</label>
                <select className="form-select" name="moneda" value={form.moneda} onChange={handleChange}>
                  {MONEDAS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">Orden</label>
                <input className="form-control" name="orden" type="number" value={form.orden} onChange={handleChange} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Fecha Inicio</label>
                <input className="form-control" name="fechaInicio" type="date" value={form.fechaInicio} onChange={handleChange} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Fecha Fin</label>
                <input className="form-control" name="fechaFin" type="date" value={form.fechaFin} onChange={handleChange} />
              </div>
              <div className="col-md-2">
                <label className="form-label">Situación</label>
                <select className="form-select" name="situacion" value={form.situacion} onChange={handleChange}>
                  {SITUACIONES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label">Activo</label>
                <select className="form-select" name="activo" value={form.activo} onChange={handleChange}>
                  <option value="S">Sí</option>
                  <option value="N">No</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label d-flex align-items-center gap-1">
                  UPE
                  <span className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 'normal' }}>(cód. municipal de predio)</span>
                </label>
                <input
                  className={`form-control ${upeConflict ? 'border-warning' : ''}`}
                  name="upe"
                  value={form.upe}
                  onChange={(e) => { handleChange(e); setShowUpeDetail(false); }}
                  maxLength={20}
                  placeholder="Ej: 125"
                />
                {upeConflict && (
                  <div className="mt-1">
                    <span className="badge bg-warning text-dark me-2" style={{ fontSize: '0.72rem' }}>
                      <i className="bi bi-exclamation-triangle-fill me-1" />
                      UPE ya asignado a otra tienda
                    </span>
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0"
                      style={{ fontSize: '0.75rem', verticalAlign: 'baseline' }}
                      onClick={() => setShowUpeDetail((v) => !v)}
                    >
                      {showUpeDetail ? 'Ocultar' : 'Ver tienda →'}
                    </button>
                    {showUpeDetail && (
                      <div className="border border-warning rounded p-2 mt-1 bg-warning bg-opacity-10 small">
                        <div className="fw-semibold mb-1 text-warning-emphasis">
                          <i className="bi bi-shop me-1" />Tienda con UPE {form.upe.trim()}
                        </div>
                        <div><span className="text-muted">Código:</span> <strong>{upeConflict.codigo}</strong></div>
                        {upeConflict.nombre  && <div><span className="text-muted">Nombre:</span> {upeConflict.nombre}</div>}
                        {upeConflict.pisoTexto && <div><span className="text-muted">Piso:</span> {upeConflict.pisoTexto}</div>}
                        {upeConflict.reg     && <div><span className="text-muted">Reg:</span> {upeConflict.reg}</div>}
                        {upeConflict.ruc     && <div><span className="text-muted">RUC:</span> {upeConflict.ruc}</div>}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* ── Propietarios / Dueños ── */}
            {editingId && (
              <>
                <hr />
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h6 className="text-muted fw-semibold mb-0">
                    <i className="bi bi-people me-1"></i>Propietarios / Dueños
                  </h6>
                  {!showPropForm && (
                    <button className="btn btn-sm btn-outline-primary" onClick={handleAddPropClick}>
                      <i className="bi bi-plus-lg me-1"></i>Agregar propietario
                    </button>
                  )}
                </div>

                {propError && <div className="alert alert-danger py-2 mb-2">{propError}</div>}

                {/* Tabla de propietarios */}
                {loadingProps ? (
                  <div className="text-center py-2"><span className="spinner-border spinner-border-sm" /></div>
                ) : propietarios.length === 0 && !showPropForm ? (
                  <p className="text-muted small mb-2">Sin propietarios registrados.</p>
                ) : (
                  propietarios.length > 0 && (
                    <div className="table-responsive mb-2">
                      <table className="table table-sm table-bordered align-middle mb-0">
                        <thead className="table-light">
                          <tr>
                            <th>#</th>
                            <th>Representante Legal</th>
                            <th>RUC</th>
                            <th>DNI</th>
                            <th>Teléfono</th>
                            <th>Celular</th>
                            <th>Dirección</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {propietarios.map((p) => (
                            <tr key={p.propietarioId}>
                              <td className="text-center">{p.orden}</td>
                              <td>{p.representanteLegal || '—'}</td>
                              <td>{p.ruc || '—'}</td>
                              <td>{p.dni || '—'}</td>
                              <td>{p.telefono || '—'}</td>
                              <td>{p.celular || '—'}</td>
                              <td>{p.direccion || '—'}</td>
                              <td className="text-nowrap">
                                <button
                                  className="btn btn-sm btn-outline-secondary me-1"
                                  title="Editar"
                                  onClick={() => handleEditPropClick(p)}
                                >
                                  <i className="bi bi-pencil"></i>
                                </button>
                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  title="Eliminar"
                                  onClick={() => handleDeleteProp(p.propietarioId)}
                                >
                                  <i className="bi bi-trash"></i>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                )}

                {/* Formulario inline agregar/editar propietario */}
                {showPropForm && (
                  <div className="border rounded p-3 bg-light mb-2">
                    <h6 className="mb-3 text-secondary">
                      {editingPropId ? 'Editar propietario' : 'Nuevo propietario'}
                    </h6>
                    <div className="row g-2">
                      <div className="col-md-6">
                        <label className="form-label form-label-sm">Representante Legal</label>
                        <input className="form-control form-control-sm" name="representanteLegal" value={propForm.representanteLegal} onChange={handlePropChange} maxLength={200} />
                      </div>
                      <div className="col-md-3">
                        <label className="form-label form-label-sm">RUC</label>
                        <input className="form-control form-control-sm" name="ruc" value={propForm.ruc} onChange={handlePropChange} maxLength={20} />
                      </div>
                      <div className="col-md-3">
                        <label className="form-label form-label-sm">DNI</label>
                        <input className="form-control form-control-sm" name="dni" value={propForm.dni} onChange={handlePropChange} maxLength={20} />
                      </div>
                      <div className="col-md-3">
                        <label className="form-label form-label-sm">Teléfono</label>
                        <input className="form-control form-control-sm" name="telefono" value={propForm.telefono} onChange={handlePropChange} maxLength={50} />
                      </div>
                      <div className="col-md-3">
                        <label className="form-label form-label-sm">Celular</label>
                        <input className="form-control form-control-sm" name="celular" value={propForm.celular} onChange={handlePropChange} maxLength={50} />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label form-label-sm">Dirección</label>
                        <input className="form-control form-control-sm" name="direccion" value={propForm.direccion} onChange={handlePropChange} maxLength={500} />
                      </div>
                      <div className="col-md-2">
                        <label className="form-label form-label-sm">Orden</label>
                        <input className="form-control form-control-sm" name="orden" type="number" value={propForm.orden} onChange={handlePropChange} min={1} />
                      </div>
                    </div>
                    <div className="mt-2 d-flex gap-2">
                      <button className="btn btn-sm btn-primary" onClick={handleSaveProp} disabled={savingProp}>
                        {savingProp ? <span className="spinner-border spinner-border-sm me-1" /> : null}
                        Guardar
                      </button>
                      <button className="btn btn-sm btn-secondary" onClick={() => setShowPropForm(false)} disabled={savingProp}>
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setShowModal(false)} disabled={saving}>
              Cancelar
            </button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? <span className="spinner-border spinner-border-sm me-1" /> : null}
              {editingId ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}