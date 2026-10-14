import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Breadcrumb from '../../../components/Breadcrumb';
import { useTiendas } from './hooks/useTiendas';
import ModalAyuda from '../../../components/ModalAyuda';
import { AYUDA } from '../../../data/ayudaContent';
import TiendasTable from './components/TiendasTable';
import ModalCreateEditTienda from './components/Modals/ModalCreateEditTienda';
import ModalDeleteTienda from './components/Modals/ModalDeleteTienda';
import { exportXlsx } from '../../../utils/exportXlsx';
import { MOTIVO_SOLO_CONSULTA } from '../../../utils/roleUtils';

function Tiendas() {
  const hooks = useTiendas();
  // Consulta (Lector): ve y exporta el catálogo; los botones que graban quedan apagados con el motivo.
  const motivo = hooks.soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined;
  const [showAyuda, setShowAyuda] = useState(false);
  const location = useLocation();

  const isTopLevel = location.pathname === '/tiendas';
  const breadcrumbItems = isTopLevel
    ? [{ label: 'Tiendas', path: '/tiendas' }]
    : [{ label: 'Mantenimiento', path: '/mantenimiento' }, { label: 'Tiendas', path: '/mantenimiento/tiendas' }];

  if (!hooks.selectedGaleria) {
    return (
      <div className="container-fluid p-4">
        <div className="alert alert-warning">
          Selecciona una galería primero.
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid p-4">
      <Breadcrumb items={breadcrumbItems} />
      <div className="page-header mb-2">
        <h4 className="mb-0">
          <i className="bi bi-shop me-2"></i>
          Tiendas — {hooks.selectedGaleria.nombre || hooks.selectedGaleria.nombreComercial || `Galería ${hooks.selectedGaleria.id}`}
        </h4>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-info btn-sm" onClick={() => setShowAyuda(true)} title="Manual del módulo">
            <i className="bi bi-question-circle me-1" />Ayuda
          </button>
          {hooks.filteredLocales.length > 0 && (
            <button
              className="btn btn-outline-success btn-sm"
              title="Exportar a Excel"
              onClick={() => exportXlsx([
                { label: 'Número de tienda', value: r => r.codigo ?? '' },
                { label: 'Reg',         value: r => r.reg ?? '' },
                { label: 'Nombre',      value: r => r.nombre ?? '' },
                { label: 'Piso',        value: r => r.pisoTexto ?? '' },
                { label: 'Metraje',     value: r => r.metraje ?? '' },
                { label: 'F. Inicio',   value: r => r.fechaInicio ? r.fechaInicio.split('T')[0] : '' },
                { label: 'F. Fin',      value: r => r.fechaFin ? r.fechaFin.split('T')[0] : '' },
                { label: 'Pago Mensual',value: r => r.pagoMensual ?? '' },
                { label: 'Moneda',      value: r => r.moneda ?? '' },
                { label: 'Situación',   value: r => r.situacion ?? '' },
                { label: 'Activo',      value: r => r.activo === 'S' ? 'Sí' : 'No' },
                { label: 'UPE',         value: r => r.upe ?? '' },
              ], hooks.filteredLocales, 'Tiendas.xlsx')}
            >
              <i className="bi bi-file-earmark-excel me-1" />Excel ({hooks.filteredLocales.length})
            </button>
          )}
          <button className="btn btn-primary btn-sm" onClick={hooks.handleOpenCreate} disabled={hooks.soloConsulta} title={motivo}>
            <i className="bi bi-plus-lg me-1" /> Nuevo Local
          </button>
        </div>
      </div>

      <div className="filter-bar mb-3">
        <div className="row g-2">
          <div className="col-12 col-sm-6 col-md-3">
            <select
              className="form-select form-select-sm"
              value={hooks.selectedPisoId}
              onChange={(e) => hooks.setSelectedPisoId(e.target.value)}
            >
              <option value="">— Todos los pisos —</option>
              {hooks.pisos.map((p) => (
                <option key={p.pisoId ?? p.id} value={p.pisoId ?? p.id}>
                  {p.nombre} (N° {p.numero})
                </option>
              ))}
            </select>
          </div>
          <div className="col-12 col-sm-6 col-md-2">
            <select
              className="form-select form-select-sm"
              value={hooks.filtroSituacion}
              onChange={(e) => hooks.setFiltroSituacion(e.target.value)}
            >
              <option value="">Situación</option>
              <option value="ACTUAL">ACTUAL</option>
              {/* Tiendas libres hoy con un contrato firmado que empieza más adelante. */}
              <option value="FUTURO">A FUTURO</option>
              <option value="VENCIDO">VENCIDO</option>
              <option value="LIBRE">LIBRE</option>
            </select>
          </div>
          <div className="col-12 col-sm-6 col-md-2">
            <select
              className="form-select form-select-sm"
              value={hooks.filtroActivo}
              onChange={(e) => hooks.setFiltroActivo(e.target.value)}
            >
              <option value="">Activo</option>
              <option value="S">Sí</option>
              <option value="N">No</option>
            </select>
          </div>
          <div className="col-12 col-sm-6 col-md-4">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Buscar por número de tienda, nombre, piso o UPE..."
              value={hooks.busqueda}
              onChange={(e) => hooks.setBusqueda(e.target.value)}
            />
          </div>
          {(hooks.busqueda || hooks.filtroSituacion || hooks.filtroActivo || hooks.selectedPisoId) && (
            <div className="col-12 col-md-auto">
              <button
                className="btn btn-outline-secondary btn-sm w-100"
                onClick={() => {
                  hooks.setBusqueda('');
                  hooks.setFiltroSituacion('');
                  hooks.setFiltroActivo('');
                  hooks.setSelectedPisoId('');
                }}
              >
                <i className="bi bi-x-lg me-1"></i>Limpiar
              </button>
            </div>
          )}
        </div>
      </div>

      <TiendasTable
        locales={hooks.filteredLocales}
        loading={hooks.loading}
        selectedPisoId={hooks.selectedPisoId}
        busqueda={hooks.busqueda}
        handleOpenEdit={hooks.handleOpenEdit}
        handleDeleteClick={hooks.handleDeleteClick}
        pisoNombre={hooks.pisoNombre}
        soloConsulta={hooks.soloConsulta}
      />

      <ModalCreateEditTienda
        showModal={hooks.showModal}
        setShowModal={hooks.setShowModal}
        editingId={hooks.editingId}
        form={hooks.form}
        formError={hooks.formError}
        handleChange={hooks.handleChange}
        handleSave={hooks.handleSave}
        saving={hooks.saving}
        pisos={hooks.pisos}
        upeConflict={hooks.upeConflict}
        codigoConflict={hooks.codigoConflict}
        codigoChecking={hooks.codigoChecking}
        propietarios={hooks.propietarios}
        pendingPropietarios={hooks.pendingPropietarios}
        loadingProps={hooks.loadingProps}
        propForm={hooks.propForm}
        editingPropId={hooks.editingPropId}
        showPropForm={hooks.showPropForm}
        setShowPropForm={hooks.setShowPropForm}
        savingProp={hooks.savingProp}
        propError={hooks.propError}
        handlePropChange={hooks.handlePropChange}
        handleAddPropClick={hooks.handleAddPropClick}
        handleEditPropClick={hooks.handleEditPropClick}
        handleSaveProp={hooks.handleSaveProp}
        handleDeleteProp={hooks.handleDeleteProp}
      />

      <ModalDeleteTienda
        showDeleteModal={hooks.showDeleteModal}
        setShowDeleteModal={hooks.setShowDeleteModal}
        deleteTarget={hooks.deleteTarget}
        handleDeleteConfirm={hooks.handleDeleteConfirm}
      />

      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['tiendas']} />
    </div>
  );
}

export default Tiendas;
