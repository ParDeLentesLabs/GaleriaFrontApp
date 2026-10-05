import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ButtonSpinner } from '../../../../components/Spinner';
import {
  ANNO_MAX, ANNO_MIN, MESES_NOMBRE, nombrePeriodo, plural, soles,
} from '../hooks/useGastosMantenimiento';
import BotonQueGraba from '../../../../components/BotonQueGraba';

function Campo({ etiqueta, htmlFor, children }) {
  return (
    <div className="pantalla-campo">
      <label className="pantalla-etiqueta" htmlFor={htmlFor}>{etiqueta}</label>
      {children}
    </div>
  );
}

/**
 * El panel derecho del formulario FoxPro: concepto, mes y año, las tres fechas, el cálculo del monto
 * («Por Monto» o «Por Metro Cuadrado» y «Calcular»), los montos del mes anterior y los botones.
 * «Calcular», «Marcar Todo» y «Desmarcar Todo» actúan sobre las tiendas a la vista.
 */
export default function PanelGastoMantenimiento({ gm, onGenerar, onPedirPeriodo, onPedirConcepto }) {
  // El año se escribe libre y solo cambia el período con cuatro cifras válidas.
  const [annoBorrador, setAnnoBorrador] = useState(null);
  const { resumen, procesando } = gm;
  const ocupado = Boolean(procesando) || gm.loadingGrilla;
  const mesAnterior = gm.mes === 1 ? nombrePeriodo(12, gm.anno - 1) : nombrePeriodo(gm.mes - 1, gm.anno);

  const escribirAnno = (texto) => {
    const limpio = texto.replace(/\D/g, '').slice(0, 4);
    setAnnoBorrador(limpio);
    const n = Number(limpio);
    if (limpio.length === 4 && n >= ANNO_MIN && n <= ANNO_MAX) onPedirPeriodo(gm.mes, n);
  };

  return (
    <aside className="pantalla-panel" aria-label="Concepto, período, cálculo del monto y generación de la deuda">
      <div className="pantalla-panel-grupo">
        <Campo etiqueta="Concepto" htmlFor="gmConcepto">
          {/* Hay dos conceptos llamados «MANTENIMIENTO» y el duplicado se detecta por código: sin verlo se
              puede facturar dos veces el mismo mes. */}
          <select id="gmConcepto" className="form-select form-select-sm" value={gm.cconcepto}
                  onChange={e => onPedirConcepto(e.target.value)} disabled={ocupado}>
            {gm.conceptos.map(c => (
              <option key={c.cconcepto} value={c.cconcepto}>{c.concepto} · {c.cconcepto}</option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Mes" htmlFor="gmMes">
          {/* Como FoxPro: el combo del mes y, al lado, su número. */}
          <div className="d-flex gap-1">
            <select id="gmMes" className="form-select form-select-sm fw-semibold flex-grow-1" value={gm.mes}
                    onChange={e => onPedirPeriodo(Number(e.target.value), gm.anno)} disabled={ocupado}>
              {MESES_NOMBRE.map((m, i) => <option key={m} value={i + 1}>{m.toUpperCase()}</option>)}
            </select>
            <span className="form-control form-control-sm text-center fw-semibold pantalla-mes-numero" aria-hidden="true">
              {gm.mes}
            </span>
          </div>
        </Campo>
        <Campo etiqueta="Año" htmlFor="gmAnno">
          <input id="gmAnno" type="text" inputMode="numeric" className="form-control form-control-sm fw-semibold"
                 style={{ maxWidth: 90 }} value={annoBorrador ?? String(gm.anno)} disabled={ocupado}
                 onChange={e => escribirAnno(e.target.value)} onBlur={() => setAnnoBorrador(null)} />
        </Campo>
        <Campo etiqueta="Fecha venc." htmlFor="gmVenc">
          <input id="gmVenc" type="date" className="form-control form-control-sm" value={gm.fechaVencimiento}
                 onChange={e => gm.setFechaVencimiento(e.target.value)} disabled={ocupado} />
        </Campo>
        <Campo etiqueta="Fecha emisión" htmlFor="gmEmision">
          <input id="gmEmision" type="date" className="form-control form-control-sm" value={gm.fechaEmision}
                 onChange={e => gm.setFechaEmision(e.target.value)} disabled={ocupado} />
        </Campo>
        <Campo etiqueta="Lectura hasta" htmlFor="gmHasta">
          <input id="gmHasta" type="date" className="form-control form-control-sm" value={gm.lecturaHasta}
                 onChange={e => gm.setLecturaHasta(e.target.value)} disabled={ocupado} />
        </Campo>
      </div>

      <div className="pantalla-panel-grupo">
        <div className="gman-calculo" role="radiogroup" aria-label="Cómo se calcula el monto">
          <div className="form-check">
            <input className="form-check-input" type="radio" name="gmCalculo" id="gmPorMonto"
                   checked={!gm.porMetro} onChange={() => gm.setPorMetro(false)} disabled={ocupado} />
            <label className="form-check-label" htmlFor="gmPorMonto">Por Monto</label>
          </div>
          <div className="form-check">
            <input className="form-check-input" type="radio" name="gmCalculo" id="gmPorMetro"
                   checked={gm.porMetro} onChange={() => gm.setPorMetro(true)} disabled={ocupado} />
            <label className="form-check-label" htmlFor="gmPorMetro">Por Metro Cuadrado</label>
          </div>
        </div>
        <Campo etiqueta="Monto" htmlFor="gmMontoBase">
          <div className="input-group input-group-sm">
            <span className="input-group-text">S/</span>
            <input id="gmMontoBase" type="text" inputMode="decimal" autoComplete="off"
                   className="form-control text-end fw-semibold" placeholder="0.00" value={gm.montoBase}
                   onChange={e => {
                     const t = e.target.value.replace(',', '.').trim();
                     if (/^\d{0,7}(\.\d{0,2})?$/.test(t)) gm.setMontoBase(t);
                   }}
                   onKeyDown={e => { if (e.key === 'Enter') gm.calcular(); }} disabled={ocupado} />
            {gm.porMetro && <span className="input-group-text">por m²</span>}
            <button type="button" className="btn pantalla-btn" onClick={gm.calcular} disabled={ocupado}>Calcular</button>
          </div>
        </Campo>
        <div className="pantalla-detalle">
          {gm.porMetro ? 'Monto × metraje de cada tienda, hacia arriba a soles enteros.' : 'El mismo monto en cada tienda.'}
          {' '}Se pone en las marcadas a la vista que no tienen la deuda del mes.
        </div>
        <button type="button" className="btn pantalla-btn" onClick={gm.cargarMesAnterior} disabled={ocupado || !gm.cconcepto}
                title={`Pone a cada tienda sin la deuda del mes el monto con que se le generó ${gm.concepto} en ${mesAnterior}`}>
          {procesando === 'mesAnterior' && <ButtonSpinner />}Cargar Datos del Mes Anterior
        </button>
      </div>

      <div className="pantalla-panel-grupo">
        <div className="pantalla-resumen">
          <span>
            A generar: <strong>{plural(resumen.aGenerar, 'tienda', 'tiendas')}</strong> · <strong>S/ {soles(resumen.importeAGenerar)}</strong>
          </span>
          {resumen.sinMonto > 0 && (
            <button type="button" className="btn btn-link btn-sm p-0 text-start text-warning-emphasis"
                    onClick={() => gm.setVista('sinMonto')}>
              <i className="bi bi-exclamation-triangle me-1" />
              {plural(resumen.sinMonto, 'marcada sin monto: no se genera', 'marcadas sin monto: no se generan')}
            </button>
          )}
          {resumen.generadas > 0 && (
            <span className="text-success-emphasis">
              <i className="bi bi-check2-circle me-1" />Ya generadas: {resumen.generadas} (S/ {soles(resumen.importeGenerado)})
              {resumen.cobradas > 0 && ` · ${plural(resumen.cobradas, 'cobrada', 'cobradas')}`}
            </span>
          )}
        </div>
        <BotonQueGraba className="btn pantalla-btn pantalla-btn-principal" onClick={onGenerar}
                disabled={ocupado || resumen.aGenerar === 0}
                title={resumen.aGenerar === 0 ? 'Ninguna tienda marcada tiene monto sin su deuda del mes' : undefined}>
          {procesando === 'generar' ? <ButtonSpinner /> : <i className="bi bi-gear-fill me-1" />}Generar Deuda
        </BotonQueGraba>
        <div className="pantalla-fila-botones">
          <button type="button" className="btn pantalla-btn" onClick={() => gm.marcarVisibles(false)} disabled={ocupado}>
            Desmarcar Todo
          </button>
          <button type="button" className="btn pantalla-btn" onClick={() => gm.marcarVisibles(true)} disabled={ocupado}>
            Marcar Todo
          </button>
        </div>
        <div className="pantalla-fila-botones">
          <button type="button" className="btn pantalla-btn" onClick={gm.deshacerCambios}
                  disabled={ocupado || resumen.cambios === 0}
                  title="Deja las tiendas sin la deuda del mes marcadas y sin monto, como al abrir">
            Deshacer{resumen.cambios > 0 ? ` (${resumen.cambios})` : ''}
          </button>
          <Link to="/reportes/deudas-mantenimiento" className="btn pantalla-btn" title="Reportes → Deudas de Mantenimiento">
            Ver Deudas
          </Link>
        </div>
      </div>
    </aside>
  );
}
