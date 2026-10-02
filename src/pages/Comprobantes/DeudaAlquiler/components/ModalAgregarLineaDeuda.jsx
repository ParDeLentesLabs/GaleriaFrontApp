import React, { useState, useEffect } from 'react';

// Convierte Date → 'YYYY-MM-DD' para input[type=date]
function toInputDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toISOString().split('T')[0];
}

function ModalAgregarLineaDeuda({ show, onClose, onAdd, tienda = '', pagoMensual = 0, moneda = 'SOLES' }) {
  const hoy = new Date();

  const [fechaVencimiento, setFechaVencimiento] = useState('');
  const [desde, setDesde]                       = useState('');
  const [hasta, setHasta]                       = useState('');
  const [importe, setImporte]                   = useState('');
  const [mes, setMes]                           = useState('');
  const [anno, setAnno]                         = useState(String(hoy.getFullYear()));

  // Cuando cambia el padrón seleccionado, pre-llenar con valores por defecto
  useEffect(() => {
    if (show) {
      setImporte(pagoMensual > 0 ? String(pagoMensual) : '');
      setAnno(String(hoy.getFullYear()));
      setMes(String(hoy.getMonth() + 1)); // mes actual
      // Fecha vencimiento = 1ro del mes siguiente
      const primerMesSig = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1);
      setFechaVencimiento(toInputDate(primerMesSig));
      setDesde(toInputDate(primerMesSig));
      // Hasta = último día del mismo mes
      const ultimoDia = new Date(hoy.getFullYear(), hoy.getMonth() + 2, 0);
      setHasta(toInputDate(ultimoDia));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, pagoMensual]);

  if (!show) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd({
      tienda,
      fechaVencimiento,
      desde,
      hasta,
      importe: parseFloat(importe) || 0,
      mes:     parseInt(mes) || 0,
      anno:    parseInt(anno) || hoy.getFullYear(),
    });
    onClose();
  };

  const LBL = { fontSize: '0.82rem', fontWeight: '600', marginBottom: '0.2rem' };

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 480 }}>
        <div className="modal-content shadow-lg border-0">
          <div className="modal-header bg-primary text-white">
            <h5 className="modal-title fw-bold" style={{ fontSize: '0.95rem' }}>
              <i className="bi bi-plus-circle me-2" />AGREGAR LÍNEA DE DEUDA
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} />
          </div>
          <div className="modal-body p-4 bg-light">
            {/* Info de la tienda */}
            <div className="alert alert-primary py-2 px-3 mb-3 d-flex gap-3 align-items-center" style={{ fontSize: '0.82rem' }}>
              <div><span className="text-muted">Tienda:</span> <strong>{tienda}</strong></div>
              <div><span className="text-muted">Moneda:</span> <strong>{moneda}</strong></div>
              <div><span className="text-muted">Mensual:</span> <strong>{Number(pagoMensual).toLocaleString('es-PE', { minimumFractionDigits: 2 })}</strong></div>
            </div>

            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-6">
                <label htmlFor="modal-agregar-linea-deuda-fecha-vencimiento" className="form-label text-secondary mb-1" style={LBL}>Fecha Vencimiento</label>
                <input id="modal-agregar-linea-deuda-fecha-vencimiento" type="date" className="form-control form-control-sm"
                  value={fechaVencimiento} onChange={e => setFechaVencimiento(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label htmlFor="modal-agregar-linea-deuda-importe" className="form-label text-secondary mb-1" style={LBL}>Importe ({moneda})</label>
                <input id="modal-agregar-linea-deuda-importe" type="number" step="0.01" min="0.01"
                  className="form-control form-control-sm text-end"
                  value={importe} onChange={e => setImporte(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label htmlFor="modal-agregar-linea-deuda-desde" className="form-label text-secondary mb-1" style={LBL}>Desde</label>
                <input id="modal-agregar-linea-deuda-desde" type="date" className="form-control form-control-sm"
                  value={desde} onChange={e => setDesde(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label htmlFor="modal-agregar-linea-deuda-hasta" className="form-label text-secondary mb-1" style={LBL}>Hasta</label>
                <input id="modal-agregar-linea-deuda-hasta" type="date" className="form-control form-control-sm"
                  value={hasta} onChange={e => setHasta(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label htmlFor="modal-agregar-linea-deuda-mes" className="form-label text-secondary mb-1" style={LBL}>Mes</label>
                <select id="modal-agregar-linea-deuda-mes" className="form-select form-select-sm" value={mes} onChange={e => setMes(e.target.value)} required>
                  <option value="">-- Mes --</option>
                  {[...Array(12)].map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {String(i + 1).padStart(2, '0')} — {new Date(2000, i).toLocaleString('es-PE', { month: 'long' })}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label htmlFor="modal-agregar-linea-deuda-ano" className="form-label text-secondary mb-1" style={LBL}>Año</label>
                <input id="modal-agregar-linea-deuda-ano" type="number" min="2000" max="2100"
                  className="form-control form-control-sm text-center"
                  value={anno} onChange={e => setAnno(e.target.value)} required />
              </div>

              <div className="col-12 d-flex justify-content-end gap-2 mt-3">
                <button type="button"
                  className="btn btn-outline-secondary fw-medium px-4"
                  style={{ height: '38px', fontSize: '0.85rem' }}
                  onClick={onClose}>
                  Cancelar
                </button>
                <button type="submit"
                  className="btn btn-primary fw-semibold px-4"
                  style={{ height: '38px', fontSize: '0.85rem' }}>
                  <i className="bi bi-check-lg me-1" />Guardar Línea
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalAgregarLineaDeuda;
