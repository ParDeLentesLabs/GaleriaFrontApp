import { useEffect, useState, useCallback } from 'react';
import { mantenimientoService } from '../../../../../api/services';
import { SectionSpinner, ButtonSpinner } from '../../../../../components/Spinner';

const SITUACIONES = ['ACTUAL', 'LIBRE', 'VENCIDO'];

const BADGE = {
  ACTUAL: 'bg-success',
  LIBRE: 'bg-secondary',
  VENCIDO: 'bg-danger',
};

function groupByPiso(items) {
  const groups = new Map();
  for (const item of items) {
    const key = item.pisoNombre || '';
    if (!groups.has(key)) {
      groups.set(key, { pisoNombre: key, pisoOrden: item.pisoOrden, items: [] });
    }
    groups.get(key).items.push(item);
  }
  return [...groups.values()].sort((a, b) => a.pisoOrden - b.pisoOrden);
}

export default function ModalGestionarSituacion({ show, onClose }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState({});
  const [errores, setErrores] = useState({});
  const [hasChanges, setHasChanges] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await mantenimientoService.getPadronParaGestionar();
      setItems((data || []).map(d => ({
        padronId: d.padronId,
        puesto: d.puesto,
        nombre: d.nombre,
        situacion: d.situacion,
        pisoNombre: d.pisoNombre || '',
        pisoOrden: d.pisoOrden ?? 0,
      })));
    } catch {
      // lista vacía en error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (show) {
      setHasChanges(false);
      load();
    }
  }, [show, load]);

  const handleSituacion = async (padronId, nuevaSituacion) => {
    setSaving(prev => ({ ...prev, [padronId]: true }));
    setErrores(prev => ({ ...prev, [padronId]: '' }));
    try {
      await mantenimientoService.updatePadronSituacion(padronId, nuevaSituacion);
      setItems(prev =>
        prev.map(it => it.padronId === padronId ? { ...it, situacion: nuevaSituacion } : it)
      );
      setHasChanges(true);
    } catch (e) {
      // Antes no se veía nada: p. ej. dos contratos ACTUAL en la misma tienda, que la API no deja.
      setErrores(prev => ({
        ...prev,
        [padronId]: e?.response?.data?.message || e?.message || 'No se pudo cambiar la situación.',
      }));
    } finally {
      setSaving(prev => ({ ...prev, [padronId]: false }));
    }
  };

  const handleClose = () => {
    onClose(hasChanges);
  };

  if (!show) return null;

  const groups = groupByPiso(items);
  const sinPiso = groups.find(g => g.pisoNombre === '');
  const conPiso = groups.filter(g => g.pisoNombre !== '');

  const renderGroup = (group) => (
    <div key={group.pisoNombre || 'sin-piso'} className="mb-3">
      <div className={`px-2 py-1 mb-1 fw-semibold text-white small ${group.pisoNombre ? 'bg-secondary' : 'bg-danger'}`}
        style={{ borderRadius: '4px' }}>
        {group.pisoNombre || 'Sin Piso (requieren revisión)'}
        <span className="ms-2 badge bg-white text-dark">{group.items.length}</span>
      </div>
      <table className="table table-sm table-bordered mb-0" style={{ fontSize: '0.8rem' }}>
        <thead className="table-light">
          <tr>
            <th style={{ width: '90px' }}>Puesto</th>
            <th>Inquilino</th>
            <th style={{ width: '200px' }}>Situación</th>
          </tr>
        </thead>
        <tbody>
          {group.items.map(item => (
            <tr key={item.padronId}>
              <td className="text-center align-middle fw-medium">{item.puesto}</td>
              <td className="align-middle">{item.nombre}</td>
              <td className="align-middle">
                <div className="d-flex gap-1 flex-wrap">
                  {item.situacion === 'FUTURO' && (
                    <span className="badge bg-warning text-dark align-self-center" title="Firmado: empieza cuando termina el contrato vigente">
                      A FUTURO
                    </span>
                  )}
                  {SITUACIONES.map(sit => (
                    <button
                      key={sit}
                      disabled={saving[item.padronId]}
                      onClick={() => item.situacion !== sit && handleSituacion(item.padronId, sit)}
                      className={`btn btn-sm py-0 px-2 ${item.situacion === sit
                        ? `${BADGE[sit]} text-white`
                        : 'btn-outline-secondary'}`}
                      style={{ fontSize: '0.72rem', minWidth: '60px' }}
                    >
                      {saving[item.padronId] && item.situacion !== sit
                        ? <ButtonSpinner />
                        : sit}
                    </button>
                  ))}
                </div>
                {errores[item.padronId] && (
                  <div className="text-danger mt-1" style={{ fontSize: '0.72rem' }}>{errores[item.padronId]}</div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-xl modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header py-2">
            <h6 className="modal-title fw-bold mb-0">
              <i className="bi bi-toggles me-2"></i>Gestionar Situación — Padrón Activo
            </h6>
            <button type="button" className="btn-close" onClick={handleClose} />
          </div>
          <div className="modal-body p-3">
            {loading ? (
              <SectionSpinner message="Cargando padrón..." />
            ) : items.length === 0 ? (
              <div className="text-center text-muted py-4">No hay registros ACTUAL o LIBRE.</div>
            ) : (
              <>
                {sinPiso && renderGroup(sinPiso)}
                {conPiso.map(renderGroup)}
              </>
            )}
          </div>
          <div className="modal-footer py-2">
            <span className="me-auto text-muted small">
              {items.length} registros · click en un botón para cambiar situación inmediatamente
            </span>
            <button className="btn btn-secondary btn-sm" onClick={handleClose}>Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
