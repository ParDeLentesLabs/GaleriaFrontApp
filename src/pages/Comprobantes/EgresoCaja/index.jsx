import React, { useMemo, useState } from 'react';
import { conceptosEgresoMock, usuariosEgresoMock } from '../../../data/comprobantesSubmodulosMock';
import { CardHeader } from '../shared';

function UserSearchModal({ show, onClose, onSelect }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return usuariosEgresoMock;
    return usuariosEgresoMock.filter((u) => [u.nombre, u.documento, u.tienda].some((v) => String(v).toLowerCase().includes(q)));
  }, [query]);

  if (!show) return null;

  return (
    <div className="modal show d-block egreso-user-search-modal" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Buscar usuario</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <input
              autoFocus
              className="form-control mb-3"
              placeholder="Buscar por nombre, documento o tienda..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="egreso-user-list">
              <table className="table table-sm table-hover">
                <thead className="table-light">
                  <tr>
                    <th>Nombre</th>
                    <th>Documento</th>
                    <th>Tienda</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u.id} onClick={() => onSelect(u)}>
                      <td>{u.nombre}</td>
                      <td>{u.documento}</td>
                      <td>{u.tienda}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose}>Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function EgresoCajaView({ onBack }) {
  const [showSearch, setShowSearch] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [concepto, setConcepto] = useState(conceptosEgresoMock[0]);

  const handleNameKeyDown = (e) => {
    if (e.key === 'F2') {
      e.preventDefault();
      setShowSearch(true);
    }
  };

  return (
    <>
      <div className="card shadow-sm">
        <div className="card-body p-4">
          <CardHeader title="Egreso de Caja" description="Registro de egresos con seleccion de usuario (F2 o boton buscar)" />
          <div className="comprobantes-form-box mb-4">
            <div className="row g-2">
              <div className="col-md-3"><label className="form-label">Recibo</label><input className="form-control" placeholder="000001" /></div>
              <div className="col-md-3"><label className="form-label">Fecha</label><input className="form-control" value="2026-03-23" readOnly /></div>
              <div className="col-md-6">
                <label className="form-label">Nombre</label>
                <div className="input-group">
                  <input
                    className="form-control"
                    value={selectedUser?.nombre || ''}
                    placeholder="Presiona F2 o usa Buscar"
                    onKeyDown={handleNameKeyDown}
                    readOnly
                  />
                  <button className="btn btn-outline-primary" type="button" onClick={() => setShowSearch(true)}>F2 Buscar</button>
                </div>
              </div>
              <div className="col-md-4"><label className="form-label">Concepto</label>
                <select
                  className="form-select"
                  value={concepto.codigo}
                  onChange={(e) => setConcepto(conceptosEgresoMock.find((c) => c.codigo === e.target.value) || conceptosEgresoMock[0])}
                >
                  {conceptosEgresoMock.map((c) => <option key={c.codigo} value={c.codigo}>{c.descripcion}</option>)}
                </select>
              </div>
              <div className="col-md-2"><label className="form-label">Codigo</label><input className="form-control" value={concepto.codigo} readOnly /></div>
              <div className="col-md-2"><label className="form-label">Grupo</label><input className="form-control" value={concepto.grupo} readOnly /></div>
              <div className="col-md-2"><label className="form-label">Monto</label><input className="form-control text-end" value="0.00" /></div>
              <div className="col-md-2"><label className="form-label">Moneda</label><select className="form-select"><option>DOLARES</option><option>SOLES</option></select></div>
              <div className="col-md-12"><label className="form-label">Descripcion</label><input className="form-control" placeholder="Detalle del egreso" /></div>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button className="btn btn-primary">Grabar</button>
            <button className="btn btn-outline-secondary">Imprimir</button>
            <button className="btn btn-outline-secondary">Nuevo</button>
            <button className="btn btn-outline-secondary">Modificar</button>
            <button className="btn btn-outline-danger">Anular</button>
            <button className="btn btn-outline-dark" onClick={onBack}>Salir</button>
          </div>
        </div>
      </div>

      <UserSearchModal
        show={showSearch}
        onClose={() => setShowSearch(false)}
        onSelect={(user) => {
          setSelectedUser(user);
          setShowSearch(false);
        }}
      />
    </>
  );
}

export default EgresoCajaView;
