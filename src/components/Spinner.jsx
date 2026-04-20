import '../styles/components/Spinner.css';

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

export default Spinner;
