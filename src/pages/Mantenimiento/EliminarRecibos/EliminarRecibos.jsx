import React, { useState } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { useEliminarRecibos } from './hooks/useEliminarRecibos';
import EliminarRecibosForm from './components/EliminarRecibosForm';
import ModalAyuda from '../../../components/ModalAyuda';
import { AYUDA } from '../../../data/ayudaContent';

const breadcrumbItems = [
  { label: 'Mantenimiento', path: '/mantenimiento' },
  { label: 'Eliminación de Recibos Generados', path: '/mantenimiento/eliminar-recibos' },
];

function EliminarRecibos() {
  const hooks = useEliminarRecibos();
  const [showAyuda, setShowAyuda] = useState(false);

  return (
    <div className="container-fluid">
      <Breadcrumb items={breadcrumbItems} />

      {hooks.toast && (
        <div
          className={`alert alert-${hooks.toast.type} alert-dismissible position-fixed top-0 end-0 m-3`}
          style={{ zIndex: 1090 }}
          role="alert"
        >
          {hooks.toast.msg}
          <button type="button" className="btn-close" onClick={() => hooks.setToast(null)} />
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-4">
            <div>
              <h1 className="h4 mb-1">Eliminación de Recibos Generados</h1>
              <p className="text-muted mb-0">
                Busca por rango de recibo, selecciona los registros y elimínalos de CtaCte
              </p>
            </div>
            <button className="btn btn-outline-info btn-sm" onClick={() => setShowAyuda(true)}>
              <i className="bi bi-question-circle me-1" />Ayuda
            </button>
          </div>

          <EliminarRecibosForm
            reciboDesde={hooks.reciboDesde}
            setReciboDesde={hooks.setReciboDesde}
            reciboHasta={hooks.reciboHasta}
            setReciboHasta={hooks.setReciboHasta}
            filas={hooks.filas}
            seleccionados={hooks.seleccionados}
            buscando={hooks.buscando}
            eliminando={hooks.eliminando}
            confirmar={hooks.confirmar}
            error={hooks.error}
            handleBuscar={hooks.handleBuscar}
            toggleFila={hooks.toggleFila}
            toggleTodos={hooks.toggleTodos}
            handleEliminar={hooks.handleEliminar}
            handleConfirmar={hooks.handleConfirmar}
            handleCancelarConfirmar={hooks.handleCancelarConfirmar}
            handleSalir={hooks.handleSalir}
          />
        </div>
      </div>
      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['eliminar-recibos']} />
    </div>
  );
}

export default EliminarRecibos;
