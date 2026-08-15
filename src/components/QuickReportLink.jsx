import { Link } from 'react-router-dom';

/**
 * Botón-enlace que lleva al reporte/listado asociado al módulo actual.
 * Aparece en el toolbar de cada módulo que registra datos (pagos, deudas, gastos, impuestos).
 *
 * Props:
 *  to       — ruta destino (requerido)
 *  label    — texto del botón (default: "Ver registros")
 *  icon     — clase Bootstrap Icons (default: "bi-journal-text")
 *  variant  — variante Bootstrap del botón (default: "outline-secondary")
 *  size     — "sm" | "" (default: "sm")
 *  state    — estado extra pasado al Link (ej. filtros pre-cargados)
 *  className — clases adicionales
 */
export default function QuickReportLink({
  to,
  label = 'Ver registros',
  icon = 'bi-journal-text',
  variant = 'outline-secondary',
  size = 'sm',
  state,
  className = '',
}) {
  return (
    <Link
      to={to}
      state={state}
      className={`btn btn-${variant}${size ? ` btn-${size}` : ''} d-flex align-items-center gap-2 ${className}`}
      style={{ fontSize: '0.82rem', height: 38, whiteSpace: 'nowrap' }}
      title={`Ir a: ${label}`}
    >
      <i className={`bi ${icon} fs-6`} />
      {label}
    </Link>
  );
}
