import React, { useState, useEffect, useCallback } from 'react';
import { getErrorLog, clearErrorLog } from '../utils/errorLog';

function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'medium' });
  } catch {
    return iso;
  }
}

export default function ErrorLogModal({ show, onClose }) {
  const [entries, setEntries] = useState([]);
  const [expanded, setExpanded] = useState(null);

  const reload = useCallback(() => setEntries(getErrorLog()), []);

  useEffect(() => {
    if (show) reload();
  }, [show, reload]);

  // Sincronizar cuando se agreguen nuevos errores en background
  useEffect(() => {
    const handler = () => reload();
    window.addEventListener('galeia:error-log-updated', handler);
    return () => window.removeEventListener('galeia:error-log-updated', handler);
  }, [reload]);

  const handleClear = () => {
    clearErrorLog();
    setEntries([]);
    setExpanded(null);
  };

  if (!show) return null;

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,.45)' }}>
      <div className="modal-dialog modal-lg modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header bg-danger text-white py-2">
            <h6 className="modal-title mb-0 fw-bold">
              <i className="bi bi-journal-x me-2" />
              Log de Errores
              {entries.length > 0 && (
                <span className="badge bg-white text-danger ms-2" style={{ fontSize: '0.75rem' }}>
                  {entries.length}
                </span>
              )}
            </h6>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} />
          </div>

          <div className="modal-body p-0">
            {entries.length === 0 ? (
              <div className="text-center text-muted py-5">
                <i className="bi bi-check-circle fs-1 d-block mb-2 text-success" />
                Sin errores registrados.
              </div>
            ) : (
              <div className="list-group list-group-flush">
                {entries.map((e, idx) => (
                  <div
                    key={e.id}
                    className="list-group-item list-group-item-action px-3 py-2"
                    style={{ cursor: e.stack ? 'pointer' : 'default' }}
                    onClick={() => e.stack && setExpanded(expanded === idx ? null : idx)}
                  >
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div className="d-flex align-items-start gap-2 flex-grow-1 min-w-0">
                        <i className="bi bi-exclamation-circle-fill text-danger flex-shrink-0 mt-1" style={{ fontSize: '0.85rem' }} />
                        <div className="min-w-0">
                          <div className="fw-semibold text-truncate" style={{ fontSize: '0.85rem' }}>{e.message}</div>
                          <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                            <span className="badge bg-secondary me-1" style={{ fontSize: '0.68rem' }}>{e.module}</span>
                            {fmtDate(e.timestamp)}
                          </div>
                        </div>
                      </div>
                      {e.stack && (
                        <i className={`bi ${expanded === idx ? 'bi-chevron-up' : 'bi-chevron-down'} text-muted flex-shrink-0`} style={{ fontSize: '0.8rem' }} />
                      )}
                    </div>
                    {expanded === idx && e.stack && (
                      <pre className="mt-2 p-2 rounded bg-light text-danger mb-0" style={{ fontSize: '0.72rem', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                        {e.stack}
                      </pre>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="modal-footer py-2">
            <span className="text-muted small me-auto">
              Máx. 100 registros · guardados localmente en este navegador
            </span>
            {entries.length > 0 && (
              <button className="btn btn-outline-danger btn-sm" onClick={handleClear}>
                <i className="bi bi-trash me-1" />Limpiar log
              </button>
            )}
            <button className="btn btn-secondary btn-sm" onClick={onClose}>Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
