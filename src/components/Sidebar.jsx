import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import useMenusByRole from '../hooks/useMenusByRole';
import { resolveEffectiveRole } from '../utils/roleUtils';
import '../styles/components/Sidebar.css';

function Sidebar({ onNavigate }) {
  const location = useLocation();
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const userRole = resolveEffectiveRole(user);

  const galeria = JSON.parse(localStorage.getItem('selectedGaleria') || 'null');
  const menus = useMenusByRole(userRole, user?.menu || []);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
    if (onNavigate) onNavigate();
  };

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/') ? 'active' : '';
  };

  return (
    <div className="sidebar">
      <div className="sidebar-content">
        <h4 className="sidebar-title">Gestión Galería</h4>
        {galeria && (
          <div className="sidebar-galeria-wrapper">
            <p className="sidebar-galeria-nombre">{galeria.nombre || galeria.name}</p>
            <button
              className="sidebar-galeria-cambiar"
              onClick={() => {
                navigate('/seleccion-galeria');
                if (onNavigate) onNavigate();
              }}
              title="Cambiar galería"
            >
              <i className="bi bi-arrow-left-right"></i>
            </button>
          </div>
        )}
        
        {/* User Role Info */}
        <div className="sidebar-user-info">
          <div className="user-role-badge">
            <i className="bi bi-person-badge"></i>
            <span className="role-text">{userRole || 'Sin rol'}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {menus.map(menu => (
            <div key={menu.id} className="menu-item-wrapper">
              <Link 
                to={menu.path} 
                className={`sidebar-link ${isActive(menu.path)}`}
                title={menu.description}
                onClick={() => onNavigate && onNavigate()}
              >
                <i className={`bi ${menu.icon}`}></i>
                <span className="menu-label">{menu.label}</span>
              </Link>
            </div>
          ))}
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
