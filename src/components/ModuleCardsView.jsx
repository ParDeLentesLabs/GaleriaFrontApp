import { useContext, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import navigationConfig from '../data/navigationConfig.json';
import { hasRoleAccess, resolveEffectiveRole } from '../utils/roleUtils';
import '../styles/pages/Home.css';

/**
 * Componente wrapper que muestra tarjetas de submenús para un módulo específico
 * @param {string} menuId - ID del menú (ej: 'mantenimiento', 'comprobantes')
 */
function ModuleCardsView({ menuId }) {
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const userRole = resolveEffectiveRole(user);
  const navigate = useNavigate();

  // Obtener el menú y sus submenús
  const menuData = useMemo(() => {
    const menu = navigationConfig.menus.find(m => m.id === menuId);
    
    if (!menu) {
      return null;
    }

    // Filtrar submenús por rol
    const submenus = menu.submenus
      ? menu.submenus.filter(submenu => hasRoleAccess(submenu.roles, userRole))
      : [];

    return {
      menu,
      submenus
    };
  }, [menuId, userRole]);

  if (!menuData) {
    return (
      <div className="home-container">
        <div className="alert alert-warning">
          <p>Módulo no encontrado</p>
        </div>
      </div>
    );
  }

  const { menu, submenus } = menuData;

  const handleSubmenuClick = (path) => {
    navigate(path);
  };

  return (
    <div className="home-container">
      <div className="home-header mb-5">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', justifyContent: 'center', marginBottom: '1rem' }}>
          <i className={`bi ${menu.icon}`} style={{ fontSize: '2.5rem', color: '#345a7e' }}></i>
          <h1 className="fw-bold" style={{ margin: 0 }}>{menu.label}</h1>
        </div>
        {menu.description && (
          <p className="text-muted">{menu.description}</p>
        )}
      </div>

      {submenus.length > 0 ? (
        <div className="modules-grid">
          {submenus.map(submenu => (
            <div
              key={submenu.id}
              className="module-card"
              onClick={() => handleSubmenuClick(submenu.path)}
              role="button"
              tabIndex={0}
              onKeyPress={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  handleSubmenuClick(submenu.path);
                }
              }}
            >
              <div className="module-icon">
                <i className={`bi ${submenu.icon}`}></i>
              </div>
              <h3 className="module-title">{submenu.label}</h3>
              {submenu.description && (
                <p className="module-description">{submenu.description}</p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="alert alert-info">
          <p>No tienes acceso a ningún submódulo en este menú.</p>
        </div>
      )}
    </div>
  );
}

export default ModuleCardsView;
