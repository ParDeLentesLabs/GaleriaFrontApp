import { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Spinner from '../../components/Spinner';
import { authService } from '../../api/services';
import { AuthContext } from '../../context/AuthContext';
import userAvatar from '../../assets/images/user.jpg';
import '../../styles/pages/SelectBuilding.css';

function SelectBuilding() {
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  const [galerias, setGalerias] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [userEmail, setUserEmail] = useState(localStorage.getItem('preAuthEmail') || '');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const loadEmpresas = async () => {
      try {
        const response = await authService.selectEmpresa();

        if (!response?.success) {
          setError('No se pudo cargar la lista de galerías.');
          return;
        }

        const empresas = (response.empresasDisponibles || []).map((empresa) => ({
          id: empresa.empresaId,
          nombre: empresa.nombreComercial || empresa.razonSocial,
          ubicacion: empresa.direccion || 'Sin dirección registrada',
          ruc: empresa.ruc || 'Sin RUC',
          telefono: empresa.telefono || 'Sin teléfono',
          imagen: empresa.logo || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
          estado: 'activo',
          source: empresa,
        }));

        setGalerias(empresas);
        if (response.email) {
          setUserEmail(response.email);
          localStorage.setItem('preAuthEmail', response.email);
        }
      } catch {
        setError('No se pudo cargar la lista de galerías. Inicia sesión nuevamente.');
      } finally {
        setIsLoading(false);
      }
    };

    loadEmpresas();
  }, []);

  const handleSelectGaleria = async (galeria) => {
    setIsNavigating(true);

    try {
      const response = await authService.confirmarEmpresa(galeria.id);

      if (!response?.success) {
        setError('No se pudo confirmar la galería seleccionada.');
        return;
      }

      localStorage.setItem('selectedGaleria', JSON.stringify(galeria));
      if (authContext?.selectGaleria) {
        authContext.selectGaleria(galeria);
      }
      const profileResponse = await authService.getCurrentUser();
      if (profileResponse?.success && profileResponse?.data && authContext?.updateUser) {
        authContext.updateUser(profileResponse.data);
      }
      navigate('/inicio');
    } catch {
      setError('No se pudo confirmar la galería seleccionada.');
    } finally {
      setIsNavigating(false);
    }
  };

  const galeriaPrevia = JSON.parse(localStorage.getItem('selectedGaleria') || 'null');

  const handleLogout = () => {
    authService.logout();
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
        <div className="sb-navbar-user" ref={dropdownRef}>
          <div
            className="sb-navbar-user-trigger"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            <span className="sb-navbar-email">{userEmail || 'Usuario'}</span>
            <img src={userAvatar} alt="Usuario" className="sb-navbar-avatar" />
            <i className={`bi bi-chevron-down sb-dropdown-icon ${isDropdownOpen ? 'open' : ''}`}></i>
          </div>

          {isDropdownOpen && (
            <div className="sb-dropdown-menu">
              <button className="sb-dropdown-item" onClick={handleLogout}>
                <i className="bi bi-box-arrow-right me-1"></i>
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </nav>

      <div className="container py-4 px-3 px-md-4">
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
                      className={`badge position-absolute top-0 end-0 m-2 ${galeria.estado === 'activo' ? 'bg-success' : 'bg-secondary'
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
                        RUC: {galeria.ruc}
                      </p>
                      <p className="text-muted small mb-0">
                        <i className="bi bi-telephone me-1"></i>
                        {galeria.telefono}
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
