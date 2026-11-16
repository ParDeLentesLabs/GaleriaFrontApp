import React, { useRef, useState } from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import { toLocalISODate } from '../../../../utils/formatters';

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
               'Julio','Agosto','Setiembre','Octubre','Noviembre','Diciembre'];

function day28ISO(mes, anno) {
  return `${anno}-${String(mes).padStart(2, '0')}-28`;
}

/**
 * Cierre del mes para un servicio medido (energía o agua).
 *
 * El factor vive en la pantalla, no aquí: es el mismo número con el que se
 * guardan las lecturas y con el que se calcula el importe del recibo. Cuando ya
 * no quedan lecturas pendientes, el importe guardado manda y el factor no
 * cambia nada — por eso se bloquea y se dice por qué.
 */
function ModalGenerarDeudaServicio({
  show, onClose, onGenerate, loading = false,
  servicio, factor, onFactorChange, pendientes = 0,
}) {
  const today = new Date();
  const [mes,             setMes]             = useState(today.getMonth() + 1);
  const [anno,            setAnno]            = useState(today.getFullYear());
  const [fechaEmision,    setFechaEmision]    = useState(day28ISO(today.getMonth() + 1, today.getFullYear()));
  const [fechaVencimiento,setFechaVencimiento]= useState(toLocalISODate(today));
  const fechaEmisionRef = useRef(null);
  const fechaVencRef    = useRef(null);

  if (!show) return null;

  const handleSubmit = () => {
    onGenerate({
      mes,
      anno,
      fechaEmision:     fechaEmision     + 'T00:00:00',
      fechaVencimiento: fechaVencimiento + 'T00:00:00',
    });
  };

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <style>{`.custom-date-input::-webkit-calendar-picker-indicator { display: none; -webkit-appearance: none; }`}</style>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header text-white border-0 py-3" style={{ background: servicio.color }}>
            <h5 className="modal-title fs-6 fw-bold mb-0 d-flex align-items-center">
              <i className={`bi ${servicio.icono} me-2`}></i>Generar Deuda de {servicio.nombre}
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} aria-label="Close" disabled={loading}></button>
          </div>
          <div className="modal-body p-4 bg-light">
            <div className="row g-3">
              <div className="col-12">
                <label htmlFor="modal-generar-deuda-servicio-factor-s-por-precio-por-unid" className="form-label small text-secondary fw-semibold mb-1">
                  Factor (S/ por {servicio.unidad})
                  <span className="text-muted ms-2" style={{ fontSize: '0.78rem' }}>— precio por unidad de consumo</span>
                </label>
                <input id="modal-generar-deuda-servicio-factor-s-por-precio-por-unid" type="number" step="0.01" min="0" className="form-control"
                       value={factor} onChange={e => onFactorChange(e.target.value)}
                       disabled={pendientes === 0}
                       style={{ height: '36.06px', fontSize: '0.85rem' }} />
                <div className="form-text" style={{ fontSize: '0.78rem' }}>
                  {pendientes > 0
                    ? <>Se aplicará a {pendientes} lectura(s) pendiente(s) al generar.</>
                    : <><i className="bi bi-info-circle me-1" />No hay lecturas pendientes: se generará con los importes ya guardados.</>}
                </div>
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="modal-generar-deuda-servicio-mes" className="form-label small text-secondary fw-semibold mb-1">Mes</label>
                <select id="modal-generar-deuda-servicio-mes" className="form-select" value={mes} onChange={e => { const m = Number(e.target.value); setMes(m); setFechaEmision(day28ISO(m, anno)); }}
                        style={{ height: '36.06px', fontSize: '0.85rem' }}>
                  {MESES.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                </select>
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="modal-generar-deuda-servicio-ano" className="form-label small text-secondary fw-semibold mb-1">Año</label>
                <input id="modal-generar-deuda-servicio-ano" type="number" className="form-control text-center"
                       value={anno} onChange={e => { const a = Number(e.target.value); setAnno(a); setFechaEmision(day28ISO(mes, a)); }}
                       style={{ height: '36.06px', fontSize: '0.85rem' }} />
              </div>
              <div className="col-12">
                <label htmlFor="modal-generar-deuda-servicio-fecha-de-emision" className="form-label small text-secondary fw-semibold mb-1">Fecha de Emisión</label>
                <div className="input-group" style={{ height: '36.06px' }}>
                  <input id="modal-generar-deuda-servicio-fecha-de-emision" type="date" className="form-control custom-date-input" value={fechaEmision}
                         onChange={e => setFechaEmision(e.target.value)} style={{ fontSize: '0.85rem' }} ref={fechaEmisionRef} />
                  <button className="btn btn-outline-secondary bg-white" type="button"
                          onClick={() => fechaEmisionRef.current?.showPicker()}>
                    <i className="bi bi-calendar3 text-primary"></i>
                  </button>
                </div>
              </div>
              <div className="col-12">
                <label htmlFor="modal-generar-deuda-servicio-fecha-de-vencimiento" className="form-label small text-secondary fw-semibold mb-1">Fecha de Vencimiento</label>
                <div className="input-group" style={{ height: '36.06px' }}>
                  <input id="modal-generar-deuda-servicio-fecha-de-vencimiento" type="date" className="form-control custom-date-input" value={fechaVencimiento}
                         onChange={e => setFechaVencimiento(e.target.value)} style={{ fontSize: '0.85rem' }} ref={fechaVencRef} />
                  <button className="btn btn-outline-secondary bg-white" type="button"
                          onClick={() => fechaVencRef.current?.showPicker()}>
                    <i className="bi bi-calendar3 text-primary"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-footer border-0 bg-white pt-3 pb-3 px-4">
            <div className="row g-2 w-100 justify-content-end m-0">
              <div className="col-12 col-sm-auto p-0">
                <button type="button"
                        className="btn w-100 d-flex align-items-center justify-content-center fw-medium px-4 text-white"
                        style={{ background: servicio.color }}
                        onClick={handleSubmit} disabled={loading}>
                  {loading
                    ? <ButtonSpinner />
                    : <i className="bi bi-gear-fill me-2 fs-6"></i>}
                  Generar Deuda
                </button>
              </div>
              <div className="col-12 col-sm-auto p-0 ps-sm-2">
                <button type="button"
                        className="btn btn-outline-dark w-100 d-flex align-items-center justify-content-center fw-medium px-4"
                        onClick={onClose} disabled={loading}>
                  <i className="bi bi-door-open me-2 fs-6"></i>Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalGenerarDeudaServicio;
