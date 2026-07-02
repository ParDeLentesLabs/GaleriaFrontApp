import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Breadcrumb from '../../../../../components/Breadcrumb';
import CobranzasView from '../../../../Comprobantes/Cobranzas';
import { mantenimientoService } from '../../../../../api/services';
import ModalAyuda from '../../../../../components/ModalAyuda';
import { AYUDA } from '../../../../../data/ayudaContent';

function CobranzaPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [showAyuda, setShowAyuda] = useState(false);
  const tiendaData = location.state?.tiendaData;
  const [resolvedTiendaData, setResolvedTiendaData] = useState(null);

  useEffect(() => {
    if (tiendaData) return;

    const tienda = searchParams.get('tienda') || undefined;
    const reg = searchParams.get('reg') || undefined;
    if (!tienda && !reg) {
      navigate('/mantenimiento/padron-tiendas/ver-padron', { replace: true });
      return;
    }

    const load = async () => {
      try {
        const data = tienda
          ? await mantenimientoService.getSituacionActualByTienda(tienda)
          : await mantenimientoService.getSituacionActualByReg(Number(reg) || 0);
        const list = Array.isArray(data) ? data : data?.data || [];
        if (list.length) {
          setResolvedTiendaData(list[0]);
          return;
        }
      } catch {
      }
      navigate('/mantenimiento/padron-tiendas/ver-padron', { replace: true });
    };

    load();
  }, [tiendaData, navigate, searchParams]);

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Padron de Tiendas', path: '/mantenimiento/padron-tiendas' },
    { label: 'Ver Padron', path: '/mantenimiento/padron-tiendas/ver-padron' },
    { label: 'Cobranza', path: '/mantenimiento/padron-tiendas/ver-padron/cobranza' }
  ];

  if (!tiendaData && !resolvedTiendaData) return null;

  return (
    <div className="container-fluid ver-padron-page">
      <div className="d-flex justify-content-between align-items-center">
        <Breadcrumb items={breadcrumbItems} />
        <button className="btn btn-outline-info btn-sm mb-2" onClick={() => setShowAyuda(true)}>
          <i className="bi bi-question-circle me-1" />Ayuda
        </button>
      </div>
      <CobranzasView
        tiendaData={tiendaData || resolvedTiendaData}
        onBack={() => navigate(-1)}
      />

      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['cobranzas']} />
    </div>
  );
}

export default CobranzaPage;
