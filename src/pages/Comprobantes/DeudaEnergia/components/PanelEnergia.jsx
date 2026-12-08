import React, { useState } from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import { MOTIVO_SOLO_CONSULTA } from '../../../../utils/roleUtils';
import { ANNO_MAX, ANNO_MIN, MESES_NOMBRE, plural, soles } from '../hooks/useEnergia';

function Campo({ etiqueta, htmlFor, children }) {
  return (
    <div className="pantalla-campo">
      <label className="pantalla-etiqueta" htmlFor={htmlFor}>{etiqueta}</label>
      {children}
    </div>
  );
}

/**
 * El panel derecho de la pantalla FoxPro: factor, mes y año, las tres fechas, los botones y los tres
 * pasos numerados para pasar las lecturas de un mes al siguiente. Compacto para que entre entero a la
 * vista: los botones de reportes y de marcas van de a dos y cada paso lleva su conteo en el botón.
 */
export default function PanelEnergia({
  en, onGenerar, onLecturaMedidores, onImprimirLectura, onPaso2, onPaso3, soloConsulta = false,
}) {
  // El año se escribe libre y solo cambia el período con cuatro cifras válidas.
  const [annoBorrador, setAnnoBorrador] = useState(null);
  const { resumen, procesando } = en;
  const ocupado = Boolean(procesando) || en.loadingGrilla;
  // Consulta (Lector): el factor y el redondeo se guardan al cambiarlos; van apagados con Generar y los pasos.
  const motivo = soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined;

  const escribirAnno = (texto) => {
    const limpio = texto.replace(/\D/g, '').slice(0, 4);
    setAnnoBorrador(limpio);
    const n = Number(limpio);
    if (limpio.length === 4 && n >= ANNO_MIN && n <= ANNO_MAX) en.cambiarPeriodo(en.mes, n);
  };

  return (
    <aside className="pantalla-panel" aria-label="Datos del cálculo y pasos">
      <div className="pantalla-panel-grupo">
        <Campo etiqueta="Factor" htmlFor="energiaFactor">
          <div className="input-group input-group-sm">
            <span className="input-group-text">S/</span>
            <input id="energiaFactor" type="text" inputMode="decimal" autoComplete="off"
                   className="form-control text-end fw-semibold"
                   value={en.factorBorrador}
                   onChange={e => { const t = e.target.value.replace(',', '.'); if (/^\d{0,4}(\.\d{0,4})?$/.test(t)) en.setFactorBorrador(t); }}
                   onBlur={en.confirmarFactor}
                   onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                   disabled={ocupado || soloConsulta} title={motivo} />
            <span className="input-group-text">por kW</span>
          </div>
        </Campo>
        <div className="form-check form-switch energia-switch"
             title={motivo ?? 'Activo: el consumo sube a soles enteros, como el sistema anterior. Inactivo: con céntimos.'}>
          <input className="form-check-input" type="checkbox" role="switch" id="energiaRedondear"
                 checked={en.redondear} onChange={e => en.cambiarRedondeo(e.target.checked)} disabled={ocupado || soloConsulta} />
          <label className="form-check-label" htmlFor="energiaRedondear">Redondear hacia arriba a soles enteros</label>
        </div>

        <Campo etiqueta="Mes" htmlFor="energiaMes">
          {/* Como FoxPro: el combo del mes y, al lado, su número. */}
          <div className="d-flex gap-1">
            <select id="energiaMes" className="form-select form-select-sm fw-semibold flex-grow-1" value={en.mes}
                    onChange={e => en.cambiarPeriodo(Number(e.target.value), en.anno)} disabled={ocupado}>
              {MESES_NOMBRE.map((m, i) => <option key={m} value={i + 1}>{m.toUpperCase()}</option>)}
            </select>
            <span className="form-control form-control-sm text-center fw-semibold pantalla-mes-numero" aria-hidden="true">
              {en.mes}
            </span>
          </div>
        </Campo>
        <Campo etiqueta="Año" htmlFor="energiaAnno">
          <input id="energiaAnno" type="text" inputMode="numeric" className="form-control form-control-sm fw-semibold"
                 style={{ maxWidth: 90 }} value={annoBorrador ?? String(en.anno)} disabled={ocupado}
                 onChange={e => escribirAnno(e.target.value)} onBlur={() => setAnnoBorrador(null)} />
        </Campo>
        <Campo etiqueta="Fecha venc." htmlFor="energiaVenc">
          <input id="energiaVenc" type="date" className="form-control form-control-sm" value={en.fechaVencimiento}
                 onChange={e => en.setFechaVencimiento(e.target.value)} disabled={ocupado} />
        </Campo>
        <Campo etiqueta="Fecha emisión" htmlFor="energiaEmision">
          <input id="energiaEmision" type="date" className="form-control form-control-sm" value={en.fechaEmision}
                 onChange={e => en.setFechaEmision(e.target.value)} disabled={ocupado} />
        </Campo>
        <Campo etiqueta="Lectura hasta" htmlFor="energiaHasta">
          <input id="energiaHasta" type="date" className="form-control form-control-sm" value={en.lecturaHasta}
                 onChange={e => en.setLecturaHasta(e.target.value)} disabled={ocupado} />
        </Campo>
      </div>

      <div className="pantalla-panel-grupo">
        <div className="pantalla-resumen">
          <span>
            A generar: <strong>{plural(resumen.aGenerar, 'tienda', 'tiendas')}</strong> · <strong>S/ {soles(resumen.importeAGenerar)}</strong>
          </span>
          {resumen.generadas > 0 && (
            <span className="text-success-emphasis">
              <i className="bi bi-check2-circle me-1" />Ya generadas: {resumen.generadas} (S/ {soles(resumen.importeGenerado)})
            </span>
          )}
        </div>
        <button type="button" className="btn pantalla-btn pantalla-btn-principal" onClick={onGenerar}
                disabled={ocupado || resumen.aGenerar === 0 || soloConsulta}
                title={motivo ?? (resumen.aGenerar === 0 ? 'Ninguna tienda marcada tiene consumo sin su deuda del mes' : undefined)}>
          {procesando === 'generar' ? <ButtonSpinner /> : <i className="bi bi-gear-fill me-1" />}Generar Deuda
        </button>
        <div className="pantalla-fila-botones">
          <button type="button" className="btn pantalla-btn" onClick={onLecturaMedidores} disabled={ocupado}
                  title="Consumo en kW de las tiendas marcadas">
            Lectura de Medidores
          </button>
          <button type="button" className="btn pantalla-btn" onClick={onImprimirLectura} disabled={ocupado}
                  title="Hoja para anotar la lectura de cada medidor">
            Imprimir Lectura
          </button>
        </div>
        <div className="pantalla-fila-botones">
          <button type="button" className="btn pantalla-btn" onClick={() => en.marcarVisibles(false)} disabled={ocupado}>
            Desmarcar Todo
          </button>
          <button type="button" className="btn pantalla-btn" onClick={() => en.marcarVisibles(true)} disabled={ocupado}>
            Marcar Todo
          </button>
        </div>
      </div>

      <ol className="energia-pasos">
        <li>
          <div className="energia-paso-uno">
            <span className="energia-paso-texto">Ingresar datos a la columna Lectura Manual</span>
            <span className="energia-conteo" title="Tiendas con lectura manual">{resumen.conManual}/{resumen.total}</span>
          </div>
        </li>
        <li>
          <button type="button" className="btn pantalla-btn energia-paso" onClick={onPaso2}
                  disabled={ocupado || resumen.paso2 === 0 || soloConsulta}
                  title={motivo ?? (resumen.paso2 > 0
                    ? `${plural(resumen.paso2, 'tienda tiene', 'tiendas tienen')} L. Actual`
                    : 'Ya convertido: todas las tiendas tienen la L. Actual en cero')}>
            <span>{procesando === 'paso2' && <ButtonSpinner />}Convertir Lectura Actual en Lectura Anterior</span>
            <span className="energia-conteo">{resumen.paso2}</span>
          </button>
        </li>
        <li>
          <button type="button" className="btn pantalla-btn energia-paso" onClick={onPaso3}
                  disabled={ocupado || resumen.paso3 === 0 || soloConsulta}
                  title={motivo ?? (resumen.paso3 > 0
                    ? `${plural(resumen.paso3, 'lectura lista', 'lecturas listas')} para pasar`
                    : 'Sin lecturas manuales para pasar')}>
            <span>{procesando === 'paso3' && <ButtonSpinner />}Convertir Lectura Manual en Lectura Actual</span>
            <span className="energia-conteo">{resumen.paso3}</span>
          </button>
        </li>
      </ol>
      {resumen.paso3 === 0 && resumen.paso3Bloqueadas > 0 && (
        <div className="pantalla-detalle">
          <i className="bi bi-info-circle me-1" />
          {plural(resumen.paso3Bloqueadas, 'lectura manual espera', 'lecturas manuales esperan')} el paso 2.
        </div>
      )}
      {resumen.vencidosSinRenovar?.length > 0 && (
        <div className="pantalla-detalle text-warning-emphasis" role="status">
          <i className="bi bi-hourglass-bottom me-1" />
          {plural(resumen.vencidosSinRenovar.length, 'contrato terminó', 'contratos terminaron')} antes de este mes y sigue
          {resumen.vencidosSinRenovar.length === 1 ? '' : 'n'} «ACTUAL» ({resumen.vencidosSinRenovar.slice(0, 8).join(', ')}
          {resumen.vencidosSinRenovar.length > 8 ? '…' : ''}): se le{resumen.vencidosSinRenovar.length === 1 ? '' : 's'} genera la luz igual.
          {resumen.vencidosSinRenovar.length === 1
            ? ' Renuévalo o ciérralo en Ver Padrón si ya no sigue.'
            : ' Renuévalos o ciérralos en Ver Padrón si ya no siguen.'}
        </div>
      )}
    </aside>
  );
}
