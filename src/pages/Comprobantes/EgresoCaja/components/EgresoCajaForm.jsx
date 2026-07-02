import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function EgresoCajaForm({
  form,
  conceptosEgreso,
  handleInputChange,
  handleReciboLookup,
  handleReciboKeyDown,
  handleDniLookup,
  handleDniKeyDown,
  handleNameKeyDown,
  handleConceptoChange,
  handleReciboButton,
  handleNuevo,
  handleModificar,
  handleGrabar,
  handleEliminar,
  handleImprimir,
  setShowSearch,
  onBack,
  loading,
  isLocked,
  reciboEditable,
  reciboRef,
  handleEfectivoChange,
  onOpenMantenimientoConcepto,
}) {
  const navigate = useNavigate();
  const currencySymbol = String(form.moneda || '').trim().toUpperCase() === 'SOLES' ? 'S/.' : 'US$';

  return (
    <div className="position-relative">
      <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
        <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">EGRESO DE CAJA</h6>
        <div className="row g-3">
          <div className="col-md-3">
            <label className="form-label fw-semibold small">Recibo:</label>
            <div className="input-group">
              <input
                ref={reciboRef}
                className="form-control"
                style={{ height: '40px' }}
                name="recibo"
                value={form.recibo}
                placeholder="000001"
                onChange={handleInputChange}
                onBlur={handleReciboLookup}
                onKeyDown={handleReciboKeyDown}
                disabled={!reciboEditable}
              />
              <button className="btn btn-outline-secondary" type="button" style={{ height: '40px' }} onClick={handleReciboButton}>
                ...
              </button>
            </div>
          </div>

          <div className="col-md-2">
            <label className="form-label fw-semibold small">Fecha:</label>
            <div className="input-group">
              <input
                type="date"
                className="form-control"
                style={{ height: '40px' }}
                name="fecha"
                value={form.fecha}
                onChange={handleInputChange}
                disabled={isLocked}
              />
              <span className="input-group-text bg-light text-secondary" style={{ height: '40px' }}><i className="bi bi-calendar3"></i></span>
            </div>
          </div>

          <div className="col-md-7">
            <label className="form-label fw-semibold small">Nombre:</label>
            <div className="input-group">
              <input
                className="form-control border-primary fw-bold text-primary bg-white"
                style={{ height: '40px' }}
                name="nombre"
                value={form.nombre}
                placeholder="F2 Buscar nombre"
                onKeyDown={handleNameKeyDown}
                onChange={handleInputChange}
                disabled={isLocked}
              />
              <input
                className="form-control"
                style={{ height: '40px', maxWidth: '120px' }}
                name="dni"
                value={form.dni}
                placeholder="DNI"
                onChange={handleInputChange}
                onBlur={handleDniLookup}
                onKeyDown={handleDniKeyDown}
                disabled={isLocked}
              />
              <span className="input-group-text text-danger bg-white border-0 fw-semibold">F2 Buscar nombre</span>
              <button className="btn btn-primary" type="button" style={{ height: '40px' }} onClick={() => setShowSearch(true)}>
                <i className="bi bi-search me-1"></i> Buscar
              </button>
            </div>
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold small">Concepto:</label>
            <div className="input-group">
              <select
                className="form-select"
                style={{ height: '40px' }}
                name="concepto"
                value={form.concepto}
                onChange={handleConceptoChange}
                disabled={isLocked}
              >
                <option value="">-- Seleccione --</option>
                {conceptosEgreso.map((c) => (
                  <option key={c.id ?? c.codigo} value={c.cuenta}>{c.cuenta}{c.descripcion ? ` - ${c.descripcion}` : ''}</option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-outline-secondary"
                style={{ height: '40px' }}
                title="Mantenimiento de conceptos"
                onClick={onOpenMantenimientoConcepto}
              >
                <i className="bi bi-gear" />
              </button>
            </div>
          </div>

          <div className="col-md-2">
            <label className="form-label fw-semibold small">Código:</label>
            <input className="form-control bg-light" style={{ height: '40px' }} value={form.ccodigo} readOnly />
          </div>

          <div className="col-md-2">
            <label className="form-label fw-semibold small">Grupo:</label>
            <input className="form-control bg-light" style={{ height: '40px' }} value={form.grupo} readOnly />
          </div>

          <div className="col-md-2">
            <label className="form-label fw-semibold small">Monto:</label>
            <div className="input-group">
              <span className="input-group-text" style={{ height: '40px' }}>{currencySymbol}</span>
              <input
                className="form-control text-end border-primary fw-bold text-primary"
                style={{ height: '40px' }}
                name="monto"
                type="number"
                step="0.01"
                value={form.monto}
                onChange={handleInputChange}
                disabled={isLocked}
              />
            </div>
          </div>

          <div className="col-md-2">
            <label className="form-label fw-semibold small">Moneda:</label>
            <select className="form-select" style={{ height: '40px' }} name="moneda" value={form.moneda} onChange={handleInputChange} disabled={isLocked}>
              <option value="SOLES">SOLES</option>
              <option value="DOLARES">DOLARES</option>
            </select>
          </div>

          <div className="col-md-12">
            <label className="form-label fw-semibold small">Descripcion:</label>
            <input className="form-control" style={{ height: '40px' }} name="obs" value={form.obs} onChange={handleInputChange} placeholder="Descripción del egreso" disabled={isLocked} />
          </div>
        </div>

        <div className="d-none">
          <input name="codigo" value={form.codigo} onChange={handleInputChange} />
          <input name="reg" value={form.reg} onChange={handleInputChange} />
          <input name="cheque" value={form.cheque} onChange={handleInputChange} />
          <input name="banco" value={form.banco} onChange={handleInputChange} />
          <input name="ctacte" value={form.ctacte} onChange={handleInputChange} />
          <input name="efectivo" type="checkbox" checked={form.efectivo} onChange={handleEfectivoChange} />
        </div>
      </div>

      <div className="card-footer bg-transparent d-flex justify-content-between flex-wrap gap-2 py-3 border-0 mt-2 px-0">
        <div className="d-flex gap-2">
          <button type="button" className="btn btn-outline-secondary px-4 fw-semibold border-2" style={{ height: '40px' }} onClick={handleNuevo} disabled={loading}>
            <i className="bi bi-file-earmark me-2"></i>Nuevo
          </button>
          <button type="button" className="btn btn-outline-secondary px-4 fw-semibold border-2" style={{ height: '40px' }} onClick={handleModificar} disabled={loading || !isLocked}>
            <i className="bi bi-pencil me-2"></i>Modificar
          </button>
          <button type="button" className="btn btn-primary px-4 fw-semibold border-2" style={{ height: '40px' }} onClick={handleGrabar} disabled={loading || isLocked && !reciboEditable}>
            <i className="bi bi-save me-2"></i>Grabar
          </button>
          <button type="button" className="btn btn-outline-secondary px-4 fw-semibold border-2" style={{ height: '40px' }} onClick={handleImprimir} disabled={loading || !isLocked}>
            <i className="bi bi-printer me-2"></i>Imprimir
          </button>
          <button type="button" className="btn btn-outline-danger px-4 fw-semibold border-2" style={{ height: '40px' }} onClick={handleEliminar} disabled={loading}>
            <i className="bi bi-trash me-2"></i>Eliminar
          </button>
        </div>
        
        <div className="d-flex gap-2">
          <button type="button" className="btn btn-outline-info px-4 fw-semibold border-2" style={{ height: '40px' }} onClick={() => navigate('/comprobantes/egreso-caja/reporte')}>
            <i className="bi bi-bar-chart-line me-2"></i>Ver Reporte
          </button>
          <button type="button" className="btn btn-outline-dark px-4 fw-semibold border-2" style={{ height: '40px' }} onClick={onBack}>
            <i className="bi bi-box-arrow-left me-2"></i>Salir
          </button>
        </div>
      </div>
    </div>
  );
}
