import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Spinner from '../components/Spinner';
import userAvatar from '../assets/images/user.jpg';

function DashboardLayout() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simular carga del dashboard
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <Spinner message="Cargando dashboard..." />;
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar Component */}
      <Sidebar />

      {/* Contenido principal */}
      <div style={{ marginLeft: '300px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Navbar superior */}
        <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom" style={{ padding: '1rem 2rem' }}>
          <div className="container-fluid">
            <div className="ms-auto d-flex align-items-center gap-3">
              <span>demo@galeria.com</span>
              <img
                src={userAvatar}
                alt="Usuario"
                style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', backgroundColor: '#d0d0d0' }}
              />
            </div>
          </div>
        </nav>

        {/* Área de contenido */}
        <div style={{ flex: 1, padding: '2rem', backgroundColor: '#f8f9fa' }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;
