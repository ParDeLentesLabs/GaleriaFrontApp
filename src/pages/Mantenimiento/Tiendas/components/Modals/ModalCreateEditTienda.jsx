import React from 'react';
import { MONEDAS, SITUACIONES } from '../../hooks/useTiendas';

export default function ModalCreateEditTienda({
  showModal, setShowModal, editingId, form, formError,
  handleChange, handleSave, saving, pisos
}) {
  if (!showModal) return null;

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg modal-dialog-scrollable">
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
            <div className="row g-3">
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
              <div className="col-md-6">
                <label className="form-label">RUC</label>
                <input className="form-control" name="ruc" value={form.ruc} onChange={handleChange} maxLength={20} />
              </div>
              <div className="col-md-6">
                <label className="form-label">DNI</label>
                <input className="form-control" name="dni" value={form.dni} onChange={handleChange} maxLength={20} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Representante Legal</label>
                <input className="form-control" name="representanteLegal" value={form.representanteLegal} onChange={handleChange} maxLength={200} />
              </div>
              <div className="col-md-3">
                <label className="form-label">Teléfono</label>
                <input className="form-control" name="telefono" value={form.telefono} onChange={handleChange} maxLength={50} />
              </div>
              <div className="col-md-3">
                <label className="form-label">Celular</label>
                <input className="form-control" name="celular" value={form.celular} onChange={handleChange} maxLength={50} />
              </div>
              <div className="col-12">
                <label className="form-label">Dirección</label>
                <input className="form-control" name="direccion" value={form.direccion} onChange={handleChange} maxLength={500} />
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
            </div>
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