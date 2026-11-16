import React, { useState, useEffect } from 'react';
import { ButtonSpinner } from '../../../../../components/Spinner';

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
  const [showCe, setShowCe] = useState(false);

  // Cuando el modal abre: mostrar CE si ya tiene valor guardado
  useEffect(() => {
    if (show) setShowCe(!!form.ce);
  }, [show]);

  if (!show) return null;

  const handleCeToggle = (e) => {
    setShowCe(e.target.checked);
    if (!e.target.checked) {
      onChange({ target: { name: 'ce', value: '' } });
    }
  };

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
            {formError && <div className="alert alert-danger py-2 mb-3">{formError}</div>}

            {/* ── Identificación ── */}
            <h6 className="text-muted fw-semibold mb-2">
              <i className="bi bi-person-badge me-1"></i>Identificación
            </h6>
            <div className="row g-2 mb-3">
              <div className="col-md-8">
                <label htmlFor="modal-inquilino-nombre-razon-social" className="form-label form-label-sm">Nombre / Razón Social <span className="text-danger">*</span></label>
                <input id="modal-inquilino-nombre-razon-social" className="form-control form-control-sm" name="nombre" value={form.nombre} onChange={onChange} maxLength={200} />
              </div>
              <div className="col-md-4">
                <label htmlFor="modal-inquilino-situacion" className="form-label form-label-sm">Situación</label>
                <select id="modal-inquilino-situacion" className="form-select form-select-sm" name="situacion" value={form.situacion} onChange={onChange}>
                  {SITUACIONES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="col-md-4">
                <label htmlFor="modal-inquilino-ruc" className="form-label form-label-sm">RUC</label>
                <input id="modal-inquilino-ruc" className="form-control form-control-sm" name="ruc" value={form.ruc} onChange={onChange} maxLength={20} />
              </div>
              <div className="col-md-4">
                <label htmlFor="modal-inquilino-dni" className="form-label form-label-sm">DNI</label>
                <input id="modal-inquilino-dni" className="form-control form-control-sm" name="dni" value={form.dni} onChange={onChange} maxLength={20} />
              </div>
              <div className="col-md-4 d-flex flex-column justify-content-end">
                <div className="form-check mb-1">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="chkCe"
                    checked={showCe}
                    onChange={handleCeToggle}
                  />
                  <label className="form-check-label form-label-sm" htmlFor="chkCe">
                    Carnet de Extranjería (CE)
                  </label>
                </div>
                {showCe && (
                  <input
                    className="form-control form-control-sm"
                    name="ce"
                    value={form.ce}
                    onChange={onChange}
                    maxLength={20}
                    placeholder="N.° de CE"
                    autoFocus
                  />
                )}
              </div>
              <div className="col-md-4">
                <label htmlFor="modal-inquilino-representante-legal" className="form-label form-label-sm">Representante Legal</label>
                <input id="modal-inquilino-representante-legal" className="form-control form-control-sm" name="representanteLegal" value={form.representanteLegal} onChange={onChange} maxLength={200} />
              </div>
            </div>

            {/* ── Contacto ── */}
            <h6 className="text-muted fw-semibold mb-2">
              <i className="bi bi-telephone me-1"></i>Contacto
            </h6>
            <div className="row g-2 mb-3">
              <div className="col-md-4">
                <label htmlFor="modal-inquilino-telefono" className="form-label form-label-sm">Teléfono</label>
                <input id="modal-inquilino-telefono" className="form-control form-control-sm" name="telefono" value={form.telefono} onChange={onChange} maxLength={50} />
              </div>
              <div className="col-md-4">
                <label htmlFor="modal-inquilino-celular" className="form-label form-label-sm">Celular</label>
                <input id="modal-inquilino-celular" className="form-control form-control-sm" name="celular" value={form.celular} onChange={onChange} maxLength={50} />
              </div>
              <div className="col-md-4">
                <label htmlFor="modal-inquilino-fax" className="form-label form-label-sm">Fax</label>
                <input id="modal-inquilino-fax" className="form-control form-control-sm" name="fax" value={form.fax} onChange={onChange} maxLength={50} />
              </div>
              <div className="col-md-12">
                <label htmlFor="modal-inquilino-direccion" className="form-label form-label-sm">Dirección</label>
                <input id="modal-inquilino-direccion" className="form-control form-control-sm" name="direccion" value={form.direccion} onChange={onChange} maxLength={500} />
              </div>
            </div>

            {/* ── Observaciones ── */}
            <div className="row g-2">
              <div className="col-12">
                <label htmlFor="modal-inquilino-observaciones" className="form-label form-label-sm">Observaciones</label>
                <textarea id="modal-inquilino-observaciones" className="form-control form-control-sm" name="observaciones" value={form.observaciones} onChange={onChange} rows={3} maxLength={1000} />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose} disabled={saving}>Cancelar</button>
            <button className="btn btn-primary" onClick={onSave} disabled={saving}>
              {saving ? <ButtonSpinner /> : null}
              {editingId ? 'Guardar Cambios' : 'Crear Inquilino'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalInquilinoForm;
