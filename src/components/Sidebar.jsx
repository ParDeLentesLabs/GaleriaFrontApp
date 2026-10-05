import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import useMenusByRole from '../hooks/useMenusByRole';
import useModulos from '../hooks/useModulos';
import { resolveEffectiveRole } from '../utils/roleUtils';
import '../styles/components/Sidebar.css';

const ADMIN_ROLES = new Set(['SuperAdmin', 'AdminGaleria']);

function Sidebar({ onNavigate }) {
  const location = useLocation();
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const userRole = resolveEffectiveRole(user);

  const galeria = JSON.parse(localStorage.getItem('selectedGaleria') || 'null');
  const menus = useMenusByRole(userRole, user?.menu || []);
  const { tiene } = useModulos();

  const handleLogout = () => {
    authContext?.logout();
    navigate('/', { replace: true });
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

        {ADMIN_ROLES.has(userRole) && (
          <div className="mt-auto pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.15)' }}>
            {/* El SuperAdmin ya tiene «Claves de Acceso» en Mantenimiento; el administrador de galería gestiona
                los usuarios de sus galerías desde aquí. */}
            {userRole === 'AdminGaleria' && !user?.isSuperAdmin && (
              <Link
                to="/accesos"
                className={`sidebar-link ${isActive('/accesos')}`}
                title="Usuarios de sus galerías"
                onClick={() => onNavigate && onNavigate()}
              >
                <i className="bi bi-people-fill" />
                <span className="menu-label">Usuarios y accesos</span>
              </Link>
            )}
            {/* Estado del Sistema es del SuperAdmin (módulo 11): al administrador de galería la API le respondía 403. */}
            {tiene(11) && (
              <Link
                to="/mantenimiento/salud-sistema"
                className={`sidebar-link ${isActive('/mantenimiento/salud-sistema')}`}
                title="Estado del sistema"
                onClick={() => onNavigate && onNavigate()}
              >
                <i className="bi bi-hdd-rack-fill" />
                <span className="menu-label">Estado del Sistema</span>
              </Link>
            )}
          </div>
        )}

        <button className="sidebar-logout" onClick={handleLogout}>
          <i className="bi bi-box-arrow-right"></i>
          Salir
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
