import React from 'react';

const SITUACIONES = ['ACTUAL', 'VENCIDO'];

function ModalInquilinoForm({
  show,
  editingId,
  form,
  formError,
  saving,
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
              {editingId ? 'Editar Inquilino' : 'Nuevo Inquilino'}
            </h5>
            <button className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            {formError && <div className="alert alert-danger py-2">{formError}</div>}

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
              <div className="col-12">
                <label className="form-label">Observaciones</label>
                <textarea className="form-control" name="observaciones" value={form.observaciones} onChange={onChange} rows={3} maxLength={1000} />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button className="btn btn-primary" onClick={onSave} disabled={saving}>
              {saving ? <span className="spinner-border spinner-border-sm me-1" /> : null}
              {editingId ? 'Guardar Cambios' : 'Crear Inquilino'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalInquilinoForm;
