import React, { useState } from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import { MESES_NOMBRE, padRecibo } from '../hooks/useGastosMantenimiento';

/**
 * Cabecera: qué concepto, de qué mes, y el importe que se copia a las filas.
 *
 * Las fechas del recibo y el número inicial casi nunca se tocan, así que viven en un
 * desplegable: en la fila principal solo queda lo que se cambia cada mes.
 */
export default function ControlesGastoMantenimiento({
  conceptos, cconcepto, concepto, cambiarConcepto,
  calcTipo, setCalcTipo, monto, setMonto, aplicarATodas,
  mes, anno, cambiarMes, cambiarAnno,
  fechaEmision, setFechaEmision,
  fechaVencimiento, setFechaVencimiento,
  lecturaHasta, setLecturaHasta,
  proximoRecibo, refrescar, loadingGrilla,
}) {
  const [verFechas, setVerFechas] = useState(false);

  return (
    <div className="card border-0 shadow-sm mb-3">
      <div className="card-body p-3">
        <div className="row g-3 align-items-end">
          <div className="col-12 col-md-4 col-xl-3">
            <label className="form-label small fw-semibold text-secondary mb-1" htmlFor="gmConcepto">
              Concepto a cobrar
            </label>
            <select id="gmConcepto" className="form-select form-select-sm"
                    value={cconcepto} onChange={e => cambiarConcepto(e.target.value)}>
              {/* Hay dos conceptos llamados «MANTENIMIENTO» y el duplicado se detecta por
                  código: sin verlo se puede facturar dos veces el mismo mes. */}
              {conceptos.map(c => (
                <option key={`${c.cconcepto}-${c.concepto}`} value={c.cconcepto}>
                  {c.concepto} · {c.cconcepto}
                </option>
              ))}
            </select>
          </div>

          <div className="col-7 col-md-3 col-xl-2">
            <label className="form-label small fw-semibold text-secondary mb-1" htmlFor="gmMes">
              Mes
            </label>
            <select id="gmMes" className="form-select form-select-sm"
                    value={mes} onChange={e => cambiarMes(Number(e.target.value))}>
              {MESES_NOMBRE.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </div>

          <div className="col-5 col-md-2 col-xl-1">
            <label className="form-label small fw-semibold text-secondary mb-1" htmlFor="gmAnno">
              Año
            </label>
            <input id="gmAnno" type="number" className="form-control form-control-sm text-center"
                   value={anno} onChange={e => cambiarAnno(Number(e.target.value))} />
          </div>

          <div className="col-12 col-xl-6">
            <label className="form-label small fw-semibold text-secondary mb-1" htmlFor="gmMonto">
              Poner este importe en las tiendas que faltan
            </label>
            <div className="input-group input-group-sm">
              <span className="input-group-text">S/</span>
              <input
                id="gmMonto"
                type="number" step="0.01" min="0"
                className="form-control text-end"
                style={{ maxWidth: 120 }}
                value={monto}
                placeholder="0.00"
                onChange={e => setMonto(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') aplicarATodas(); }}
              />
              <select className="form-select" style={{ maxWidth: 168 }}
                      value={calcTipo} onChange={e => setCalcTipo(e.target.value)}
                      aria-label="Cómo se aplica el importe">
                <option value="monto">igual para todas</option>
                <option value="metro">por cada m²</option>
              </select>
              <button className="btn btn-secondary" type="button" onClick={aplicarATodas}>
                Poner importe
              </button>
            </div>
            <div className="form-text" style={{ fontSize: '0.72rem' }}>
              {calcTipo === 'monto'
                ? 'Se escribe el mismo importe en cada tienda a la que le falta el cargo.'
                : 'Se multiplica por el metraje de cada tienda y se redondea hacia arriba.'}
              {' '}Después puede corregir fila por fila.
            </div>
          </div>
        </div>

        {/* Fechas del recibo — se abren solo cuando hacen falta */}
        <div className="d-flex flex-wrap align-items-center gap-3 mt-2 pt-2 border-top">
          <button type="button" className="btn btn-link btn-sm text-decoration-none p-0"
                  onClick={() => setVerFechas(v => !v)} aria-expanded={verFechas}>
            <i className={`bi bi-chevron-${verFechas ? 'down' : 'right'} me-1`} />
            Fechas del recibo y numeración
          </button>
          <span className="text-muted small">
            Emisión {fechaEmision} · vence {fechaVencimiento} · desde el N° {padRecibo(proximoRecibo)}
          </span>
          <button className="btn btn-outline-secondary btn-sm ms-auto d-flex align-items-center gap-2"
                  onClick={refrescar} disabled={loadingGrilla}
                  title={`Vuelve a leer el padrón y el estado de ${concepto} en ${MESES_NOMBRE[mes - 1]} ${anno}`}>
            {loadingGrilla ? <ButtonSpinner /> : <i className="bi bi-arrow-clockwise" />}
            Actualizar
          </button>
        </div>

        {verFechas && (
          <div className="row g-2 mt-1">
            <div className="col-6 col-md-3">
              <label className="form-label small text-secondary mb-1" htmlFor="gmEmision">Fecha de emisión</label>
              <input id="gmEmision" type="date" className="form-control form-control-sm"
                     value={fechaEmision} onChange={e => setFechaEmision(e.target.value)} />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label small text-secondary mb-1" htmlFor="gmVenc">Fecha de vencimiento</label>
              <input id="gmVenc" type="date" className="form-control form-control-sm"
                     value={fechaVencimiento} onChange={e => setFechaVencimiento(e.target.value)} />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label small text-secondary mb-1" htmlFor="gmHasta">Lectura hasta</label>
              <input id="gmHasta" type="date" className="form-control form-control-sm"
                     value={lecturaHasta} onChange={e => setLecturaHasta(e.target.value)} />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label small text-secondary mb-1">N° del primer recibo</label>
              <input type="text" readOnly className="form-control form-control-sm text-center fw-bold"
                     style={{ background: '#fff9c4' }} value={padRecibo(proximoRecibo)}
                     title="Se asigna automáticamente a partir del último recibo emitido." />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
