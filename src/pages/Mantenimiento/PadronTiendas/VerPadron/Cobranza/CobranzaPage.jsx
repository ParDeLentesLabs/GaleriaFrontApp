import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Breadcrumb from '../../../../../components/Breadcrumb';
import CobranzasView from '../../../../Comprobantes/Cobranzas';

function CobranzaPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const tiendaData = location.state?.tiendaData;

  useEffect(() => {
    // Si intentan acceder a la ruta directamente sin haber seleccionado un usuario
    if (!tiendaData) {
      navigate('/mantenimiento/padron-tiendas/ver-padron', { replace: true });
    }
  }, [tiendaData, navigate]);

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Padron de Tiendas', path: '/mantenimiento/padron-tiendas' },
    { label: 'Ver Padron', path: '/mantenimiento/padron-tiendas/ver-padron' },
    { label: 'Cobranza', path: '/mantenimiento/padron-tiendas/ver-padron/cobranza' }
  ];

  if (!tiendaData) return null;

  return (
    <div className="container-fluid ver-padron-page">
      <Breadcrumb items={breadcrumbItems} />
      <CobranzasView 
        tiendaData={tiendaData} 
        onBack={() => navigate(-1)} 
      />
    </div>
  );
}

export default CobranzaPage;
