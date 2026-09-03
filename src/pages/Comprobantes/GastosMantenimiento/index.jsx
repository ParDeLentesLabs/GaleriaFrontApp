import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import gastosMantenimientoService from '../../../api/services/gastosMantenimientoService';
import Spinner, { ButtonSpinner } from '../../../components/Spinner';
import QuickReportLink from '../../../components/QuickReportLink';
import ModalConfirmar from '../../../components/ModalConfirmar';

const MESES_NOMBRE = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                      'Julio','Agosto','Setiembre','Octubre','Noviembre','Diciembre'];

function padRecibo(n) { return String(n).padStart(8, '0'); }
function day28ISO(mes, anno) { return `${anno}-${String(mes).padStart(2,'0')}-28`; }

export default function GastosMantenimientoView() {
  const today = new Date();
  const mesActual  = today.getMonth() + 1;
  const annoActual = today.getFullYear();

  const [filtro,          setFiltro]          = useState('');
  const [rows,            setRows]            = useState([]);

  const rowsFiltrados = useMemo(() => {
    const q = filtro.trim().toLowerCase();
    return q
      ? rows.filter(r =>
          r.puesto?.toLowerCase().includes(q) ||
          r.nombre?.toLowerCase().includes(q) ||
          r.pisoNombre?.toLowerCase().includes(q)
        )
      : rows;
  }, [rows, filtro]);
  const [conceptos,       setConceptos]       = useState([]);
  const [cconcepto,       setCConcepto]       = useState('');
  const [concepto,        setConcepto]        = useState('');
  const [mes,             setMes]             = useState(mesActual);
  const [anno,            setAnno]            = useState(annoActual);
  const [fechaEmision,    setFechaEmision]    = useState(day28ISO(mesActual, annoActual));
  const [fechaVencimiento,setFechaVencimiento]= useState(today.toISOString().slice(0,10));
  const [lecturaHasta,    setLecturaHasta]    = useState(day28ISO(mesActual, annoActual));
  const [proximoRecibo,   setProximoRecibo]   = useState(1);
  const [monto,           setMonto]           = useState('0.00');
  const [calcTipo,        setCalcTipo]        = useState('monto');
  const [loading,         setLoading]         = useState(false);
  const [loadingMes,      setLoadingMes]      = useState(false);
  const [loadingGen,      setLoadingGen]      = useState(false);
  const [loadingBuscar,   setLoadingBuscar]   = useState(false);
  const [toast,           setToast]           = useState(null);
  const [selectedIdx,     setSelectedIdx]     = useState(null); // stores reg (unique per row)
  const [showConfirmGen,  setShowConfirmGen]  = useState(false);
  const tableRef = useRef(null);

  /* Carga inicial */
  useEffect(() => {
    setLoading(true);
    Promise.allSettled([
      gastosMantenimientoService.getPadron(),
      gastosMantenimientoService.getConceptos(),
      gastosMantenimientoService.getProximoRecibo(),
    ]).then(([padronR, concR, reciboR]) => {
      if (padronR.status === 'fulfilled') {
        setRows(padronR.value.map(p => ({ ...p, marcado: true, monto: 0 })));
      } else {
        showToast('danger', 'Error al cargar el padrón.');
      }
      if (concR.status === 'fulfilled' && concR.value.length > 0) {
        const normalized = concR.value.map(c => ({ cconcepto: c.cConcepto ?? c.cconcepto, concepto: c.concepto }));
        setConceptos(normalized);
        setCConcepto(normalized[0].cconcepto);
        setConcepto(normalized[0].concepto);
      }
      if (reciboR.status === 'fulfilled') {
        setProximoRecibo(reciboR.value.numero ?? 1);
      }
      // proximo-recibo fallo no es bloqueante — el usuario puede editar el N° INICIAL
    }).finally(() => setLoading(false));
  }, []);

  function showToast(type, msg) {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4500);
  }

  const handleConceptoChange = (e) => {
    const sel = conceptos.find(c => c.cconcepto === e.target.value);
    if (sel) { setCConcepto(sel.cconcepto); setConcepto(sel.concepto); }
  };

  const handleMesChange = (e) => {
    const m = Number(e.target.value);
    setMes(m);
    setFechaEmision(day28ISO(m, anno));
    setLecturaHasta(day28ISO(m, anno));
  };

  const toggleMarca = useCallback((reg) => {
    setRows(prev => prev.map(r => r.reg === reg ? { ...r, marcado: !r.marcado } : r));
  }, []);

  const handleTableKeyDown = (e) => {
    if (!rowsFiltrados.length) return;
    const curIdx = selectedIdx !== null ? rowsFiltrados.findIndex(r => r.reg === selectedIdx) : -1;
    if (e.code === 'Space' && selectedIdx !== null) {
      e.preventDefault();
      toggleMarca(selectedIdx);
    }
    if (e.code === 'ArrowDown') {
      e.preventDefault();
      const next = rowsFiltrados[Math.min(curIdx + 1, rowsFiltrados.length - 1)];
      if (next) setSelectedIdx(next.reg);
    }
    if (e.code === 'ArrowUp') {
      e.preventDefault();
      const prev = rowsFiltrados[Math.max(curIdx - 1, 0)];
      if (prev) setSelectedIdx(prev.reg);
    }
  };

  const handleCalcular = () => {
    const xmonto = parseFloat(monto) || 0;
    setRows(prev => prev.map(r => {
      if (!r.marcado) return r;
      return { ...r, monto: calcTipo === 'monto' ? xmonto : Math.ceil(xmonto * r.metraje) };
    }));
  };

  const handleMesAnterior = async () => {
    if (!concepto) { showToast('danger', 'Seleccione un concepto primero.'); return; }
    const mesPrev  = mes === 1 ? 12 : mes - 1;
    const annoPrev = mes === 1 ? anno - 1 : anno;
    setLoadingMes(true);
    try {
      const montos = await gastosMantenimientoService.getMesAnterior(mesPrev, annoPrev, cconcepto);
      setRows(prev => prev.map(r => ({
        ...r, monto: montos[r.puesto] !== undefined ? Number(montos[r.puesto]) : r.monto,
      })));
      showToast('success', `Montos de ${MESES_NOMBRE[mesPrev-1]} ${annoPrev} cargados.`);
    } catch (e) { showToast('danger', e?.response?.data?.message ?? e?.message ?? 'Error al cargar datos del mes anterior.'); }
    finally  { setLoadingMes(false); }
  };

  const handleBuscar = async () => {
    if (!concepto) { showToast('danger', 'Seleccione un concepto primero.'); return; }
    setLoadingBuscar(true);
    try {
      const [padron, montos] = await Promise.all([
        gastosMantenimientoService.getPadron(),
        gastosMantenimientoService.getMesAnterior(mes, anno, cconcepto).catch(() => ({})),
      ]);
      setRows(padron.map(p => ({
        ...p,
        marcado: true,
        monto: montos[p.puesto] !== undefined ? Number(montos[p.puesto]) : 0,
      })));
      showToast('success', `Padrón actualizado para ${MESES_NOMBRE[mes-1]} ${anno}.`);
    } catch (e) { showToast('danger', e?.response?.data?.message ?? e?.message ?? 'Error al buscar datos.'); }
    finally  { setLoadingBuscar(false); }
  };

  const handleGenerarDeuda = async () => {
    // Si hay monto ingresado pero no se calculó aún, aplicarlo automáticamente
    let rowsActuales = rows;
    const montoVal = parseFloat(monto) || 0;
    const sinMonto = rows.some(r => r.marcado && r.monto === 0);
    if (sinMonto && montoVal > 0) {
      const calculadas = rows.map(r => {
        if (!r.marcado) return r;
        return { ...r, monto: calcTipo === 'monto' ? montoVal : Math.ceil(montoVal * r.metraje) };
      });
      setRows(calculadas);
      rowsActuales = calculadas;
    }
    const lineas = rowsActuales
      .filter(r => r.marcado && r.monto > 0)
      .map(r => ({ puesto: r.puesto, reg: r.reg, piso: r.pisoNombre, monto: r.monto }));
    if (lineas.length === 0) {
      showToast('danger', 'Ninguna fila tiene monto asignado. Ingrese un monto en el campo MONTO o use «Cargar Mes Anterior».');
      return;
    }
    if (!concepto) { showToast('danger', 'Seleccione un concepto.'); return; }
    setLoadingGen(true);
    try {
      const result = await gastosMantenimientoService.generar({
        cconcepto, concepto, mes, anno,
        fechaEmision:     fechaEmision     + 'T00:00:00',
        fechaVencimiento: fechaVencimiento + 'T00:00:00',
        lecturaHasta:     lecturaHasta     + 'T00:00:00',
        numeroInicial:    proximoRecibo,
        lineas,
      });
      showToast('success', result.message);
      const rec = await gastosMantenimientoService.getProximoRecibo();
      setProximoRecibo(rec.numero ?? 1);
      setRows(prev => prev.map(r => ({ ...r, marcado: false, monto: 0 })));
    } catch (err) {
      showToast('danger', err?.response?.data?.message ?? err?.message ?? 'Error al generar deuda.');
    } finally { setLoadingGen(false); }
  };

  if (loading) return <div className="p-4"><Spinner /></div>;

  const marcados   = rows.filter(r => r.marcado).length;
  const totalMonto = rows.filter(r => r.marcado).reduce((s, r) => s + r.monto, 0);
  const listos     = rows.filter(r => r.marcado && r.monto > 0).length;

  return (
    <div className="container-fluid px-0">
      {/* Toast */}
      {toast && (
        <div className={`alert alert-${toast.type} alert-dismissible position-fixed top-0 end-0 m-3`}
             style={{ zIndex: 9999, minWidth: 300 }}>
          {toast.msg}
          <button type="button" className="btn-close" onClick={() => setToast(null)} />
        </div>
      )}

      {/* Guía de uso rápido */}
      <div className="alert alert-primary border-0 py-2 px-3 mb-3 d-flex flex-wrap align-items-center gap-3" style={{ fontSize: '0.82rem' }}>
        <span className="fw-semibold text-primary"><i className="bi bi-lightbulb-fill me-1" />Flujo rápido:</span>
        <span><span className="badge bg-primary me-1">1</span>Selecciona concepto y tipo de cálculo</span>
        <i className="bi bi-chevron-right text-muted" />
        <span><span className="badge bg-primary me-1">2</span>Ingresa el monto y presiona <strong>Calcular</strong></span>
        <i className="bi bi-chevron-right text-muted" />
        <span><span className="badge bg-primary me-1">3</span>Revisa las filas marcadas</span>
        <i className="bi bi-chevron-right text-muted" />
        <span><span className="badge bg-success me-1">4</span>Presiona <strong>Generar Deuda</strong></span>
        <span className="ms-auto text-muted" style={{ fontSize: '0.75rem' }}>
          <i className="bi bi-keyboard me-1" />En la tabla: <kbd>Espacio</kbd> para marcar/desmarcar · <kbd>↑</kbd><kbd>↓</kbd> para navegar
        </span>
      </div>

      {/* Controles: concepto/monto (izq) + fechas/recibo (der) */}
      <div className="row g-3 mb-3">
        <div className="col-12 col-lg-7">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-3">
              <div className="row g-2 align-items-center mb-2">
                <div className="col-auto">
                  <div className="form-check mb-1">
                    <input className="form-check-input" type="radio" name="calcTipo" id="rPorMonto"
                           checked={calcTipo === 'monto'} onChange={() => setCalcTipo('monto')} />
                    <label className="form-check-label small fw-semibold" htmlFor="rPorMonto">
                      Por Monto
                    </label>
                  </div>
                  <div className="form-check">
                    <input className="form-check-input" type="radio" name="calcTipo" id="rPorMetro"
                           checked={calcTipo === 'metro'} onChange={() => setCalcTipo('metro')} />
                    <label className="form-check-label small fw-semibold" htmlFor="rPorMetro">
                      Por Metro²
                    </label>
                  </div>
                  <div className="text-muted mt-1" style={{ fontSize: '0.70rem', maxWidth: 120 }}>
                    {calcTipo === 'monto'
                      ? 'Mismo monto para todas las tiendas marcadas'
                      : 'El monto es el costo por m² — se multiplica por el metraje de cada tienda'}
                  </div>
                </div>
                <div className="col">
                  <label className="form-label small fw-semibold text-secondary mb-1">CONCEPTO:</label>
                  <div className="d-flex gap-2">
                    <select className="form-select form-select-sm" style={{ fontSize: '0.82rem' }}
                            value={cconcepto} onChange={handleConceptoChange}>
                      {conceptos.map(c => (
                        <option key={`${c.cconcepto}-${c.concepto}`} value={c.cconcepto}>{c.concepto}</option>
                      ))}
                    </select>
                    <input type="text" className="form-control form-control-sm text-muted text-center"
                           style={{ width: 80, fontSize: '0.78rem' }} value={cconcepto} readOnly />
                  </div>
                </div>
              </div>
              <div className="row g-2 align-items-center">
                <div className="col-auto">
                  <label className="form-label small fw-semibold text-secondary mb-0">MONTO:</label>
                </div>
                <div className="col-auto">
                  <input type="number" step="0.01" className="form-control form-control-sm text-end"
                         style={{ width: 110, fontSize: '0.85rem' }}
                         value={monto} onChange={e => setMonto(e.target.value)} />
                </div>
                <div className="col-auto">
                  <button className="btn btn-secondary btn-sm px-3" style={{ fontSize: '0.82rem' }}
                          onClick={handleCalcular}>Calcular</button>
                </div>
                <div className="col text-end">
                  <span className="badge bg-light text-dark border me-1">{marcados} marcados</span>
                  <span className="badge bg-primary">S/ {totalMonto.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-3">
              <div className="row g-2">
                <div className="col-7">
                  <label className="form-label small fw-semibold text-secondary mb-1">MES:</label>
                  <select className="form-select form-select-sm" style={{ fontSize: '0.82rem' }}
                          value={mes} onChange={handleMesChange}>
                    {MESES_NOMBRE.map((m, i) => <option key={i} value={i+1}>{m}</option>)}
                  </select>
                </div>
                <div className="col-5">
                  <label className="form-label small fw-semibold text-secondary mb-1">AÑO:</label>
                  <input type="number" className="form-control form-control-sm text-center"
                         style={{ fontSize: '0.82rem' }}
                         value={anno} onChange={e => setAnno(Number(e.target.value))} />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold text-secondary mb-1">Fecha de Venc.:</label>
                  <input type="date" className="form-control form-control-sm" style={{ fontSize: '0.82rem' }}
                         value={fechaVencimiento} onChange={e => setFechaVencimiento(e.target.value)} />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold text-secondary mb-1">Fecha de Emisión:</label>
                  <input type="date" className="form-control form-control-sm" style={{ fontSize: '0.82rem' }}
                         value={fechaEmision} onChange={e => setFechaEmision(e.target.value)} />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold text-secondary mb-1">Lectura Hasta:</label>
                  <input type="date" className="form-control form-control-sm" style={{ fontSize: '0.82rem' }}
                         value={lecturaHasta} onChange={e => setLecturaHasta(e.target.value)} />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold text-secondary mb-1">
                    N° INICIAL
                    <span
                      className="ms-1 text-muted"
                      title="Número de recibo con el que comenzará la numeración al generar la deuda. Se asigna automáticamente y no necesita cambios normalmente."
                      style={{ cursor: 'help' }}
                    >
                      <i className="bi bi-question-circle" style={{ fontSize: '0.75rem' }} />
                    </span>
                  </label>
                  <input type="text" className="form-control form-control-sm text-center fw-bold"
                         style={{ fontSize: '0.82rem', background: '#fff9c4' }}
                         value={padRecibo(proximoRecibo)} readOnly />
                </div>
                <div className="col-12 mt-1">
                  <button className="btn btn-success btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
                          style={{ fontSize: '0.82rem', height: 34 }}
                          onClick={handleBuscar} disabled={loadingBuscar}
                          title="Recarga la tabla de tiendas con los montos ya cobrados en el mes seleccionado. Úsalo si cambiaste el mes/año o quieres ver qué tiendas ya tienen deuda generada.">
                    {loadingBuscar
                      ? <ButtonSpinner />
                      : <i className="bi bi-search" />}
                    Buscar / Actualizar Grilla
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Botones */}
      <div className="d-flex flex-wrap gap-2 mb-3">
        <button className={`btn btn-sm d-flex align-items-center gap-2 ${listos > 0 ? 'btn-primary' : 'btn-outline-primary'}`}
                style={{ fontSize: '0.82rem', height: 38 }}
                onClick={() => setShowConfirmGen(true)} disabled={loadingGen}>
          {loadingGen ? <ButtonSpinner /> : <i className="bi bi-gear-fill fs-6" />}
          Generar Deuda
          {listos > 0
            ? <span className="badge bg-white text-primary ms-1">{listos}</span>
            : <span className="badge bg-secondary ms-1">0</span>}
        </button>
        <button className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2"
                style={{ fontSize: '0.82rem', height: 38 }} onClick={() => setRows(prev => prev.map(r => ({ ...r, marcado: false })))}>
          <i className="bi bi-square fs-6" />Desmarcar Todo
        </button>
        <button className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2"
                style={{ fontSize: '0.82rem', height: 38 }} onClick={() => setRows(prev => prev.map(r => ({ ...r, marcado: true })))}>
          <i className="bi bi-check2-square fs-6" />Marcar Todo
        </button>
        <button className="btn btn-outline-info btn-sm d-flex align-items-center gap-2"
                style={{ fontSize: '0.82rem', height: 38 }}
                onClick={handleMesAnterior} disabled={loadingMes}
                title="Copia los montos de mantenimiento del mes anterior para usarlos como base en el mes actual. Útil cuando los montos no cambian mes a mes.">
          {loadingMes ? <ButtonSpinner /> : <i className="bi bi-cloud-arrow-down fs-6" />}
          Cargar Mes Anterior
        </button>
        <QuickReportLink
          to="/reportes/deudas-mantenimiento"
          label="Ver deudas mantenimiento"
          icon="bi-journal-text"
        />
      </div>

      {/* Aviso cuando hay marcados pero sin monto */}
      {marcados > 0 && listos === 0 && (
        <div className="alert alert-warning py-2 px-3 mb-2 d-flex align-items-center gap-2" style={{ fontSize: '0.82rem' }}>
          <i className="bi bi-exclamation-triangle-fill" />
          <span>
            Hay <strong>{marcados}</strong> fila(s) marcada(s) pero sin monto.
            Ingrese un valor en <strong>MONTO</strong> y presione <strong>Calcular</strong>, o use <strong>Cargar Mes Anterior</strong>.
          </span>
        </div>
      )}

      {/* Filtro */}
      <div className="mb-2 d-flex align-items-center gap-2">
        <div className="input-group input-group-sm" style={{ maxWidth: 320 }}>
          <span className="input-group-text bg-white"><i className="bi bi-search text-secondary" /></span>
          <input
            type="text"
            className="form-control"
            placeholder="Filtrar por tienda, nombre o piso…"
            value={filtro}
            onChange={e => setFiltro(e.target.value)}
            style={{ fontSize: '0.82rem' }}
          />
          {filtro && (
            <button className="btn btn-outline-secondary" type="button" onClick={() => setFiltro('')}>
              <i className="bi bi-x" />
            </button>
          )}
        </div>
        {filtro && (
          <span className="text-muted small">{rowsFiltrados.length} de {rows.length} tiendas</span>
        )}
      </div>

      {/* Tabla */}
      <div className="table-responsive bg-white rounded shadow-sm border"
           style={{ maxHeight: '55vh', overflowY: 'auto' }}
           tabIndex={0} ref={tableRef} onKeyDown={handleTableKeyDown}>
        <table className="table table-bordered table-hover table-sm align-middle mb-0"
               style={{ fontSize: '0.82rem' }}>
          <thead className="table-dark text-center sticky-top">
            <tr>
              <th style={{ width: 70 }}>Tienda</th>
              <th style={{ width: 130 }}>Piso</th>
              <th>Nombre</th>
              <th style={{ width: 80 }}>Metraje</th>
              <th style={{ width: 90 }}>Monto S/.</th>
              <th style={{ width: 60 }}>Marca</th>
              <th style={{ width: 90 }}>Obs.</th>
            </tr>
          </thead>
          <tbody>
            {rowsFiltrados.length === 0 ? (
              <tr><td colSpan={7} className="text-center text-secondary py-3">
                {rows.length === 0 ? 'No hay registros disponibles.' : 'Sin resultados para el filtro.'}
              </td></tr>
            ) : rowsFiltrados.map((row) => (
              <tr key={row.reg}
                  onClick={() => setSelectedIdx(row.reg)}
                  onDoubleClick={() => toggleMarca(row.reg)}
                  style={{
                    cursor: 'pointer',
                    background: row.reg === selectedIdx ? '#cfe2ff' : (row.marcado ? '#fff' : '#f8f9fa'),
                  }}>
                <td className="text-center fw-medium">{row.puesto}</td>
                <td>{row.pisoNombre}</td>
                <td>{row.nombre}</td>
                <td className="text-end">{Number(row.metraje).toFixed(2)}</td>
                <td className="p-0" style={{ minWidth: 90 }}>
                  <input
                    type="number" step="0.01" min="0"
                    className="form-control form-control-sm text-end border-0 fw-semibold text-primary h-100"
                    style={{ fontSize: '0.82rem', background: 'transparent', width: '100%' }}
                    value={row.monto === 0 ? '' : row.monto}
                    placeholder="0.00"
                    onChange={e => {
                      const val = parseFloat(e.target.value) || 0;
                      setRows(prev => prev.map(r => r.reg === row.reg ? { ...r, monto: val } : r));
                    }}
                    onClick={e => e.stopPropagation()}
                  />
                </td>
                <td className="text-center" style={{ fontSize: '1rem' }}>
                  {row.marcado ? <i className="bi bi-check-lg text-success" /> : ''}
                </td>
                <td className="text-muted small">{row.libre || ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-2 text-muted mb-0" style={{ fontSize: '0.75rem' }}>
        <i className="bi bi-info-circle me-1" />
        Clic para seleccionar · <kbd>Espacio</kbd> marca/desmarca · <kbd>↑↓</kbd> navegar · Doble clic marca/desmarca
      </p>

      <ModalConfirmar
        show={showConfirmGen}
        titulo="Generar Deuda de Mantenimiento"
        confirmLabel="Generar"
        onConfirm={() => { setShowConfirmGen(false); handleGenerarDeuda(); }}
        onCancel={() => setShowConfirmGen(false)}
        disabled={loadingGen}
      >
        <p className="mb-2">
          ¿Confirmar generación de deuda para <strong>{listos}</strong> tienda(s)?
        </p>
        <ul className="mb-0 ps-3 small text-muted">
          <li>Concepto: <strong>{concepto}</strong></li>
          <li>Período: <strong>{MESES_NOMBRE[mes-1]} {anno}</strong></li>
          <li>Total S/: <strong>{totalMonto.toFixed(2)}</strong></li>
        </ul>
      </ModalConfirmar>
    </div>
  );
}
