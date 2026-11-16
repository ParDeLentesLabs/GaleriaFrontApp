import React, { useRef, useState } from 'react';
import Spinner from '../../../../components/Spinner';
import { MOTIVO_SOLO_CONSULTA } from '../../../../utils/roleUtils';
import { lectura, soles } from '../hooks/useEnergia';

const aTexto = (valor, enBlanco) =>
  valor == null || (enBlanco && Number(valor) === 0) ? '' : Number(valor).toFixed(2);

/**
 * Una lectura escrita en la grilla. Se escribe como texto (hasta dos decimales, con punto o coma) y
 * se guarda al salir del campo, como en FoxPro. Enter y las flechas pasan a la misma columna de la
 * tienda siguiente o de la anterior; Escape deja lo que había.
 */
function CeldaLectura({ fila, campo, valor, enBlanco = false, guardando, disabled, motivo, onGuardar, onMover, etiqueta }) {
  const [borrador, setBorrador] = useState(null);
  const descartar = useRef(false);
  const texto = borrador ?? aTexto(valor, enBlanco);

  const confirmar = () => {
    if (borrador == null) return;
    const t = borrador.trim();
    setBorrador(null);
    if (descartar.current) { descartar.current = false; return; }
    const nuevo = t === '' || t === '.' ? (enBlanco ? null : 0) : Number(t);
    onGuardar(fila.padronId, campo, nuevo);
  };

  return (
    <input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      data-celda={campo}
      className={`form-control form-control-sm text-end pantalla-celda ${guardando ? 'pantalla-celda-guardando' : ''}`}
      value={texto}
      placeholder={enBlanco ? '—' : '0.00'}
      disabled={disabled}
      title={motivo}
      aria-label={`${etiqueta} de la tienda ${fila.puesto}`}
      onFocus={e => { setBorrador(aTexto(valor, enBlanco)); e.target.select(); }}
      onBlur={confirmar}
      onChange={e => {
        const t = e.target.value.replace(',', '.').trim();
        if (!/^\d{0,8}(\.\d{0,2})?$/.test(t)) return;
        setBorrador(t);
      }}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); onMover(e.currentTarget, campo, 1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); onMover(e.currentTarget, campo, -1); }
        else if (e.key === 'Escape') { descartar.current = true; e.currentTarget.blur(); }
      }}
    />
  );
}

function Deuda({ fila }) {
  if (!fila.generada) return <span className="text-body-tertiary">—</span>;
  return (
    <span className="text-nowrap" title={`Recibo ${fila.reciboMes}`}>
      <i className="bi bi-check2-circle text-success me-1" />
      S/ {soles(fila.montoMes)}
      {fila.cobradaMes
        ? <span className="badge text-bg-success ms-1">cobrada</span>
        : Number(fila.pagadoMes) > 0 && <span className="badge text-bg-info ms-1">a cuenta</span>}
    </span>
  );
}

/**
 * La grilla de FoxPro con sus columnas en el mismo orden: Tienda, Piso, Socio, L. Anterior, L. Actual,
 * Diferencia, Consumo, Marca, Situación y Lect. Manual; al final, la deuda del mes consultado.
 * La marca se pone y se quita con la barra espaciadora sobre la columna Marca (o con un clic).
 */
export default function TablaEnergia({
  filas, total, nombreMes, loadingGrilla, bloqueada, guardandoCeldas, mensajeVacio,
  onGuardarLectura, onCambiarMarca, soloConsulta = false,
}) {
  const cuerpo = useRef(null);
  // Consulta (Lector): cada lectura se guarda al salir de la casilla, así que van apagadas; la marca no graba.
  const motivo = soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined;

  if (loadingGrilla && total === 0) {
    return (
      <div className="bg-white rounded border py-5 text-center">
        <Spinner />
        <div className="text-muted small mt-2">Leyendo las lecturas de los medidores…</div>
      </div>
    );
  }

  const moverFoco = (actual, columna, paso) => {
    const selector = columna === 'marca' ? 'button[data-celda="marca"]' : `input[data-celda="${columna}"]:not(:disabled)`;
    const campos = Array.from(cuerpo.current?.querySelectorAll(selector) ?? []);
    campos[campos.indexOf(actual) + paso]?.focus();
  };

  return (
    <div className="table-responsive pantalla-grilla border rounded bg-white">
      <table className="table table-sm table-bordered align-middle mb-0">
        <thead>
          <tr>
            <th style={{ width: 90 }}>Tienda</th>
            <th style={{ width: 110 }}>Piso</th>
            <th style={{ minWidth: 200 }}>Socio</th>
            <th className="text-end" style={{ width: 110 }}>L. Anterior</th>
            <th className="text-end" style={{ width: 110 }}>L. Actual</th>
            <th className="text-end" style={{ width: 90 }} title="kW: L. Actual − L. Anterior">Diferencia</th>
            <th className="text-end" style={{ width: 90 }} title="Soles: diferencia × factor">Consumo</th>
            <th className="text-center" style={{ width: 62 }} title="Barra espaciadora para marcar o desmarcar">Marca</th>
            <th style={{ width: 90 }}>Situación</th>
            <th className="text-end energia-col-manual" style={{ width: 118 }}
                title="Paso 1: escriba aquí la lectura del medidor">Lect. Manual</th>
            <th style={{ width: 150 }}>Deuda {nombreMes}</th>
          </tr>
        </thead>
        <tbody ref={cuerpo}>
          {filas.length === 0 ? (
            <tr><td colSpan={11} className="text-center text-secondary py-4">{mensajeVacio}</td></tr>
          ) : filas.map(fila => {
            const guardando = (campo) => guardandoCeldas.has(`${fila.padronId}:${campo}`);
            const celda = (campo, valor, etiqueta, enBlanco = false) => (
              <CeldaLectura fila={fila} campo={campo} valor={valor} enBlanco={enBlanco} etiqueta={etiqueta}
                            guardando={guardando(campo)} disabled={bloqueada || soloConsulta} motivo={motivo}
                            onGuardar={onGuardarLectura} onMover={moverFoco} />
            );

            // Tras el paso 2 la L. Actual queda en cero esperando la lectura nueva: no es un consumo negativo.
            const esperandoLectura = Number(fila.lecturaActual) === 0 && Number(fila.lecturaAnterior) > 0;

            return (
              <tr key={fila.padronId} className={fila.marcada ? '' : 'pantalla-desmarcada'}>
                <td className="fw-semibold">{fila.puesto}</td>
                <td className="text-nowrap">{fila.piso}</td>
                <td>
                  {fila.socio || <span className="fst-italic text-body-tertiary">—</span>}
                  {fila.libre && <span className="badge text-bg-light border ms-2" title="Libre: no genera deuda">Libre</span>}
                </td>
                <td className="p-0">{celda('anterior', fila.lecturaAnterior, 'L. Anterior')}</td>
                <td className="p-0">{celda('actual', fila.lecturaActual, 'L. Actual')}</td>
                <td className={`text-end ${fila.diferencia < 0 && !esperandoLectura ? 'text-danger fw-semibold' : 'text-body-secondary'}`}
                    title={esperandoLectura ? 'Esperando la lectura nueva (pasos 1 y 3)' : undefined}>
                  {esperandoLectura ? '—' : lectura(fila.diferencia)}
                </td>
                <td className={`text-end fw-semibold ${fila.seGenera ? '' : 'text-body-secondary'}`}>
                  {soles(fila.consumo)}
                </td>
                <td className="text-center p-0">
                  <button type="button" data-celda="marca" aria-pressed={fila.marcada}
                          className="btn btn-sm pantalla-marca" disabled={bloqueada}
                          onClick={() => onCambiarMarca(fila.padronId)}
                          onKeyDown={e => {
                            if (e.key === 'ArrowDown') { e.preventDefault(); moverFoco(e.currentTarget, 'marca', 1); }
                            else if (e.key === 'ArrowUp') { e.preventDefault(); moverFoco(e.currentTarget, 'marca', -1); }
                          }}
                          aria-label={`${fila.marcada ? 'Desmarcar' : 'Marcar'} la tienda ${fila.puesto}`}>
                    {fila.marcada ? 'X' : ''}
                  </button>
                </td>
                <td className="text-nowrap">
                  {fila.situacion}
                  {fila.avisos.length > 0 && (
                    <i className="bi bi-exclamation-triangle-fill text-warning ms-1" role="img"
                       title={fila.avisos.join('\n')} aria-label={fila.avisos.join(' ')} />
                  )}
                </td>
                <td className="p-0 energia-col-manual">{celda('manual', fila.lecturaManual, 'Lectura manual', true)}</td>
                <td className="small"><Deuda fila={fila} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
