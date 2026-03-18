import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Spinner from '../components/Spinner';
import userAvatar from '../assets/images/user.jpg';

/**
 * Layout sin sidebar - para páginas de módulos/dashboard
 * Muestra solo la navbar superior y el contenido
 */
function ModulosLayout() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <Spinner message="Cargando..." />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Navbar superior */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom" style={{ padding: '1rem 2rem' }}>
        <div className="container-fluid">
          <span className="navbar-brand fw-bold">Gestión Galería</span>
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

      {/* Contenido principal */}
      <div style={{ flex: 1, padding: '2rem', backgroundColor: '#f8f9fa' }}>
        <Outlet />
      </div>
    </div>
  );
}

export default ModulosLayout;
