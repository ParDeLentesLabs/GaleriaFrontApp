import React from 'react';
import { SectionSpinner } from '../../../../components/Spinner';
import { MOTIVO_SOLO_CONSULTA } from '../../../../utils/roleUtils';

export default function PisosTable({
  pisos, loading,
  editingId, editingData, setEditingData,
  iniciarEdicion, cancelarEdicion, guardarEdicion,
  handleEliminarPiso, handleVerDetalle,
  soloConsulta = false,
}) {
  if (loading && pisos.length === 0) {
    return <SectionSpinner />;
  }

  if (!loading && pisos.length === 0) {
    return (
      <div className="alert alert-info text-center mb-0">
        <i className="bi bi-info-circle me-2"></i>
        <strong>No hay pisos configurados.</strong>
        <p className="mb-2 mt-2">Usa los botones de arriba para:</p>
        <ul className="list-unstyled">
          <li>📊 <strong>Crear Rango de Pisos</strong> - Define un rango (ejemplo: -1 a 5)</li>
          <li>➕ <strong>Agregar Piso Individual</strong> - Agrega pisos uno a uno</li>
        </ul>
      </div>
    );
  }

  return (
    <div className="table-responsive pisos-table-responsive">
      <table className="table table-hover mb-0">
        <thead className="table-light">
          <tr>
            <th>Número</th>
            <th>Nombre</th>
            <th>Descripción</th>
            <th className="text-center">Estado</th>
            <th className="col-acciones text-center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {[...pisos].sort((a, b) => b.numero - a.numero).map((piso) => (
            <tr key={piso.id} className={!piso.activo ? 'opacity-50' : ''}>
              {editingId === piso.id ? (
                <>
                  <td>
                    <input type="number" className="form-control form-control-sm" value={editingData.numero} disabled={true} />
                    <small className="text-muted d-block mt-1">El número no se edita.</small>
                  </td>
                  <td>
                    <input type="text" className="form-control form-control-sm" value={editingData.nombre} onChange={(e) => setEditingData({ ...editingData, nombre: e.target.value })} disabled={loading} />
                  </td>
                  <td>
                    <input type="text" className="form-control form-control-sm" value={editingData.descripcion || ''} onChange={(e) => setEditingData({ ...editingData, descripcion: e.target.value })} placeholder="Opcional" disabled={loading} />
                  </td>
                  <td className="text-center">
                    <div className="form-check form-switch d-inline-block">
                      <input className="form-check-input" type="checkbox" checked={editingData.activo} onChange={(e) => setEditingData({ ...editingData, activo: e.target.checked })} disabled={loading} />
                    </div>
                  </td>
                  <td className="text-center">
                    <button className="btn btn-sm btn-success me-2" title="Guardar" aria-label="Guardar" onClick={guardarEdicion} disabled={loading}><i className="bi bi-check"></i></button>
                    <button className="btn btn-sm btn-outline-secondary" title="Cancelar" aria-label="Cancelar" onClick={cancelarEdicion} disabled={loading}><i className="bi bi-x"></i></button>
                  </td>
                </>
              ) : (
                <>
                  <td><strong>{piso.numero}</strong></td>
                  <td>{piso.nombre}</td>
                  <td>{piso.descripcion || <span className="text-muted">—</span>}</td>
                  <td className="text-center">
                    {piso.activo ? (
                      <span className="badge bg-success"><i className="bi bi-check-circle me-1"></i>Activo</span>
                    ) : (
                      <span className="badge bg-danger"><i className="bi bi-x-circle me-1"></i>Inactivo</span>
                    )}
                  </td>
                  <td className="text-center">
                    <button className="btn btn-sm btn-primary me-2" onClick={() => iniciarEdicion(piso)} disabled={loading || soloConsulta} title={soloConsulta ? MOTIVO_SOLO_CONSULTA : 'Editar'} aria-label="Editar"><i className="bi bi-pencil"></i></button>
                    <button className="btn btn-sm btn-outline-info me-2" onClick={() => handleVerDetalle(piso)} disabled={loading} title="Ver detalles" aria-label="Ver detalles"><i className="bi bi-eye"></i></button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleEliminarPiso(piso.id)} disabled={loading || soloConsulta} title={soloConsulta ? MOTIVO_SOLO_CONSULTA : 'Eliminar'} aria-label="Eliminar"><i className="bi bi-trash"></i></button>
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}