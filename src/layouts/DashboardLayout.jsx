import { useContext, useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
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

            <div className="ms-auto d-flex align-items-center gap-3">
              <div className="d-flex flex-column align-items-end lh-sm">
                <span>{userEmail}</span>
                <small className="text-muted">{galeriaNombre}</small>
              </div>
              <img
                src={userAvatar}
                alt="Usuario"
                style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', backgroundColor: '#d0d0d0' }}
              />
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
