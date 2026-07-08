import React, { useState } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { useLecturaLuz } from './hooks/useLecturaLuz';
import LecturaLuzHeader from './components/LecturaLuzHeader';
import LecturaLuzTable from './components/LecturaLuzTable';
import Spinner from '../../../components/Spinner';
import ModalAyuda from '../../../components/ModalAyuda';
import { AYUDA } from '../../../data/ayudaContent';
import '../../../styles/pages/LecturaLuz.css';

function LecturaLuz() {
  const hooks = useLecturaLuz();
  const [showAyuda, setShowAyuda] = useState(false);

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Lectura de Luz', path: '/mantenimiento/lectura-luz' },
  ];

  return (
    <div className="container-fluid lectura-luz-wrapper">
      <Breadcrumb items={breadcrumbItems} />

      {hooks.toast && (
        <div className={`alert alert-${hooks.toast.type} py-2 mb-3`} role="alert">
          {hooks.toast.msg}
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-body p-4">
          <LecturaLuzHeader
            selectedGaleria={hooks.selectedGaleria}
            user={hooks.user}
            fecha={hooks.fecha}
            hora={hooks.hora}
          />

          {/* Guía rápida */}
          <div className="alert alert-info border-0 py-2 px-3 mb-3 d-flex flex-wrap gap-2 align-items-center" style={{ fontSize: '0.80rem' }}>
            <i className="bi bi-lightning-fill text-warning" />
            <span>
              Ingresa la <strong>Lectura Actual</strong> de cada medidor. El consumo se calcula automáticamente
              (Actual − Anterior). El importe = Consumo × Tarifa kWh.
            </span>
            <span className="text-muted">· Presiona <kbd>Tab</kbd> o <kbd>Enter</kbd> para pasar al siguiente campo.</span>
          </div>

          <div className="lectura-luz-actions mb-3">
            <div className="d-flex align-items-center gap-2 me-auto lectura-factor-group">
              <label className="form-label mb-0 fw-semibold small text-nowrap">
                Tarifa kWh (S/)
                <span
                  className="ms-1 text-muted"
                  title="Costo por kilowatt-hora según la tarifa eléctrica actual. Se aplica a todas las tiendas. Cámbiala si la tarifa de tu galería cambió."
                  style={{ cursor: 'help' }}
                >
                  <i className="bi bi-question-circle" style={{ fontSize: '0.75rem' }} />
                </span>
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="form-control form-control-sm"
                style={{ width: '90px' }}
                value={hooks.factor}
                onChange={e => hooks.handleFactorChange(e.target.value)}
                disabled={hooks.loading}
              />
            </div>

            <button className="btn btn-outline-info btn-sm" onClick={() => setShowAyuda(true)}>
              <i className="bi bi-question-circle me-1" />Ayuda
            </button>
            <button
              className="btn btn-primary"
              onClick={hooks.handleGuardar}
              disabled={hooks.saving || hooks.loading}
            >
              {hooks.saving
                ? <><span className="spinner-border spinner-border-sm me-1" />Guardando...</>
                : <><i className="bi bi-check2-circle me-1" />Guardar Lecturas</>}
            </button>
            <button
              className="btn btn-outline-secondary"
              onClick={hooks.handleImprimir}
              disabled={hooks.loading}
            >
              <i className="bi bi-printer me-1" />Imprimir
            </button>
            <button className="btn btn-outline-dark" onClick={hooks.handleSalir}>
              <i className="bi bi-box-arrow-left me-1" />Salir
            </button>
          </div>

          {hooks.loading ? (
            <Spinner />
          ) : hooks.error ? (
            <div className="alert alert-danger">{hooks.error}</div>
          ) : (
            <LecturaLuzTable
              rows={hooks.rows}
              lecturas={hooks.lecturas}
              onLecturaChange={hooks.handleLecturaChange}
            />
          )}
        </div>
      </div>

      <ModalAyuda
        show={showAyuda}
        onClose={() => setShowAyuda(false)}
        content={AYUDA['lectura-luz']}
      />
    </div>
  );
}

export default LecturaLuz;
