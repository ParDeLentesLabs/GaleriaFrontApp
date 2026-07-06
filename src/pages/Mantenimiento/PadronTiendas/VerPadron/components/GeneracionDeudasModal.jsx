import { useEffect, useState } from 'react';
import './ModalCobranza.css'; // Reuse existing styles for consistency
import { deudasService, mantenimientoService, localesService } from '../../../../../api/services';

function GeneracionDeudasModal({ show, onClose, onSaved, tiendaData }) {
  const [lineas, setLineas] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saveResult, setSaveResult] = useState(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [pagoMensual, setPagoMensual] = useState('0.00');
  const [loadingPagoMensual, setLoadingPagoMensual] = useState(false);
  
  const [meses, setMeses] = useState('3');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const totalImporte = lineas.reduce((total, linea) => total + (parseFloat(linea.importe) || 0), 0).toFixed(2);

  const handleReset = () => {
    setLineas([]);
    setSaveResult(null);
    setPagoMensual(tiendaData?.pagoMensual != null ? String(tiendaData.pagoMensual) : '0.00');
  };

  useEffect(() => {
    if (!show) return;
    const defaultPago = tiendaData?.pagoMensual != null ? String(tiendaData.pagoMensual) : '0.00';
    setPagoMensual(defaultPago);
    setSaveResult(null);

    const refreshPagoMensual = async () => {
      if (!tiendaData) return;
      setLoadingPagoMensual(true);
      try {
        const padronPromise = tiendaData.id ? mantenimientoService.getPadronById(tiendaData.id) : Promise.resolve(null);
        const localPromise = tiendaData.tiendaId ? localesService.getLocal(tiendaData.tiendaId) : Promise.resolve(null);
        const [padronData, localData] = await Promise.all([padronPromise, localPromise]);
        const candidates = [
          padronData?.pagoMensual,  // asignación cliente-tienda (autoridad)
          tiendaData?.pagoMensual,  // ya cargado en grilla (también es Padron)
          localData?.pagoMensual,   // mantenimiento (solo fallback)
        ];
        const found = candidates.find((value) => value != null && Number(value) > 0);
        if (found != null) {
          setPagoMensual(String(found));
        }
      } catch {
        // No action, keep the existing pago mensual value.
      } finally {
        setLoadingPagoMensual(false);
      }
    };

    refreshPagoMensual();
  }, [show, tiendaData?.id, tiendaData?.tiendaId, tiendaData?.pagoMensual]);

  if (!show) return null;

  const handleMesesChange = (e) => {
    const val = e.target.value;
    setMeses(val);
    if (desde && val && !isNaN(val)) {
      const d = new Date(`${desde}T00:00:00`);
      d.setMonth(d.getMonth() + parseInt(val, 10));
      setHasta(d.toISOString().slice(0, 10));
    }
  };

  const handleDesdeChange = (e) => {
    const val = e.target.value;
    setDesde(val);
    if (val && meses && !isNaN(meses)) {
      const d = new Date(`${val}T00:00:00`);
      d.setMonth(d.getMonth() + parseInt(meses, 10));
      setHasta(d.toISOString().slice(0, 10));
    }
  };

  const handleHastaChange = (e) => {
    const val = e.target.value;
    setHasta(val);
    if (desde && val) {
      const d1 = new Date(`${desde}T00:00:00`);
      const d2 = new Date(`${val}T00:00:00`);
      let m = (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
      if (d2.getDate() < d1.getDate()) {
        m--;
      }
      setMeses(m > 0 ? String(m) : '0');
    }
  };

  const handleGuardar = async () => {
    if (lineas.length === 0) {
      setSaveResult({ success: false, message: 'No hay líneas para guardar.' });
      return;
    }
    setSaving(true);
    setSaveResult(null);
    try {
      const payload = lineas.map(l => ({
        tienda: l.tienda,
        reg: tiendaData?.reg || null,
        piso: tiendaData?.piso || null,
        fechaVencimiento: l.fechaVencimiento,
        desde: l.desde,
        hasta: l.hasta,
        importe: parseFloat(l.importe) || 0,
        mes: l.mes,
        anno: parseInt(l.año, 10),
        moneda: tiendaData?.moneda || 'SOLES',
      }));
      const result = await deudasService.generarAlquiler(payload);

      // Persist the pagoMensual back to the padron so Cobranza2 reflects the new value
      if (tiendaData?.id && pagoMensual && Number(pagoMensual) > 0) {
        await mantenimientoService.patchPagoMensual(
          tiendaData.id,
          parseFloat(pagoMensual),
          tiendaData?.moneda || 'DOLARES'
        ).catch(() => {}); // non-fatal: debt lines are already saved
      }

      setSaveResult({ success: true, message: result?.message || `${lineas.length} deuda(s) guardadas correctamente.` });
      setLineas([]);
      onSaved?.();
    } catch (err) {
      const msg = err?.response?.data?.message ?? err?.message ?? 'Error al guardar las deudas.';
      setSaveResult({ success: false, message: msg });
    } finally {
      setSaving(false);
    }
  };

  const generarDeuda = () => {
    if (!desde || !meses || isNaN(meses) || parseInt(meses, 10) <= 0) {
      setSaveResult({ success: false, message: 'Debe ingresar la fecha DESDE y una cantidad de MESES válida.' });
      return;
    }
    
    const numMeses = parseInt(meses, 10);
    const nuevasLineas = [];
    const importeBase = pagoMensual && !isNaN(Number(pagoMensual)) ? Number(pagoMensual).toFixed(2) : '0.00';
    
    for (let i = 0; i < numMeses; i++) {
      const dDesde = new Date(`${desde}T00:00:00`);
      dDesde.setMonth(dDesde.getMonth() + i);
      
      const dHasta = new Date(`${desde}T00:00:00`);
      dHasta.setMonth(dHasta.getMonth() + i + 1);

      nuevasLineas.push({
        id: Date.now() + i,
        tienda: tiendaData?.tienda || '',
        fechaVencimiento: dDesde.toISOString().slice(0, 10),
        desde: dDesde.toISOString().slice(0, 10),
        hasta: dHasta.toISOString().slice(0, 10),
        importe: importeBase,
        mes: String(dDesde.getMonth() + 1).padStart(2, '0'),
        año: String(dDesde.getFullYear())
      });
    }
    setLineas(nuevasLineas);
  };

  const agregarLinea = () => {
    const importeBase = pagoMensual && !isNaN(Number(pagoMensual)) ? Number(pagoMensual).toFixed(2) : '0.00';
    setLineas([
      ...lineas,
      {
        id: Date.now(),
        tienda: tiendaData?.tienda || '',
        fechaVencimiento: '',
        desde: '',
        hasta: '',
        importe: importeBase,
        mes: '',
        año: new Date().getFullYear()
      }
    ]);
  };

  const eliminarLinea = () => {
    if (lineas.length > 0) {
      setLineas(lineas.slice(0, -1));
    }
  };

  const actualizarLinea = (id, campo, valor) => {
    setLineas(lineas.map(l => l.id === id ? { ...l, [campo]: valor } : l));
  };

  return (
    <>
      <style>{`
        .modal-generacion-custom-font {
          font-size: 0.82rem;
        }
        .modal-generacion-custom-font .form-control,
        .modal-generacion-custom-font .form-select,
        .modal-generacion-custom-font .input-group-text,
        .modal-generacion-custom-font textarea {
          height: 36.06px;
          font-size: 0.82rem;
        }
        .modal-generacion-custom-font .form-label {
          margin-bottom: 0.2rem;
        }
        /* Botones laterales */
        .btn-side-action {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 0.5rem;
          background-color: white;
          color: #880000;
          font-weight: bold;
          font-size: 0.82rem;
          border: 1px solid #dee2e6;
          border-radius: 0.375rem;
          box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
          transition: all 0.2s;
        }
        .btn-side-action:hover {
          background-color: #f8f9fa;
          border-color: #c82333;
          color: #c82333;
        }
        .btn-side-action i {
          font-size: 1.5rem;
          margin-bottom: 0.25rem;
        }
      `}</style>
      <div className="modal show d-block modal-generacion-custom-font" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
        <div className="modal-dialog modal-dialog-centered modal-xl" style={{ maxWidth: '1050px' }}>
          <div className="modal-content" style={{ display: 'flex', flexDirection: 'column' }}>
            
            {/* Header: Diseño igual al ModalAgregarTienda */}
            <div className="modal-header text-white" style={{ backgroundColor: '#0d6efd', flexShrink: 0 }}>
              <h5 className="modal-title fw-bold" style={{ fontSize: '0.95rem' }}>GENERACIÓN DE DEUDAS DE ALQUILER</h5>
              <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
            </div>

            {/* Body */}
            <div className="modal-body p-3" style={{ backgroundColor: '#f5f5f5', overflowY: 'auto' }}>
              {!tiendaData && (
                <div className="alert alert-danger py-2 fw-bold text-center mb-3">
                  SELECCIONAR LA TIENDA PREVIAMENTE PARA HACER CUALQUIER OPERACIÓN...
                </div>
              )}

              {/* Sección 1: Datos de la Tienda */}
              <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
                <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">DATOS DE LA TIENDA</h6>
                
                <div className="row g-3 mb-3">
                  <div className="col-md-2">
                    <label className="form-label fw-semibold small text-secondary">TIENDA:</label>
                    <input type="text" className="form-control fw-bold" value={tiendaData?.tienda || ''} readOnly />
                  </div>
                  <div className="col-md-5">
                    <label className="form-label fw-semibold small text-secondary">INQUILINO:</label>
                    <input type="text" className="form-control text-primary fw-bold" value={tiendaData?.inquilino || ''} readOnly />
                  </div>
                  <div className="col-md-2">
                    <label className="form-label fw-semibold small text-secondary">REG:</label>
                    <input type="text" className="form-control text-primary fw-bold text-center" value={tiendaData?.reg || ''} readOnly />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-semibold small text-secondary">RUC / DNI:</label>
                    <input type="text" className="form-control text-primary fw-bold text-center" value={tiendaData?.ruc || tiendaData?.dni || ''} readOnly />
                  </div>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-3">
                    <label className="form-label fw-semibold small text-secondary">PISO:</label>
                    <input type="text" className="form-control text-primary fw-bold" value={tiendaData?.piso || ''} readOnly />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-semibold small text-secondary">METRAJE:</label>
                    <input type="text" className="form-control text-primary fw-bold text-end" value={tiendaData?.metraje || '0.00'} readOnly />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-semibold small text-secondary">PAGO MENSUAL:</label>
                    <input
                      type="number"
                      className="form-control text-primary fw-bold text-end"
                      value={pagoMensual}
                      onChange={(e) => setPagoMensual(e.target.value)}
                      step="0.01"
                      min="0"
                    />
                    {loadingPagoMensual && (
                      <div className="form-text small text-muted">Obteniendo pago mensual actualizado...</div>
                    )}
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-semibold small text-secondary">MONEDA:</label>
                    <input type="text" className="form-control text-primary fw-bold text-center" value={tiendaData?.moneda || 'DOLARES'} readOnly />
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-3">
                    <label className="form-label fw-semibold small text-secondary">N° DE MESES:</label>
                    <div className="input-group shadow-sm">
                      <input type="number" className="form-control text-primary fw-bold text-center border-end-0" value={meses} onChange={handleMesesChange} min="0" />
                      <span className="input-group-text bg-light text-secondary fw-semibold border-start-0" style={{ fontSize: '0.75rem' }}>Meses</span>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-semibold small text-secondary">DESDE:</label>
                    <div className="input-group shadow-sm" onClick={() => document.getElementById('desde-input')?.showPicker()} style={{ cursor: 'pointer' }}>
                      <span className="input-group-text bg-white border-end-0 pe-1">
                        <i className="bi bi-calendar-check text-primary"></i>
                      </span>
                      <input id="desde-input" type="date" className="form-control text-primary fw-bold border-start-0 ps-1" value={desde} onChange={handleDesdeChange} style={{ cursor: 'pointer' }} />
                    </div>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-semibold small text-secondary">HASTA:</label>
                    <div className="input-group shadow-sm" onClick={() => document.getElementById('hasta-input')?.showPicker()} style={{ cursor: 'pointer' }}>
                      <span className="input-group-text bg-white border-end-0 pe-1">
                        <i className="bi bi-calendar-x text-danger"></i>
                      </span>
                      <input id="hasta-input" type="date" className="form-control text-primary fw-bold border-start-0 ps-1" value={hasta} onChange={handleHastaChange} style={{ cursor: 'pointer' }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Sección 2: Detalle de Deuda */}
              <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
                <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">DETALLE DE DEUDA</h6>
                <div className="row">
                <div className="col-12">
                  <div className="row g-3 align-items-end mb-3">
                    <div className="col-12 col-md-4">
                      <label className="form-label fw-semibold small">Meses a generar</label>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        value={meses}
                        onChange={handleMesesChange}
                        min="1"
                        placeholder="Cantidad de meses"
                      />
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label fw-semibold small">Desde</label>
                      <input
                        type="date"
                        className="form-control form-control-sm"
                        value={desde}
                        onChange={handleDesdeChange}
                      />
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label fw-semibold small">Hasta</label>
                      <input
                        type="date"
                        className="form-control form-control-sm"
                        value={hasta}
                        onChange={handleHastaChange}
                      />
                    </div>
                  </div>

                  <div className="d-flex flex-column flex-md-row gap-2 mb-3">
                    <button className="btn btn-primary" onClick={generarDeuda}>
                      <i className="bi bi-check-circle me-2"></i>Generar líneas
                    </button>
                    <button className="btn btn-outline-secondary" onClick={handleReset} disabled={lineas.length === 0}>
                      <i className="bi bi-arrow-clockwise me-2"></i>Reiniciar
                    </button>
                    <button
                      type="button"
                      className="btn btn-link text-decoration-none ms-md-auto"
                      onClick={() => setShowAdvanced((v) => !v)}
                    >
                      {showAdvanced ? 'Ocultar edición avanzada' : 'Mostrar edición avanzada'}
                    </button>
                  </div>

                  <div className="d-flex flex-wrap gap-2 mb-3">
                    <span className="badge bg-info text-dark">Líneas: {lineas.length}</span>
                    <span className="badge bg-secondary">Total estimado: S/ {totalImporte}</span>
                    <span className="badge bg-light text-muted">Moneda: {tiendaData?.moneda || 'SOLES'}</span>
                  </div>
                </div>

                <div className="col-12">
                  <div className="table-responsive border" style={{ minHeight: '220px', maxHeight: '320px', overflowY: 'auto' }}>
                    <table className="table table-bordered table-sm mb-0">
                      <thead className="table-light text-center align-middle" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                        <tr>
                          <th style={{ width: '15%' }}>Fecha venc.</th>
                          <th style={{ width: '15%' }}>Desde</th>
                          <th style={{ width: '15%' }}>Hasta</th>
                          <th style={{ width: '15%' }}>Importe</th>
                          <th style={{ width: '15%' }}>Mes</th>
                          <th style={{ width: '15%' }}>Año</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lineas.length > 0 ? (
                          lineas.map((linea) => (
                            <tr key={linea.id}>
                              <td className="p-0">
                                <input
                                  type="date"
                                  className="form-control form-control-sm border-0 rounded-0"
                                  value={linea.fechaVencimiento}
                                  onChange={(e) => actualizarLinea(linea.id, 'fechaVencimiento', e.target.value)}
                                />
                              </td>
                              <td className="p-0">
                                <input
                                  type="date"
                                  className="form-control form-control-sm border-0 rounded-0"
                                  value={linea.desde}
                                  onChange={(e) => actualizarLinea(linea.id, 'desde', e.target.value)}
                                />
                              </td>
                              <td className="p-0">
                                <input
                                  type="date"
                                  className="form-control form-control-sm border-0 rounded-0"
                                  value={linea.hasta}
                                  onChange={(e) => actualizarLinea(linea.id, 'hasta', e.target.value)}
                                />
                              </td>
                              <td className="p-0">
                                <input
                                  type="number"
                                  className="form-control form-control-sm border-0 rounded-0 text-end"
                                  value={linea.importe}
                                  onChange={(e) => actualizarLinea(linea.id, 'importe', e.target.value)}
                                />
                              </td>
                              <td className="p-0">
                                <input
                                  type="text"
                                  className="form-control form-control-sm border-0 rounded-0"
                                  value={linea.mes}
                                  onChange={(e) => actualizarLinea(linea.id, 'mes', e.target.value)}
                                />
                              </td>
                              <td className="p-0">
                                <input
                                  type="text"
                                  className="form-control form-control-sm border-0 rounded-0"
                                  value={linea.año}
                                  onChange={(e) => actualizarLinea(linea.id, 'año', e.target.value)}
                                />
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="6" className="text-center text-muted py-4">
                              Complete <strong>Desde</strong> y <strong>Meses a generar</strong>, luego presione <strong>Generar líneas</strong> para ver el detalle.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {showAdvanced && (
                <div className="bg-white p-3 rounded mt-3 shadow-sm border border-light">
                  <div className="d-flex flex-column flex-md-row gap-2 align-items-center mb-3">
                    <h6 className="fw-semibold mb-0">Edición avanzada</h6>
                    <p className="text-muted small mb-0">Añade o quita líneas manualmente si necesitas ajustar la generación.</p>
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    <button className="btn btn-outline-primary" onClick={agregarLinea}>
                      <i className="bi bi-file-earmark-plus me-1"></i>Agregar línea
                    </button>
                    <button className="btn btn-outline-danger" onClick={eliminarLinea} disabled={lineas.length === 0}>
                      <i className="bi bi-file-earmark-x me-1"></i>Eliminar línea
                    </button>
                  </div>
                </div>
              )}
            </div>

            </div>

            {saveResult && (
              <div className={`alert ${saveResult.success ? 'alert-success' : 'alert-danger'} py-2 mx-3 mb-0`} role="alert">
                <i className={`bi me-2 ${saveResult.success ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}`} />
                {saveResult.message}
              </div>
            )}

            {/* Footer con el botón de guardar */}
            <div className="modal-footer" style={{ flexShrink: 0 }}>
              <span className="me-auto text-muted small">
                {lineas.length > 0
                  ? <><i className="bi bi-info-circle me-1" />{lineas.length} línea(s) listas para guardar — Total: S/ {totalImporte}</>
                  : <><i className="bi bi-info-circle me-1" />Genera las líneas primero, luego guarda.</>}
              </span>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={onClose}
              >
                <i className="bi bi-x me-1" />Cerrar
              </button>
              <button
                type="button"
                className="btn btn-success fw-semibold"
                onClick={handleGuardar}
                disabled={saving || lineas.length === 0}
              >
                {saving
                  ? <><span className="spinner-border spinner-border-sm me-2" />Guardando...</>
                  : <><i className="bi bi-floppy me-2" />Guardar deudas</>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default GeneracionDeudasModal;
