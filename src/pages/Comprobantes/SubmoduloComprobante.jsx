import React, { useMemo, useState } from 'react';
import { useContext } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';
import ModalAyuda from '../../components/ModalAyuda';
import AccesoDenegado, { ModuloNoEncontrado } from '../../components/AccesoDenegado';
import { AYUDA } from '../../data/ayudaContent';
import { AuthContext } from '../../context/AuthContext';
import { resolveEffectiveRole } from '../../utils/roleUtils';
import useMenusByRole from '../../hooks/useMenusByRole';
import '../../styles/pages/ComprobantesSubmodulos.css';

import AnulacionRecibosView from './AnulacionRecibos';
import ControlCobranzaUsuariosView from './ControlCobranza';
import CuentaCorrienteView from './CuentaCorriente';
import DeudaAlquilerView from './DeudaAlquiler';
import DeudaArbitriosView from './DeudaArbitrios';
import DeudaServicioView from './DeudaServicio';
import DeudasVariasView from './DeudasVarias';
import DescuentosView from './Descuentos';
import EgresoCajaView from './EgresoCaja';
import GastosView from './Gastos';
import GastosMantenimientoView from './GastosMantenimiento';
import RecibosMantenimientoView from './RecibosMantenimiento';
import NotImplementedSubmoduleView from './NotImplemented';

// Energia y agua son la misma pantalla de lectura de medidores; solo cambia el
// servicio. Cada menu conserva su ruta y el combo de la pantalla salta entre ambos.
const DeudaEnergiaView = () => <DeudaServicioView servicio="luz" />;
const DeudaAguaView    = () => <DeudaServicioView servicio="agua" />;

const SUBMODULE_COMPONENTS = {
  'deuda-alquiler': DeudaAlquilerView,
  'deudas-varias': DeudasVariasView,
  'deuda-energia-electrica': DeudaEnergiaView,
  'deuda-agua': DeudaAguaView,
  'deuda-arbitrios': DeudaArbitriosView,
  'gastos-mantenimiento': GastosMantenimientoView,
  'egreso-caja': EgresoCajaView,
  'cta-cte': CuentaCorrienteView,
  'gastos': GastosView,
  'anulacion-recibos': AnulacionRecibosView,
  'recibos-mantenimiento': RecibosMantenimientoView,
  'consulta-cobranzas': ControlCobranzaUsuariosView,
  'descuentos': DescuentosView,
};

function SubmoduloComprobante() {
  const { submoduloId } = useParams();
  const navigate = useNavigate();
  const [showAyuda, setShowAyuda] = useState(false);
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const userRole = resolveEffectiveRole(user);
  const menus = useMenusByRole(userRole, user?.menu || []);

  const submenu = useMemo(() => {
    const menuComprobantes = menus.find((menu) => menu.id === 'comprobantes');
    return menuComprobantes?.submenus.find((item) => item.path.endsWith(`/${submoduloId}`)) || null;
  }, [submoduloId, menus]);

  if (!submenu) {
    return SUBMODULE_COMPONENTS[submoduloId]
      ? <AccesoDenegado modulo="este comprobante" backPath="/comprobantes" backLabel="Ir a Comprobantes" />
      : <ModuloNoEncontrado backPath="/comprobantes" backLabel="Ir a Comprobantes" />;
  }

  if (submoduloId === 'cobranzas') {
    return <Navigate to="/mantenimiento/padron-tiendas/ver-padron/cobranza" replace />;
  }

  const breadcrumbItems = [
    { label: 'Comprobantes', path: '/comprobantes' },
    { label: submenu.label, path: submenu.path },
  ];

  const SubmoduleComponent = SUBMODULE_COMPONENTS[submoduloId] || NotImplementedSubmoduleView;

  return (
    <div className="container-fluid comprobantes-submodule-container">
      <Breadcrumb items={breadcrumbItems} />

      {submoduloId !== 'cobranzas' && (
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <div className="comprobantes-submodule-toolbar">
              <div>
                <h1 className="h4 mb-1">{submenu.label}</h1>
                <p className="text-muted mb-0">{submenu.description || 'Submodulo de comprobantes'}</p>
              </div>
              <div className="comprobantes-submodule-actions d-flex gap-2">
                {AYUDA[submoduloId] && (
                  <button className="btn btn-outline-info btn-sm" onClick={() => setShowAyuda(true)} title="Manual del módulo">
                    <i className="bi bi-question-circle me-1" />Ayuda
                  </button>
                )}
                <button className="btn btn-outline-secondary" onClick={() => navigate('/comprobantes')}>
                  <i className="bi bi-arrow-left me-1" /> Volver
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <SubmoduleComponent onBack={() => navigate('/comprobantes')} />

      <ModalAyuda
        show={showAyuda}
        onClose={() => setShowAyuda(false)}
        content={AYUDA[submoduloId]}
      />
    </div>
  );
}

export default SubmoduloComprobante;
