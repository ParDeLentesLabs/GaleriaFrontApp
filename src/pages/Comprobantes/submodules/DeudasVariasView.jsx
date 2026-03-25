import React, { useState } from 'react';
import { conceptosDeudaVariasMock } from '../../../data/comprobantesSubmodulosMock';
import { CardHeader } from './shared';

function DeudasVariasView({ onBack }) {
  const [concepto, setConcepto] = useState(conceptosDeudaVariasMock[0]);

  return (
    <div className="card shadow-sm">
      <div className="card-body p-4">
        <CardHeader
          title="Generacion de Deudas Varias"
          description="Registro de cargos no recurrentes por concepto"
        />

        <div className="row g-3 mb-4">
          <div className="col-md-6">
            <label className="form-label">Concepto</label>
            <select
              className="form-select"
              value={concepto.codigo}
              onChange={(e) => setConcepto(conceptosDeudaVariasMock.find((c) => c.codigo === e.target.value) || conceptosDeudaVariasMock[0])}
            >
              {conceptosDeudaVariasMock.map((item) => (
                <option key={item.codigo} value={item.codigo}>{item.cuenta}</option>
              ))}
            </select>
          </div>
          <div className="col-md-3"><label className="form-label">Codigo</label><input className="form-control" value={concepto.codigo} readOnly /></div>
          <div className="col-md-3"><label className="form-label">Grupo</label><input className="form-control" value={concepto.grupo} readOnly /></div>
          <div className="col-md-3"><label className="form-label">Fecha Emision</label><input className="form-control" value="2026-03-23" readOnly /></div>
          <div className="col-md-3"><label className="form-label">Tienda</label><input className="form-control" placeholder="0001" /></div>
          <div className="col-md-2"><label className="form-label">Periodo</label><input className="form-control" value="3" /></div>
          <div className="col-md-2"><label className="form-label">Anio</label><input className="form-control" value="2026" /></div>
          <div className="col-md-2"><label className="form-label">Monto</label><input className="form-control text-end" value="0.00" /></div>
          <div className="col-md-2"><label className="form-label">Moneda</label><select className="form-select"><option>DOLARES</option><option>SOLES</option></select></div>
          <div className="col-md-3"><label className="form-label">Fecha Venc.</label><input className="form-control" value="2026-03-23" readOnly /></div>
          <div className="col-md-9"><label className="form-label">Observacion</label><input className="form-control" placeholder="Detalle de la deuda" /></div>
        </div>

        <div className="d-flex gap-2 flex-wrap">
          <button className="btn btn-primary px-4">Aceptar</button>
          <button className="btn btn-outline-dark px-4" onClick={onBack}>Salir</button>
        </div>
      </div>
    </div>
  );
}

export default DeudasVariasView;
