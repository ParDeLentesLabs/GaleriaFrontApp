import React from 'react';

const VerPadronTable = ({ 
  filteredRows, 
  isLoading, 
  loadError, 
  selectedRow, 
  setSelectedRow, 
  handleModificarFila, 
  handleEliminarFila 
}) => {
  return (
    <div className="card shadow-sm">
      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-bordered table-sm mb-0 ver-padron-table" style={{ fontSize: '10px' }}>
            <thead className="table-light" style={{ fontSize: '10px' }}>
              <tr>
                <th>Reg.</th>
                <th>Tienda</th>
                <th>Piso</th>
                <th>Inquilino</th>
                <th>Situacion</th>
                <th>Ruc</th>
                <th>Dni</th>
                <th>Representante Legal</th>
                <th>Telefono</th>
                <th>Alquileres</th>
                <th>Mantenimiento</th>
                <th>U.P.E</th>
                <th className="text-center">Acción</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="13" className="text-center py-3">
                    Cargando registros...
                  </td>
                </tr>
              ) : loadError ? (
                <tr>
                  <td colSpan="13" className="text-center py-3 text-danger">
                    {loadError}
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan="13" className="text-center py-3">
                    No hay registros para mostrar.
                  </td>
                </tr>
              ) : (
                filteredRows.map((item, index) => (
                  <tr 
                    key={item.id ?? `${item.reg ?? 'reg'}-${item.tienda ?? 'tienda'}-${index}`} 
                    className={selectedRow?.reg === item.reg ? 'table-primary' : ''}
                    onClick={() => setSelectedRow(item)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td>{item.reg}</td>
                    <td>{item.tienda}</td>
                    <td>{item.piso}</td>
                    <td>{item.inquilino}</td>
                    <td>{item.situacion}</td>
                    <td>{item.ruc}</td>
                    <td>{item.dni}</td>
                    <td>{item.representante}</td>
                    <td>{item.telefono}</td>
                    <td className={item.alquileres === 'PENDIENTE' ? 'text-danger fw-bold' : 'text-success'}>
                      {item.alquileres}
                    </td>
                    <td className={item.mantenimiento === 'PENDIENTE' ? 'text-danger fw-bold' : 'text-success'}>
                      {item.mantenimiento}
                    </td>
                    <td>{item.upe}</td>
                    <td className="text-center">
                      <button
                        className="btn btn-sm btn-outline-primary me-1"
                        style={{ width: '32px', height: '32px', padding: '0.3rem' }}
                        title="Modificar"
                        onClick={(e) => { e.stopPropagation(); handleModificarFila(item); }}
                      >
                        <i className="bi bi-pencil-fill" style={{ fontSize: '0.85rem' }}></i>
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        style={{ width: '32px', height: '32px', padding: '0.3rem' }}
                        title="Eliminar"
                        onClick={(e) => { e.stopPropagation(); handleEliminarFila(item); }}
                      >
                        <i className="bi bi-trash-fill" style={{ fontSize: '0.85rem' }}></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default VerPadronTable;
