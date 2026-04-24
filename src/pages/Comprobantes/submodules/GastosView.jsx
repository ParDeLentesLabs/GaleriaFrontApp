import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { CardHeader } from './shared';
import './GastosView.css';

function GastosView({ onBack }) {
  const [formData, setFormData] = useState({
    documento: 'FACTURA',
    numero: '',
    fecha: new Date(),
    proveedor: '',
    concepto: '',
    monto: '0.00',
    moneda: 'DOLARES',
    obs: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      fecha: date
    }));
  };

  const handleDecimalInput = (e) => {
    const permitidos = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete', 'Enter'];
    if (permitidos.includes(e.key)) return;

    if (!/[0-9.]/.test(e.key)) {
      e.preventDefault();
    }
    if (e.key === '.' && e.target.value.includes('.')) {
      e.preventDefault();
    }
  };

  const handleIntegerInput = (e) => {
    const permitidos = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete', 'Enter'];
    if (permitidos.includes(e.key)) return;

    if (!/[0-9\-]/.test(e.key)) {
      e.preventDefault();
    }
  };

  const labelStyle = { fontSize: '0.82rem', fontWeight: '500', marginBottom: '0.25rem' };
  const buttonStyle = { fontSize: '0.82rem', padding: '0.45rem 1rem' };

  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body p-4">

        <div className="comprobantes-form-box mt-3 mb-4 p-4 border rounded bg-light">
          <div className="row g-3 align-items-end">
            <div className="col-12 col-md-3">
              <label className="form-label text-secondary" style={labelStyle}>Documento</label>
              <select
                className="form-select form-select-sm"
                name="documento"
                value={formData.documento}
                onChange={handleChange}
              >
                <option value="FACTURA">FACTURA</option>
                <option value="BOLETA">BOLETA DE VENTA</option>
                <option value="RECIBO_HONORARIOS">RECIBO POR HONORARIOS</option>
                <option value="TICKET">TICKET / CINTA</option>
                <option value="OTROS">OTROS</option>
              </select>
            </div>
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary" style={labelStyle}>Número</label>
              <input
                className="form-control form-control-sm"
                name="numero"
                value={formData.numero}
                onChange={handleChange}
                onKeyDown={handleIntegerInput}
                placeholder="Ej. 001-1234"
              />
            </div>
            <div className="col-12 col-md-2 gastos-date-picker">
              <label className="form-label text-secondary" style={labelStyle}>Fecha</label>
              <DatePicker
                selected={formData.fecha}
                onChange={handleDateChange}
                className="form-control form-control-sm w-100"
                wrapperClassName="w-100"
                dateFormat="dd/MM/yyyy"
                placeholderText="dd/mm/yyyy"
              />
            </div>
            <div className="col-12 col-md-5">
              <label className="form-label text-secondary" style={labelStyle}>Proveedor</label>
              <input
                className="form-control form-control-sm"
                name="proveedor"
                value={formData.proveedor}
                onChange={handleChange}
                placeholder="Nombre del proveedor"
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label text-secondary" style={labelStyle}>Concepto</label>
              <input
                className="form-control form-control-sm"
                name="concepto"
                value={formData.concepto}
                onChange={handleChange}
                placeholder="Descripción del gasto"
              />
            </div>
            <div className="col-12 col-md-3">
              <label className="form-label text-secondary" style={labelStyle}>Monto</label>
              <div className="input-group input-group-sm" style={{ height: '36.06px' }}>
                <span className="input-group-text bg-white" style={{ fontSize: '0.82rem' }}>
                  {formData.moneda === 'SOLES' ? 'S/' : '$'}
                </span>
                <input
                  className="form-control form-control-sm text-end border-start-0"
                  style={{ paddingLeft: 0 }}
                  name="monto"
                  value={formData.monto}
                  onChange={handleChange}
                  onKeyDown={handleDecimalInput}
                  placeholder="0.00"
                />
              </div>
            </div>
            <div className="col-12 col-md-3">
              <label className="form-label text-secondary" style={labelStyle}>Moneda</label>
              <select
                className="form-select form-select-sm"
                name="moneda"
                value={formData.moneda}
                onChange={handleChange}
              >
                <option value="DOLARES">DÓLARES</option>
                <option value="SOLES">SOLES</option>
              </select>
            </div>

            <div className="col-12">
              <label className="form-label text-secondary" style={labelStyle}>Observaciones</label>
              <textarea
                className="form-control form-control-sm"
                style={{ fontSize: '0.82rem', minHeight: '80px', resize: 'vertical' }}
                name="obs"
                value={formData.obs}
                onChange={handleChange}
                placeholder="Notas adicionales..."
                rows="3"
              />
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-center gap-3 border-top pt-3 mt-4">
          <button className="btn btn-primary d-flex flex-column align-items-center justify-content-center px-4 py-2" type="button" style={{ minWidth: '90px' }}>
            <i className="bi bi-floppy fs-5 mb-1"></i>
            <span style={{ fontSize: '0.82rem' }}>Grabar</span>
          </button>

          <button className="btn btn-outline-secondary d-flex flex-column align-items-center justify-content-center px-4 py-2" type="button" style={{ minWidth: '90px' }}>
            <i className="bi bi-file-earmark-plus fs-5 mb-1"></i>
            <span style={{ fontSize: '0.82rem' }}>Nuevo</span>
          </button>

          <button className="btn btn-outline-danger d-flex flex-column align-items-center justify-content-center px-4 py-2" type="button" style={{ minWidth: '90px' }}>
            <i className="bi bi-file-earmark-x fs-5 mb-1"></i>
            <span style={{ fontSize: '0.82rem' }}>Eliminar</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default GastosView;
