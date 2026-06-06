import React from 'react';

const hoy = () => new Date();

function diasParaVencer(fechaFin) {
  if (!fechaFin) return null;
  const fin = new Date(fechaFin);
  if (isNaN(fin)) return null;
  return Math.ceil((fin - hoy()) / (1000 * 60 * 60 * 24));
}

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
                filteredRows.map((item) => {
                  const dias = item.situacion?.toUpperCase() === 'ACTUAL' ? diasParaVencer(item.fechaFinal) : null;
                  const porVencer = dias !== null && dias >= 0 && dias <= 60;
                  return (
                    <tr 
                      key={item.id ?? item.reg}
                      className={selectedRow?.id === item.id ? 'table-primary' : porVencer ? (dias <= 30 ? 'table-danger' : 'table-warning') : ''}
                      onClick={() => setSelectedRow(item)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>{item.reg}</td>
                      <td>
                        {item.tienda}
                        {porVencer && (
                          <span
                            className={`ms-1 badge ${dias <= 30 ? 'bg-danger' : 'bg-warning text-dark'}`}
                            title={`Vence en ${dias} día(s)`}
                            style={{ fontSize: '0.65rem' }}
                          >
                            {dias}d
                          </span>
                        )}
                      </td>
                      <td>{item.piso}</td>
                      <td>{item.inquilino}</td>
                      <td>{item.situacion}</td>
                      <td>{item.ruc}</td>
                      <td>{item.dni}</td>
                      <td>{item.representante}</td>
                      <td>{item.telefono}</td>
                      <td style={item.alquileres === 'PENDIENTE'
                        ? { backgroundColor: '#a40404', color: '#fff', fontWeight: 700 }
                        : { backgroundColor: '#fff', color: '#155724' }}>
                        {item.alquileres}
                      </td>
                      <td style={item.mantenimiento === 'PENDIENTE'
                        ? { backgroundColor: '#a40404', color: '#fff', fontWeight: 700 }
                        : { backgroundColor: '#fff', color: '#155724' }}>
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
                  );
                })
              )}
            </tbody>
          </table>
        </div>
  );
};

export default VerPadronTable;
