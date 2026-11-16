import React, { useState, useEffect } from 'react';
import { ButtonSpinner } from '../../../../../components/Spinner';
import { MONEDAS } from '../../hooks/useTiendas';
import DocumentosTiendaTab from '../DocumentosTiendaTab';

export default function ModalCreateEditTienda({
  showModal, setShowModal, editingId, form, formError,
  handleChange, handleSave, saving, pisos,
  upeConflict,
  codigoConflict,
  codigoChecking,
  viewOnly,
  // Propietarios reales (tienda existente)
  propietarios, loadingProps,
  // Propietarios pendientes (tienda nueva)
  pendingPropietarios,
  propForm, editingPropId, showPropForm, setShowPropForm,
  savingProp, propError,
  handlePropChange, handleAddPropClick, handleEditPropClick, handleSaveProp, handleDeleteProp,
}) {
  const [showUpeDetail, setShowUpeDetail] = useState(false);
  const [activeTab, setActiveTab] = useState('datos');

  useEffect(() => {
    setActiveTab('datos');
    setShowUpeDetail(false);
  }, [editingId, showModal]);

  if (!showModal) return null;

  // Según si se edita o crea, se muestra la lista correcta
  const displayProps = editingId ? (propietarios || []) : (pendingPropietarios || []);
  const isLoadingProps = editingId ? loadingProps : false;

  // Determine document tab mode
  const docMode = viewOnly ? 'view' : editingId ? 'edit' : 'create';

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
            {formError && <div className="alert alert-danger py-2 mb-3">{formError}</div>}

            {/* Tab navigation */}
            <ul className="nav nav-pills mb-3 gap-1">
              <li className="nav-item">
                <button
                  className={`nav-link py-1 px-3${activeTab === 'datos' ? ' active' : ''}`}
                  onClick={() => setActiveTab('datos')}
                >
                  <i className="bi bi-info-circle me-1"></i>Datos del Local
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link py-1 px-3${activeTab === 'propietarios' ? ' active' : ''}`}
                  onClick={() => setActiveTab('propietarios')}
                >
                  <i className="bi bi-people me-1"></i>Propietarios
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link py-1 px-3${activeTab === 'documentos' ? ' active' : ''}`}
                  onClick={() => setActiveTab('documentos')}
                >
                  <i className="bi bi-file-earmark-image me-1"></i>Documentos
                </button>
              </li>
            </ul>

            {/* ── Tab: Datos del Local ── */}
            <div className={activeTab === 'datos' ? '' : 'd-none'}>
              <h6 className="text-muted fw-semibold mb-2">
                <i className="bi bi-info-circle me-1"></i>Datos del local
              </h6>
              <div className="row g-2 mb-3">
                <div className="col-md-4">
                  <label htmlFor="modal-create-edit-tienda-codigo" className="form-label form-label-sm">Número de tienda <span className="text-danger">*</span></label>
                  <input id="modal-create-edit-tienda-codigo"
                    className={`form-control form-control-sm ${codigoConflict ? 'border-danger' : ''}`}
                    name="codigo"
                    value={form.codigo}
                    onChange={handleChange}
                    maxLength={20}
                  />
                  {codigoChecking && (
                    <div className="mt-1" style={{ fontSize: '0.75rem', color: '#6c757d' }}>
                      <span className="spinner-border spinner-border-sm me-1" style={{ width: '0.65rem', height: '0.65rem' }} />
                      Verificando...
                    </div>
                  )}
                  {!codigoChecking && codigoConflict && (
                    <div className="mt-1">
                      <span className="badge bg-danger me-1" style={{ fontSize: '0.72rem' }}>
                        <i className="bi bi-exclamation-triangle-fill me-1" />
                        Número de tienda ya en uso
                      </span>
                      <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                        → {codigoConflict.nombre || codigoConflict.codigo}
                        {codigoConflict.pisoTexto ? ` · ${codigoConflict.pisoTexto}` : ''}
                      </span>
                    </div>
                  )}
                </div>
                <div className="col-md-4">
                  <label htmlFor="modal-create-edit-tienda-piso" className="form-label form-label-sm">Piso</label>
                  <select id="modal-create-edit-tienda-piso" className="form-select form-select-sm" name="pisoId" value={form.pisoId} onChange={handleChange}>
                    <option value="">— Sin piso asignado —</option>
                    {pisos.map((p) => (
                      <option key={p.pisoId ?? p.id} value={p.pisoId ?? p.id}>
                        {p.nombre} (N° {p.numero})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4">
                  <label htmlFor="modal-create-edit-tienda-piso-texto-libre" className="form-label form-label-sm">Piso (texto libre)</label>
                  <input id="modal-create-edit-tienda-piso-texto-libre" className="form-control form-control-sm" name="pisoTexto" value={form.pisoTexto} onChange={handleChange} maxLength={50} placeholder="Ej: Piso 1, Semisótano..." />
                </div>
                <div className="col-md-12">
                  <label htmlFor="modal-create-edit-tienda-nombre-del-local" className="form-label form-label-sm">Nombre del local</label>
                  <input id="modal-create-edit-tienda-nombre-del-local" className="form-control form-control-sm" name="nombre" value={form.nombre} onChange={handleChange} maxLength={200} />
                  <small className="text-muted">Opcional: el nombre con que se conoce el local. No es la razón social del inquilino ni se copia al contrato.</small>
                </div>
              </div>

              {/* ── Datos económicos ── */}
              <div className="row g-2 mb-3">
                <div className="col-md-6">
                  <label htmlFor="modal-create-edit-tienda-metraje-m2" className="form-label form-label-sm">Metraje (m²)</label>
                  <input id="modal-create-edit-tienda-metraje-m2" className="form-control form-control-sm" name="metraje" type="number" step="0.01" value={form.metraje} onChange={handleChange} />
                </div>
                <div className="col-md-6">
                  <label htmlFor="modal-create-edit-tienda-partida-electronica-reg-suna" className="form-label form-label-sm d-flex align-items-center gap-1">
                    Partida Electrónica
                    <span className="text-muted" style={{ fontSize: '0.72rem', fontWeight: 'normal' }}>(reg. SUNARP)</span>
                  </label>
                  <input id="modal-create-edit-tienda-partida-electronica-reg-suna"
                    className="form-control form-control-sm"
                    name="partidaElectronica"
                    value={form.partidaElectronica}
                    onChange={handleChange}
                    maxLength={30}
                    placeholder="Ej: P01234567"
                  />
                </div>
              </div>

              {/* ── Estado y vigencia ── */}
              <div className="row g-2 mb-3">
                <div className="col-md-3">
                  <label htmlFor="modal-create-edit-tienda-activo" className="form-label form-label-sm">Activo</label>
                  <select id="modal-create-edit-tienda-activo" className="form-select form-select-sm" name="activo" value={form.activo} onChange={handleChange}>
                    <option value="S">Sí</option>
                    <option value="N">No</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label htmlFor="modal-create-edit-tienda-upe-cod-municipal-de-predio" className="form-label form-label-sm d-flex align-items-center gap-1">
                    UPE
                    <span className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 'normal' }}>(cód. municipal de predio)</span>
                  </label>
                  <input id="modal-create-edit-tienda-upe-cod-municipal-de-predio"
                    className={`form-control form-control-sm ${upeConflict ? 'border-warning' : ''}`}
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
                          <div><span className="text-muted">Número de tienda:</span> <strong>{upeConflict.codigo}</strong></div>
                          {upeConflict.nombre    && <div><span className="text-muted">Nombre:</span> {upeConflict.nombre}</div>}
                          {upeConflict.pisoTexto && <div><span className="text-muted">Piso:</span> {upeConflict.pisoTexto}</div>}
                          {upeConflict.reg       && <div><span className="text-muted">Reg:</span> {upeConflict.reg}</div>}
                          {upeConflict.ruc       && <div><span className="text-muted">RUC:</span> {upeConflict.ruc}</div>}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ── Tab: Propietarios ── */}
            <div className={activeTab === 'propietarios' ? '' : 'd-none'}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="text-muted fw-semibold mb-0">
                  <i className="bi bi-people me-1"></i>Propietarios / Dueños
                  {!editingId && (
                    <span className="ms-2 badge bg-info-subtle text-info-emphasis fw-normal" style={{ fontSize: '0.72rem' }}>
                      Se guardarán al crear el local
                    </span>
                  )}
                </h6>
                {!showPropForm && !viewOnly && (
                  <button className="btn btn-sm btn-outline-primary" onClick={handleAddPropClick}>
                    <i className="bi bi-plus-lg me-1"></i>Agregar propietario
                  </button>
                )}
              </div>

              {propError && <div className="alert alert-danger py-2 mb-2">{propError}</div>}

              {/* Tabla de propietarios */}
              {isLoadingProps ? (
                <div className="text-center py-2"><ButtonSpinner /></div>
              ) : displayProps.length === 0 && !showPropForm ? (
                <p className="text-muted small mb-2">Sin propietarios registrados.</p>
              ) : (
                displayProps.length > 0 && (
                  <div className="table-responsive mb-2">
                    <table className="table table-sm table-bordered align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th style={{ width: 40 }}>#</th>
                          <th style={{ width: 90 }}>Tipo</th>
                          <th>Nombre / Razón Social</th>
                          <th style={{ width: 80 }}>RUC</th>
                          <th style={{ width: 80 }}>DNI</th>
                          <th className="d-none d-md-table-cell">Teléfono</th>
                          <th className="d-none d-md-table-cell">Celular</th>
                          {!viewOnly && <th style={{ width: 80 }}></th>}
                        </tr>
                      </thead>
                      <tbody>
                        {displayProps.map((p) => {
                          const key = p.propietarioId ?? p._tempId;
                          const deleteId = p.propietarioId ?? p._tempId;
                          const esJuridica = p.tipoPersona === 'juridica';
                          return (
                            <tr key={key}>
                              <td className="text-center">{p.orden}</td>
                              <td>
                                {esJuridica
                                  ? <span className="badge bg-success-subtle text-success-emphasis" style={{ fontSize: '0.7rem' }}><i className="bi bi-building me-1" />Jurídica</span>
                                  : <span className="badge bg-primary-subtle text-primary-emphasis" style={{ fontSize: '0.7rem' }}><i className="bi bi-person me-1" />Natural</span>}
                              </td>
                              <td>
                                {esJuridica && p.razonSocial
                                  ? <><div className="fw-semibold small">{p.razonSocial}</div><div className="text-muted" style={{ fontSize: '0.75rem' }}>Rep: {p.representanteLegal || '—'}</div></>
                                  : p.representanteLegal || '—'}
                              </td>
                              <td>{p.ruc || '—'}</td>
                              <td>{p.dni || '—'}</td>
                              <td className="d-none d-md-table-cell">{p.telefono || '—'}</td>
                              <td className="d-none d-md-table-cell">{p.celular || '—'}</td>
                              {!viewOnly && (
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
                                    onClick={() => handleDeleteProp(deleteId)}
                                  >
                                    <i className="bi bi-trash"></i>
                                  </button>
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )
              )}

              {/* Formulario inline agregar/editar propietario */}
              {showPropForm && !viewOnly && (
                <div className="border rounded p-3 bg-light mb-2">
                  <h6 className="mb-3 text-secondary fw-semibold">
                    <i className="bi bi-person-plus me-1"></i>
                    {editingPropId ? 'Editar propietario' : 'Nuevo propietario'}
                  </h6>

                  {/* Tipo de persona */}
                  <div className="mb-3">
                    <label className="form-label form-label-sm fw-semibold">Tipo de propietario</label>
                    <div className="d-flex gap-3">
                      <div className="form-check">
                        <input className="form-check-input" type="radio" name="tipoPersona" id="tp-natural" value="natural"
                          checked={(propForm.tipoPersona ?? 'natural') === 'natural'} onChange={handlePropChange} />
                        <label className="form-check-label small" htmlFor="tp-natural">
                          <i className="bi bi-person me-1 text-primary" />Persona Natural
                        </label>
                      </div>
                      <div className="form-check">
                        <input className="form-check-input" type="radio" name="tipoPersona" id="tp-juridica" value="juridica"
                          checked={propForm.tipoPersona === 'juridica'} onChange={handlePropChange} />
                        <label className="form-check-label small" htmlFor="tp-juridica">
                          <i className="bi bi-building me-1 text-success" />Persona Jurídica (Empresa)
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="row g-2">
                    {/* Persona Jurídica: nombre de empresa + RUC */}
                    {propForm.tipoPersona === 'juridica' && (
                      <>
                        <div className="col-md-8">
                          <label htmlFor="modal-create-edit-tienda-razon-social" className="form-label form-label-sm">Razón Social <span className="text-danger">*</span></label>
                          <input id="modal-create-edit-tienda-razon-social" className="form-control form-control-sm" name="razonSocial" value={propForm.razonSocial ?? ''} onChange={handlePropChange} maxLength={200} placeholder="Nombre de la empresa" />
                        </div>
                        <div className="col-md-4">
                          <label htmlFor="modal-create-edit-tienda-ruc-empresa" className="form-label form-label-sm">RUC Empresa</label>
                          <input id="modal-create-edit-tienda-ruc-empresa" className="form-control form-control-sm" name="ruc" value={propForm.ruc} onChange={handlePropChange} maxLength={11} placeholder="20XXXXXXXXX" />
                        </div>
                        <div className="col-12">
                          <div className="alert alert-info py-1 px-2 mb-0 small">
                            <i className="bi bi-info-circle me-1" />
                            Complete los datos del <strong>Representante Legal</strong> a continuación.
                          </div>
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="modal-create-edit-tienda-representante-legal" className="form-label form-label-sm">Representante Legal <span className="text-danger">*</span></label>
                          <input id="modal-create-edit-tienda-representante-legal" className="form-control form-control-sm" name="representanteLegal" value={propForm.representanteLegal} onChange={handlePropChange} maxLength={200} placeholder="Nombre completo del representante" />
                        </div>
                        <div className="col-md-3">
                          <label htmlFor="modal-create-edit-tienda-dni-del-representante" className="form-label form-label-sm">DNI del Representante</label>
                          <input id="modal-create-edit-tienda-dni-del-representante" className="form-control form-control-sm" name="dni" value={propForm.dni} onChange={handlePropChange} maxLength={8} placeholder="DNI" />
                        </div>
                      </>
                    )}

                    {/* Persona Natural: nombre completo + DNI */}
                    {(propForm.tipoPersona ?? 'natural') === 'natural' && (
                      <>
                        <div className="col-md-6">
                          <label htmlFor="modal-create-edit-tienda-nombre-completo" className="form-label form-label-sm">Nombre Completo <span className="text-danger">*</span></label>
                          <input id="modal-create-edit-tienda-nombre-completo" className="form-control form-control-sm" name="representanteLegal" value={propForm.representanteLegal} onChange={handlePropChange} maxLength={200} placeholder="Apellidos y nombres" />
                        </div>
                        <div className="col-md-3">
                          <label htmlFor="modal-create-edit-tienda-dni" className="form-label form-label-sm">DNI</label>
                          <input id="modal-create-edit-tienda-dni" className="form-control form-control-sm" name="dni" value={propForm.dni} onChange={handlePropChange} maxLength={8} />
                        </div>
                        <div className="col-md-3">
                          <label htmlFor="modal-create-edit-tienda-ruc-si-aplica" className="form-label form-label-sm">RUC (si aplica)</label>
                          <input id="modal-create-edit-tienda-ruc-si-aplica" className="form-control form-control-sm" name="ruc" value={propForm.ruc} onChange={handlePropChange} maxLength={11} />
                        </div>
                      </>
                    )}

                    <div className="col-md-3">
                      <label htmlFor="modal-create-edit-tienda-telefono" className="form-label form-label-sm">Teléfono</label>
                      <input id="modal-create-edit-tienda-telefono" className="form-control form-control-sm" name="telefono" value={propForm.telefono} onChange={handlePropChange} maxLength={50} />
                    </div>
                    <div className="col-md-3">
                      <label htmlFor="modal-create-edit-tienda-celular" className="form-label form-label-sm">Celular</label>
                      <input id="modal-create-edit-tienda-celular" className="form-control form-control-sm" name="celular" value={propForm.celular} onChange={handlePropChange} maxLength={50} />
                    </div>
                    <div className="col-md-4">
                      <label htmlFor="modal-create-edit-tienda-direccion" className="form-label form-label-sm">Dirección</label>
                      <input id="modal-create-edit-tienda-direccion" className="form-control form-control-sm" name="direccion" value={propForm.direccion} onChange={handlePropChange} maxLength={500} />
                    </div>
                    <div className="col-md-2">
                      <label htmlFor="modal-create-edit-tienda-orden" className="form-label form-label-sm">Orden</label>
                      <input id="modal-create-edit-tienda-orden" className="form-control form-control-sm" name="orden" type="number" value={propForm.orden} onChange={handlePropChange} min={1} />
                    </div>
                  </div>
                  <div className="mt-3 d-flex gap-2">
                    <button className="btn btn-sm btn-primary" onClick={handleSaveProp} disabled={savingProp}>
                      {savingProp ? <ButtonSpinner /> : null}
                      Guardar
                    </button>
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => setShowPropForm(false)} disabled={savingProp}>
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ── Tab: Documentos ── */}
            <div className={activeTab === 'documentos' ? '' : 'd-none'}>
              <DocumentosTiendaTab tiendaId={editingId} mode={docMode} />
            </div>

          </div>

          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setShowModal(false)} disabled={saving}>
              {viewOnly ? 'Cerrar' : 'Cancelar'}
            </button>
            {!viewOnly && (
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? <ButtonSpinner /> : null}
                {editingId ? 'Actualizar' : 'Crear'}
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
