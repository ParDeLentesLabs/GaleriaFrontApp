import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumb from '../../../components/Breadcrumb';
import { useLecturaLuz } from './hooks/useLecturaLuz';
import LecturaLuzHeader from './components/LecturaLuzHeader';
import LecturaLuzTable from './components/LecturaLuzTable';
import Spinner, { ButtonSpinner } from '../../../components/Spinner';
import ModalAyuda from '../../../components/ModalAyuda';
import VisorImpresion from '../../../components/impresion/VisorImpresion';
import { AYUDA } from '../../../data/ayudaContent';
import '../../../styles/pages/LecturaLuz.css';
import BotonQueGraba from '../../../components/BotonQueGraba';

function LecturaLuz() {
  const hooks = useLecturaLuz();
  const [showAyuda, setShowAyuda] = useState(false);

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Impresión de Lectura de Luz', path: '/mantenimiento/lectura-luz' },
  ];

  return (
    <div className="container-fluid lectura-luz-wrapper">
      <Breadcrumb items={breadcrumbItems} />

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
              Imprima la hoja, salga a leer los medidores y anote aquí la <strong>Lectura Actual</strong> de cada uno:
              queda como <strong>lectura manual</strong> de la tienda. Para pasarla a L. Actual y generar la deuda use{' '}
              <Link to="/comprobantes/deuda-energia-electrica">Cálculo de Consumo de Energía Eléctrica</Link> (pasos 2 y 3).
            </span>
          </div>

          <div className="lectura-luz-actions mb-3">
            <span className="me-auto small text-muted">
              {hooks.pendientes > 0 ? `${hooks.pendientes} lectura(s) sin guardar` : 'Sin cambios pendientes'}
            </span>

            <button className="btn btn-outline-info btn-sm" onClick={() => setShowAyuda(true)}>
              <i className="bi bi-question-circle me-1" />Ayuda
            </button>
            {/* Sin cambios va de contorno: deshabilitado y azul lleno parecía activo. */}
            <BotonQueGraba
              className={`btn ${hooks.pendientes > 0 ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={hooks.handleGuardar}
              disabled={hooks.saving || hooks.loading || hooks.pendientes === 0}
            >
              {hooks.saving
                ? <><ButtonSpinner />Guardando...</>
                : <><i className="bi bi-check2-circle me-1" />Guardar Lecturas{hooks.pendientes > 0 ? ` (${hooks.pendientes})` : ''}</>}
            </BotonQueGraba>
            <button
              className="btn btn-outline-secondary"
              onClick={hooks.handleImprimir}
              disabled={hooks.loading}
            >
              <i className="bi bi-printer me-1" />Imprimir
            </button>
            <button
              className="btn btn-outline-success"
              onClick={hooks.handleExcel}
              disabled={hooks.loading || hooks.rows.length === 0}
              title="Descarga la hoja en Excel: puesto, nombre, lectura anterior, actual y consumo"
            >
              <i className="bi bi-file-earmark-excel me-1" />Excel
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
              onLecturaChange={hooks.handleLecturaChange}
            />
          )}
        </div>
      </div>

      {hooks.visor && (
        <VisorImpresion
          documento={hooks.visor}
          onCerrar={hooks.handleCerrarVisor}
          subtitulo="Hoja para salir a leer los medidores: la lectura actual se anota a mano"
        />
      )}

      <ModalAyuda
        show={showAyuda}
        onClose={() => setShowAyuda(false)}
        content={AYUDA['lectura-luz']}
      />
    </div>
  );
}

export default LecturaLuz;
