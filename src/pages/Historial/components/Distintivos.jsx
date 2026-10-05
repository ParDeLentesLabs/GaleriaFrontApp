import {
  ayudaEstadoContrato,
  claseEstadoContrato,
  claseEstadoCuota,
  monto,
  textoEstadoContrato,
  textoEstadoCuota,
} from '../utils/historial';

/** El estado de un contrato (actual, vencido, anulado…) como etiqueta de color. */
export function EstadoContrato({ estado }) {
  return (
    <span className={`badge text-bg-${claseEstadoContrato(estado)}`} title={ayudaEstadoContrato(estado) || undefined}>
      {textoEstadoContrato(estado)}
    </span>
  );
}

/** El estado de una cuota (pagada, a cuenta, pendiente, vencida). */
export function EstadoCuota({ estado }) {
  return <span className={`badge text-bg-${claseEstadoCuota(estado)}`}>{textoEstadoCuota(estado)}</span>;
}

/** Un importe en su moneda; con 0 no pinta nada raro: un guion. */
export function Monto({ valor, moneda, className = '' }) {
  if (!valor) return <span className="text-muted">—</span>;
  return <span className={className}>{monto(valor, moneda)}</span>;
}

/** Lo que se cobró o se debe, en soles y en dólares (los dólares solo si hay). */
export function MontosPorMoneda({ soles, dolares, className = '' }) {
  if (!soles && !dolares) return <span className="text-muted">—</span>;
  return (
    <span className={className}>
      {soles ? <span className="d-block">{monto(soles, 'SOLES')}</span> : null}
      {dolares ? <span className="d-block">{monto(dolares, 'DOLARES')}</span> : null}
    </span>
  );
}

/** Un botón con aspecto de enlace: abre la ficha de otra persona o tienda. */
export function Enlace({ children, onClick, titulo }) {
  return (
    <button type="button" className="btn btn-link btn-sm p-0 text-start text-decoration-none fw-semibold historial-enlace" onClick={onClick} title={titulo}>
      {children}
    </button>
  );
}

/** Lo que se ve cuando una lista no tiene nada. */
export function Vacio({ icono = 'bi-inbox', children }) {
  return (
    <div className="text-center text-muted py-4">
      <i className={`bi ${icono} fs-2 d-block mb-2`} />
      <span className="small">{children}</span>
    </div>
  );
}

/** El botón que muestra más filas de una lista larga. */
export function VerMas({ restantes, onClick, paso = 50 }) {
  if (restantes <= 0) return null;
  return (
    <div className="text-center mt-2">
      <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onClick}>
        Ver {Math.min(paso, restantes)} más <span className="text-muted">({restantes} sin mostrar)</span>
      </button>
    </div>
  );
}
