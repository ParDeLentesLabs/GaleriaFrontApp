import React, { useState, useEffect } from 'react';

const initialState = {
  codigo: '',
  cuenta: '',
  tc: 'E',
  descripcion: '',
  grupo: 'ALQUILER',
  activo: true,
};

const TIPO_CUENTA_OPTIONS = [
  { value: 'E', label: 'E - Ingresos (Cobranza)' },
  { value: 'S', label: 'S - Gastos' },
];

const GRUPO_OPTIONS = [
  { value: 'ALQUILER', label: 'ALQUILER' },
  { value: 'MANTENIMIENTO', label: 'MANTENIMIENTO' },
];

function PlanCuentasModal({ show, onHide, onSave, initialData, mode }) {
  const [form, setForm] = useState(initialState);

  useEffect(() => {
    if (show) {
      setForm(initialData || initialState);
    }
  }, [show, initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  if (!show) return null;

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <form onSubmit={handleSubmit}>
            <div className="modal-header bg-primary text-white">
              <h5 className="modal-title fw-bold">{mode === 'edit' ? 'Modificar' : 'Nuevo'} Concepto</h5>
              <button type="button" className="btn-close btn-close-white" onClick={onHide}></button>
            </div>
            <div className="modal-body">
              <div className="mb-2">
                <label htmlFor="plan-cuentas-codigo" className="form-label">Código</label>
                <input id="plan-cuentas-codigo"
                  name="codigo"
                  className="form-control"
                  value={form.codigo}
                  onChange={handleChange}
                  required
                  maxLength={12}
                  disabled={mode === 'edit'}
                />
              </div>
              <div className="mb-2">
                <label htmlFor="plan-cuentas-cuenta" className="form-label">Cuenta</label>
                <input id="plan-cuentas-cuenta"
                  name="cuenta"
                  className="form-control"
                  value={form.cuenta}
                  onChange={handleChange}
                  required
                  maxLength={30}
                />
              </div>
              <div className="mb-2">
                <label htmlFor="plan-cuentas-tipo-de-cuenta" className="form-label">Tipo de Cuenta</label>
                <div className="d-flex align-items-center gap-2">
                  <select id="plan-cuentas-tipo-de-cuenta" name="tc" className="form-select" value={form.tc} onChange={handleChange} required>
                    {TIPO_CUENTA_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <span className="text-danger small">Se ingresa [E] para Cobranza y [S] para Gastos</span>
                </div>
              </div>
              <div className="mb-2">
                <label htmlFor="plan-cuentas-descripcion" className="form-label">Descripción</label>
                <input id="plan-cuentas-descripcion"
                  name="descripcion"
                  className="form-control"
                  value={form.descripcion}
                  onChange={handleChange}
                  maxLength={60}
                />
              </div>
              <div className="mb-2">
                <label htmlFor="plan-cuentas-grupo" className="form-label">Grupo</label>
                <select id="plan-cuentas-grupo" name="grupo" className="form-select" value={form.grupo} onChange={handleChange} required>
                  {GRUPO_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onHide}>Cerrar</button>
              <button type="submit" className="btn btn-primary">Grabar</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default PlanCuentasModal;
