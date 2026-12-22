import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MOTIVO_SOLO_CONSULTA } from '../../../../../utils/roleUtils';

const VerPadronActions = ({
  setShowModal,
  handleRenovar,
  handleHistorial,
  setShowImprimirModal,
  armandoImpresion = false,
  handleCtaCteClick,
  handleCobranza2Click,
  onGestionar,
  onAyuda,
  soloConsulta = false,
}) => {
  const navigate = useNavigate();
  // El rol de consulta ve apagados los botones que registran o modifican, con el motivo (B-34; la API también lo impide).
  const motivo = soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined;

  return (
    <div className="row g-2 mb-2 align-items-center ver-padron-actions">
      <div className="col-6 col-md-2">
        <button
          className="btn btn-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-medium toolbar-btn"
          onClick={() => setShowModal(true)}
          disabled={soloConsulta}
          title={motivo ?? 'Crear un nuevo registro en el padrón de tiendas'}
        >
          <i className="bi bi-plus-lg me-2"></i>Agregar
        </button>
      </div>
      <div className="col-6 col-md-2">
        <button
          className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium toolbar-btn"
          onClick={handleRenovar}
          disabled={soloConsulta}
          title={motivo ?? 'Ampliar o renovar el contrato seleccionado: sumar meses con una adenda (mismo contrato) o registrar el contrato nuevo a continuación (con su Reg y sus cuotas).'}
        >
          <i className="bi bi-arrow-repeat me-2"></i>
          {/* En anchos chicos la columna no da para el nombre completo: el título lo explica. */}
          <span className="d-none d-xl-inline">Ampliar o renovar</span>
          <span className="d-xl-none">Ampliar</span>
        </button>
      </div>
      <div className="col-6 col-md-2">
        <button
          className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium toolbar-btn"
          onClick={handleHistorial}
          title="Historial del cliente: todos sus contratos, renovaciones, saldos y memorándums"
        >
          <i className="bi bi-clock-history me-2"></i>Historial
        </button>
      </div>
      <div className="col-6 col-md-2">
        <button
          className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium toolbar-btn"
          onClick={() => setShowImprimirModal(true)}
          disabled={armandoImpresion}
          title="Imprimir el listado completo del padrón con los filtros actuales (todas las páginas)"
        >
          <i className="bi bi-printer me-2"></i>{armandoImpresion ? 'Armando…' : 'Imprimir'}
        </button>
      </div>
      <div className="col-6 col-md-2">
        <button
          className="btn btn-outline-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-bold toolbar-btn"
          disabled={soloConsulta}
          title={motivo ?? 'Registrar un cobro de alquiler o mantenimiento para la tienda seleccionada'}
          onClick={async () => {
            const selected = handleCobranza2Click ? await handleCobranza2Click() : null;
            if (selected) {
              navigate('/mantenimiento/padron-tiendas/ver-padron/cobranza', { state: { tiendaData: selected } });
            }
          }}
        >
          <i className="bi bi-cash-coin me-2"></i>Cobranza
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
          disabled={soloConsulta}
          title={motivo ?? 'Cambiar la situación del registro (ACTUAL, VENCIDO, LIBRE) de la tienda seleccionada'}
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
