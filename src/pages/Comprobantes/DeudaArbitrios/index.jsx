import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import './DeudaArbitrios.css';
import gastosMantenimientoService from '../../../api/services/gastosMantenimientoService';
import deudasService from '../../../api/services/deudasService';
import { SectionSpinner, ButtonSpinner } from '../../../components/Spinner';
import QuickReportLink from '../../../components/QuickReportLink';

const MESES = ['01','02','03','04','05','06','07','08','09','10','11','12'];
const MES_NOMBRE = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                    'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

function hoy() { return new Date().toISOString().slice(0, 10); }
function mesActual() { return (new Date().getMonth() + 1).toString().padStart(2, '0'); }
function anioActual() { return new Date().getFullYear(); }
function fmt2(n) { return Number(n ?? 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

export default function DeudaArbitriosView({ onBack }) {
  const [padron,      setPadron]      = useState([]);
  const [cargando,    setCargando]    = useState(true);
  const [grabando,    setGrabando]    = useState(false);
  const [resultado,   setResultado]   = useState(null);
  const [omitidas,    setOmitidas]    = useState(0);
  const [error,       setError]       = useState('');

  const [marcas,      setMarcas]      = useState({});
  const [mes,         setMes]         = useState(mesActual());
  const [anno,        setAnno]        = useState(anioActual());
  const [montoTotal,  setMontoTotal]  = useState('');
  const [fechaEm,     setFechaEm]     = useState(hoy());
  const [fechaVen,    setFechaVen]    = useState(hoy());
  const [numInicial,  setNumInicial]  = useState(1);
  const [busqueda,    setBusqueda]    = useState('');

  const fechaEmRef  = useRef(null);
  const fechaVenRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await gastosMantenimientoService.getPadron();
        setPadron(data);
        const init = {};
        data.forEach(t => { init[t.puesto] = true; });
        setMarcas(init);
      } catch (e) {
        setError(e?.response?.data?.message ?? e?.message ?? 'No se pudo cargar el padrón de tiendas.');
      } finally {
        setCargando(false);
      }
      // Próximo recibo es opcional — un fallo no bloquea el módulo
      try {
        const res = await gastosMantenimientoService.getProximoRecibo();
        setNumInicial(res?.numero ?? 1);
      } catch {
        // usa el default (1)
      }
    })();
  }, []);

  const totalMetraje = useMemo(
    () => padron.reduce((s, t) => s + (t.metraje ?? 0), 0),
    [padron]
  );

  const costoPorMetro = useMemo(() => {
    const mt = parseFloat(montoTotal) || 0;
    return totalMetraje > 0 ? mt / totalMetraje : 0;
  }, [montoTotal, totalMetraje]);

  function getArbitrio(tienda) {
    const mt = parseFloat(montoTotal) || 0;
    if (totalMetraje <= 0 || mt <= 0) return 0;
    return Math.round(((tienda.metraje ?? 0) / totalMetraje) * mt * 100) / 100;
  }

  function toggleMarca(puesto) {
    setMarcas(prev => ({ ...prev, [puesto]: !prev[puesto] }));
  }

  function marcarTodo(val) {
    const next = {};
    padron.forEach(t => { next[t.puesto] = val; });
    setMarcas(next);
  }

  async function handleGenerar() {
    const marcados = padron.filter(t => marcas[t.puesto]);
    if (marcados.length === 0) return setError('Marque al menos una tienda.');
    if (!montoTotal || parseFloat(montoTotal) <= 0) return setError('Ingrese un monto total válido.');

    // Filter out tiendas that would generate S/0 (metraje=0) — backend rejects Monto ≤ 0.01
    const conMonto = marcados.filter(t => getArbitrio(t) > 0);
    const sinMonto = marcados.length - conMonto.length;
    if (conMonto.length === 0) return setError('Ninguna tienda marcada tiene metraje. Configure los metrajes en el Padrón.');

    setError('');
    setResultado(null);
    setOmitidas(sinMonto);
    setGrabando(true);
    try {
      const dto = {
        mes:              parseInt(mes, 10),
        anno:             parseInt(anno, 10),
        fechaEmision:     fechaEm,
        fechaVencimiento: fechaVen,
        numeroInicial:    numInicial,
        lineas:           conMonto.map(t => ({
          puesto: (t.puesto ?? '').substring(0, 10),
          reg:    t.reg ?? 0,
          piso:   t.pisoNombre ?? null,
          monto:  getArbitrio(t),
        })),
      };
      const res = await deudasService.generarArbitrios(dto);
      setResultado(res);
    } catch (e) {
      setError(e?.response?.data?.message ?? 'Error al generar los arbitrios.');
    } finally {
      setGrabando(false);
    }
  }

  const padronFiltrado = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return padron;
    return padron.filter(t =>
      t.puesto?.toLowerCase().includes(q) ||
      t.nombre?.toLowerCase().includes(q) ||
      t.pisoNombre?.toLowerCase().includes(q)
    );
  }, [padron, busqueda]);

  const marcadosCount  = padron.filter(t => marcas[t.puesto]).length;
  const totalArbitrio  = padron.filter(t => marcas[t.puesto]).reduce((s, t) => s + getArbitrio(t), 0);

  if (cargando) {
    return (
      <div className="card shadow-sm">
        <div className="card-body">
          <SectionSpinner message="Cargando padrón…" />
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid px-0">
      {resultado && (
        <div className="alert alert-success d-flex align-items-center gap-2 mb-3">
          <i className="bi bi-check-circle-fill" />
          <span>
            Se generaron <strong>{resultado.insertadas}</strong> arbitrio(s) correctamente.
            {omitidas > 0 && <> <span className="text-warning fw-semibold">({omitidas} tienda(s) sin metraje omitidas)</span></>}
          </span>
          <button className="btn-close ms-auto" onClick={() => setResultado(null)} />
        </div>
      )}
      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2 mb-3">
          <i className="bi bi-exclamation-circle-fill" />
          <span>{error}</span>
          <button className="btn-close ms-auto" onClick={() => setError('')} />
        </div>
      )}

      {/* Toolbar */}
      <div className="card shadow-sm mb-3 border-0">
        <div className="card-body p-3">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-2">
              <button className="btn btn-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-medium"
                onClick={handleGenerar} disabled={grabando}>
                {grabando
                  ? <><ButtonSpinner />Generando…</>
                  : <><i className="bi bi-gear-fill me-2" />Generar Deuda</>
                }
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium"
                onClick={() => marcarTodo(false)}>
                <i className="bi bi-square me-2" />Desmarcar Todo
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium"
                onClick={() => marcarTodo(true)}>
                <i className="bi bi-check2-square me-2" />Marcar Todo
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-secondary btn-sm w-100 d-flex align-items-center justify-content-center fw-medium"
                onClick={onBack}>
                <i className="bi bi-door-open me-2" />Salir
              </button>
            </div>
            <div className="col-12 col-md-2">
              <QuickReportLink
                to="/reportes/detalle-gastos"
                label="Ver detalle gastos"
                icon="bi-journal-text"
                className="w-100 justify-content-center"
              />
            </div>
            <div className="col-12 col-md-3">
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-white"><i className="bi bi-search text-secondary" /></span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Tienda, nombre, piso…"
                  value={busqueda}
                  onChange={e => setBusqueda(e.target.value)}
                />
                {busqueda && (
                  <button className="btn btn-outline-secondary" type="button" onClick={() => setBusqueda('')}>
                    <i className="bi bi-x" />
                  </button>
                )}
              </div>
            </div>
            <div className="col-md-1 text-end text-muted small">
              <span className="d-block">{marcadosCount} marcado(s)</span>
              <strong>S/ {fmt2(totalArbitrio)}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card shadow-sm mb-3 border-0">
        <div className="card-body p-3">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary small fw-semibold mb-1">Mes</label>
              <select className="form-select form-select-sm" value={mes}
                onChange={e => setMes(e.target.value)}>
                {MESES.map((m, i) => (
                  <option key={m} value={m}>{MES_NOMBRE[i]}</option>
                ))}
              </select>
            </div>
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary small fw-semibold mb-1">Año</label>
              <input type="number" className="form-control form-control-sm text-center"
                value={anno} onChange={e => setAnno(e.target.value)}
                min={2000} max={2100} />
            </div>
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary small fw-semibold mb-1">Fecha Venc.</label>
              <div className="input-group input-group-sm">
                <input type="date" className="form-control custom-date-input"
                  value={fechaVen} onChange={e => setFechaVen(e.target.value)} ref={fechaVenRef} />
                <button className="btn btn-outline-secondary bg-white" type="button"
                  onClick={() => fechaVenRef.current?.showPicker()}>
                  <i className="bi bi-calendar3 text-primary" />
                </button>
              </div>
            </div>
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary small fw-semibold mb-1">Fecha Emisión</label>
              <div className="input-group input-group-sm">
                <input type="date" className="form-control custom-date-input"
                  value={fechaEm} onChange={e => setFechaEm(e.target.value)} ref={fechaEmRef} />
                <button className="btn btn-outline-secondary bg-white" type="button"
                  onClick={() => fechaEmRef.current?.showPicker()}>
                  <i className="bi bi-calendar3 text-primary" />
                </button>
              </div>
            </div>
            <div className="col-12 col-md-3">
              <div className="d-flex gap-2">
                <div className="w-50">
                  <label className="form-label text-secondary small fw-semibold mb-1">Monto Total S/.</label>
                  <input type="number" step="0.01" min="0.01"
                    className="form-control form-control-sm text-end"
                    value={montoTotal} onChange={e => setMontoTotal(e.target.value)}
                    placeholder="0.00" />
                </div>
                <div className="w-50">
                  <label className="form-label text-secondary small fw-semibold mb-1">Costo x Metro</label>
                  <input type="text" className="form-control form-control-sm text-end bg-light"
                    value={fmt2(costoPorMetro)} readOnly />
                </div>
              </div>
            </div>
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary small fw-semibold mb-1">N° Inicial</label>
              <input type="number" min="1"
                className="form-control form-control-sm text-center"
                value={numInicial} onChange={e => setNumInicial(parseInt(e.target.value) || 1)} />
            </div>
          </div>
        </div>
      </div>

      {/* Guía de uso */}
      <div className="alert alert-info border-0 py-2 px-3 mb-3 d-flex flex-wrap gap-3 align-items-start" style={{ fontSize: '0.82rem' }}>
        <div>
          <i className="bi bi-info-circle-fill text-info me-1" />
          <strong>Cómo funciona:</strong> Ingresa el <strong>Monto Total</strong> de arbitrios a distribuir.
          Cada tienda recibirá un monto proporcional a su metraje: <em>Arbitrio = (Metraje tienda ÷ Metraje total) × Monto total</em>.
        </div>
        <div>
          <i className="bi bi-mouse2 me-1" />
          Haz clic en una fila para marcarla/desmarcarla. Las tiendas desmarcadas <strong>no</strong> recibirán deuda al generar.
        </div>
      </div>

      {/* Table */}
      <div className="table-responsive bg-white rounded shadow-sm border border-light">
        <table className="table table-bordered table-hover table-sm align-middle mb-0" style={{ fontSize: '0.85rem' }}>
          <thead className="table-light text-center">
            <tr>
              <th style={{ width: 40 }}>#</th>
              <th>Tienda</th>
              <th>Piso</th>
              <th>Nombre</th>
              <th className="text-end">Metraje</th>
              <th className="text-end">Arbitrio S/.</th>
              <th>Situación</th>
            </tr>
          </thead>
          <tbody>
            {padronFiltrado.length === 0 ? (
              <tr><td colSpan={7} className="text-center text-muted py-4">
                <i className="bi bi-search me-2" />
                {busqueda ? `Sin resultados para "${busqueda}"` : 'No hay tiendas activas.'}
              </td></tr>
            ) : padronFiltrado.map((item, idx) => (
              <tr key={`${item.puesto}-${idx}`}
                className={marcas[item.puesto] ? '' : 'table-secondary text-muted'}
                style={{ cursor: 'pointer' }}
                onClick={() => toggleMarca(item.puesto)}
              >
                <td className="text-center">
                  <input type="checkbox" className="form-check-input"
                    checked={!!marcas[item.puesto]}
                    onChange={() => toggleMarca(item.puesto)}
                    onClick={e => e.stopPropagation()}
                  />
                </td>
                <td className="text-center fw-semibold">{item.puesto}</td>
                <td className="text-center">{item.pisoNombre}</td>
                <td>{item.nombre}</td>
                <td className="text-end">{fmt2(item.metraje)}</td>
                <td className="text-end fw-medium text-primary">
                  {marcas[item.puesto] ? fmt2(getArbitrio(item)) : '—'}
                </td>
                <td className="text-center">
                  <span className={`badge ${item.situacion === 'ACTUAL' ? 'bg-success' : 'bg-secondary'}`}
                    style={{ fontSize: '0.72rem' }}>
                    {item.situacion}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="table-secondary fw-bold" style={{ borderTop: '2px solid #dee2e6' }}>
            <tr>
              <td colSpan={4} className="text-end pe-3">TOTALES:</td>
              <td className="text-end">{fmt2(totalMetraje)}</td>
              <td className="text-end text-primary">{fmt2(totalArbitrio)}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>

      {padron.length === 0 && (
        <div className="text-center text-muted py-4">
          <i className="bi bi-inbox display-6 d-block mb-2" />
          No hay tiendas activas con situación ACTUAL.
        </div>
      )}
    </div>
  );
}
