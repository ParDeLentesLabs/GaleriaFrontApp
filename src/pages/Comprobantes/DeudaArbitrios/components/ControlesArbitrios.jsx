import React, { useState } from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import { MESES_NOMBRE, factorTexto, fechaCorta, metros, soles } from '../hooks/useArbitrios';

function Dato({ etiqueta, valor, detalle, destacado = false }) {
  return (
    <div className="col-6">
      <div className="small text-secondary">{etiqueta}</div>
      <div className={`fw-bold ${destacado ? 'text-primary' : ''}`} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {valor}
      </div>
      {detalle && <div className="text-muted" style={{ fontSize: '0.72rem' }}>{detalle}</div>}
    </div>
  );
}

/**
 * Cabecera: el factor vigente (lo que manda el cálculo), el período y los totales que el
 * sistema anterior mostraba arriba de la grilla — tiendas, metros, monto total y costo por m².
 */
export default function ControlesArbitrios({
  factor, resumen,
  mes, anno, cambiarMes, cambiarAnno,
  fechaEmision, setFechaEmision, fechaVencimiento, setFechaVencimiento,
  onCambiarFactor, refrescar, loadingGrilla,
}) {
  const [verFechas, setVerFechas] = useState(false);

  return (
    <div className="card border-0 shadow-sm mb-3">
      <div className="card-body p-3">
        <div className="row g-3">
          {/* Factor vigente */}
          <div className="col-12 col-lg-4">
            <div className="h-100 rounded border p-3 d-flex flex-column justify-content-between gap-2"
                 style={{ background: factor ? '#f5f9ff' : '#fff8e6' }}>
              <div>
                <div className="small fw-semibold text-secondary text-uppercase" style={{ letterSpacing: '.03em' }}>
                  Factor vigente
                </div>
                {factor ? (
                  <>
                    <div className="fs-4 fw-bold text-primary" style={{ fontVariantNumeric: 'tabular-nums' }}>
                      S/ {factorTexto(factor.valor)}
                      <span className="fs-6 fw-normal text-secondary ms-1">por m²</span>
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                      Desde el {fechaCorta(factor.vigenteDesde)} · {factor.usuario || '—'}
                      {factor.observacion ? ` · ${factor.observacion}` : ''}
                    </div>
                  </>
                ) : (
                  <div className="small text-warning-emphasis mt-1">
                    Todavía no hay factor. Sin él no se puede calcular ni generar.
                  </div>
                )}
              </div>
              <button type="button"
                      className={`btn btn-sm align-self-start ${factor ? 'btn-outline-primary' : 'btn-primary'}`}
                      onClick={onCambiarFactor}>
                <i className="bi bi-sliders me-1" />
                {factor ? 'Cambiar factor' : 'Definir factor'}
              </button>
            </div>
          </div>

          {/* Período */}
          <div className="col-12 col-sm-5 col-lg-3">
            <div className="row g-2">
              <div className="col-7 col-sm-12">
                <label className="form-label small fw-semibold text-secondary mb-1" htmlFor="arbMes">Mes</label>
                <select id="arbMes" className="form-select form-select-sm"
                        value={mes} onChange={e => cambiarMes(Number(e.target.value))}>
                  {MESES_NOMBRE.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                </select>
              </div>
              <div className="col-5 col-sm-12">
                <label className="form-label small fw-semibold text-secondary mb-1" htmlFor="arbAnno">Año</label>
                <input id="arbAnno" type="number" className="form-control form-control-sm text-center"
                       value={anno} onChange={e => cambiarAnno(Number(e.target.value))} />
              </div>
            </div>
          </div>

          {/* Totales, como arriba de la grilla del sistema anterior */}
          <div className="col-12 col-sm-7 col-lg-5">
            <div className="row g-2 h-100 align-content-center">
              <Dato etiqueta="Tiendas" valor={resumen.total}
                    detalle={`${resumen.conContrato} con contrato · ${resumen.sinContrato} sin contrato`} />
              <Dato etiqueta="Total de metros" valor={`${metros(resumen.totalMetros)} m²`} />
              <Dato etiqueta="Monto total" valor={`S/ ${soles(resumen.totalCalculado)}`} destacado
                    detalle={factor ? `a S/ ${factorTexto(factor.valor)} por m²` : 'sin factor'} />
              <Dato etiqueta="A cargo de la galería" valor={`S/ ${soles(resumen.aCargoGaleria)}`}
                    detalle="tiendas sin contrato" />
            </div>
          </div>
        </div>

        {/* Fechas del recibo — casi nunca se tocan */}
        <div className="d-flex flex-wrap align-items-center gap-3 mt-3 pt-2 border-top">
          <button type="button" className="btn btn-link btn-sm text-decoration-none p-0"
                  onClick={() => setVerFechas(v => !v)} aria-expanded={verFechas}>
            <i className={`bi bi-chevron-${verFechas ? 'down' : 'right'} me-1`} />
            Fechas del recibo
          </button>
          <span className="text-muted small">
            Emisión {fechaEmision} · vence {fechaVencimiento} · el número de recibo lo asigna el sistema
          </span>
          <button className="btn btn-outline-secondary btn-sm ms-auto d-flex align-items-center gap-2"
                  onClick={refrescar} disabled={loadingGrilla}
                  title={`Vuelve a leer las tiendas y el estado de ${MESES_NOMBRE[mes - 1]} ${anno}`}>
            {loadingGrilla ? <ButtonSpinner /> : <i className="bi bi-arrow-clockwise" />}
            Actualizar
          </button>
        </div>

        {verFechas && (
          <div className="row g-2 mt-1">
            <div className="col-6 col-md-3">
              <label className="form-label small text-secondary mb-1" htmlFor="arbEmision">Fecha de emisión</label>
              <input id="arbEmision" type="date" className="form-control form-control-sm"
                     value={fechaEmision} onChange={e => setFechaEmision(e.target.value)} />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label small text-secondary mb-1" htmlFor="arbVenc">Fecha de vencimiento</label>
              <input id="arbVenc" type="date" className="form-control form-control-sm"
                     value={fechaVencimiento} onChange={e => setFechaVencimiento(e.target.value)} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
