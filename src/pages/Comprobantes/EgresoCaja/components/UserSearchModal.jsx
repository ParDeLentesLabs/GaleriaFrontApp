import React from 'react';

export default function UserSearchModal({
  show,
  onClose,
  onSelect,
  searchQuery,
  setSearchQuery,
  filteredUsers
}) {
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
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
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
                  {filteredUsers.map((u) => (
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
