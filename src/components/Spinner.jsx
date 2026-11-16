import '../styles/components/Spinner.css';

// Full-page overlay spinner — default global, local=true for contained parent
function Spinner({ message = 'Cargando...', local = false }) {
  return (
    <div className="spinner-overlay" style={local ? { position: 'absolute', borderRadius: 'inherit' } : {}}>
      <div className="spinner-container">
        <div className="spinner"></div>
        <p className="spinner-message">{message}</p>
      </div>
    </div>
  );
}

// Centered section spinner — for data sections, tables, and query results
export function SectionSpinner({ message = 'Cargando...' }) {
  return (
    <div className="spinner-section">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">{message}</span>
      </div>
      {message && <p className="spinner-section-message">{message}</p>}
    </div>
  );
}

// Inline button spinner — for action buttons while a request is in flight
export function ButtonSpinner() {
  return (
    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true">
      <span className="visually-hidden">Cargando...</span>
    </span>
  );
}

export default Spinner;
