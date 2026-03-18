import '../styles/components/Spinner.css';

function Spinner({ message = 'Cargando...' }) {
  return (
    <div className="spinner-overlay">
      <div className="spinner-container">
        <div className="spinner"></div>
        <p className="spinner-message">{message}</p>
      </div>
    </div>
  );
}

export default Spinner;
