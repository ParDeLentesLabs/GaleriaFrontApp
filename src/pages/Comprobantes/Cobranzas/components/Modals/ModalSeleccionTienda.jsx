import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ButtonSpinner } from '../../../../../components/Spinner';
import { mantenimientoService } from '../../../../../api/services';

function ModalSeleccionTienda({ open, onClose, onSelect }) {
  const [lista, setLista] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [filtro, setFiltro] = useState('');
  const filtroRef = useRef(null);

  const normalizeStoreKey = (item) => String(item?.tienda ?? item?.puesto ?? '').trim().toLowerCase();

  // Cargar todas las tiendas al abrir el modal (SituacionActual + Padrón de mantenimiento)
  useEffect(() => {
    if (!open) return;
    Promise.resolve().then(() => {
      setFiltro('');
      setCargando(true);
      return Promise.all([
        mantenimientoService.getSituacionActual().catch(() => []),
        mantenimientoService.getPadron().catch(() => []),
      ]).then(([situacion, padron]) => {
      const situacionList = Array.isArray(situacion) ? situacion : [];
      const padronList = Array.isArray(padron) ? padron : [];

      const seenKeys = new Set();
      const uniqueSituacion = situacionList.filter((item) => {
        const key = normalizeStoreKey(item);
        if (!key || seenKeys.has(key)) return false;
        seenKeys.add(key);
        return true;
      });

      const uniquePadron = padronList.filter((p) => {
        const key = normalizeStoreKey(p);
        return key && !seenKeys.has(key);
      }).map((p) => ({
        tienda: p.puesto,
        nombre: p.nombre,
        piso: p.pisoNombre ?? '',
        reg: p.reg ?? 0,
        situacion: 'ACTUAL',
        totalDolares: null,
        saldoDolares: null,
      }));

      setLista([...uniqueSituacion, ...uniquePadron]);
    }).finally(() => setCargando(false));
  });
  }, [open]);

  // Enfocar el buscador cuando se abre
  useEffect(() => {
    if (open && filtroRef.current) {
      setTimeout(() => filtroRef.current?.focus(), 80);
    }
  }, [open]);

  const listaFiltrada = useMemo(() => {
    const q = filtro.trim().toLowerCase();
    if (!q) return lista;
    return lista.filter(item =>
      String(item.tienda ?? '').toLowerCase().includes(q) ||
      String(item.nombre ?? '').toLowerCase().includes(q) ||
      String(item.piso ?? '').toLowerCase().includes(q) ||
      String(item.situacion ?? '').toLowerCase().includes(q)
    );
  }, [lista, filtro]);

  if (!open) return null;

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1060 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-dialog modal-lg modal-dialog-scrollable" style={{ maxHeight: '85vh' }}>
        <div className="modal-content">

          {/* Header */}
          <div className="modal-header py-2 bg-primary text-white">
            <h6 className="modal-title fw-bold mb-0">
              <i className="bi bi-shop me-2"></i>Seleccionar Tienda
            </h6>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} />
          </div>

          {/* Buscador */}
          <div className="modal-body pb-0 pt-3">
            <div className="input-group input-group-sm mb-3">
              <span className="input-group-text bg-light">
                <i className="bi bi-search text-secondary"></i>
              </span>
              <input
                ref={filtroRef}
                type="text"
                className="form-control"
                placeholder="Filtrar por número de tienda, nombre, nivel o situación…"
                value={filtro}
                onChange={e => setFiltro(e.target.value)}
              />
              {filtro && (
                <button className="btn btn-outline-secondary" type="button" onClick={() => setFiltro('')}>
                  <i className="bi bi-x"></i>
                </button>
              )}
            </div>

            {/* Tabla de resultados */}
            {cargando ? (
              <div className="text-center py-4 text-muted small">
                <ButtonSpinner />
                Cargando tiendas…
              </div>
            ) : listaFiltrada.length === 0 ? (
              <div className="alert alert-light text-center small mb-3">
                {lista.length === 0 ? 'No hay tiendas disponibles.' : 'No se encontraron tiendas con ese filtro.'}
              </div>
            ) : (
              <div style={{ maxHeight: '55vh', overflowY: 'auto' }}>
                <table className="table table-hover table-sm table-bordered small mb-0">
                  <thead className="table-secondary sticky-top">
                    <tr>
                      <th style={{ width: '80px' }}>Tienda</th>
                      <th>Nombre / Inquilino</th>
                      <th style={{ width: '80px' }}>Nivel</th>
                      <th className="text-end" style={{ width: '90px' }}>Total $</th>
                      <th className="text-end" style={{ width: '90px' }}>Saldo $</th>
                      <th style={{ width: '90px' }}>Situación</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listaFiltrada.map((item, idx) => (
                      <tr
                        key={`${item.tienda ?? item.puesto ?? 'tienda'}-${item.reg ?? idx}-${idx}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => { onSelect(item); onClose(); }}
                        className="align-middle"
                      >
                        <td className="fw-bold text-primary">{item.tienda}</td>
                        <td>{item.nombre || '—'}</td>
                        <td className="text-center">{item.piso ?? '—'}</td>
                        <td className="text-end">
                          {item.totalDolares != null ? Number(item.totalDolares).toFixed(2) : '—'}
                        </td>
                        <td className="text-end">
                          {item.saldoDolares != null
                            ? <span className={Number(item.saldoDolares) > 0 ? 'text-danger fw-semibold' : 'text-success'}>
                                {Number(item.saldoDolares).toFixed(2)}
                              </span>
                            : '—'}
                        </td>
                        <td>
                          <span className={`badge ${item.situacion === 'ACTIVO' ? 'bg-success' : item.situacion === 'INACTIVO' ? 'bg-secondary' : 'bg-warning text-dark'}`}>
                            {item.situacion || '—'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="modal-footer py-2 d-flex justify-content-between align-items-center">
            <span className="text-muted small">
              {cargando ? '…' : `${listaFiltrada.length} tienda${listaFiltrada.length !== 1 ? 's' : ''}${filtro ? ' filtradas' : ''}`}
            </span>
            <button className="btn btn-secondary btn-sm" onClick={onClose}>Cancelar</button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default ModalSeleccionTienda;
