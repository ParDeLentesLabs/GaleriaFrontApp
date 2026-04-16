import { useContext, useState, useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Spinner from '../components/Spinner';
import { AuthContext } from '../context/AuthContext';
import userAvatar from '../assets/images/user.jpg';
import '../styles/components/DashboardLayout.css';

function DashboardLayout() {
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const selectedGaleria = authContext?.selectedGaleria;
  const [isLoading, setIsLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 992);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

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

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const userEmail = user?.email || user?.nombreUsuario || 'Usuario';
  const galeriaNombre = selectedGaleria?.nombre || 'Sin galeria seleccionada';

  useEffect(() => {
    // Simular carga del dashboard
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < 992;
      setIsMobile(mobile);

      if (!mobile) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (isMobile) {
      setIsSidebarOpen(false);
    }
  }, [location.pathname, isMobile]);

  if (isLoading) {
    return <Spinner message="Cargando dashboard..." />;
  }

  return (
    <div className="dashboard-layout">
      <div className={`dashboard-sidebar-shell ${isMobile ? 'mobile' : ''} ${isSidebarOpen ? 'open' : ''}`}>
        <Sidebar onNavigate={() => isMobile && setIsSidebarOpen(false)} />
      </div>

      {isMobile && isSidebarOpen && (
        <div className="dashboard-backdrop" onClick={() => setIsSidebarOpen(false)} aria-hidden="true" />
      )}

      <div className="dashboard-main">
        <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom dashboard-navbar">
          <div className="container-fluid">
            {isMobile && (
              <button
                type="button"
                className="btn btn-outline-primary dashboard-mobile-menu-btn"
                onClick={() => setIsSidebarOpen((prev) => !prev)}
                aria-label="Abrir menú"
              >
                <i className="bi bi-list" />
              </button>
            )}

            <div className="ms-auto" ref={dropdownRef} style={{ position: 'relative' }}>
              <div 
                className="db-navbar-user-trigger"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <div className="d-flex flex-column align-items-end lh-sm d-none d-md-flex">
                  <span className="fw-medium text-dark">{userEmail}</span>
                  <small className="text-muted">{galeriaNombre}</small>
                </div>
                <img
                  src={userAvatar}
                  alt="Usuario"
                  style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', backgroundColor: '#d0d0d0' }}
                />
                <i className={`bi bi-chevron-down db-dropdown-icon ${isDropdownOpen ? 'open' : ''}`}></i>
              </div>

              {isDropdownOpen && (
                <div className="db-dropdown-menu">
                  <button className="db-dropdown-item" onClick={() => navigate('/seleccion-galeria')}>
                    <i className="bi bi-buildings me-2 text-primary"></i>
                    Cambiar galería
                  </button>
                  <hr className="dropdown-divider my-1" />
                  <button className="db-dropdown-item logout-item" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right me-2"></i>
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          </div>
        </nav>

        <div className="dashboard-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;
