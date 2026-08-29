import React from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';

const MONEDAS = ['Soles', 'Dólares'];

export default function ModalAsignacion({
  show, onHide, onSave,
  form, onChange, error, saving,
  inquilinos, inquilinoFilter, onInquilinoFilterChange, editRow,
  tiendaFilter, onTiendaFilterChange, filteredTiendas, onTiendaSelect,
  pisosOptions, onPisoChange,
  onBuscarPadron, searchingPadron,
  isInquilinoReadOnly, tiendaOcupada,
}) {
  if (!show) return null;

  const titulo   = editRow ? `Editar Contrato — ${editRow.puesto}` : 'Nuevo Contrato';
  const desdeCat = !!form.tiendaId; // vino del catálogo

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.55)', fontSize: '0.83rem' }}>
      <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content">

          {/* Header */}
          <div className="modal-header bg-primary text-white py-2">
            <h5 className="modal-title fw-semibold" style={{ fontSize: '0.95rem' }}>
              <i className="bi bi-file-earmark-text me-2" />{titulo}
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onHide} />
          </div>

          {/* Body */}
          <div className="modal-body bg-light" style={{ overflowY: 'auto' }}>

            {error && (
              <div className="alert alert-danger py-2 mb-3">
                <i className="bi bi-exclamation-circle-fill me-1" />{error}
              </div>
            )}

            {/* Alerta: tienda ya ocupada */}
            {tiendaOcupada && !editRow && (
              <div className="alert alert-warning py-2 mb-3 d-flex align-items-start gap-2">
                <i className="bi bi-exclamation-triangle-fill fs-5 flex-shrink-0 mt-1" />
                <div>
                  <strong>Tienda con contrato activo:</strong> actualmente asignada a{' '}
                  <strong>{tiendaOcupada.nombre}</strong>. Puedes registrar un nuevo contrato
                  de todas formas, pero verifica que el anterior haya finalizado.
                </div>
              </div>
            )}

            {/* ── Sección 1: Tienda e Inquilino ── */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">
                <i className="bi bi-shop me-2" />TIENDA E INQUILINO
              </h6>
              <div className="row g-2">

                {/* Catálogo tiendas — solo en nuevo */}
                {!editRow && (
                  <div className="col-12 col-md-6">
                    <label className="form-label fw-semibold small mb-1">SELECCIONAR TIENDA DEL CATÁLOGO:</label>
                    <input
                      type="search"
                      className="form-control form-control-sm mb-1"
                      placeholder="Filtrar por código, nombre, DNI, RUC o piso..."
                      value={tiendaFilter}
                      onChange={onTiendaFilterChange}
                    />
                    <select className="form-select form-select-sm" value={form.tiendaId} onChange={onTiendaSelect}>
                      <option value="">— Seleccionar tienda (autocompleta campos) —</option>
                      {(filteredTiendas || []).map(t => (
                        <option key={t.tiendaId} value={String(t.tiendaId)}>
                          {t.codigo} — {t.nombre || t.codigo}{t.pisoTexto ? ` (${t.pisoTexto})` : ''}
                          {t.tiendaLibre === 'N' ? ' ●' : ''}
                        </option>
                      ))}
                    </select>
                    <small className="text-muted">Las tiendas con ● tienen contrato activo.</small>
                  </div>
                )}

                {/* Selector inquilino */}
                <div className={`col-12 ${!editRow ? 'col-md-6' : 'col-md-8'}`}>
                  <label className="form-label fw-semibold small mb-1">INQUILINO:</label>
                  <input
                    type="search"
                    className="form-control form-control-sm mb-1"
                    placeholder="Filtrar por nombre, RUC o DNI..."
                    value={inquilinoFilter ?? ''}
                    onChange={onInquilinoFilterChange}
                    style={!editRow ? { marginTop: '1.55rem' } : {}}
                  />
                  <select
                    name="inquilinoId"
                    className="form-select form-select-sm"
                    value={form.inquilinoId}
                    onChange={onChange}
                  >
                    <option value="">— Sin asignar —</option>
                    {(inquilinos || []).map(i => (
                      <option key={i.id} value={i.id}>
                        {i.nombre}{i.ruc ? ` · RUC ${i.ruc}` : ''}{i.dni ? ` · DNI ${i.dni}` : ''}
                      </option>
                    ))}
                  </select>
                  {!editRow && <small className="text-muted">Al seleccionar un inquilino se autocompletan sus datos.</small>}
                </div>

                {/* Código tienda */}
                <div className="col-md-2">
                  <label className="form-label fw-semibold small mb-1">
                    CÓDIGO <span className="text-danger">*</span>
                  </label>
                  <input
                    name="puesto"
                    className="form-control form-control-sm text-uppercase fw-semibold"
                    value={form.puesto}
                    onChange={onChange}
                    disabled={!!editRow || desdeCat}
                    maxLength={20}
                    placeholder="Ej: 809"
                  />
                </div>

                {/* RUC + buscar */}
                <div className="col-md-3">
                  <label className="form-label fw-semibold small mb-1">RUC:</label>
                  <div className="input-group input-group-sm">
                    <input
                      name="ruc" type="text"
                      className="form-control form-control-sm"
                      value={form.ruc} onChange={onChange}
                      inputMode="numeric" maxLength={11} placeholder="11 dígitos"
                    />
                    <button type="button" className="btn btn-outline-primary btn-sm"
                      onClick={() => onBuscarPadron('RUC')} disabled={searchingPadron} title="Buscar en padrón">
                      {searchingPadron ? <ButtonSpinner /> : <i className="bi bi-search" />}
                    </button>
                  </div>
                </div>

                {/* DNI + buscar */}
                <div className="col-md-3">
                  <label className="form-label fw-semibold small mb-1">DNI:</label>
                  <div className="input-group input-group-sm">
                    <input
                      name="dni" type="text"
                      className="form-control form-control-sm"
                      value={form.dni} onChange={onChange}
                      inputMode="numeric" maxLength={8} placeholder="8 dígitos"
                    />
                    <button type="button" className="btn btn-outline-primary btn-sm"
                      onClick={() => onBuscarPadron('DNI')} disabled={searchingPadron} title="Buscar en padrón">
                      {searchingPadron ? <ButtonSpinner /> : <i className="bi bi-search" />}
                    </button>
                  </div>
                </div>

                {/* Nombre */}
                <div className="col-md-10">
                  <label className="form-label fw-semibold small mb-1">
                    NOMBRE / RAZÓN SOCIAL <span className="text-danger">*</span>
                  </label>
                  <input
                    name="nombre"
                    className="form-control form-control-sm text-uppercase"
                    value={form.nombre} onChange={onChange}
                    readOnly={isInquilinoReadOnly && !editRow}
                    maxLength={100}
                  />
                </div>
              </div>
            </div>

            {/* ── Sección 2: Fechas y condiciones ── */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">
                <i className="bi bi-calendar-range me-2" />FECHAS Y CONDICIONES DEL CONTRATO
              </h6>
              <div className="row g-2">
                <div className="col-md-3">
                  <label className="form-label fw-semibold small mb-1">FECHA INICIO:</label>
                  <input name="fechaInicio" type="date" className="form-control form-control-sm"
                    value={form.fechaInicio} onChange={onChange} />
                </div>
                <div className="col-md-3">
                  <label className="form-label fw-semibold small mb-1">FECHA FIN:</label>
                  <input name="fechaFin" type="date" className="form-control form-control-sm"
                    value={form.fechaFin} onChange={onChange} />
                </div>
                <div className="col-md-2">
                  <label className="form-label fw-semibold small mb-1">N° MESES:</label>
                  <input
                    name="numeroMeses" type="number"
                    className="form-control form-control-sm text-end"
                    value={form.numeroMeses} onChange={onChange}
                    min="1" step="1"
                    title="Al cambiar meses se recalcula la fecha fin. Al cambiar las fechas se recalcula los meses."
                  />
                  <small className="text-muted">Meses ↔ Fechas se sincronizan.</small>
                </div>
                <div className="col-md-2">
                  <label className="form-label fw-semibold small mb-1">PAGO MENSUAL:</label>
                  <input name="pagoMensual" type="number" className="form-control form-control-sm text-end"
                    value={form.pagoMensual} onChange={onChange} min="0" step="0.01" placeholder="Monto" />
                </div>
                <div className="col-md-2">
                  <label className="form-label fw-semibold small mb-1">MONEDA:</label>
                  <select name="moneda" className="form-select form-select-sm" value={form.moneda} onChange={onChange}>
                    {MONEDAS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>

                {/* Metraje — readonly desde tienda */}
                <div className="col-md-2">
                  <label className="form-label fw-semibold small mb-1">METRAJE (m²):</label>
                  <input
                    name="metraje"
                    className="form-control form-control-sm text-end"
                    value={form.metraje || '—'}
                    readOnly
                    tabIndex={-1}
                    style={{ backgroundColor: '#f8f9fa', cursor: 'default' }}
                    title="Dato fijo de la tienda"
                  />
                </div>

                {/* Piso — readonly desde tienda */}
                <div className="col-md-3">
                  <label className="form-label fw-semibold small mb-1">PISO:</label>
                  {desdeCat || form.pisoTexto ? (
                    <input
                      className="form-control form-control-sm"
                      value={form.pisoTexto || '—'}
                      readOnly tabIndex={-1}
                      style={{ backgroundColor: '#f8f9fa', cursor: 'default' }}
                      title="Asignado desde la tienda"
                    />
                  ) : (
                    <select name="pisoId" className="form-select form-select-sm"
                      value={form.pisoId} onChange={onPisoChange}>
                      <option value="">Seleccionar...</option>
                      {(pisosOptions || []).map(p => (
                        <option key={p.value} value={p.value}>{p.label}</option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Situación — siempre ACTUAL para nuevo */}
                <div className="col-md-2">
                  <label className="form-label fw-semibold small mb-1">SITUACIÓN:</label>
                  {editRow ? (
                    <select name="situacion" className="form-select form-select-sm" value={form.situacion} onChange={onChange}>
                      <option value="ACTUAL">ACTUAL</option>
                      <option value="VENCIDO">VENCIDO</option>
                      <option value="LIBRE">LIBRE</option>
                    </select>
                  ) : (
                    <div className="form-control form-control-sm d-flex align-items-center"
                      style={{ backgroundColor: '#f8f9fa', cursor: 'default' }}>
                      <span className="badge bg-success">ACTUAL</span>
                      <small className="text-muted ms-2">nuevo contrato</small>
                    </div>
                  )}
                </div>

                <div className="col-12">
                  <label className="form-label fw-semibold small mb-1">OBSERVACIONES:</label>
                  <input name="observaciones" className="form-control form-control-sm"
                    value={form.observaciones} onChange={onChange} maxLength={200} />
                </div>
              </div>
            </div>

            {/* ── Sección 3: Contacto ── */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">
                <i className="bi bi-telephone me-2" />DATOS DE CONTACTO
              </h6>
              <div className="row g-2">
                <div className="col-md-4">
                  <label className="form-label fw-semibold small mb-1">TELÉFONO:</label>
                  <input name="telefono" className="form-control form-control-sm" value={form.telefono}
                    onChange={onChange} inputMode="numeric" maxLength={15} />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small mb-1">CELULAR:</label>
                  <input name="celular" className="form-control form-control-sm" value={form.celular}
                    onChange={onChange} inputMode="numeric" maxLength={15} />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small mb-1">FAX:</label>
                  <input name="fax" className="form-control form-control-sm" value={form.fax}
                    onChange={onChange} inputMode="numeric" maxLength={15} />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold small mb-1">REP. LEGAL:</label>
                  <input name="representanteLegal" className="form-control form-control-sm text-uppercase"
                    value={form.representanteLegal} onChange={onChange} maxLength={100} />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold small mb-1">DIRECCIÓN:</label>
                  <input name="direccion" className="form-control form-control-sm" value={form.direccion}
                    onChange={onChange} maxLength={200} />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small mb-1">N° CARNET EXTRA:</label>
                  <input name="carnetExtra" className="form-control form-control-sm" value={form.carnetExtra}
                    onChange={onChange} maxLength={50}
                    title="Carnet del cliente — se autocompleta al seleccionar inquilino" />
                </div>
              </div>
            </div>

            {/* ── Sección 4: Info administrativa — readonly desde tienda ── */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-2 pb-2 border-bottom">
                <i className="bi bi-archive me-2" />INFORMACIÓN ADMINISTRATIVA
                {desdeCat && <small className="text-muted fw-normal ms-2">(datos de la tienda)</small>}
              </h6>
              <div className="row g-2">
                {[
                  { label: 'N° PARTIDA ELECTRÓNICA', name: 'partidaElectronica' },
                  { label: 'U.P.E.',                 name: 'upe' },
                ].map(({ label, name }) => (
                  <div className="col-md-4" key={name}>
                    <label className="form-label fw-semibold small mb-1">{label}:</label>
                    <input
                      name={name}
                      className="form-control form-control-sm"
                      value={form[name]}
                      onChange={desdeCat ? undefined : onChange}
                      readOnly={desdeCat}
                      tabIndex={desdeCat ? -1 : undefined}
                      style={desdeCat ? { backgroundColor: '#f8f9fa', cursor: 'default' } : {}}
                      placeholder={desdeCat ? '—' : ''}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* ── Sección 5: Estado ── */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">
                <i className="bi bi-toggles me-2" />ESTADO
              </h6>
              {desdeCat && !editRow ? (
                /* Cuando viene del catálogo: mostrar como info derivada */
                <div className="row g-2">
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small mb-1">TIENDA:</label>
                    <div>
                      {tiendaOcupada ? (
                        <span className="badge bg-danger px-3 py-2">
                          <i className="bi bi-lock-fill me-1" />OCUPADA
                        </span>
                      ) : (
                        <span className="badge bg-success px-3 py-2">
                          <i className="bi bi-door-open me-1" />LIBRE
                        </span>
                      )}
                      {tiendaOcupada && (
                        <small className="d-block text-muted mt-1">
                          Contrato anterior con <strong>{tiendaOcupada.nombre}</strong>.
                          Este nuevo contrato la marcará como ocupada.
                        </small>
                      )}
                    </div>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small mb-1">ACTIVO:</label>
                    <div>
                      <span className="badge bg-success px-3 py-2">
                        <i className="bi bi-check-circle me-1" />ACTIVO
                      </span>
                      <small className="d-block text-muted mt-1">El nuevo contrato se crea activo.</small>
                    </div>
                  </div>
                </div>
              ) : (
                /* Creación manual o edición: campos editables */
                <div className="row g-2">
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small mb-1">TIENDA LIBRE:</label>
                    <select name="tiendaLibre" className="form-select form-select-sm"
                      value={form.tiendaLibre} onChange={onChange}>
                      <option value="">Seleccionar...</option>
                      <option value="S">S — Libre</option>
                      <option value="N">N — Ocupada</option>
                    </select>
                    <small className="text-danger fw-semibold d-block mt-1">
                      "S" cuando la tienda no tiene inquilino activo.
                    </small>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small mb-1">ACTIVO:</label>
                    <select name="activo" className="form-select form-select-sm"
                      value={form.activo} onChange={onChange}>
                      <option value="">Activo (dejar vacío)</option>
                      <option value="N">N — Inactivo</option>
                    </select>
                    <small className="text-danger fw-semibold d-block mt-1">
                      "N" solo cuando la tienda esté inactiva.
                    </small>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Footer */}
          <div className="modal-footer py-2 bg-light">
            <button className="btn btn-outline-secondary btn-sm px-4" onClick={onHide} disabled={saving}>
              Cancelar
            </button>
            <button className="btn btn-primary btn-sm px-5 fw-semibold" onClick={onSave} disabled={saving}>
              {saving
                ? <><ButtonSpinner />Guardando...</>
                : <><i className="bi bi-save me-1" />Grabar</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
