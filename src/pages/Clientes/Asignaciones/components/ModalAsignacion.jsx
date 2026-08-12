import React from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';

const SITUACIONES = ['ACTUAL', 'VENCIDO', 'LIBRE'];
const MONEDAS     = ['Soles', 'Dólares'];

function sitBadge(sit) {
  const s = (sit ?? '').toUpperCase();
  if (s === 'ACTUAL')  return <span className="badge bg-success">ACTUAL</span>;
  if (s === 'VENCIDO') return <span className="badge bg-danger">VENCIDO</span>;
  if (s === 'LIBRE')   return <span className="badge bg-info text-dark">LIBRE</span>;
  return sit ? <span className="badge bg-secondary">{sit}</span> : null;
}

export default function ModalAsignacion({
  show, onHide, onSave,
  form, onChange, error, saving,
  inquilinos, editRow,
}) {
  if (!show) return null;

  const isEdit = !!editRow;
  const titulo = isEdit ? `Editar Contrato — ${editRow.puesto}` : 'Nuevo Contrato';

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}>
      <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content">

          {/* header */}
          <div className="modal-header bg-primary text-white py-2">
            <h5 className="modal-title fw-semibold">
              <i className="bi bi-link-45deg me-2" />
              {titulo}
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onHide} />
          </div>

          {/* body */}
          <div className="modal-body">
            {error && (
              <div className="alert alert-danger py-2 small">{error}</div>
            )}

            {/* ── Tienda ─────────────────────────────────────────────────── */}
            <p className="fw-semibold text-secondary small text-uppercase mb-2">
              <i className="bi bi-shop me-1" />Tienda
            </p>
            <div className="row g-2 mb-3">
              <div className="col-md-4">
                <label className="form-label small mb-1">
                  Código Tienda *
                  {isEdit && <span className="ms-1 text-muted" style={{ fontSize: '0.7rem' }}>(no editable)</span>}
                </label>
                <input
                  name="puesto"
                  className="form-control form-control-sm text-uppercase"
                  value={form.puesto}
                  onChange={onChange}
                  disabled={isEdit}
                  maxLength={20}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small mb-1">Piso</label>
                {isEdit ? (
                  /* En edición el piso es dato de la tienda, no del contrato — solo lectura */
                  <div className="form-control form-control-sm bg-light text-muted" style={{ cursor: 'default' }}>
                    {form.pisoTexto || <span className="fst-italic">Sin piso asignado</span>}
                  </div>
                ) : (
                  <input
                    name="pisoTexto"
                    className="form-control form-control-sm"
                    value={form.pisoTexto}
                    onChange={onChange}
                    maxLength={50}
                    placeholder="Ej: Piso 1, Sótano 2..."
                  />
                )}
              </div>
              <div className="col-md-4">
                <label className="form-label small mb-1">Situación</label>
                <select
                  name="situacion"
                  className="form-select form-select-sm"
                  value={form.situacion}
                  onChange={onChange}
                >
                  {SITUACIONES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <hr className="my-2" />

            {/* ── Inquilino ──────────────────────────────────────────────── */}
            <p className="fw-semibold text-secondary small text-uppercase mb-2">
              <i className="bi bi-person me-1" />Inquilino / Arrendatario
            </p>
            <div className="row g-2 mb-3">
              <div className="col-md-12">
                <label className="form-label small mb-1">
                  Inquilino del catálogo
                  <span className="text-muted ms-1" style={{ fontSize: '0.72rem', fontWeight: 'normal' }}>
                    — al seleccionar se auto-completan los campos vacíos
                  </span>
                </label>
                <select
                  name="inquilinoId"
                  className="form-select form-select-sm"
                  value={form.inquilinoId}
                  onChange={onChange}
                >
                  <option value="">— Sin asignar —</option>
                  {inquilinos.map(i => (
                    <option key={i.id} value={i.id}>
                      {i.nombre}{i.ruc ? ` · RUC ${i.ruc}` : ''}{i.dni ? ` · DNI ${i.dni}` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label small mb-1">Nombre del Ocupante / Razón Social *</label>
                <input
                  name="nombre"
                  className="form-control form-control-sm text-uppercase"
                  value={form.nombre}
                  onChange={onChange}
                  maxLength={100}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small mb-1">DNI</label>
                <input
                  name="dni"
                  className="form-control form-control-sm"
                  value={form.dni}
                  onChange={onChange}
                  maxLength={15}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small mb-1">RUC</label>
                <input
                  name="ruc"
                  className="form-control form-control-sm"
                  value={form.ruc}
                  onChange={onChange}
                  maxLength={11}
                />
              </div>
              <div className="col-md-5">
                <label className="form-label small mb-1">Representante Legal</label>
                <input
                  name="representanteLegal"
                  className="form-control form-control-sm text-uppercase"
                  value={form.representanteLegal}
                  onChange={onChange}
                  maxLength={50}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small mb-1">Teléfono</label>
                <input
                  name="telefono"
                  className="form-control form-control-sm"
                  value={form.telefono}
                  onChange={onChange}
                  maxLength={20}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small mb-1">Celular</label>
                <input
                  name="celular"
                  className="form-control form-control-sm"
                  value={form.celular}
                  onChange={onChange}
                  maxLength={20}
                />
              </div>
            </div>

            <hr className="my-2" />

            {/* ── Contrato ───────────────────────────────────────────────── */}
            <p className="fw-semibold text-secondary small text-uppercase mb-2">
              <i className="bi bi-file-text me-1" />Condiciones del Contrato
            </p>
            <div className="row g-2 mb-3">
              <div className="col-md-3">
                <label className="form-label small mb-1">Metraje (m²)</label>
                <input
                  name="metraje"
                  type="number"
                  className="form-control form-control-sm text-end"
                  value={form.metraje}
                  onChange={onChange}
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small mb-1">Pago Mensual</label>
                <input
                  name="pagoMensual"
                  type="number"
                  className="form-control form-control-sm text-end"
                  value={form.pagoMensual}
                  onChange={onChange}
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="col-md-2">
                <label className="form-label small mb-1">Moneda</label>
                <select
                  name="moneda"
                  className="form-select form-select-sm"
                  value={form.moneda}
                  onChange={onChange}
                >
                  {MONEDAS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label small mb-1">N° Meses</label>
                <input
                  name="numeroMeses"
                  type="number"
                  className="form-control form-control-sm text-end"
                  value={form.numeroMeses}
                  onChange={onChange}
                  min="0"
                  step="1"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small mb-1">Fecha Inicio</label>
                <input
                  name="fechaInicio"
                  type="date"
                  className="form-control form-control-sm"
                  value={form.fechaInicio}
                  onChange={onChange}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small mb-1">Fecha Fin</label>
                <input
                  name="fechaFin"
                  type="date"
                  className="form-control form-control-sm"
                  value={form.fechaFin}
                  onChange={onChange}
                />
              </div>
              <div className="col-12">
                <label className="form-label small mb-1">Observaciones</label>
                <input
                  name="observaciones"
                  className="form-control form-control-sm"
                  value={form.observaciones}
                  onChange={onChange}
                  maxLength={200}
                />
              </div>
            </div>
          </div>

          {/* footer */}
          <div className="modal-footer py-2">
            <button className="btn btn-secondary btn-sm" onClick={onHide} disabled={saving}>
              Cancelar
            </button>
            <button className="btn btn-primary btn-sm px-4" onClick={onSave} disabled={saving}>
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
