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
            <h5 className="modal-title">Buscar nombre</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <input
              autoFocus
              className="form-control mb-3"
              placeholder="Buscar por nombre, DNI o puesto..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div className="egreso-user-list">
              <table className="table table-sm table-hover">
                <thead className="table-light">
                  <tr>
                    <th>Puesto</th>
                    <th>Nombre</th>
                    <th>DNI</th>
                    <th>REG</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan="4" className="text-center text-muted py-3">Sin resultados</td>
                    </tr>
                  )}
                  {filteredUsers.map((u, index) => {
                    const key = [u.tiendaId ?? u.TiendaId ?? u.puesto ?? u.Puesto ?? 'padron', u.reg ?? u.Reg ?? '', index].join('|');

                    return (
                      <tr
                        key={key}
                        onClick={() => onSelect(u)}
                        onKeyDown={(e) => e.key === 'Enter' && onSelect(u)}
                        tabIndex={0}
                        style={{ cursor: 'pointer' }}
                      >
                      <td>{u.puesto ?? u.Puesto ?? ''}</td>
                      <td>{u.nombre}</td>
                      <td>{u.dni ?? u.Dni ?? ''}</td>
                      <td>{u.reg ?? u.Reg ?? ''}</td>
                    </tr>
                    );
                  })}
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
