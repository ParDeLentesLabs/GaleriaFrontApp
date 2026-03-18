import { Link, useLocation, useNavigate } from 'react-router-dom';
import '../styles/components/Sidebar.css';

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const galeria = JSON.parse(localStorage.getItem('selectedGaleria') || 'null');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <div className="sidebar">
      <div className="sidebar-content">
        <h4 className="sidebar-title">Gestión Galería</h4>
        {galeria && (
          <div className="sidebar-galeria-wrapper">
            <p className="sidebar-galeria-nombre">{galeria.nombre || galeria.name}</p>
            <button className="sidebar-galeria-cambiar" onClick={() => navigate('/seleccion-galeria')} title="Cambiar galería">
              <i className="bi bi-arrow-left-right"></i>
            </button>
          </div>
        )}
        <nav className="sidebar-nav">
          <Link to="/mantenimiento" className={`sidebar-link ${isActive('/mantenimiento')}`}>
            <i className="bi bi-tools"></i>
            Mantenimiento
          </Link>
          <Link to="/comprobantes" className={`sidebar-link ${isActive('/comprobantes')}`}>
            <i className="bi bi-file-text"></i>
            Comprobantes
          </Link>
          <Link to="/reportes" className={`sidebar-link ${isActive('/reportes')}`}>
            <i className="bi bi-graph-up"></i>
            Reportes
          </Link>
          <Link to="/impuestos" className={`sidebar-link ${isActive('/impuestos')}`}>
            <i className="bi bi-calculator"></i>
            Impuestos
          </Link>
          <Link to="/formato" className={`sidebar-link ${isActive('/formato')}`}>
            <i className="bi bi-gear"></i>
            Formato
          </Link>
        </nav>
        <button className="sidebar-logout" onClick={handleLogout}>
          <i className="bi bi-box-arrow-right"></i>
          Salir
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
