import React, { useMemo } from 'react';
import { useContext } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';
import { AuthContext } from '../../context/AuthContext';
import { resolveEffectiveRole } from '../../utils/roleUtils';
import useMenusByRole from '../../hooks/useMenusByRole';
import '../../styles/pages/ComprobantesSubmodulos.css';
import {
  AnulacionRecibosView,
  CobranzasView,
  ControlCobranzaUsuariosView,
  CuentaCorrienteView,
  DeudaAlquilerView,
  DeudaArbitriosView,
  DeudaEnergiaView,
  DeudasVariasView,
  DescuentosView,
  EgresoCajaView,
  GastosMantenimientoView,
  GastosView,
  RecibosMantenimientoView,
} from './submodules';
import NotImplementedSubmoduleView from './submodules/NotImplementedSubmoduleView';

const SUBMODULE_COMPONENTS = {
  'deuda-alquiler': DeudaAlquilerView,
  'deudas-varias': DeudasVariasView,
  'deuda-energia-electrica': DeudaEnergiaView,
  'deuda-arbitrios': DeudaArbitriosView,
  'gastos-mantenimiento': GastosMantenimientoView,
  'cobranzas': CobranzasView,
  'egreso-caja': EgresoCajaView,
  'cta-cte': CuentaCorrienteView,
  'gastos': GastosView,
  'anulacion-recibos': AnulacionRecibosView,
  'recibos-mantenimiento': RecibosMantenimientoView,
  'control-usuarios': ControlCobranzaUsuariosView,
  'descuentos': DescuentosView,
};

function SubmoduloComprobante() {
  const { submoduloId } = useParams();
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const userRole = resolveEffectiveRole(user);
  const menus = useMenusByRole(userRole, user?.menu || []);

  const submenu = useMemo(() => {
    const menuComprobantes = menus.find((menu) => menu.id === 'comprobantes');
    return menuComprobantes?.submenus.find((item) => item.path.endsWith(`/${submoduloId}`)) || null;
  }, [submoduloId, menus]);

  if (!submenu) {
    return (
      <div className="container-fluid">
        <div className="alert alert-warning">Submódulo no encontrado.</div>
      </div>
    );
  }

  const breadcrumbItems = [
    { label: 'Comprobantes', path: '/comprobantes' },
    { label: submenu.label, path: submenu.path },
  ];

  const SubmoduleComponent = SUBMODULE_COMPONENTS[submoduloId] || NotImplementedSubmoduleView;

  return (
    <div className="container-fluid comprobantes-submodule-container">
      <Breadcrumb items={breadcrumbItems} />

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="comprobantes-submodule-toolbar">
            <div>
              <h1 className="h4 mb-1">{submenu.label}</h1>
              <p className="text-muted mb-0">{submenu.description || 'Submodulo de comprobantes'}</p>
            </div>
            <div className="comprobantes-submodule-actions">
              <button className="btn btn-outline-secondary" onClick={() => navigate('/comprobantes')}>
                <i className="bi bi-arrow-left me-1" /> Volver a Comprobantes
              </button>
            </div>
          </div>
        </div>
      </div>

      <SubmoduleComponent onBack={() => navigate('/comprobantes')} />
    </div>
  );
}

export default SubmoduloComprobante;
