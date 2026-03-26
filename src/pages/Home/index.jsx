import { useContext, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import navigationConfig from '../../data/navigationConfig.json';
import { hasRoleAccess, resolveEffectiveRole } from '../../utils/roleUtils';
import '../../styles/pages/Home.css';

function Home() {
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const userRole = resolveEffectiveRole(user);
  const navigate = useNavigate();

  // Obtener todos los submenus disponibles para el rol actual
  const availableModules = useMemo(() => {
    const modules = [];
    
    navigationConfig.menus.forEach(menu => {
      // Verificar si el menú está disponible para el rol
      if (hasRoleAccess(menu.roles, userRole)) {
        // Agregar submenus disponibles
        if (menu.submenus && Array.isArray(menu.submenus)) {
          menu.submenus.forEach(submenu => {
            if (hasRoleAccess(submenu.roles, userRole)) {
              modules.push({
                id: submenu.id,
                label: submenu.label,
                path: submenu.path,
                icon: submenu.icon,
                description: submenu.description,
                menuParent: menu.label
              });
            }
          });
        }
      }
    });
    
    return modules;
  }, [userRole]);

  const handleModuleClick = (path) => {
    navigate(path);
  };

  return (
    <div className="home-container">
      <div className="home-header mb-5">
        <h1 className="fw-bold">Módulos Disponibles</h1>
        <p className="text-muted">Accede a los módulos según tu rol de usuario</p>
      </div>

      {availableModules.length > 0 ? (
        <div className="modules-grid">
          {availableModules.map(module => (
            <div
              key={module.id}
              className="module-card"
              onClick={() => handleModuleClick(module.path)}
              role="button"
              tabIndex={0}
              onKeyPress={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  handleModuleClick(module.path);
                }
              }}
            >
              <div className="module-icon">
                <i className={`bi ${module.icon}`}></i>
              </div>
              <h3 className="module-title">{module.label}</h3>
              {module.description && (
                <p className="module-description">{module.description}</p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="alert alert-info">
          <p>No tienes acceso a ningún módulo.</p>
        </div>
      )}
    </div>
  );
}

export default Home;
