import React from 'react';
import { useNavigate } from 'react-router-dom';

const VerPadronActions = ({
  setShowModal,
  handleRenovar,
  setShowImprimirModal,
  handleCtaCteClick,
  onVerBase,
  handleCobranzaClick,
  handleCobranza2Click,
  onGestionar,
  onAyuda,
}) => {
  const navigate = useNavigate();

  return (
    <div className="row g-2 mb-2 align-items-center ver-padron-actions">
      <div className="col-6 col-md-2">
        <button
          className="btn btn-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-medium toolbar-btn"
          onClick={() => setShowModal(true)}
          title="Crear un nuevo registro en el padrón de tiendas"
        >
          <i className="bi bi-plus-lg me-2"></i>Agregar
        </button>
      </div>
      <div className="col-6 col-md-2">
        <button
          className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium toolbar-btn"
          onClick={handleRenovar}
          title="Renovar el contrato de la tienda seleccionada. Crea un nuevo registro y permite generar deudas para el nuevo periodo."
        >
          <i className="bi bi-arrow-repeat me-2"></i>Renovar
        </button>
      </div>
      <div className="col-6 col-md-2">
        <button
          className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium toolbar-btn"
          onClick={() => setShowImprimirModal(true)}
          title="Imprimir el listado completo del padrón con los filtros actuales"
        >
          <i className="bi bi-printer me-2"></i>Imprimir
        </button>
      </div>
      <div className="col-6 col-md-2">
        <button
          className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium toolbar-btn"
          onClick={onVerBase}
          title="Ver todos los datos de la tienda seleccionada en formato de ficha completa"
        >
          <i className="bi bi-database me-2"></i>Ver Base
        </button>
      </div>
      <div className="col-6 col-md-2">
        <button
          className="btn btn-outline-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-bold toolbar-btn"
          title="Registrar un cobro de alquiler o mantenimiento para la tienda seleccionada"
          onClick={async () => {
            const pendiente = handleCobranzaClick ? await handleCobranzaClick() : null;
            if (pendiente) {
              navigate('/mantenimiento/padron-tiendas/ver-padron/cobranza', { state: { tiendaData: pendiente } });
            }
          }}
        >
          <i className="bi bi-cash-coin me-2"></i>Cobranza
        </button>
      </div>
      <div className="col-6 col-md-2">
        <button
          className="btn btn-outline-success btn-sm w-100 d-flex align-items-center justify-content-center fw-bold toolbar-btn"
          title="Vista alternativa de cobranza con desglose de deudas pendientes por periodo"
          onClick={async () => {
            const selected = handleCobranza2Click ? await handleCobranza2Click() : null;
            if (selected) {
              navigate('/mantenimiento/padron-tiendas/ver-padron/cobranza2', { state: { tiendaData: selected } });
            }
          }}
        >
          <i className="bi bi-ui-checks-grid me-2"></i>Cobranza 2
        </button>
      </div>
      <div className="col-6 col-md-2">
        <button
          className="btn btn-outline-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-bold toolbar-btn"
          onClick={handleCtaCteClick}
          title="Cuenta Corriente: ver el historial de cargos y pagos de la tienda seleccionada"
        >
          <i className="bi bi-receipt me-2"></i>CTA. CTE.
        </button>
      </div>
      <div className="col-6 col-md-2">
        <button
          className="btn btn-outline-warning btn-sm w-100 d-flex align-items-center justify-content-center fw-medium toolbar-btn"
          onClick={onGestionar}
          title="Cambiar la situación del registro (ACTUAL, VENCIDO, LIBRE) de la tienda seleccionada"
        >
          <i className="bi bi-toggles me-2"></i>Gestionar
        </button>
      </div>
      <div className="col-6 col-md-2">
        <button
          className="btn btn-outline-info btn-sm w-100 d-flex align-items-center justify-content-center fw-medium toolbar-btn"
          onClick={onAyuda}
          title="Ver el manual de uso del módulo Padrón de Tiendas"
        >
          <i className="bi bi-question-circle me-2"></i>Ayuda
        </button>
      </div>
    </div>
  );
};

export default VerPadronActions;
