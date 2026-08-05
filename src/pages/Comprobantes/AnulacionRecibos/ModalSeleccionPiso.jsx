import React, { useState, useEffect, useMemo, useRef } from 'react';
import { pisosEdificioService } from '../../../api/services';
import { ButtonSpinner } from '../../../components/Spinner';

function ModalSeleccionPiso({ open, onClose, onSelect }) {
  const [lista, setLista]       = useState([]);
  const [cargando, setCargando] = useState(false);
  const [filtro, setFiltro]     = useState('');
  const filtroRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setFiltro('');
    setCargando(true);
    pisosEdificioService.getPisos()
      .then((data) => setLista(Array.isArray(data) ? data : []))
      .catch(() => setLista([]))
      .finally(() => setCargando(false));
  }, [open]);

  useEffect(() => {
    if (open) setTimeout(() => filtroRef.current?.focus(), 80);
  }, [open]);

  const listaFiltrada = useMemo(() => {
    const q = filtro.trim().toLowerCase();
    if (!q) return lista;
    return lista.filter((i) =>
      String(i.nombre   ?? '').toLowerCase().includes(q) ||
      String(i.nivel    ?? '').toLowerCase().includes(q) ||
      String(i.codigo   ?? '').toLowerCase().includes(q)
    );
  }, [lista, filtro]);

  if (!open) return null;

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1070 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-dialog modal-dialog-scrollable" style={{ maxWidth: 480 }}>
        <div className="modal-content">
          <div className="modal-header py-2 bg-primary text-white">
            <h6 className="modal-title fw-bold mb-0">
              <i className="bi bi-layers me-2" />Seleccionar Piso
            </h6>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} />
          </div>

          <div className="modal-body pb-0 pt-3">
            <div className="input-group input-group-sm mb-3">
              <span className="input-group-text bg-light">
                <i className="bi bi-search text-secondary" />
              </span>
              <input
                ref={filtroRef}
                type="text"
                className="form-control"
                placeholder="Filtrar por nombre, nivel o código…"
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
              />
              {filtro && (
                <button className="btn btn-outline-secondary" type="button" onClick={() => setFiltro('')}>
                  <i className="bi bi-x" />
                </button>
              )}
            </div>

            {cargando ? (
              <div className="text-center py-4 text-muted small">
                <ButtonSpinner />Cargando pisos…
              </div>
            ) : listaFiltrada.length === 0 ? (
              <div className="alert alert-light text-center small mb-3">
                {lista.length === 0 ? 'No hay pisos disponibles.' : 'Sin resultados para ese filtro.'}
              </div>
            ) : (
              <div style={{ maxHeight: '55vh', overflowY: 'auto' }}>
                <table className="table table-hover table-sm table-bordered small mb-0">
                  <thead className="table-secondary sticky-top">
                    <tr>
                      <th style={{ width: 70 }}>Nivel</th>
                      <th>Nombre</th>
                      <th style={{ width: 70 }}>Código</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listaFiltrada.map((item, idx) => (
                      <tr
                        key={item.id ?? idx}
                        style={{ cursor: 'pointer' }}
                        onClick={() => { onSelect(item); onClose(); }}
                      >
                        <td className="fw-bold text-primary text-center">{item.nivel ?? item.nombre}</td>
                        <td>{item.nombre || '—'}</td>
                        <td className="text-center">{item.codigo ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="modal-footer py-2 d-flex justify-content-between align-items-center">
            <span className="text-muted small">
              {cargando ? '…' : `${listaFiltrada.length} piso(s)${filtro ? ' filtrados' : ''}`}
            </span>
            <button className="btn btn-secondary btn-sm" onClick={onClose}>Cancelar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalSeleccionPiso;
