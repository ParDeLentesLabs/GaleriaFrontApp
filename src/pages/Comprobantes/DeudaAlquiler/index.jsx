import React, { useState, useCallback } from 'react';
import mantenimientoService from '../../../api/services/mantenimientoService';
import deudasService from '../../../api/services/deudasService';
import ModalAgregarLineaDeuda from './components/ModalAgregarLineaDeuda';
import '../Gastos/Gastos.css';

const LBL = { fontSize: '0.82rem', fontWeight: '500', marginBottom: '0.25rem' };

function fmtDate(d) {
  if (!d) return '';
  const date = new Date(d);
  return date.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
function fmtNum(v) {
  return Number(v || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function DeudaAlquilerView() {
  const [filtro, setFiltro]                 = useState('');
  const [resultados, setResultados]         = useState([]);
  const [buscando, setBuscando]             = useState(false);
  const [errorBusqueda, setErrorBusqueda]   = useState('');

  const [padron, setPadron]                 = useState(null); // PadronDto seleccionado
  const [lineas, setLineas]                 = useState([]);
  const [selectedIndexes, setSelectedIndexes] = useState(new Set());
  const [showModal, setShowModal]           = useState(false);

  const [generando, setGenerando]           = useState(false);
  const [exito, setExito]                   = useState('');
  const [errorGen, setErrorGen]             = useState('');

  // ── Búsqueda ─────────────────────────────────────────────────────────────
  const handleBuscar = useCallback(async () => {
    const q = filtro.trim();
    if (!q) return;
    setBuscando(true);
    setErrorBusqueda('');
    setResultados([]);
    try {
      const data = await mantenimientoService.getPadron();
      const lista = Array.isArray(data) ? data : (data?.data ?? []);
      const ql = q.toLowerCase();
      const filtrados = lista.filter(p =>
        (p.puesto   ?? '').toLowerCase().includes(ql) ||
        (p.nombre   ?? '').toLowerCase().includes(ql) ||
        (p.dni      ?? '').toLowerCase().includes(ql) ||
        String(p.reg ?? '').includes(ql)
      );
      setResultados(filtrados);
    } catch {
      setErrorBusqueda('Error al buscar. Intente nuevamente.');
    } finally {
      setBuscando(false);
    }
  }, [filtro]);

  const handleSeleccionar = (item) => {
    setPadron(item);
    setLineas([]);
    setSelectedIndexes(new Set());
    setResultados([]);
    setFiltro('');
    setExito('');
    setErrorGen('');
  };

  // ── Líneas ───────────────────────────────────────────────────────────────
  const handleAddLinea = (linea) => setLineas(prev => [...prev, linea]);

  const handleDeleteLineas = () => {
    if (selectedIndexes.size === 0) return;
    setLineas(prev => prev.filter((_, i) => !selectedIndexes.has(i)));
    setSelectedIndexes(new Set());
  };

  const handleToggleSelect = (idx) =>
    setSelectedIndexes(prev => {
      const next = new Set(prev);
      next.has(idx) ? next.delete(idx) : next.add(idx);
      return next;
    });

  const handleToggleAll = (e) =>
    setSelectedIndexes(e.target.checked ? new Set(lineas.map((_, i) => i)) : new Set());

  // ── Generar Deuda ────────────────────────────────────────────────────────
  const handleGenerarDeuda = async () => {
    if (!padron || lineas.length === 0) return;
    if (!window.confirm(`¿Está seguro de generar la deuda de alquileres para la tienda ${padron.puesto}?`)) return;

    setGenerando(true);
    setExito('');
    setErrorGen('');
    try {
      const moneda = (padron.moneda ?? '').toUpperCase() === 'DOLARES' ? 'DOLARES' : 'SOLES';
      const lineasDto = lineas.map(l => ({
        tienda:           padron.puesto,
        reg:              padron.reg ?? null,
        piso:             padron.piso ?? null,
        fechaVencimiento: l.fechaVencimiento,
        desde:            l.desde,
        hasta:            l.hasta,
        importe:          l.importe,
        mes:              String(l.mes),
        anno:             l.anno,
        moneda,
      }));
      const result = await deudasService.generarAlquiler(lineasDto);
      setExito(`Se generaron ${result.insertadas} deuda(s) correctamente.`);
      setLineas([]);
      setSelectedIndexes(new Set());
    } catch (err) {
      setErrorGen(err?.response?.data?.message || 'Error al generar la deuda.');
    } finally {
      setGenerando(false);
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <>
      {/* ── Búsqueda ── */}
      <div className="card shadow-sm mb-3">
        <div className="card-body p-3">
          <div className="row g-2 align-items-end">
            <div className="col">
              <label className="form-label text-secondary mb-1" style={LBL}>
                Buscar tienda por nombre, código o DNI
              </label>
              <input
                className="form-control form-control-sm"
                placeholder="Ej: 0001 · Roger Castañeda · 44386699"
                value={filtro}
                onChange={e => setFiltro(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleBuscar()}
              />
            </div>
            <div className="col-auto">
              <button
                className="btn btn-primary btn-sm px-4 fw-semibold"
                style={{ height: '32px' }}
                onClick={handleBuscar}
                disabled={buscando || !filtro.trim()}
              >
                {buscando
                  ? <><span className="spinner-border spinner-border-sm me-1" />Buscando…</>
                  : <><i className="bi bi-search me-1" />Buscar</>}
              </button>
            </div>
          </div>

          {errorBusqueda && (
            <div className="alert alert-danger py-2 px-3 mt-2 mb-0 small">{errorBusqueda}</div>
          )}

          {resultados.length > 0 && (
            <div className="mt-2 border rounded" style={{ maxHeight: 220, overflowY: 'auto' }}>
              <table className="table table-sm table-hover mb-0" style={{ fontSize: '0.78rem' }}>
                <thead className="table-light sticky-top">
                  <tr>
                    <th>Tienda</th><th>Nombre</th><th>DNI/RUC</th>
                    <th>Piso</th><th>Reg</th><th>Mensual</th><th>Moneda</th>
                  </tr>
                </thead>
                <tbody>
                  {resultados.map((r, i) => (
                    <tr
                      key={i}
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleSeleccionar(r)}
                    >
                      <td className="fw-semibold text-primary">{r.puesto}</td>
                      <td>{r.nombre}</td>
                      <td>{r.dni || r.ruc || '—'}</td>
                      <td>{r.piso || '—'}</td>
                      <td>{r.reg ?? '—'}</td>
                      <td className="text-end">{fmtNum(r.pagoMensual)}</td>
                      <td>{r.moneda || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {resultados.length === 0 && !buscando && filtro === '' && padron === null && (
            <p className="text-muted small mb-0 mt-2">
              <i className="bi bi-info-circle me-1" />
              Seleccione una tienda para generar su deuda de alquiler.
            </p>
          )}
          {resultados.length === 0 && !buscando && filtro !== '' && !errorBusqueda && (
            <p className="text-warning small mb-0 mt-2">
              <i className="bi bi-exclamation-triangle me-1" />
              No se encontraron tiendas con ese criterio.
            </p>
          )}
        </div>
      </div>

      {/* ── Cabecera del padrón seleccionado ── */}
      {padron && (
        <div className="card shadow-sm mb-3">
          <div className="card-header py-2 d-flex justify-content-between align-items-center" style={{ background: '#e7f0fb' }}>
            <span className="fw-bold text-primary" style={{ fontSize: '0.85rem' }}>
              <i className="bi bi-shop me-2" />TIENDA SELECCIONADA
            </span>
            <button
              className="btn btn-sm btn-outline-secondary py-0 px-2"
              style={{ fontSize: '0.75rem' }}
              onClick={() => { setPadron(null); setLineas([]); setExito(''); setErrorGen(''); }}
            >
              <i className="bi bi-x-lg me-1" />Cambiar
            </button>
          </div>
          <div className="card-body p-3">
            <div className="row g-2" style={{ fontSize: '0.82rem' }}>
              <div className="col-6 col-md-2">
                <label className="form-label text-secondary mb-1" style={LBL}>Tienda</label>
                <input className="form-control form-control-sm fw-bold" value={padron.puesto} readOnly />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label text-secondary mb-1" style={LBL}>Inquilino</label>
                <input className="form-control form-control-sm" value={padron.nombre} readOnly />
              </div>
              <div className="col-6 col-md-1">
                <label className="form-label text-secondary mb-1" style={LBL}>Reg</label>
                <input className="form-control form-control-sm text-center" value={padron.reg ?? ''} readOnly />
              </div>
              <div className="col-6 col-md-2">
                <label className="form-label text-secondary mb-1" style={LBL}>DNI / RUC</label>
                <input className="form-control form-control-sm" value={padron.dni || padron.ruc || ''} readOnly />
              </div>
              <div className="col-6 col-md-3">
                <label className="form-label text-secondary mb-1" style={LBL}>Piso</label>
                <input className="form-control form-control-sm" value={padron.piso || ''} readOnly />
              </div>
              <div className="col-6 col-md-2">
                <label className="form-label text-secondary mb-1" style={LBL}>Metraje</label>
                <input className="form-control form-control-sm text-end" value={fmtNum(padron.metraje)} readOnly />
              </div>
              <div className="col-6 col-md-2">
                <label className="form-label text-secondary mb-1" style={LBL}>Pago Mensual</label>
                <input className="form-control form-control-sm text-end fw-semibold" value={fmtNum(padron.pagoMensual)} readOnly />
              </div>
              <div className="col-6 col-md-2">
                <label className="form-label text-secondary mb-1" style={LBL}>Moneda</label>
                <input
                  className={`form-control form-control-sm fw-semibold ${(padron.moneda ?? '').toUpperCase() === 'DOLARES' ? 'text-success' : 'text-primary'}`}
                  value={padron.moneda || ''}
                  readOnly
                />
              </div>
              <div className="col-6 col-md-1">
                <label className="form-label text-secondary mb-1" style={LBL}>Nro. Meses</label>
                <input className="form-control form-control-sm text-center" value={padron.numeroMeses ?? ''} readOnly />
              </div>
              <div className="col-6 col-md-2">
                <label className="form-label text-secondary mb-1" style={LBL}>Desde</label>
                <input className="form-control form-control-sm text-center" value={fmtDate(padron.fechaInicio)} readOnly />
              </div>
              <div className="col-6 col-md-2">
                <label className="form-label text-secondary mb-1" style={LBL}>Hasta</label>
                <input className="form-control form-control-sm text-center" value={fmtDate(padron.fechaFin)} readOnly />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Grid de líneas + botones ── */}
      {padron && (
        <div className="card shadow-sm">
          <div className="card-body p-3">
            {/* Alertas */}
            {exito && (
              <div className="alert alert-success py-2 px-3 mb-3 small d-flex align-items-center gap-2">
                <i className="bi bi-check-circle-fill" />{exito}
              </div>
            )}
            {errorGen && (
              <div className="alert alert-danger py-2 px-3 mb-3 small d-flex align-items-center gap-2">
                <i className="bi bi-exclamation-triangle-fill" />{errorGen}
              </div>
            )}

            {/* Botones de acción */}
            <div className="row g-2 mb-3 align-items-center border-bottom pb-3">
              <div className="col-12 col-md-auto">
                <button
                  className="btn btn-primary btn-sm fw-semibold d-flex align-items-center gap-2 px-4"
                  style={{ height: '36px', fontSize: '0.82rem' }}
                  onClick={handleGenerarDeuda}
                  disabled={generando || lineas.length === 0}
                >
                  {generando
                    ? <><span className="spinner-border spinner-border-sm" />Generando…</>
                    : <><i className="bi bi-gear-fill" />Generar Deuda</>}
                </button>
              </div>
              <div className="col-12 col-md-auto">
                <button
                  className="btn btn-outline-dark btn-sm fw-semibold d-flex align-items-center gap-2 px-3"
                  style={{ height: '36px', fontSize: '0.82rem' }}
                  onClick={() => setShowModal(true)}
                >
                  <i className="bi bi-plus-square" />Agregar Línea
                </button>
              </div>
              <div className="col-12 col-md-auto">
                <button
                  className="btn btn-outline-danger btn-sm fw-semibold d-flex align-items-center gap-2 px-3"
                  style={{ height: '36px', fontSize: '0.82rem' }}
                  onClick={handleDeleteLineas}
                  disabled={selectedIndexes.size === 0}
                >
                  <i className="bi bi-file-earmark-x" />Eliminar Línea
                </button>
              </div>
              <div className="col ms-auto text-end text-muted" style={{ fontSize: '0.75rem' }}>
                {lineas.length} línea(s)
              </div>
            </div>

            {/* Tabla */}
            <div className="table-responsive">
              <table
                className="table table-bordered table-sm mb-0 comprobantes-submodule-grid align-middle"
                style={{ fontSize: '0.78rem' }}
              >
                <thead className="table-light">
                  <tr>
                    <th style={{ width: 36, textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        className="form-check-input m-0"
                        onChange={handleToggleAll}
                        checked={lineas.length > 0 && selectedIndexes.size === lineas.length}
                      />
                    </th>
                    <th>Tienda</th>
                    <th>Fecha Venc.</th>
                    <th>Desde</th>
                    <th>Hasta</th>
                    <th className="text-end">Importe</th>
                    <th className="text-center">Mes</th>
                    <th className="text-center">Año</th>
                  </tr>
                </thead>
                <tbody>
                  {lineas.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-4 text-muted">
                        <i className="bi bi-inbox me-2" />
                        Agregue líneas de deuda para continuar.
                      </td>
                    </tr>
                  ) : lineas.map((item, idx) => (
                    <tr
                      key={idx}
                      className={selectedIndexes.has(idx) ? 'table-warning' : ''}
                    >
                      <td className="text-center">
                        <input
                          type="checkbox"
                          className="form-check-input m-0"
                          checked={selectedIndexes.has(idx)}
                          onChange={() => handleToggleSelect(idx)}
                        />
                      </td>
                      <td className="fw-semibold">{item.tienda}</td>
                      <td className="text-center">{fmtDate(item.fechaVencimiento)}</td>
                      <td className="text-center">{fmtDate(item.desde)}</td>
                      <td className="text-center">{fmtDate(item.hasta)}</td>
                      <td className="text-end">{fmtNum(item.importe)}</td>
                      <td className="text-center">{item.mes}</td>
                      <td className="text-center">{item.anno}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <ModalAgregarLineaDeuda
        show={showModal}
        onClose={() => setShowModal(false)}
        onAdd={handleAddLinea}
        tienda={padron?.puesto ?? ''}
        pagoMensual={padron?.pagoMensual ?? 0}
        moneda={padron?.moneda ?? 'SOLES'}
      />
    </>
  );
}

export default DeudaAlquilerView;
