import React, { useMemo, useState } from 'react';
import { controlCobranzaUsuariosListMock, controlCobranzaUsuariosRowsMock } from '../../../data/comprobantesSubmodulosMock';
import { CardHeader, formatNumber } from '../shared';

function ControlCobranzaUsuariosView({ onBack }) {
  const [usuario, setUsuario] = useState('Todos');
  const [estadoMarcado, setEstadoMarcado] = useState('todos');
  const [tipoConcepto, setTipoConcepto] = useState('todos');

  const rows = useMemo(() => {
    return controlCobranzaUsuariosRowsMock.filter((r) => {
      const matchUsuario = usuario === 'Todos' || r.nombre.toLowerCase().includes(usuario.toLowerCase());
      const matchEstado =
        estadoMarcado === 'todos' ||
        (estadoMarcado === 'marcados' && r.marcar) ||
        (estadoMarcado === 'sin-marcar' && !r.marcar);
      const matchTipo =
        tipoConcepto === 'todos' ||
        (tipoConcepto === 'alquiler' && r.concepto.toUpperCase() === 'ALQUILER') ||
        (tipoConcepto === 'mantenimiento' && r.concepto.toUpperCase() === 'MANTENIMIENTO');
      return matchUsuario && matchEstado && matchTipo;
    });
  }, [usuario, estadoMarcado, tipoConcepto]);

  return (
    <div className="card shadow-sm">
      <div className="card-body p-3">
        <CardHeader
          title="Control de Cobranza de Usuarios"
          description="Control de marcacion de cobranzas por usuario y tipo de concepto"
        />

        <div className="comprobantes-form-box mb-3">
          <div className="row g-2 align-items-end">
            <div className="col-md-3">
              <label className="form-label">Usuario</label>
              <select className="form-select" value={usuario} onChange={(e) => setUsuario(e.target.value)}>
                <option value="Todos">Todos</option>
                {controlCobranzaUsuariosListMock.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div className="col-md-5">
              <label className="form-label">Estado</label>
              <div className="d-flex gap-3 mt-2">
                <div className="form-check"><input className="form-check-input" type="radio" name="estadoMarcado" checked={estadoMarcado === 'todos'} onChange={() => setEstadoMarcado('todos')} /><label className="form-check-label">Todos</label></div>
                <div className="form-check"><input className="form-check-input" type="radio" name="estadoMarcado" checked={estadoMarcado === 'marcados'} onChange={() => setEstadoMarcado('marcados')} /><label className="form-check-label">Marcados</label></div>
                <div className="form-check"><input className="form-check-input" type="radio" name="estadoMarcado" checked={estadoMarcado === 'sin-marcar'} onChange={() => setEstadoMarcado('sin-marcar')} /><label className="form-check-label">Sin Marcar</label></div>
              </div>
            </div>
            <div className="col-md-4">
              <label className="form-label">Concepto</label>
              <div className="d-flex gap-3 mt-2">
                <div className="form-check"><input className="form-check-input" type="radio" name="tipoConcepto" checked={tipoConcepto === 'todos'} onChange={() => setTipoConcepto('todos')} /><label className="form-check-label">Todos</label></div>
                <div className="form-check"><input className="form-check-input" type="radio" name="tipoConcepto" checked={tipoConcepto === 'alquiler'} onChange={() => setTipoConcepto('alquiler')} /><label className="form-check-label">Alquiler</label></div>
                <div className="form-check"><input className="form-check-input" type="radio" name="tipoConcepto" checked={tipoConcepto === 'mantenimiento'} onChange={() => setTipoConcepto('mantenimiento')} /><label className="form-check-label">Mantenimiento</label></div>
              </div>
            </div>
          </div>
        </div>

        <div className="table-responsive mb-3">
          <table className="table table-bordered table-sm mb-0 comprobantes-submodule-grid">
            <thead className="table-light">
              <tr>
                <th>Fecha</th>
                <th>Recibo</th>
                <th>Tienda</th>
                <th>Nombre</th>
                <th>Concepto</th>
                <th className="text-end">Monto</th>
                <th>Moneda</th>
                <th>Marcar</th>
                <th>Fecha Control</th>
                <th>Hora Control</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={`${r.recibo}-${i}`}>
                  <td>{r.fecha}</td>
                  <td>{r.recibo}</td>
                  <td>{r.tienda}</td>
                  <td>{r.nombre}</td>
                  <td>{r.concepto}</td>
                  <td className="text-end">{formatNumber(r.monto)}</td>
                  <td>{r.moneda}</td>
                  <td><input className="form-check-input" type="checkbox" checked={r.marcar} readOnly /></td>
                  <td>{r.fechaControl}</td>
                  <td>{r.horaControl}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="d-flex gap-2 flex-wrap">
          <button className="btn btn-outline-secondary">Mostrar</button>
          <button className="btn btn-primary">Grabar</button>
          <button className="btn btn-outline-dark" onClick={onBack}>Salir</button>
        </div>
      </div>
    </div>
  );
}

export default ControlCobranzaUsuariosView;
