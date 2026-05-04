import React, { useState } from 'react';

function ModalAgregarLineaDeuda({ show, onClose, onAdd }) {
  const [fechaVencimiento, setFechaVencimiento] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [importe, setImporte] = useState('');
  const [mes, setMes] = useState('');
  const [anio, setAnio] = useState('');

  if (!show) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd({
      tienda: '0001', // o la tienda actual
      fechaVencimiento,
      desde,
      hasta,
      importe: parseFloat(importe) || 0,
      mes: parseInt(mes) || 0,
      anio: parseInt(anio) || 0,
    });
    // Limpiar form
    setFechaVencimiento('');
    setDesde('');
    setHasta('');
    setImporte('');
    setMes('');
    setAnio('');
    onClose();
  };

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content shadow-lg border-0">
          <div className="modal-header text-white" style={{ backgroundColor: '#0d6efd' }}>
            <h5 className="modal-title fw-bold" style={{ fontSize: '1rem' }}>
              <i className="bi bi-plus-circle me-2"></i>AGREGAR LÍNEA
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>
          <div className="modal-body p-4 bg-light">
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-6">
                <label className="form-label text-secondary small fw-semibold mb-1">Fecha Venc.</label>
                <input type="date" className="form-control form-control-sm" value={fechaVencimiento} onChange={(e) => setFechaVencimiento(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label className="form-label text-secondary small fw-semibold mb-1">Importe</label>
                <input type="number" step="0.01" className="form-control form-control-sm text-end" value={importe} onChange={(e) => setImporte(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label className="form-label text-secondary small fw-semibold mb-1">Desde</label>
                <input type="date" className="form-control form-control-sm" value={desde} onChange={(e) => setDesde(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label className="form-label text-secondary small fw-semibold mb-1">Hasta</label>
                <input type="date" className="form-control form-control-sm" value={hasta} onChange={(e) => setHasta(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label className="form-label text-secondary small fw-semibold mb-1">Mes</label>
                <input type="number" className="form-control form-control-sm text-center" value={mes} onChange={(e) => setMes(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <label className="form-label text-secondary small fw-semibold mb-1">Año</label>
                <input type="number" className="form-control form-control-sm text-center" value={anio} onChange={(e) => setAnio(e.target.value)} required />
              </div>
              <div className="col-12 mt-4 d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-outline-secondary d-flex align-items-center justify-content-center fw-medium px-4" style={{ height: '40px' }} onClick={onClose}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary d-flex align-items-center justify-content-center fw-medium px-4" style={{ height: '40px' }}>
                  Guardar Línea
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
