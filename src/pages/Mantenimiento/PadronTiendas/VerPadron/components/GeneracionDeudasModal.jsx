import { useState } from 'react';
import './ModalCobranza.css'; // Reuse existing styles for consistency
import { deudasService } from '../../../../../api/services';

function GeneracionDeudasModal({ show, onClose, tiendaData }) {
  const [lineas, setLineas] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saveResult, setSaveResult] = useState(null);
  
  const [meses, setMeses] = useState('3');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');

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
      setSaveResult({ success: true, message: result?.message || `${lineas.length} deuda(s) guardadas correctamente.` });
      setLineas([]);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Error al guardar las deudas.';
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
        importe: tiendaData?.pagoMensual ?? '0.00',
        mes: String(dDesde.getMonth() + 1).padStart(2, '0'),
        año: String(dDesde.getFullYear())
      });
    }
    setLineas(nuevasLineas);
  };

  const agregarLinea = () => {
    setLineas([
      ...lineas,
      {
        id: Date.now(),
        tienda: tiendaData?.tienda || '',
        fechaVencimiento: '',
        desde: '',
        hasta: '',
        importe: tiendaData?.pagoMensual ?? '0.00',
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
                    <input type="text" className="form-control text-primary fw-bold text-end" value={tiendaData?.pagoMensual ?? '0.00'} readOnly />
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
                  <div className="col-md-10">
                    <div className="table-responsive border" style={{ height: '280px', overflowY: 'auto' }}>
                      <table className="table table-bordered table-sm mb-0">
                        <thead className="table-light text-center align-middle" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                          <tr>
                            <th style={{ width: '10%' }}>Tienda</th>
                            <th style={{ width: '15%' }}>Fecha Vencmto.</th>
                            <th style={{ width: '15%' }}>Desde</th>
                            <th style={{ width: '15%' }}>Hasta</th>
                            <th style={{ width: '15%' }}>Importe</th>
                            <th style={{ width: '15%' }}>Mes</th>
                            <th style={{ width: '15%' }}>Año</th>
                          </tr>
                        </thead>
                        <tbody>
                          {lineas.map((linea) => (
                            <tr key={linea.id}>
                              <td className="p-0"><input type="text" className="form-control form-control-sm border-0 rounded-0" value={linea.tienda} readOnly /></td>
                              <td className="p-0"><input type="date" className="form-control form-control-sm border-0 rounded-0" value={linea.fechaVencimiento} onChange={(e) => actualizarLinea(linea.id, 'fechaVencimiento', e.target.value)} /></td>
                              <td className="p-0"><input type="date" className="form-control form-control-sm border-0 rounded-0" value={linea.desde} onChange={(e) => actualizarLinea(linea.id, 'desde', e.target.value)} /></td>
                              <td className="p-0"><input type="date" className="form-control form-control-sm border-0 rounded-0" value={linea.hasta} onChange={(e) => actualizarLinea(linea.id, 'hasta', e.target.value)} /></td>
                              <td className="p-0"><input type="number" className="form-control form-control-sm border-0 rounded-0 text-end" value={linea.importe} onChange={(e) => actualizarLinea(linea.id, 'importe', e.target.value)} /></td>
                              <td className="p-0"><input type="text" className="form-control form-control-sm border-0 rounded-0" value={linea.mes} onChange={(e) => actualizarLinea(linea.id, 'mes', e.target.value)} /></td>
                              <td className="p-0"><input type="text" className="form-control form-control-sm border-0 rounded-0" value={linea.año} onChange={(e) => actualizarLinea(linea.id, 'año', e.target.value)} /></td>
                            </tr>
                          ))}
                          {Array.from({ length: Math.max(0, 8 - lineas.length) }).map((_, i) => (
                            <tr key={`empty-${i}`}>
                              <td style={{ height: '30px' }}>&nbsp;</td>
                              <td></td>
                              <td></td>
                              <td></td>
                              <td></td>
                              <td></td>
                              <td></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Botones laterales */}
                  <div className="col-md-2 d-flex flex-column gap-3 justify-content-start px-3">
                    <button className="btn btn-side-action" onClick={generarDeuda}>
                      <i className="bi bi-check-square-fill text-success"></i>
                      <span>Generar Deuda</span>
                    </button>
                    <button className="btn btn-side-action" onClick={agregarLinea}>
                      <i className="bi bi-file-earmark-plus text-dark"></i>
                      <span>Agregar Linea</span>
                    </button>
                    <button className="btn btn-side-action" onClick={eliminarLinea}>
                      <i className="bi bi-file-earmark-x text-danger"></i>
                      <span>Eliminar Linea</span>
                    </button>
                    <button
                      className="btn btn-side-action"
                      onClick={handleGuardar}
                      disabled={saving || lineas.length === 0 || !tiendaData}
                    >
                      <i className={`bi ${saving ? 'bi-hourglass-split text-secondary' : 'bi-floppy-fill text-primary'}`}></i>
                      <span>{saving ? 'Guardando...' : 'Guardar Deudas'}</span>
                    </button>
                    <button className="btn btn-side-action mt-4" onClick={onClose}>
                      <i className="bi bi-box-arrow-right text-success"></i>
                      <span>Salir</span>
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {saveResult && (
              <div className={`alert ${saveResult.success ? 'alert-success' : 'alert-danger'} py-2 mx-3 mb-3`} role="alert">
                {saveResult.message}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default GeneracionDeudasModal;
