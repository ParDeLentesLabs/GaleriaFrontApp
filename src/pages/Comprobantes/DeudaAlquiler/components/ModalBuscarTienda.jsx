import React, { useState, useEffect, useMemo } from 'react';
import mantenimientoService from '../../../../api/services/mantenimientoService';
import { formatNumber } from '../../../../utils/formatters';
import { ButtonSpinner } from '../../../../components/Spinner';

const LBL = { fontSize: '0.80rem', fontWeight: '500', marginBottom: '0.2rem' };

const fmtNum  = (v) => formatNumber(v, 2);
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';

function ModalBuscarTienda({ show, onClose, onSelect }) {
  const [todos, setTodos]       = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError]       = useState('');

  const [filtroPiso, setFiltroPiso]     = useState('');
  const [filtroTienda, setFiltroTienda] = useState('');
  const [filtroNombre, setFiltroNombre] = useState('');
  const [filtroDni, setFiltroDni]       = useState('');

  // Cargar padrón al abrir (una sola vez)
  useEffect(() => {
    if (!show) return;
    if (todos.length > 0) return;
    setCargando(true);
    setError('');
    mantenimientoService.getPadron()
      .then(data => {
        const lista = Array.isArray(data) ? data : (data?.data ?? []);
        // Solo contratos activos, como el BROWSE de FoxPro (activo<>"N"): a uno dado de baja
        // no se le generan cuotas (el servidor lo rechaza).
        setTodos(lista.filter(p => p.activo !== false));
      })
      .catch(() => setError('Error al cargar el padrón. Intente nuevamente.'))
      .finally(() => setCargando(false));
  }, [show, todos.length]);

  // Limpiar filtros al abrir
  useEffect(() => {
    if (show) {
      setFiltroPiso('');
      setFiltroTienda('');
      setFiltroNombre('');
      setFiltroDni('');
    }
  }, [show]);

  // Pisos únicos para el select
  const pisos = useMemo(() =>
    Array.from(new Set(todos.map(p => p.piso).filter(Boolean))).sort()
  , [todos]);

  // Filtrado reactivo
  const filtrados = useMemo(() => {
    return todos.filter(p => {
      if (filtroPiso && (p.piso ?? '') !== filtroPiso) return false;
      if (filtroTienda && !(p.puesto ?? '').toLowerCase().includes(filtroTienda.toLowerCase())) return false;
      if (filtroNombre && !(p.nombre ?? '').toLowerCase().includes(filtroNombre.toLowerCase())) return false;
      if (filtroDni) {
        const q = filtroDni.toLowerCase();
        if (!((p.dni ?? '').toLowerCase().includes(q) || (p.ruc ?? '').toLowerCase().includes(q))) return false;
      }
      return true;
    });
  }, [todos, filtroPiso, filtroTienda, filtroNombre, filtroDni]);

  if (!show) return null;

  const handleLimpiar = () => {
    setFiltroPiso('');
    setFiltroTienda('');
    setFiltroNombre('');
    setFiltroDni('');
  };

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
      <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content shadow-lg border-0">

          {/* Header */}
          <div className="modal-header bg-primary text-white py-2">
            <h5 className="modal-title fw-bold" style={{ fontSize: '0.95rem' }}>
              <i className="bi bi-search me-2" />BUSCAR TIENDA / INQUILINO
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} />
          </div>

          {/* Filtros */}
          <div className="p-3 border-bottom bg-light">
            <div className="row g-2 align-items-end">
              <div className="col-6 col-md-2">
                <label htmlFor="modal-buscar-tienda-piso" className="form-label text-secondary" style={LBL}>Piso</label>
                <select id="modal-buscar-tienda-piso"
                  className="form-select form-select-sm"
                  value={filtroPiso}
                  onChange={e => setFiltroPiso(e.target.value)}
                >
                  <option value="">— Todos —</option>
                  {pisos.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="col-6 col-md-2">
                <label htmlFor="modal-buscar-tienda-tienda" className="form-label text-secondary" style={LBL}>Tienda</label>
                <input id="modal-buscar-tienda-tienda"
                  className="form-control form-control-sm"
                  placeholder="Número de tienda…"
                  value={filtroTienda}
                  onChange={e => setFiltroTienda(e.target.value)}
                />
              </div>
              <div className="col-12 col-md-4">
                <label htmlFor="modal-buscar-tienda-nombre-cliente" className="form-label text-secondary" style={LBL}>Nombre / Cliente</label>
                <input id="modal-buscar-tienda-nombre-cliente"
                  className="form-control form-control-sm"
                  placeholder="Nombre del inquilino…"
                  value={filtroNombre}
                  onChange={e => setFiltroNombre(e.target.value)}
                />
              </div>
              <div className="col-12 col-md-3">
                <label htmlFor="modal-buscar-tienda-dni-ruc" className="form-label text-secondary" style={LBL}>DNI / RUC</label>
                <input id="modal-buscar-tienda-dni-ruc"
                  className="form-control form-control-sm"
                  placeholder="DNI o RUC…"
                  value={filtroDni}
                  onChange={e => setFiltroDni(e.target.value)}
                />
              </div>
              <div className="col-6 col-md-1 d-flex align-items-end">
                <button
                  className="btn btn-sm btn-outline-secondary w-100"
                  title="Limpiar filtros"
                  onClick={handleLimpiar}
                >
                  <i className="bi bi-x-lg" />
                </button>
              </div>
            </div>
          </div>

          {/* Tabla de resultados */}
          <div className="modal-body p-0" style={{ overflowY: 'auto', maxHeight: '55vh' }}>
            {cargando && (
              <div className="text-center py-5 text-muted">
                <ButtonSpinner />Cargando padrón…
              </div>
            )}
            {error && (
              <div className="alert alert-danger m-3 py-2 small">
                <i className="bi bi-exclamation-triangle-fill me-2" />{error}
              </div>
            )}
            {!cargando && !error && (
              <table className="table table-sm table-hover mb-0 align-middle" style={{ fontSize: '0.78rem' }}>
                <thead className="table-light" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                  <tr>
                    <th>Tienda</th>
                    <th>Nombre / Inquilino</th>
                    <th>DNI / RUC</th>
                    <th>Piso</th>
                    <th className="text-center">Reg</th>
                    <th className="text-end">Pago Mensual</th>
                    <th className="text-center">Moneda</th>
                    <th className="text-center">F. Inicio</th>
                    <th className="text-center">F. Fin</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="text-center py-5 text-muted">
                        <i className="bi bi-inbox me-2" />No se encontraron tiendas con esos filtros.
                      </td>
                    </tr>
                  ) : filtrados.map((r, i) => (
                    <tr
                      key={i}
                      style={{ cursor: 'pointer' }}
                      onClick={() => { onSelect(r); onClose(); }}
                    >
                      <td className="fw-semibold text-primary">{r.puesto}</td>
                      <td>{r.nombre}</td>
                      <td>{r.dni || r.ruc || '—'}</td>
                      <td>{r.piso || '—'}</td>
                      <td className="text-center">{r.reg ?? '—'}</td>
                      <td className="text-end">{fmtNum(r.pagoMensual)}</td>
                      <td className="text-center">{r.moneda || '—'}</td>
                      <td className="text-center">{fmtDate(r.fechaInicio)}</td>
                      <td className="text-center">{fmtDate(r.fechaFin)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Footer */}
          <div className="modal-footer py-2">
            <small className="text-muted me-auto">
              {filtrados.length} de {todos.length} tienda(s)
            </small>
            <button className="btn btn-sm btn-outline-secondary" onClick={onClose}>Cerrar</button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default ModalBuscarTienda;
