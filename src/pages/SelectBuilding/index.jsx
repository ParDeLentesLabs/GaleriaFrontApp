import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Spinner from '../../components/Spinner';
import userAvatar from '../../assets/images/user.jpg';
import '../../styles/pages/SelectBuilding.css';

// ─── Fuente de datos ───────────────────────────────────────────────────────────
// Reemplazar esta función por una llamada real al API cuando esté disponible.
// Ej: import { galeriasService } from '../../api/services';
//     const data = await galeriasService.getAll();
import galeriasData from '../../data/galerias.json';

async function fetchGalerias() {
  // Simula latencia de red; eliminar cuando se conecte el API real
  return new Promise((resolve) => setTimeout(() => resolve(galeriasData), 900));
}
// ──────────────────────────────────────────────────────────────────────────────

function SelectBuilding() {
  const navigate = useNavigate();
  const [galerias, setGalerias] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    fetchGalerias()
      .then((data) => setGalerias(data))
      .catch(() => setError('No se pudo cargar la lista de galerías.'))
      .finally(() => setIsLoading(false));
  }, []);

  const handleSelectGaleria = (galeria) => {
    localStorage.setItem('selectedGaleria', JSON.stringify(galeria));
    setIsNavigating(true);
    setTimeout(() => navigate('/inicio'), 900);
  };

  const galeriaPrevia = JSON.parse(localStorage.getItem('selectedGaleria') || 'null');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const handleGoBack = () => navigate(-1);

  return (
    <div className="min-vh-100" style={{ backgroundColor: '#e9ecef' }}>
      {(isLoading || isNavigating) && (
        <Spinner message={isNavigating ? 'Accediendo...' : 'Cargando galerías...'} />
      )}

      {/* Nav usuario */}
      <nav className="sb-navbar">
        <span className="sb-navbar-title">Gestión Galería</span>
        <div className="sb-navbar-user">
          <span className="sb-navbar-email">demo@galeria.com</span>
          <img src={userAvatar} alt="Usuario" className="sb-navbar-avatar" />
          <button className="sb-navbar-logout" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right me-1"></i>
            Cerrar sesión
          </button>
        </div>
      </nav>

      <div className="container py-4">
        {/* Barra superior */}
        <div className="sb-topbar mb-5">
          <div className="sb-topbar-left">
            <h3 className="fw-bold mb-1">
              <i className="bi bi-cursor-fill text-primary me-2"></i>
              ELIJA LA GALERÍA
            </h3>
            <p className="text-muted mb-0 small">
              Seleccione el recinto comercial que desea gestionar.
            </p>
          </div>
          <div className="sb-topbar-actions">
            {galeriaPrevia && (
              <button className="btn btn-outline-secondary btn-sm" onClick={handleGoBack}>
                <i className="bi bi-chevron-left me-1"></i>
                Volver
              </button>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="alert alert-danger" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            {error}
          </div>
        )}

        {/* Cards */}
        {!isLoading && !error && (
          <div className="row g-4">
            {galerias.map((galeria) => (
              <div key={galeria.id} className="col-md-4">
                <div className="card building-card shadow-sm h-100">
                  {/* Badge estado */}
                  <div style={{ position: 'relative' }}>
                    <div
                      className={`building-card-image${galeria.estado === 'activo' ? ' building-card-image--clickable' : ''}`}
                      onClick={() => galeria.estado === 'activo' && handleSelectGaleria(galeria)}
                    >
                      <img
                        src={galeria.imagen}
                        className="w-100 h-100"
                        style={{ objectFit: 'cover' }}
                        alt={galeria.nombre}
                      />
                    </div>
                    <span
                      className={`badge position-absolute top-0 end-0 m-2 ${
                        galeria.estado === 'activo' ? 'bg-success' : 'bg-secondary'
                      }`}
                    >
                      {galeria.estado === 'activo' ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>

                  {/* Contenido */}
                  <div className="building-card-body">
                    <div className="building-card-content">
                      <h5 className="card-title fw-bold text-dark mb-3">{galeria.nombre}</h5>
                      <p className="text-muted small mb-2">
                        <i className="bi bi-geo-alt-fill text-primary me-1"></i>
                        {galeria.ubicacion}
                      </p>
                      <p className="text-muted small mb-1">
                        <i className="bi bi-building me-1"></i>
                        {galeria.pisos} pisos · {galeria.sotanos} sótano{galeria.sotanos !== 1 ? 's' : ''}
                      </p>
                      <p className="text-muted small mb-0">
                        <i className="bi bi-shop me-1"></i>
                        {galeria.totalTiendas} tiendas
                      </p>
                    </div>
                  </div>

                  {/* Botón */}
                  <button
                    className="btn btn-primary building-card-button"
                    disabled={galeria.estado !== 'activo'}
                    onClick={() => handleSelectGaleria(galeria)}
                  >
                    Ingresar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SelectBuilding;
