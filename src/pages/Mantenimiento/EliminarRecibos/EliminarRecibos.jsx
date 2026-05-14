import React from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { useEliminarRecibos } from './hooks/useEliminarRecibos';
import EliminarRecibosForm from './components/EliminarRecibosForm';

function EliminarRecibos() {
  const hooks = useEliminarRecibos();

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Eliminación de Recibos Generados', path: '/mantenimiento/eliminar-recibos' }
  ];

  return (
    <div className="container-fluid">
      <Breadcrumb items={breadcrumbItems} />

      <div className="card shadow-sm">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-4">
            <div>
              <h1 className="h4 mb-1">Eliminación de Recibos Generados</h1>
              <p className="text-muted mb-0">Elimina recibos por rango de numeración</p>
            </div>
          </div>

          <EliminarRecibosForm
            reciboInicial={hooks.reciboInicial}
            setReciboInicial={hooks.setReciboInicial}
            reciboFinal={hooks.reciboFinal}
            setReciboFinal={hooks.setReciboFinal}
            handleAceptar={hooks.handleAceptar}
            handleSalir={hooks.handleSalir}
          />
        </div>
      </div>
    </div>
  );
}

export default EliminarRecibos;
