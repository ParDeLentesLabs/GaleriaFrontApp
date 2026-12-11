import React from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import { MOTIVO_SOLO_CONSULTA } from '../../../../utils/roleUtils';
import { exportXlsx } from '../../../../utils/exportXlsx';

const SITUACIONES = ['ACTUAL', 'VENCIDO'];

function InquilinosToolbar({
  busqueda,
  setBusqueda,
  filtroSituacion,
  setFiltroSituacion,
  filtroActivo,
  setFiltroActivo,
  handleOpenCreate,
  handleSyncFromPadron,
  syncing,
  onAyuda,
  soloConsulta = false,
  filtrados = [],
}) {
  // Consulta (Lector): Nuevo y Sincronizar (crea inquilinos desde el padrón) quedan apagados.
  const motivo = soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined;
  const hayFiltros = busqueda || filtroSituacion || filtroActivo !== 'activos';

  const limpiarFiltros = () => {
    setBusqueda('');
    setFiltroSituacion('');
    setFiltroActivo('activos');
  };

  return (
    <>
      <div className="page-header mb-2">
        <h4 className="mb-0">
          <i className="bi bi-person-vcard me-2"></i>
          Inquilinos
        </h4>
        <div className="d-flex gap-2">
          {onAyuda && (
            <button className="btn btn-outline-info btn-sm" onClick={onAyuda} type="button" title="Manual del módulo">
              <i className="bi bi-question-circle me-1"></i>Ayuda
            </button>
          )}
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={handleSyncFromPadron}
            disabled={syncing || soloConsulta}
            title={motivo}
            type="button"
          >
            {syncing ? (
              <>
                <ButtonSpinner />
                Sincronizando
              </>
            ) : (
              <>
                <i className="bi bi-arrow-repeat me-1"></i>
                Sincronizar
              </>
            )}
          </button>
          <button className="btn btn-outline-success btn-sm" type="button" disabled={!filtrados.length}
            title="Los inquilinos que se ven (con los filtros), en Excel"
            onClick={() => exportXlsx([
              { label: 'Nombre / Razón social', value: (c) => c.nombre || '' },
              { label: 'RUC', value: (c) => c.ruc || '' },
              { label: 'DNI', value: (c) => c.dni || '' },
              { label: 'Representante legal', value: (c) => c.representanteLegal || '' },
              { label: 'Teléfono', value: (c) => c.telefono || '' },
              { label: 'Celular', value: (c) => c.celular || '' },
              { label: 'Correo', value: (c) => c.email || c.correo || '' },
              { label: 'Dirección', value: (c) => c.direccion || '' },
              { label: 'Situación', value: (c) => c.situacion || '' },
              { label: 'Activo', value: (c) => (String(c.activo).toUpperCase() !== 'N' ? 'Sí' : 'No') },
            ], filtrados, 'INQUILINOS.xlsx', { title: 'Inquilinos', textColumns: [1, 2, 4, 5] })}>
            <i className="bi bi-file-earmark-excel me-1"></i>Excel
          </button>
          <button className="btn btn-primary btn-sm" onClick={handleOpenCreate} type="button" disabled={soloConsulta} title={motivo}>
            <i className="bi bi-plus-lg me-1"></i> Nuevo Inquilino
          </button>
        </div>
      </div>

      <div className="filter-bar mb-3">
        <div className="row g-2">
          <div className="col-12 col-md-5">
            <input
              className="form-control form-control-sm"
              placeholder="Buscar por nombre, RUC, DNI o representante..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-3">
            <select
              className="form-select form-select-sm"
              value={filtroSituacion}
              onChange={(e) => setFiltroSituacion(e.target.value)}
            >
              <option value="">Situación</option>
              {SITUACIONES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="col-6 col-md-2">
            <select
              className="form-select form-select-sm"
              value={filtroActivo}
              onChange={(e) => setFiltroActivo(e.target.value)}
            >
              <option value="activos">Solo activos</option>
              <option value="inactivos">Solo inactivos</option>
              <option value="todos">Todos</option>
            </select>
          </div>
          {hayFiltros && (
            <div className="col-6 col-md-auto">
              <button
                className="btn btn-outline-secondary btn-sm w-100"
                type="button"
                onClick={limpiarFiltros}
              >
                <i className="bi bi-x-lg me-1"></i>Limpiar
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default InquilinosToolbar;
