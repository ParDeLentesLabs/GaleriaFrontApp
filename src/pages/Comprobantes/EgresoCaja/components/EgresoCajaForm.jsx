import React from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../../../hooks/useAuth';
import useModulos from '../../../../hooks/useModulos';
import {
  esAdministrador, esSoloConsulta, MOTIVO_SOLO_ADMINISTRACION, MOTIVO_SOLO_CONSULTA,
} from '../../../../utils/roleUtils';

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
  tipoCambioEgreso,
  motivoSinGrabar,
}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  // Los conceptos de egreso se mantienen en el Plan de Cuentas (módulo 14, SuperAdmin): sin él la API respondía 403 al guardar.
  const { tiene } = useModulos();
  // Consulta (Lector): ve e imprime, no graba. Anular: solo la administración (la API lo exige igual).
  const soloConsulta = esSoloConsulta(user);
  const puedeAnular = esAdministrador(user) && !soloConsulta;
  const currencySymbol = String(form.moneda || '').trim().toUpperCase() === 'SOLES' ? 'S/.' : 'US$';
  const tc = tipoCambioEgreso;
  const valorTc = Number(tc?.valor);
  const montoNum = Number(form.monto) || 0;
  const equivalente = Number.isFinite(valorTc) && valorTc > 0 && montoNum > 0
    ? (Math.round(montoNum * valorTc * 100) / 100).toFixed(2)
    : null;

  return (
    <div className="position-relative">
      <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
        <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">EGRESO DE CAJA</h6>
        {form.anulado && (
          <div className="alert alert-warning d-flex align-items-center gap-2 py-2" role="status">
            <i className="bi bi-slash-circle" />
            <span>
              <strong>Egreso anulado</strong>
              {form.fechaAnu ? ` el ${form.fechaAnu.split('-').reverse().join('/')}` : ''}. No cuenta en la caja y no se puede modificar.
            </span>
          </div>
        )}
        <div className="row g-3">
          <div className="col-md-3">
            <label className="form-label fw-semibold small" htmlFor="egreso-recibo">Recibo:</label>
            <div className="input-group">
              <input
                ref={reciboRef}
                id="egreso-recibo"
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
              <button className="btn btn-outline-secondary" type="button" style={{ height: '40px' }} onClick={handleReciboButton} aria-label="Siguiente número de recibo" title="Siguiente número de recibo">
                ...
              </button>
            </div>
          </div>

          <div className="col-md-2">
            <label className="form-label fw-semibold small" htmlFor="egreso-fecha">Fecha:</label>
            <div className="input-group">
              <input
                type="date"
                id="egreso-fecha"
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
            <label className="form-label fw-semibold small" htmlFor="egreso-nombre">Nombre:</label>
            <div className="input-group">
              <input
                id="egreso-nombre"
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
                aria-label="DNI"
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
            <label className="form-label fw-semibold small" htmlFor="egreso-concepto">Concepto:</label>
            <div className="input-group">
              <select
                id="egreso-concepto"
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
              {tiene(14) && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  style={{ height: '40px' }}
                  title="Mantenimiento de conceptos"
                  aria-label="Mantenimiento de conceptos"
                  onClick={onOpenMantenimientoConcepto}
                >
                  <i className="bi bi-gear" />
                </button>
              )}
            </div>
          </div>

          <div className="col-md-2">
            <label className="form-label fw-semibold small" htmlFor="egreso-codigo">Código:</label>
            <input id="egreso-codigo" className="form-control bg-light" style={{ height: '40px' }} value={form.ccodigo} readOnly />
          </div>

          <div className="col-md-2">
            <label className="form-label fw-semibold small" htmlFor="egreso-grupo">Grupo:</label>
            <input id="egreso-grupo" className="form-control bg-light" style={{ height: '40px' }} value={form.grupo} readOnly />
          </div>

          <div className="col-md-2">
            <label className="form-label fw-semibold small" htmlFor="egreso-monto">Monto:</label>
            <div className="input-group">
              <span className="input-group-text" style={{ height: '40px' }}>{currencySymbol}</span>
              <input
                id="egreso-monto"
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
            <label className="form-label fw-semibold small" htmlFor="egreso-moneda">Moneda:</label>
            <select id="egreso-moneda" className="form-select" style={{ height: '40px' }} name="moneda" value={form.moneda} onChange={handleInputChange} disabled={isLocked}>
              <option value="SOLES">SOLES</option>
              <option value="DOLARES">DOLARES</option>
            </select>
          </div>

          {/* En dólares: con qué tipo de cambio queda registrado. Lo pone la oficina (el del día de
              la fecha del egreso) y el egreso guarda su número, como un recibo de cobranza. */}
          {tc && (
            <div className="col-md-12">
              <div
                className={`small px-3 py-2 rounded-3 border ${tc.estado === 'falta' ? 'border-warning-subtle bg-warning-subtle' : 'bg-light'}`}
                data-testid="egreso-tipo-cambio"
              >
                <i className="bi bi-cash-coin me-1" />
                {tc.estado === 'cargando' && 'Consultando el tipo de cambio del día…'}
                {tc.estado === 'falta' && <><strong>Sin tipo de cambio:</strong> no hay con qué convertir el egreso en dólares.</>}
                {tc.estado === 'vigente' && (
                  <>
                    Tipo de cambio del {String(tc.fecha).split('-').reverse().join('/')}:{' '}
                    <strong>S/ {valorTc.toFixed(4)}</strong> (N° {tc.numero})
                    {equivalente && <> · equivale a <strong>S/ {equivalente}</strong></>}.{' '}
                    <span className="text-muted">El egreso guarda este número: su equivalente no cambia aunque después se corrija el del día.</span>
                  </>
                )}
                {tc.estado === 'registrado' && (Number.isFinite(valorTc) && valorTc > 0
                  ? (
                    <>
                      Registrado con <strong>S/ {valorTc.toFixed(4)}</strong>
                      {tc.numero ? ` (N° ${tc.numero})` : ''}
                      {equivalente && <> · equivale a <strong>S/ {equivalente}</strong></>}.{' '}
                      <span className="text-muted">Si no cambias la fecha ni la moneda, lo conserva.</span>
                    </>
                  )
                  : 'Egreso registrado antes de este control: no guardó tipo de cambio.')}
              </div>
            </div>
          )}

          <div className="col-md-12">
            <label className="form-label fw-semibold small" htmlFor="egreso-obs">Descripción:</label>
            <input id="egreso-obs" className="form-control" style={{ height: '40px' }} name="obs" value={form.obs} onChange={handleInputChange} placeholder="Descripción del egreso" disabled={isLocked} />
          </div>
        </div>

      </div>

      {/* Por qué no deja grabar: pegado a los botones, que es donde se mira cuando no responden. */}
      {motivoSinGrabar && !isLocked && (
        <div className="alert alert-warning py-2 px-3 mb-0 mt-2" style={{ fontSize: '0.85rem' }}>
          <i className="bi bi-info-circle-fill me-1" />
          <strong>No se puede grabar todavía:</strong> {motivoSinGrabar}
        </div>
      )}

      <div className="card-footer bg-transparent d-flex justify-content-between flex-wrap gap-2 py-3 border-0 mt-2 px-0">
        <div className="d-flex gap-2 flex-wrap">
          <button type="button" className="btn btn-outline-secondary px-3 px-sm-4 fw-semibold border-2" style={{ height: '40px' }} onClick={handleNuevo}
            disabled={loading || soloConsulta} title={soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined}>
            <i className="bi bi-file-earmark me-2"></i>Nuevo
          </button>
          <button type="button" className="btn btn-outline-secondary px-3 px-sm-4 fw-semibold border-2" style={{ height: '40px' }} onClick={handleModificar}
            disabled={loading || !isLocked || form.anulado || soloConsulta} title={soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined}>
            <i className="bi bi-pencil me-2"></i>Modificar
          </button>
          <button
            type="button" className="btn btn-primary px-3 px-sm-4 fw-semibold border-2" style={{ height: '40px' }}
            onClick={handleGrabar}
            disabled={loading || (isLocked && !reciboEditable) || Boolean(motivoSinGrabar) || soloConsulta}
            title={soloConsulta ? MOTIVO_SOLO_CONSULTA : motivoSinGrabar ? `No se puede grabar todavía: ${motivoSinGrabar}` : undefined}
          >
            <i className="bi bi-save me-2"></i>Grabar
          </button>
          <button type="button" className="btn btn-outline-secondary px-3 px-sm-4 fw-semibold border-2" style={{ height: '40px' }} onClick={handleImprimir} disabled={loading || !isLocked}>
            <i className="bi bi-printer me-2"></i>Imprimir
          </button>
          <button type="button" className="btn btn-outline-danger px-3 px-sm-4 fw-semibold border-2" style={{ height: '40px' }} onClick={handleEliminar}
            disabled={loading || form.anulado || !puedeAnular}
            title={!puedeAnular ? (soloConsulta ? MOTIVO_SOLO_CONSULTA : MOTIVO_SOLO_ADMINISTRACION) : undefined}>
            <i className="bi bi-slash-circle me-2"></i>Anular
          </button>
        </div>
        
        <div className="d-flex gap-2 flex-wrap">
          <button type="button" className="btn btn-outline-info px-3 px-sm-4 fw-semibold border-2" style={{ height: '40px' }} onClick={() => navigate('/comprobantes/egreso-caja/reporte')}>
            <i className="bi bi-bar-chart-line me-2"></i>Ver Reporte
          </button>
          <button type="button" className="btn btn-outline-dark px-3 px-sm-4 fw-semibold border-2" style={{ height: '40px' }} onClick={onBack}>
            <i className="bi bi-box-arrow-left me-2"></i>Salir
          </button>
        </div>
      </div>
      {(soloConsulta || !puedeAnular) && (
        <p className="small text-muted mb-0">
          <i className="bi bi-lock me-1" />
          {soloConsulta ? MOTIVO_SOLO_CONSULTA : MOTIVO_SOLO_ADMINISTRACION}
        </p>
      )}
    </div>
  );
}
