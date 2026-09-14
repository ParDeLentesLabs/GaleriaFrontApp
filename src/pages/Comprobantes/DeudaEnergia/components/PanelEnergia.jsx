import React, { useState } from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import { ANNO_MAX, ANNO_MIN, MESES_NOMBRE, plural, soles } from '../hooks/useEnergia';

function Campo({ etiqueta, htmlFor, children }) {
  return (
    <div className="energia-campo">
      <label className="energia-etiqueta" htmlFor={htmlFor}>{etiqueta}</label>
      {children}
    </div>
  );
}

/**
 * El panel derecho de la pantalla FoxPro: factor, mes y año, las tres fechas, los botones y los
 * tres pasos numerados para pasar las lecturas de un mes al siguiente.
 */
export default function PanelEnergia({ en, onGenerar, onLecturaMedidores, onImprimirLectura, onPaso2, onPaso3, onSalir }) {
  // El año se escribe libre y solo cambia el período con cuatro cifras válidas.
  const [annoBorrador, setAnnoBorrador] = useState(null);
  const { resumen, procesando } = en;
  const ocupado = Boolean(procesando) || en.loadingGrilla;

  const escribirAnno = (texto) => {
    const limpio = texto.replace(/\D/g, '').slice(0, 4);
    setAnnoBorrador(limpio);
    const n = Number(limpio);
    if (limpio.length === 4 && n >= ANNO_MIN && n <= ANNO_MAX) en.cambiarPeriodo(en.mes, n);
  };

  return (
    <aside className="energia-panel">
      <div className="energia-panel-grupo">
        <Campo etiqueta="Factor" htmlFor="energiaFactor">
          <div className="input-group input-group-sm">
            <span className="input-group-text">S/</span>
            <input id="energiaFactor" type="text" inputMode="decimal" autoComplete="off"
                   className="form-control text-end fw-semibold"
                   value={en.factorBorrador}
                   onChange={e => { const t = e.target.value.replace(',', '.'); if (/^\d{0,4}(\.\d{0,4})?$/.test(t)) en.setFactorBorrador(t); }}
                   onBlur={en.confirmarFactor}
                   onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                   disabled={ocupado} />
            <span className="input-group-text">por kW</span>
          </div>
        </Campo>
        <button type="button" aria-pressed={en.redondear} disabled={ocupado}
                className={`btn btn-sm w-100 ${en.redondear ? 'btn-primary' : 'btn-outline-secondary'}`}
                onClick={() => en.cambiarRedondeo(!en.redondear)}
                title={en.redondear
                  ? 'Activo: el consumo sube a soles enteros, como el sistema anterior. Pulse para usar céntimos.'
                  : 'Inactivo: el consumo va con céntimos. Pulse para redondear hacia arriba a soles enteros.'}>
          <i className={`bi ${en.redondear ? 'bi-check2-square' : 'bi-square'} me-1`} />Redondear
        </button>

        <Campo etiqueta="Mes" htmlFor="energiaMes">
          {/* Como FoxPro: el combo del mes y, al lado, su número. */}
          <div className="d-flex gap-1">
            <select id="energiaMes" className="form-select form-select-sm fw-semibold flex-grow-1" value={en.mes}
                    onChange={e => en.cambiarPeriodo(Number(e.target.value), en.anno)} disabled={ocupado}>
              {MESES_NOMBRE.map((m, i) => <option key={m} value={i + 1}>{m.toUpperCase()}</option>)}
            </select>
            <span className="form-control form-control-sm text-center fw-semibold energia-mes-numero" aria-hidden="true">
              {en.mes}
            </span>
          </div>
        </Campo>
        <Campo etiqueta="Año" htmlFor="energiaAnno">
          <input id="energiaAnno" type="text" inputMode="numeric" className="form-control form-control-sm fw-semibold"
                 style={{ maxWidth: 90 }} value={annoBorrador ?? String(en.anno)} disabled={ocupado}
                 onChange={e => escribirAnno(e.target.value)} onBlur={() => setAnnoBorrador(null)} />
        </Campo>
        <Campo etiqueta="Fecha de Venc." htmlFor="energiaVenc">
          <input id="energiaVenc" type="date" className="form-control form-control-sm" value={en.fechaVencimiento}
                 onChange={e => en.setFechaVencimiento(e.target.value)} disabled={ocupado} />
        </Campo>
        <Campo etiqueta="Fecha de Emisión" htmlFor="energiaEmision">
          <input id="energiaEmision" type="date" className="form-control form-control-sm" value={en.fechaEmision}
                 onChange={e => en.setFechaEmision(e.target.value)} disabled={ocupado} />
        </Campo>
        <Campo etiqueta="Lectura Hasta" htmlFor="energiaHasta">
          <input id="energiaHasta" type="date" className="form-control form-control-sm" value={en.lecturaHasta}
                 onChange={e => en.setLecturaHasta(e.target.value)} disabled={ocupado} />
        </Campo>
      </div>

      <div className="energia-panel-grupo" style={{ fontVariantNumeric: 'tabular-nums' }}>
        <div className="small">
          A generar: <strong>{plural(resumen.aGenerar, 'tienda', 'tiendas')}</strong> por{' '}
          <strong>S/ {soles(resumen.importeAGenerar)}</strong>
        </div>
        {resumen.generadas > 0 && (
          <div className="small text-success-emphasis">
            <i className="bi bi-check2-circle me-1" />
            Ya generadas: {resumen.generadas} (S/ {soles(resumen.importeGenerado)})
          </div>
        )}
        <button type="button" className="btn energia-btn energia-btn-principal" onClick={onGenerar}
                disabled={ocupado || resumen.aGenerar === 0}
                title={resumen.aGenerar === 0 ? 'Ninguna tienda marcada tiene consumo sin su deuda del mes' : undefined}>
          {procesando === 'generar' ? <ButtonSpinner /> : <i className="bi bi-gear-fill me-1" />}Generar Deuda
        </button>
        <button type="button" className="btn energia-btn" onClick={onLecturaMedidores} disabled={ocupado}>
          <i className="bi bi-speedometer2 me-1" />Lectura de Medidores
        </button>
        <div className="d-flex gap-2">
          <button type="button" className="btn energia-btn flex-fill" onClick={() => en.marcarVisibles(false)} disabled={ocupado}>
            Desmarcar Todo
          </button>
          <button type="button" className="btn energia-btn flex-fill" onClick={() => en.marcarVisibles(true)} disabled={ocupado}>
            Marcar Todo
          </button>
        </div>
        <button type="button" className="btn energia-btn" onClick={onImprimirLectura} disabled={ocupado}>
          <i className="bi bi-printer me-1" />Imprimir Lectura
        </button>
      </div>

      <ol className="energia-pasos">
        <li>
          <span className="fw-semibold">Ingresar datos a la columna Lectura Manual</span>
          <span className="energia-paso-detalle">
            {resumen.conManual} de {resumen.total} con lectura manual
          </span>
        </li>
        <li>
          <button type="button" className="btn energia-btn w-100" onClick={onPaso2}
                  disabled={ocupado || resumen.paso2 === 0}>
            {procesando === 'paso2' && <ButtonSpinner />}Convertir Lectura Actual en Lectura Anterior
          </button>
          <span className="energia-paso-detalle">
            {resumen.paso2 > 0 ? `${plural(resumen.paso2, 'tienda tiene', 'tiendas tienen')} L. Actual` : 'Ya convertido: todas en cero'}
          </span>
        </li>
        <li>
          <button type="button" className="btn energia-btn w-100" onClick={onPaso3}
                  disabled={ocupado || resumen.paso3 === 0}>
            {procesando === 'paso3' && <ButtonSpinner />}Convertir Lectura Manual en Lectura Actual
          </button>
          <span className="energia-paso-detalle">
            {resumen.paso3 > 0
              ? `${plural(resumen.paso3, 'lectura lista', 'lecturas listas')} para pasar`
              : resumen.paso3Bloqueadas > 0 ? 'Primero el paso 2' : 'Sin lecturas manuales para pasar'}
          </span>
        </li>
      </ol>

      <button type="button" className="btn btn-outline-dark btn-sm w-100" onClick={onSalir}>
        <i className="bi bi-box-arrow-left me-1" />Salir
      </button>
    </aside>
  );
}
