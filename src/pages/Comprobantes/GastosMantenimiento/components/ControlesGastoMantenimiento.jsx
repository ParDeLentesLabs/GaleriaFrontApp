import React from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import { MESES_NOMBRE, padRecibo } from '../hooks/useGastosMantenimiento';

/**
 * Cabecera de la pantalla: a la izquierda qué se cobra (concepto e importe),
 * a la derecha de qué período y con qué fechas, como en el sistema anterior.
 */
export default function ControlesGastoMantenimiento({
  conceptos, cconcepto, concepto, cambiarConcepto,
  calcTipo, setCalcTipo, monto, setMonto, aplicarMonto,
  mes, anno, cambiarMes, cambiarAnno,
  fechaEmision, setFechaEmision,
  fechaVencimiento, setFechaVencimiento,
  lecturaHasta, setLecturaHasta,
  proximoRecibo, refrescar, loadingGrilla,
  marcadas, totalListas,
}) {
  // Hay dos conceptos llamados «MANTENIMIENTO» con códigos distintos y el cargo duplicado
  // solo se detecta por código: el código va en la etiqueta para poder distinguirlos.
  const etiquetaConcepto = (c) => `${c.concepto} · ${c.cconcepto}`;

  return (
    <div className="row g-3 mb-3">
      {/* ── Qué se cobra ── */}
      <div className="col-12 col-xl-7">
        <div className="card border-0 shadow-sm h-100">
          <div className="card-body p-3">
            <div className="row g-3 align-items-end">
              <div className="col-12 col-sm-7">
                <label className="form-label small fw-semibold text-secondary mb-1" htmlFor="gmConcepto">
                  CONCEPTO
                </label>
                <select
                  id="gmConcepto"
                  className="form-select form-select-sm"
                  style={{ fontSize: '0.82rem' }}
                  value={cconcepto}
                  onChange={e => cambiarConcepto(e.target.value)}
                >
                  {conceptos.map(c => (
                    <option key={`${c.cconcepto}-${c.concepto}`} value={c.cconcepto}>
                      {etiquetaConcepto(c)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12 col-sm-5">
                <label className="form-label small fw-semibold text-secondary mb-1">CÁLCULO</label>
                <div className="btn-group w-100" role="group" aria-label="Tipo de cálculo">
                  <input type="radio" className="btn-check" name="gmCalc" id="gmPorMonto"
                         checked={calcTipo === 'monto'} onChange={() => setCalcTipo('monto')} />
                  <label className="btn btn-outline-secondary btn-sm" htmlFor="gmPorMonto"
                         style={{ fontSize: '0.78rem' }}>
                    Por monto
                  </label>
                  <input type="radio" className="btn-check" name="gmCalc" id="gmPorMetro"
                         checked={calcTipo === 'metro'} onChange={() => setCalcTipo('metro')} />
                  <label className="btn btn-outline-secondary btn-sm" htmlFor="gmPorMetro"
                         style={{ fontSize: '0.78rem' }}>
                    Por m²
                  </label>
                </div>
              </div>

              <div className="col-12 col-sm-auto">
                <label className="form-label small fw-semibold text-secondary mb-1" htmlFor="gmMonto">
                  {calcTipo === 'monto' ? 'IMPORTE POR TIENDA' : 'PRECIO POR m²'}
                </label>
                <div className="input-group input-group-sm" style={{ maxWidth: 210 }}>
                  <span className="input-group-text">S/</span>
                  <input
                    id="gmMonto"
                    type="number" step="0.01" min="0"
                    className="form-control text-end"
                    style={{ fontSize: '0.85rem' }}
                    value={monto}
                    placeholder="0.00"
                    onChange={e => setMonto(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') aplicarMonto(); }}
                  />
                  <button className="btn btn-secondary" type="button" onClick={aplicarMonto}
                          style={{ fontSize: '0.8rem' }}>
                    Aplicar
                  </button>
                </div>
              </div>

              <div className="col">
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                  {calcTipo === 'monto'
                    ? 'Se copia el mismo importe a todas las tiendas marcadas pendientes.'
                    : 'Se multiplica por el metraje de cada tienda y se redondea hacia arriba.'}
                </div>
              </div>

              <div className="col-12 col-sm-auto text-sm-end">
                <div className="d-flex flex-wrap gap-1 justify-content-sm-end">
                  <span className="badge bg-light text-dark border">{marcadas} listas para generar</span>
                  <span className="badge bg-primary">S/ {totalListas.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── De qué período ── */}
      <div className="col-12 col-xl-5">
        <div className="card border-0 shadow-sm h-100">
          <div className="card-body p-3">
            <div className="row g-2">
              <div className="col-7">
                <label className="form-label small fw-semibold text-secondary mb-1" htmlFor="gmMes">MES</label>
                <select id="gmMes" className="form-select form-select-sm" style={{ fontSize: '0.82rem' }}
                        value={mes} onChange={e => cambiarMes(Number(e.target.value))}>
                  {MESES_NOMBRE.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                </select>
              </div>
              <div className="col-5">
                <label className="form-label small fw-semibold text-secondary mb-1" htmlFor="gmAnno">AÑO</label>
                <input id="gmAnno" type="number" className="form-control form-control-sm text-center"
                       style={{ fontSize: '0.82rem' }}
                       value={anno} onChange={e => cambiarAnno(Number(e.target.value))} />
              </div>

              <div className="col-6">
                <label className="form-label small fw-semibold text-secondary mb-1" htmlFor="gmVenc">
                  Fecha de venc.
                </label>
                <input id="gmVenc" type="date" className="form-control form-control-sm"
                       style={{ fontSize: '0.82rem' }}
                       value={fechaVencimiento} onChange={e => setFechaVencimiento(e.target.value)} />
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold text-secondary mb-1" htmlFor="gmEmision">
                  Fecha de emisión
                </label>
                <input id="gmEmision" type="date" className="form-control form-control-sm"
                       style={{ fontSize: '0.82rem' }}
                       value={fechaEmision} onChange={e => setFechaEmision(e.target.value)} />
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold text-secondary mb-1" htmlFor="gmHasta">
                  Lectura hasta
                </label>
                <input id="gmHasta" type="date" className="form-control form-control-sm"
                       style={{ fontSize: '0.82rem' }}
                       value={lecturaHasta} onChange={e => setLecturaHasta(e.target.value)} />
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold text-secondary mb-1">
                  N° inicial
                  <span className="ms-1 text-muted" style={{ cursor: 'help' }}
                        title="Número de recibo con el que empieza la numeración. Se asigna solo.">
                    <i className="bi bi-question-circle" style={{ fontSize: '0.75rem' }} />
                  </span>
                </label>
                <input type="text" readOnly
                       className="form-control form-control-sm text-center fw-bold"
                       style={{ fontSize: '0.82rem', background: '#fff9c4' }}
                       value={padRecibo(proximoRecibo)} />
              </div>

              <div className="col-12">
                <button className="btn btn-outline-primary btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
                        style={{ fontSize: '0.82rem', height: 34 }}
                        onClick={refrescar} disabled={loadingGrilla}
                        title={`Vuelve a leer el padrón y el estado de ${concepto} en ${MESES_NOMBRE[mes - 1]} ${anno}.`}>
                  {loadingGrilla ? <ButtonSpinner /> : <i className="bi bi-arrow-clockwise" />}
                  Actualizar grilla
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
