import React, { useRef, useState } from 'react';
import Spinner, { ButtonSpinner } from '../../../../components/Spinner';
import { estadoFila, metros, soles } from '../hooks/useGastosMantenimiento';

const aTexto = (v) => (Number(v) > 0 ? Number(v).toFixed(2) : '');

/** Lo que falta para generar la tienda, en una palabra. */
const PENDIENTES = {
  POR_GENERAR: { clase: 'text-primary',          texto: 'Por generar' },
  SIN_MONTO:   { clase: 'text-warning-emphasis', texto: 'Sin monto' },
  DESMARCADA:  { clase: 'text-body-secondary',   texto: 'Desmarcada' },
  LIBRE:       { clase: 'text-body-secondary',   texto: 'Libre: no se genera' },
};

/**
 * El monto de una tienda. Se escribe como texto (hasta dos decimales, con punto o coma) y queda al salir
 * del campo, como en FoxPro. Enter y las flechas pasan a la tienda siguiente o a la anterior; Escape deja
 * lo que había.
 */
function CeldaMonto({ fila, disabled, onCambiar, onMover }) {
  const [borrador, setBorrador] = useState(null);
  const descartar = useRef(false);
  const texto = borrador ?? aTexto(fila.monto);

  const confirmar = () => {
    if (borrador == null) return;
    const t = borrador.trim();
    setBorrador(null);
    if (descartar.current) { descartar.current = false; return; }
    onCambiar(fila.puesto, t === '' || t === '.' ? 0 : Number(t));
  };

  return (
    <input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      data-celda="monto"
      className="form-control form-control-sm text-end fw-semibold pantalla-celda"
      value={texto}
      placeholder={disabled ? '' : '0.00'}
      disabled={disabled}
      aria-label={`Monto de la tienda ${fila.puesto}`}
      onFocus={e => { setBorrador(aTexto(fila.monto)); e.target.select(); }}
      onBlur={confirmar}
      onChange={e => {
        const t = e.target.value.replace(',', '.').trim();
        if (!/^\d{0,7}(\.\d{0,2})?$/.test(t)) return;
        setBorrador(t);
      }}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); onMover(e.currentTarget, 'monto', 1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); onMover(e.currentTarget, 'monto', -1); }
        else if (e.key === 'Escape') { descartar.current = true; e.currentTarget.blur(); }
      }}
    />
  );
}

/**
 * La deuda del mes de la tienda. El número de recibo es un enlace: abre el recibo de esa tienda (el aviso de
 * mantenimiento del mes, el mismo de «Recibos de Mantenimiento») para verlo, imprimirlo o bajarlo en PDF.
 * Sin `onVerRecibo` (el usuario no tiene Recibos de Mantenimiento) es solo texto: la API le negaría el cuadro.
 */
function Deuda({ fila, leyendo, bloqueada, onVerRecibo }) {
  const estado = estadoFila(fila);
  if (!fila.yaGenerada) {
    const cfg = PENDIENTES[estado];
    return <span className={cfg.clase}>{cfg.texto}</span>;
  }
  return (
    <span className="text-nowrap">
      <i className="bi bi-check2-circle text-success me-1" />
      {fila.reciboMes && onVerRecibo ? (
        <button type="button" className="btn btn-link p-0 border-0 gman-recibo" onClick={() => onVerRecibo(fila)}
                disabled={leyendo || bloqueada}
                title="Ver el recibo de esta tienda (el aviso de mantenimiento del mes) para imprimirlo o bajarlo en PDF"
                aria-label={`Ver el recibo ${fila.reciboMes} de la tienda ${fila.puesto}`}>
          {leyendo && <ButtonSpinner />}Recibo {fila.reciboMes}
        </button>
      ) : `Recibo ${fila.reciboMes || '—'}`}
      {estado === 'COBRADA' && <span className="badge text-bg-success ms-1">cobrada</span>}
      {estado === 'A_CUENTA' && (
        <span className="badge text-bg-info ms-1" title={`Cobrado a cuenta: S/ ${soles(fila.pagadoMes)}`}>a cuenta</span>
      )}
    </span>
  );
}

/**
 * La grilla del formulario FoxPro con sus columnas en el mismo orden: Tienda, Piso, Nombre, Metraje,
 * Monto S/. y Marca; al final, la deuda del mes consultado. Solo la tienda que todavía no tiene la deuda
 * del mes lleva monto y marca; la marca se pone y se quita con la barra espaciadora (o con un clic).
 */
export default function TablaGastoMantenimiento({
  filas, total, nombreMes, loadingGrilla, bloqueada, mensajeVacio, onCambiarMonto, onCambiarMarca,
  onVerRecibo, reciboLeyendo,
}) {
  const cuerpo = useRef(null);

  if (loadingGrilla && total === 0) {
    return (
      <div className="bg-white rounded border py-5 text-center">
        <Spinner />
        <div className="text-muted small mt-2">Leyendo el padrón del período…</div>
      </div>
    );
  }

  const moverFoco = (actual, columna, paso) => {
    const campos = Array.from(cuerpo.current?.querySelectorAll(`[data-celda="${columna}"]:not(:disabled)`) ?? []);
    const siguiente = campos[campos.indexOf(actual) + paso];
    if (siguiente) siguiente.focus();
    // Enter en la última tienda también deja el monto escrito.
    else if (columna === 'monto' && paso > 0) actual.blur();
  };

  return (
    <div className="table-responsive pantalla-grilla border rounded bg-white">
      <table className="table table-sm table-bordered align-middle mb-0">
        <thead>
          <tr>
            <th style={{ width: 90 }}>Tienda</th>
            <th style={{ width: 110 }}>Piso</th>
            <th style={{ minWidth: 220 }} title="El cliente que ocupa la tienda; sin inquilino, el nombre del padrón">Nombre</th>
            <th className="text-end" style={{ width: 90 }}>Metraje</th>
            <th className="text-end gman-col-monto" style={{ width: 120 }} title="Lo que se le cobra a la tienda este mes">
              Monto S/
            </th>
            <th className="text-center" style={{ width: 62 }} title="Barra espaciadora para marcar o desmarcar">Marca</th>
            <th style={{ width: 190 }}>Deuda {nombreMes}</th>
          </tr>
        </thead>
        <tbody ref={cuerpo}>
          {filas.length === 0 ? (
            <tr><td colSpan={7} className="text-center text-secondary py-4">{mensajeVacio}</td></tr>
          ) : filas.map(fila => (
            <tr key={fila.puesto} className={estadoFila(fila) === 'DESMARCADA' ? 'pantalla-desmarcada' : ''}>
              <td className="fw-semibold">{fila.puesto}</td>
              <td className="text-nowrap">{fila.pisoNombre}</td>
              <td>
                {fila.nombre || <span className="fst-italic text-body-tertiary">—</span>}
                {fila.sinCliente && (
                  <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle ms-2"
                        title="La tienda no tiene inquilino: no se sabe a quién cobrarle">
                    Sin cliente
                  </span>
                )}
                {fila.tieneLibre && (
                  <span className="badge text-bg-light border ms-2" title="Libre en el padrón: no se le genera deuda">Libre</span>
                )}
              </td>
              <td className="text-end text-body-secondary">{metros(fila.metraje)}</td>
              <td className={fila.pendiente && fila.marcada ? 'p-0 gman-col-monto' : 'p-0'}>
                {fila.pendiente ? (
                  <CeldaMonto fila={fila} disabled={bloqueada || !fila.marcada}
                              onCambiar={onCambiarMonto} onMover={moverFoco} />
                ) : (
                  <div className="text-end text-body-secondary px-2">{fila.yaGenerada ? soles(fila.montoMes) : ''}</div>
                )}
              </td>
              <td className="text-center p-0">
                {fila.pendiente && (
                  <button type="button" data-celda="marca" aria-pressed={fila.marcada}
                          className="btn btn-sm pantalla-marca" disabled={bloqueada}
                          onClick={() => onCambiarMarca(fila.puesto)}
                          onKeyDown={e => {
                            if (e.key === 'ArrowDown') { e.preventDefault(); moverFoco(e.currentTarget, 'marca', 1); }
                            else if (e.key === 'ArrowUp') { e.preventDefault(); moverFoco(e.currentTarget, 'marca', -1); }
                          }}
                          aria-label={`${fila.marcada ? 'Desmarcar' : 'Marcar'} la tienda ${fila.puesto}`}>
                    {fila.marcada ? 'X' : ''}
                  </button>
                )}
              </td>
              <td className="small">
                <Deuda fila={fila} leyendo={reciboLeyendo === fila.puesto} bloqueada={bloqueada} onVerRecibo={onVerRecibo} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
