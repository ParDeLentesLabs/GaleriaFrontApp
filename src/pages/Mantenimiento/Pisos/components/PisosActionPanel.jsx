import React from 'react';
import { MOTIVO_SOLO_CONSULTA } from '../../../../utils/roleUtils';

export default function PisosActionPanel({
  showCrearRango,
  setShowCrearRango,
  abrirModalAgregarPiso,
  cargarPisos,
  loading,
  soloConsulta = false,
}) {
  const motivo = soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined;
  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body">
        <div className="row g-2 align-items-center pisos-actions-row">
          <div className="col-auto">
            <button
              className="btn btn-primary"
              onClick={() => setShowCrearRango(!showCrearRango)}
              disabled={loading || soloConsulta}
              title={motivo}
            >
              <i className="bi bi-plus-circle me-2"></i>Crear Rango de Pisos
            </button>
          </div>
          <div className="col-auto">
            <button
              className="btn btn-success"
              onClick={abrirModalAgregarPiso}
              disabled={loading || soloConsulta}
              title={motivo}
            >
              <i className="bi bi-plus me-2"></i>Agregar Piso Individual
            </button>
          </div>
          <div className="col d-flex justify-content-end">
            <button
              className="btn btn-outline-secondary"
              onClick={cargarPisos}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise me-2"></i>Actualizar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}