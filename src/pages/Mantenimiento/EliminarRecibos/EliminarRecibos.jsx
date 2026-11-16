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

      <div className="card shadow-sm">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-4">
            <div>
              <h1 className="h4 mb-1">Eliminación de Recibos Generados</h1>
              <p className="text-muted mb-0">
                Busca por rango de recibo, marca los generados por error y elimínalos junto con su deuda en Cobranza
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
            eliminables={hooks.eliminables}
            seleccionados={hooks.seleccionados}
            resumen={hooks.resumen}
            buscando={hooks.buscando}
            buscado={hooks.buscado}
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
