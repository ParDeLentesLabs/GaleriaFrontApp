import React, { useMemo, useContext } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';
import { AuthContext } from '../../context/AuthContext';
import { resolveEffectiveRole } from '../../utils/roleUtils';
import useMenusByRole from '../../hooks/useMenusByRole';

import ReporteVentasView from './Ventas';
import ReporteOcupacionView from './Ocupacion';
import ReporteGananciasView from './Ganancias';
import DetalleIngresosView from './DetalleIngresos';

const SUBMODULE_COMPONENTS = {
  'ventas':           ReporteVentasView,
  'ocupacion':        ReporteOcupacionView,
  'ganancias':        ReporteGananciasView,
  'detalle-ingresos': DetalleIngresosView,
};

function NotImplementedSubmoduleView() {
  return (
    <div className="card shadow-sm">
      <div className="card-body text-center p-5">
        <i className="bi bi-cone-striped display-1 text-warning mb-3 d-block"></i>
        <h3>Submódulo en Desarrollo</h3>
        <p className="text-muted">Esta sección estará disponible próximamente.</p>
      </div>
    </div>
  );
}

function SubmoduloReporte() {
  const { submoduloId } = useParams();
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const userRole = resolveEffectiveRole(user);
  const menus = useMenusByRole(userRole, user?.menu || []);

  const submenu = useMemo(() => {
    const menuReportes = menus.find((menu) => menu.id === 'reportes');
    return menuReportes?.submenus.find((item) => item.path.endsWith(`/${submoduloId}`)) || null;
  }, [submoduloId, menus]);

  if (!submenu) {
    return (
      <div className="container-fluid">
        <div className="alert alert-warning">Submódulo no encontrado.</div>
      </div>
    );
  }

  const breadcrumbItems = [
    { label: 'Reportes', path: '/reportes' },
    { label: submenu.label, path: submenu.path },
  ];

  const SubmoduleComponent = SUBMODULE_COMPONENTS[submoduloId] || NotImplementedSubmoduleView;

  return (
    <div className="container-fluid comprobantes-submodule-container">
      <Breadcrumb items={breadcrumbItems} />

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="comprobantes-submodule-toolbar d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h4 mb-1">{submenu.label}</h1>
              <p className="text-muted mb-0">{submenu.description || 'Submodulo de reportes'}</p>
            </div>
            <div className="comprobantes-submodule-actions">
              <button className="btn btn-outline-secondary" onClick={() => navigate('/reportes')}>
                <i className="bi bi-arrow-left me-1" /> Volver
              </button>
            </div>
          </div>
        </div>
      </div>

      <SubmoduleComponent onBack={() => navigate('/reportes')} />
    </div>
  );
}

export default SubmoduloReporte;
