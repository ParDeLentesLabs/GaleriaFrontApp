import React from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import TiendaSelector from './TiendaSelector';
import InquilinoSelector from './InquilinoSelector';

const MONEDAS = ['Soles', 'Dólares'];

export default function ModalAsignacion({
  show, onHide, onSave,
  form, onChange, error, saving,
  inquilinos, editRow,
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
              <div className="row g-3">

                {/* Selector de tienda — solo en nuevo */}
                {!editRow && (
                  <div className="col-12">
                    <label className="form-label fw-semibold small mb-2">
                      <i className="bi bi-shop me-1 text-primary" />
                      SELECCIONAR TIENDA
                      {form.tiendaId && <span className="badge bg-primary ms-2" style={{ fontSize: '0.65rem' }}>SELECCIONADA</span>}
                    </label>
                    <TiendaSelector
                      value={form.tiendaId}
                      filter={tiendaFilter}
                      onFilterChange={onTiendaFilterChange}
                      filteredTiendas={filteredTiendas}
                      onSelect={onTiendaSelect}
                    />
                  </div>
                )}

                {/* Selector inquilino */}
                <div className="col-12">
                  <label className="form-label fw-semibold small mb-2">
                    <i className="bi bi-person me-1 text-success" />
                    INQUILINO
                    {form.inquilinoId && <span className="badge bg-success ms-2" style={{ fontSize: '0.65rem' }}>SELECCIONADO</span>}
                    {!editRow && !form.inquilinoId && (
                      <small className="text-muted fw-normal ms-2">— Al seleccionar se autocompletan sus datos</small>
                    )}
                  </label>
                  <InquilinoSelector
                    value={form.inquilinoId}
                    inquilinos={inquilinos}
                    onChange={onChange}
                  />
                </div>

                {/* Código tienda */}
                <div className="col-md-2">
                  <label htmlFor="modal-asignacion-codigo" className="form-label fw-semibold small mb-1">
                    CÓDIGO <span className="text-danger">*</span>
                  </label>
                  <input id="modal-asignacion-codigo"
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
                  <label htmlFor="modal-asignacion-ruc" className="form-label fw-semibold small mb-1">RUC:</label>
                  <div className="input-group input-group-sm">
                    <input id="modal-asignacion-ruc"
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
                  <label htmlFor="modal-asignacion-dni" className="form-label fw-semibold small mb-1">DNI:</label>
                  <div className="input-group input-group-sm">
                    <input id="modal-asignacion-dni"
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
                  <label htmlFor="modal-asignacion-nombre-razon-social" className="form-label fw-semibold small mb-1">
                    NOMBRE / RAZÓN SOCIAL <span className="text-danger">*</span>
                  </label>
                  <input id="modal-asignacion-nombre-razon-social"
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
                  <label htmlFor="modal-asignacion-fecha-inicio" className="form-label fw-semibold small mb-1">FECHA INICIO:</label>
                  <input id="modal-asignacion-fecha-inicio" name="fechaInicio" type="date" className="form-control form-control-sm"
                    value={form.fechaInicio} onChange={onChange} />
                </div>
                <div className="col-md-3">
                  <label htmlFor="modal-asignacion-fecha-fin" className="form-label fw-semibold small mb-1">FECHA FIN:</label>
                  <input id="modal-asignacion-fecha-fin" name="fechaFin" type="date" className="form-control form-control-sm"
                    value={form.fechaFin} onChange={onChange} />
                </div>
                <div className="col-md-2">
                  <label htmlFor="modal-asignacion-n-meses" className="form-label fw-semibold small mb-1">N° MESES:</label>
                  <input id="modal-asignacion-n-meses"
                    name="numeroMeses" type="number"
                    className="form-control form-control-sm text-end"
                    value={form.numeroMeses} onChange={onChange}
                    min="1" step="1"
                    title="Al cambiar meses se recalcula la fecha fin. Al cambiar las fechas se recalcula los meses."
                  />
                  <small className="text-muted">Meses ↔ Fechas se sincronizan.</small>
                </div>
                <div className="col-md-2">
                  <label htmlFor="modal-asignacion-pago-mensual" className="form-label fw-semibold small mb-1">PAGO MENSUAL:</label>
                  <input id="modal-asignacion-pago-mensual" name="pagoMensual" type="number" className="form-control form-control-sm text-end"
                    value={form.pagoMensual} onChange={onChange} min="0" step="0.01" placeholder="Monto" />
                </div>
                <div className="col-md-2">
                  <label htmlFor="modal-asignacion-moneda" className="form-label fw-semibold small mb-1">MONEDA:</label>
                  <select id="modal-asignacion-moneda" name="moneda" className="form-select form-select-sm" value={form.moneda} onChange={onChange}>
                    {MONEDAS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>

                {/* Metraje — readonly desde tienda */}
                <div className="col-md-2">
                  <label htmlFor="modal-asignacion-metraje-m2" className="form-label fw-semibold small mb-1">METRAJE (m²):</label>
                  <input id="modal-asignacion-metraje-m2"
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
                  <label htmlFor="modal-asignacion-piso" className="form-label fw-semibold small mb-1">PISO:</label>
                  {desdeCat || form.pisoTexto ? (
                    <input id="modal-asignacion-piso"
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
                  <label htmlFor="modal-asignacion-situacion" className="form-label fw-semibold small mb-1">SITUACIÓN:</label>
                  {editRow ? (
                    <select id="modal-asignacion-situacion" name="situacion" className="form-select form-select-sm" value={form.situacion} onChange={onChange}>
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
                  <label htmlFor="modal-asignacion-observaciones" className="form-label fw-semibold small mb-1">OBSERVACIONES:</label>
                  <input id="modal-asignacion-observaciones" name="observaciones" className="form-control form-control-sm"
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
                  <label htmlFor="modal-asignacion-telefono" className="form-label fw-semibold small mb-1">TELÉFONO:</label>
                  <input id="modal-asignacion-telefono" name="telefono" className="form-control form-control-sm" value={form.telefono}
                    onChange={onChange} inputMode="numeric" maxLength={15} />
                </div>
                <div className="col-md-4">
                  <label htmlFor="modal-asignacion-celular" className="form-label fw-semibold small mb-1">CELULAR:</label>
                  <input id="modal-asignacion-celular" name="celular" className="form-control form-control-sm" value={form.celular}
                    onChange={onChange} inputMode="numeric" maxLength={15} />
                </div>
                <div className="col-md-4">
                  <label htmlFor="modal-asignacion-fax" className="form-label fw-semibold small mb-1">FAX:</label>
                  <input id="modal-asignacion-fax" name="fax" className="form-control form-control-sm" value={form.fax}
                    onChange={onChange} inputMode="numeric" maxLength={15} />
                </div>
                <div className="col-md-6">
                  <label htmlFor="modal-asignacion-rep-legal" className="form-label fw-semibold small mb-1">REP. LEGAL:</label>
                  <input id="modal-asignacion-rep-legal" name="representanteLegal" className="form-control form-control-sm text-uppercase"
                    value={form.representanteLegal} onChange={onChange} maxLength={100} />
                </div>
                <div className="col-md-6">
                  <label htmlFor="modal-asignacion-direccion" className="form-label fw-semibold small mb-1">DIRECCIÓN:</label>
                  <input id="modal-asignacion-direccion" name="direccion" className="form-control form-control-sm" value={form.direccion}
                    onChange={onChange} maxLength={200} />
                </div>
                <div className="col-md-4">
                  <label htmlFor="modal-asignacion-n-carnet-extra" className="form-label fw-semibold small mb-1">N° CARNET EXTRA:</label>
                  <input id="modal-asignacion-n-carnet-extra" name="carnetExtra" className="form-control form-control-sm" value={form.carnetExtra}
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
                    <label className="form-label fw-semibold small mb-1" htmlFor={`asignacion-${name}`}>{label}:</label>
                    <input
                      id={`asignacion-${name}`}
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
                    <label htmlFor="modal-asignacion-tienda-libre" className="form-label fw-semibold small mb-1">TIENDA LIBRE:</label>
                    <select id="modal-asignacion-tienda-libre" name="tiendaLibre" className="form-select form-select-sm"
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
                    <label htmlFor="modal-asignacion-activo" className="form-label fw-semibold small mb-1">ACTIVO:</label>
                    <select id="modal-asignacion-activo" name="activo" className="form-select form-select-sm"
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
