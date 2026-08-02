import React, { useState, useEffect } from 'react';
import { ButtonSpinner } from '../../../../../components/Spinner';
import cobranzasService from '../../../../../api/services/cobranzasService';

/**
 * Modal para seleccionar DNI/RUC al registrar un cobro.
 * Muestra el DNI del Padron como "principal" y los usados en cobros anteriores.
 */
function ModalSeleccionDNI({ open, onClose, onSelect, tienda }) {
  const [lista, setLista] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [filtro, setFiltro] = useState('');
  const [dniManual, setDniManual] = useState('');

  useEffect(() => {
    if (!open || !tienda) return;
    setFiltro('');
    setDniManual('');
    setLista([]);
    setCargando(true);
    cobranzasService.getDnisTienda(tienda.trim())
      .then(data => setLista(Array.isArray(data) ? data : []))
      .catch(() => setLista([]))
      .finally(() => setCargando(false));
  }, [open, tienda]);

  if (!open) return null;

  const filtrado = filtro.trim()
    ? lista.filter(
        (i) =>
          i.dni?.toLowerCase().includes(filtro.toLowerCase()) ||
          i.nombre?.toLowerCase().includes(filtro.toLowerCase())
      )
    : lista;

  const handleSelect = (item) => {
    onSelect(item);
    onClose();
  };

  const handleManual = () => {
    const val = dniManual.trim();
    if (!val) return;
    onSelect({ dni: val, nombre: null, esPrincipal: false });
    onClose();
  };

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ background: 'rgba(0,0,0,0.45)', zIndex: 1060 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-dialog modal-md modal-dialog-scrollable">
        <div className="modal-content">

          <div className="modal-header py-2 bg-secondary text-white">
            <h6 className="modal-title fw-bold mb-0">
              <i className="bi bi-person-badge me-2" />
              Seleccionar Inquilino / D.N.I.
            </h6>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} />
          </div>

          <div className="modal-body pb-2">
            {/* Tienda referencia */}
            <div className="mb-2 small text-muted">
              <strong>Tienda:</strong> {tienda || '—'}
            </div>

            {/* Filtro */}
            <div className="input-group input-group-sm mb-3">
              <span className="input-group-text"><i className="bi bi-search" /></span>
              <input
                type="text"
                className="form-control"
                placeholder="Filtrar por DNI o nombre…"
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
                autoFocus
              />
              {filtro && (
                <button className="btn btn-outline-secondary" onClick={() => setFiltro('')}>
                  <i className="bi bi-x" />
                </button>
              )}
            </div>

            {/* Lista */}
            {cargando ? (
              <div className="text-center py-3 text-muted small">
                <ButtonSpinner />
                Cargando…
              </div>
            ) : filtrado.length === 0 ? (
              <div className="alert alert-light small mb-2">
                No hay inquilinos registrados para esta tienda.
              </div>
            ) : (
              <div style={{ maxHeight: '35vh', overflowY: 'auto' }}>
                <table className="table table-hover table-sm small mb-0">
                  <thead className="table-secondary sticky-top">
                    <tr>
                      <th style={{ width: '120px' }}>DNI / RUC</th>
                      <th>Nombre / Inquilino</th>
                      <th style={{ width: '120px' }} className="text-center">Contrato</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtrado.map((item, idx) => (
                      <tr
                        key={idx}
                        className={item.esPrincipal ? 'table-primary fw-semibold' : ''}
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleSelect(item)}
                      >
                        <td className="text-nowrap font-monospace">{item.dni}</td>
                        <td>{item.nombre || <span className="text-muted">—</span>}</td>
                        <td className="text-center">
                          {item.esPrincipal
                            ? <span className="badge bg-primary" title="Titular del contrato vigente según Padrón"><i className="bi bi-person-check-fill me-1" />Titular</span>
                            : <span className="badge bg-secondary" title="Inquilino de contrato anterior"><i className="bi bi-clock-history me-1" />Anterior</span>
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Ingreso manual */}
            <hr className="my-3" />
            <div className="small fw-semibold text-muted mb-1">O ingresa el DNI/RUC del inquilino manualmente:</div>
            <div className="input-group input-group-sm">
              <input
                type="text"
                className="form-control font-monospace"
                placeholder="Ej: 12345678"
                value={dniManual}
                onChange={(e) => setDniManual(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleManual(); }}
                maxLength={15}
              />
              <button
                className="btn btn-outline-secondary"
                onClick={handleManual}
                disabled={!dniManual.trim()}
              >
                Usar este
              </button>
            </div>
          </div>

          <div className="modal-footer py-2">
            <span className="text-muted small me-auto">
              {!cargando && `${filtrado.length} de ${lista.length} registros`}
            </span>
            <button className="btn btn-secondary btn-sm" onClick={onClose}>Cerrar</button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default ModalSeleccionDNI;
