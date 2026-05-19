import React from 'react';
import { controlCobranzaUsuariosListMock } from '../../../../data/comprobantesSubmodulosMock';

export default function ControlCobranzaForm({
  usuario, setUsuario,
  estadoMarcado, setEstadoMarcado,
  tipoConcepto, setTipoConcepto
}) {
  return (
    <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
      <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">FILTROS DE CONTROL</h6>
      <div className="row g-3 align-items-end">
        <div className="col-md-3">
          <label className="form-label fw-semibold small">Usuario:</label>
          <select className="form-select" style={{ height: '40px' }} value={usuario} onChange={(e) => setUsuario(e.target.value)}>
            <option value="Todos">Todos</option>
            {controlCobranzaUsuariosListMock.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
        <div className="col-md-5">
          <label className="form-label fw-semibold small">Estado:</label>
          <div className="d-flex gap-3 px-2 border rounded bg-light align-items-center" style={{ height: '40px' }}>
            <div className="form-check mb-0">
              <input className="form-check-input" type="radio" id="est-todos" checked={estadoMarcado === 'todos'} onChange={() => setEstadoMarcado('todos')} />
              <label className="form-check-label small" htmlFor="est-todos">Todos</label>
            </div>
            <div className="form-check mb-0">
              <input className="form-check-input" type="radio" id="est-marcados" checked={estadoMarcado === 'marcados'} onChange={() => setEstadoMarcado('marcados')} />
              <label className="form-check-label small" htmlFor="est-marcados">Marcados</label>
            </div>
            <div className="form-check mb-0">
              <input className="form-check-input" type="radio" id="est-sin-marcar" checked={estadoMarcado === 'sin-marcar'} onChange={() => setEstadoMarcado('sin-marcar')} />
              <label className="form-check-label small" htmlFor="est-sin-marcar">Sin Marcar</label>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <label className="form-label fw-semibold small">Concepto:</label>
          <div className="d-flex gap-3 px-2 border rounded bg-light align-items-center" style={{ height: '40px' }}>
            <div className="form-check mb-0">
              <input className="form-check-input" type="radio" id="tipo-todos" checked={tipoConcepto === 'todos'} onChange={() => setTipoConcepto('todos')} />
              <label className="form-check-label small" htmlFor="tipo-todos">Todos</label>
            </div>
            <div className="form-check mb-0">
              <input className="form-check-input" type="radio" id="tipo-alquiler" checked={tipoConcepto === 'alquiler'} onChange={() => setTipoConcepto('alquiler')} />
              <label className="form-check-label small" htmlFor="tipo-alquiler">Alquiler</label>
            </div>
            <div className="form-check mb-0">
              <input className="form-check-input" type="radio" id="tipo-mant" checked={tipoConcepto === 'mantenimiento'} onChange={() => setTipoConcepto('mantenimiento')} />
              <label className="form-check-label small" htmlFor="tipo-mant">Mantenimiento</label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
