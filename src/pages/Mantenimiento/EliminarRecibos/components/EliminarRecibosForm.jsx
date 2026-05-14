import React from 'react';

export default function EliminarRecibosForm({
  reciboInicial, setReciboInicial,
  reciboFinal, setReciboFinal,
  handleAceptar, handleSalir
}) {
  return (
    <>
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <label className="form-label">N° Recibo Inicial</label>
          <input
            type="text"
            className="form-control"
            value={reciboInicial}
            onChange={(e) => setReciboInicial(e.target.value)}
            placeholder="Ej: 1000"
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">N° Recibo Final</label>
          <input
            type="text"
            className="form-control"
            value={reciboFinal}
            onChange={(e) => setReciboFinal(e.target.value)}
            placeholder="Ej: 1200"
          />
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2">
        <button className="btn btn-primary px-4" onClick={handleAceptar}>
          <i className="bi bi-check2-circle me-1" /> Aceptar
        </button>
        <button className="btn btn-outline-dark px-4" onClick={handleSalir}>
          <i className="bi bi-box-arrow-left me-1" /> Salir
        </button>
      </div>
    </>
  );
}
