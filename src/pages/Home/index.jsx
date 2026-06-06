import { useContext, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { resolveEffectiveRole } from '../../utils/roleUtils';
import useMenusByRole from '../../hooks/useMenusByRole';
import { getSubmoduleHighlight } from '../../utils/submoduleHighlights';
import '../../styles/pages/Home.css';

function Home() {
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const userRole = resolveEffectiveRole(user);
  const menus = useMenusByRole(userRole, user?.menu || []);
  const navigate = useNavigate();

  // Obtener todos los submenus disponibles por rol + backend menu
  const availableModules = useMemo(() => {
    return menus.flatMap((menu) =>
      (menu.submenus || []).map((submenu) => ({
        id: submenu.id,
        label: submenu.label,
        path: submenu.path,
        icon: submenu.icon,
        description: submenu.description,
        menuParent: menu.label,
      }))
    );
  }, [menus]);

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
          {availableModules.map((module) => {
            const highlight = getSubmoduleHighlight(module.path);

            return (
              <div
                key={module.id}
                className={`module-card${highlight ? ` module-card--${highlight.tone}` : ''}`}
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
                {highlight && (
                  <span className={`module-card-badge module-card-badge--${highlight.tone}`}>
                    {highlight.label}
                  </span>
                )}
                <h3 className="module-title">{module.label}</h3>
                {module.description && (
                  <p className="module-description">{module.description}</p>
                )}
              </div>
            );
          })}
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
