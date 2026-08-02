import React, { useMemo, useContext, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';
import ModalAyuda from '../../components/ModalAyuda';
import AccesoDenegado, { ModuloNoEncontrado } from '../../components/AccesoDenegado';
import { AYUDA } from '../../data/ayudaContent';
import { AuthContext } from '../../context/AuthContext';
import { resolveEffectiveRole } from '../../utils/roleUtils';
import useMenusByRole from '../../hooks/useMenusByRole';

import ImpuestosConstantesPage from './Constantes/ImpuestosConstantesPage';
import ImpuestosPeriodosPage from './Periodos/ImpuestosPeriodosPage';
import ImpuestosGenerarPage from './Generar/ImpuestosGenerarPage';
import ImpuestosSunatPage from './Sunat/ImpuestosSunatPage';
import ImpuestosPorPeriodoPage from './PorPeriodo/ImpuestosPorPeriodoPage';
import ImpuestosReportePage from './Reporte/ImpuestosReportePage';

const SUBMODULE_COMPONENTS = {
  'constantes':  ImpuestosConstantesPage,
  'periodos':    ImpuestosPeriodosPage,
  'generar':     ImpuestosGenerarPage,
  'sunat':       ImpuestosSunatPage,
  'por-periodo': ImpuestosPorPeriodoPage,
  'reporte':     ImpuestosReportePage,
};

function NotImplementedView() {
  return (
    <div className="card shadow-sm">
      <div className="card-body text-center p-5">
        <i className="bi bi-cone-striped display-1 text-warning mb-3 d-block" />
        <h3>Submódulo en Desarrollo</h3>
        <p className="text-muted">Esta sección estará disponible próximamente.</p>
      </div>
    </div>
  );
}

function SubmoduloImpuesto() {
  const { submoduloId } = useParams();
  const navigate = useNavigate();
  const [showAyuda, setShowAyuda] = useState(false);
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const userRole = resolveEffectiveRole(user);
  const menus = useMenusByRole(userRole, user?.menu || []);

  const submenu = useMemo(() => {
    const menuImpuestos = menus.find((menu) => menu.id === 'impuestos');
    return menuImpuestos?.submenus.find((item) => item.path.endsWith(`/${submoduloId}`)) || null;
  }, [submoduloId, menus]);

  if (!submenu) {
    return SUBMODULE_COMPONENTS[submoduloId]
      ? <AccesoDenegado modulo="este módulo de impuestos" backPath="/impuestos" backLabel="Ir a Impuestos" />
      : <ModuloNoEncontrado backPath="/impuestos" backLabel="Ir a Impuestos" />;
  }

  const breadcrumbItems = [
    { label: 'Impuestos', path: '/impuestos' },
    { label: submenu.label, path: submenu.path },
  ];

  const SubmoduleComponent = SUBMODULE_COMPONENTS[submoduloId] || NotImplementedView;

  return (
    <div className="container-fluid impuestos-submodule-container">
      <Breadcrumb items={breadcrumbItems} />

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h4 mb-1">{submenu.label}</h1>
              <p className="text-muted mb-0">{submenu.description || 'Módulo de impuestos'}</p>
            </div>
            <div className="d-flex gap-2">
              {AYUDA[submoduloId] && (
                <button className="btn btn-outline-info btn-sm" onClick={() => setShowAyuda(true)} title="Manual del módulo">
                  <i className="bi bi-question-circle me-1" />Ayuda
                </button>
              )}
              <button className="btn btn-outline-secondary" onClick={() => navigate('/impuestos')}>
                <i className="bi bi-arrow-left me-1" /> Volver
              </button>
            </div>
          </div>
        </div>
      </div>

      <SubmoduleComponent onBack={() => navigate('/impuestos')} />

      <ModalAyuda
        show={showAyuda}
        onClose={() => setShowAyuda(false)}
        content={AYUDA[submoduloId]}
      />
    </div>
  );
}

export default SubmoduloImpuesto;
