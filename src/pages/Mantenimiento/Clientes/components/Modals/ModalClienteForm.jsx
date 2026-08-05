import React from 'react';
import { ButtonSpinner } from '../../../../../components/Spinner';

const MONEDAS = ['SOLES', 'DOLARES'];
const SITUACIONES = ['ACTUAL', 'VENCIDO'];

function ModalClienteForm({
  show,
  editingId,
  form,
  formError,
  saving,
  pisos,
  onClose,
  onChange,
  onSave
}) {
  if (!show) return null;

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className="bi bi-person me-2"></i>
              {editingId ? 'Editar Cliente' : 'Nuevo Cliente'}
            </h5>
            <button className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            {formError && <div className="alert alert-danger py-2">{formError}</div>}

            <h6 className="text-muted border-bottom pb-1 mb-3">Datos del local</h6>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label">Tienda (Puesto) <span className="text-danger">*</span></label>
                <input className="form-control" name="puesto" value={form.puesto} onChange={onChange} maxLength={20} placeholder="Ej: A-101" />
              </div>
              <div className="col-md-4">
                <label className="form-label">Reg</label>
                <input className="form-control" name="reg" type="number" value={form.reg} onChange={onChange} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Piso</label>
                <select className="form-select" name="pisoId" value={form.pisoId} onChange={onChange}>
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
                <input className="form-control" name="pisoTexto" value={form.pisoTexto} onChange={onChange} maxLength={100} placeholder="Ej: Piso 2, Semisótano..." />
              </div>
              <div className="col-md-4">
                <label className="form-label">Metraje (m²)</label>
                <input className="form-control" name="metraje" type="number" step="0.01" value={form.metraje} onChange={onChange} />
              </div>
              <div className="col-md-4">
                <label className="form-label">UPE</label>
                <input className="form-control" name="upe" value={form.upe} onChange={onChange} maxLength={20} />
              </div>
            </div>

            <h6 className="text-muted border-bottom pb-1 mb-3 mt-4">Datos del inquilino</h6>
            <div className="row g-3">
              <div className="col-md-8">
                <label className="form-label">Nombre / Razón Social <span className="text-danger">*</span></label>
                <input className="form-control" name="nombre" value={form.nombre} onChange={onChange} maxLength={200} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Situación</label>
                <select className="form-select" name="situacion" value={form.situacion} onChange={onChange}>
                  {SITUACIONES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label">RUC</label>
                <input className="form-control" name="ruc" value={form.ruc} onChange={onChange} maxLength={20} />
              </div>
              <div className="col-md-4">
                <label className="form-label">DNI</label>
                <input className="form-control" name="dni" value={form.dni} onChange={onChange} maxLength={20} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Representante Legal</label>
                <input className="form-control" name="representanteLegal" value={form.representanteLegal} onChange={onChange} maxLength={200} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Teléfono</label>
                <input className="form-control" name="telefono" value={form.telefono} onChange={onChange} maxLength={50} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Celular</label>
                <input className="form-control" name="celular" value={form.celular} onChange={onChange} maxLength={50} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Fax</label>
                <input className="form-control" name="fax" value={form.fax} onChange={onChange} maxLength={50} />
              </div>
              <div className="col-12">
                <label className="form-label">Dirección</label>
                <input className="form-control" name="direccion" value={form.direccion} onChange={onChange} maxLength={500} />
              </div>
            </div>

            <h6 className="text-muted border-bottom pb-1 mb-3 mt-4">Contrato</h6>
            <div className="row g-3">
              <div className="col-md-3">
                <label className="form-label">Fecha Inicio</label>
                <input className="form-control" name="fechaInicio" type="date" value={form.fechaInicio} onChange={onChange} />
              </div>
              <div className="col-md-3">
                <label className="form-label">Fecha Fin</label>
                <input className="form-control" name="fechaFin" type="date" value={form.fechaFin} onChange={onChange} />
              </div>
              <div className="col-md-3">
                <label className="form-label">N° Meses</label>
                <input className="form-control" name="numeroMeses" type="number" value={form.numeroMeses} onChange={onChange} />
              </div>
              <div className="col-md-3">
                <label className="form-label">Moneda</label>
                <select className="form-select" name="moneda" value={form.moneda} onChange={onChange}>
                  {MONEDAS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">Cancela Alquiler</label>
                <input className="form-control" name="cancelaAlquiler" value={form.cancelaAlquiler} onChange={onChange} maxLength={10} />
              </div>
              <div className="col-md-3">
                <label className="form-label">Cancela Mant.</label>
                <input className="form-control" name="cancelaMantenimiento" value={form.cancelaMantenimiento} onChange={onChange} maxLength={10} />
              </div>
              <div className="col-md-3">
                <label className="form-label">Libre</label>
                <input className="form-control" name="libre" value={form.libre} onChange={onChange} maxLength={5} />
              </div>
              <div className="col-md-3">
                <label className="form-label">Activo</label>
                <select className="form-select" name="activo" value={form.activo} onChange={onChange}>
                  <option value="">— Sin definir —</option>
                  <option value="S">S — Activo</option>
                  <option value="N">N — Inactivo</option>
                </select>
              </div>
              <div className="col-12">
                <label className="form-label">Observaciones</label>
                <textarea className="form-control" name="observaciones" rows={2} value={form.observaciones} onChange={onChange} />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancelar
            </button>
            <button className="btn btn-primary" onClick={onSave} disabled={saving}>
              {saving ? <ButtonSpinner /> : null}
              {editingId ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalClienteForm;
