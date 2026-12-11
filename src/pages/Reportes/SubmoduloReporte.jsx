import React, { useMemo, useContext, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';
import ModalAyuda from '../../components/ModalAyuda';
import AccesoDenegado, { ModuloNoEncontrado } from '../../components/AccesoDenegado';
import { AYUDA } from '../../data/ayudaContent';
import { AuthContext } from '../../context/AuthContext';
import { resolveEffectiveRole } from '../../utils/roleUtils';
import useMenusByRole from '../../hooks/useMenusByRole';

import ReporteVentasView from './Ventas';
import ReporteOcupacionView from './Ocupacion';
import ReporteGananciasView from './Ganancias';
import DetalleIngresosView from './DetalleIngresos';
import MovimientoCajaView from './MovimientoCaja';
import RecibosAnuladosView from './RecibosAnulados';
import CobrosAnulacionesView from './CobrosAnulaciones';
import FechasVencimientoView from './FechasVencimiento';
import DetalleGastosView from './DetalleGastos';
import DeudasMantenimientoView from './DeudasMantenimiento';
import AcumuladoIngresosView from './AcumuladoIngresos';
import AcumuladoEgresosView from './AcumuladoEgresos';
import ReporteDeudoresView from './Deudores';
import ReportePorConceptoView from './PorConcepto';
import DeudaCobranzaView from './DeudaCobranza';

const SUBMODULE_COMPONENTS = {
  'ventas':                ReporteVentasView,
  'ocupacion':             ReporteOcupacionView,
  'ganancias':             ReporteGananciasView,
  'detalle-ingresos':      DetalleIngresosView,
  'movimiento-caja':       MovimientoCajaView,
  'recibos-anulados':      RecibosAnuladosView,
  'cobros-anulaciones':    CobrosAnulacionesView,
  'fechas-vencimiento':    FechasVencimientoView,
  'detalle-gastos':        DetalleGastosView,
  'deudas-mantenimiento':  DeudasMantenimientoView,
  'acumulado-ingresos':    AcumuladoIngresosView,
  'acumulado-egresos':     AcumuladoEgresosView,
  'deudores':              ReporteDeudoresView,
  'por-concepto':          ReportePorConceptoView,
  'deuda-cobranza':        DeudaCobranzaView,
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
  const [showAyuda, setShowAyuda] = useState(false);
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const userRole = resolveEffectiveRole(user);
  const menus = useMenusByRole(userRole, user?.menu || []);

  const submenu = useMemo(() => {
    const menuReportes = menus.find((menu) => menu.id === 'reportes');
    return menuReportes?.submenus.find((item) => item.path.endsWith(`/${submoduloId}`)) || null;
  }, [submoduloId, menus]);

  if (!submenu) {
    return SUBMODULE_COMPONENTS[submoduloId]
      ? <AccesoDenegado modulo="este reporte" backPath="/reportes" backLabel="Ir a Reportes" />
      : <ModuloNoEncontrado backPath="/reportes" backLabel="Ir a Reportes" />;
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
              <p className="text-muted mb-0">{submenu.description || 'Submódulo de reportes'}</p>
            </div>
            <div className="comprobantes-submodule-actions d-flex gap-2">
              {AYUDA[submoduloId] && (
                <button className="btn btn-outline-info" onClick={() => setShowAyuda(true)} title="Manual del módulo">
                  <i className="bi bi-question-circle me-1" />Ayuda
                </button>
              )}
              <button className="btn btn-outline-secondary" onClick={() => navigate('/reportes')}>
                <i className="bi bi-arrow-left me-1" /> Volver
              </button>
            </div>
          </div>
        </div>
      </div>

      <SubmoduleComponent onBack={() => navigate('/reportes')} />

      <ModalAyuda
        show={showAyuda}
        onClose={() => setShowAyuda(false)}
        content={AYUDA[submoduloId]}
      />
    </div>
  );
}

export default SubmoduloReporte;
