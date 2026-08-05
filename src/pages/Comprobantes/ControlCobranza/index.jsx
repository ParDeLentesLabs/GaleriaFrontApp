import React from 'react';
import { useControlCobranza } from './hooks/useControlCobranza';
import ControlCobranzaForm from './components/ControlCobranzaForm';
import ControlCobranzaTable from './components/ControlCobranzaTable';

function ControlCobranzaUsuariosView({ onBack }) {
  const hooks = useControlCobranza();

  return (
    <div className="control-cobranza-module position-relative">
      <ControlCobranzaForm
        tienda={hooks.tienda}         setTienda={hooks.setTienda}
        piso={hooks.piso}             setPiso={hooks.setPiso}
        busqueda={hooks.busqueda}     setBusqueda={hooks.setBusqueda}
        grupo={hooks.grupo}           setGrupo={hooks.setGrupo}
        fechaDesde={hooks.fechaDesde} setFechaDesde={hooks.setFechaDesde}
        fechaHasta={hooks.fechaHasta} setFechaHasta={hooks.setFechaHasta}
        usuario={hooks.usuario}       setUsuario={hooks.setUsuario}
        cargando={hooks.cargando}
        buscar={hooks.buscar}
        limpiar={hooks.limpiar}
      />

      <ControlCobranzaTable
        rows={hooks.rows}
        rowsPagina={hooks.rowsPagina}
        totalRows={hooks.rows.length}
        buscado={hooks.buscado}
        error={hooks.error}
        pagina={hooks.pagina}
        setPagina={hooks.setPagina}
        totalPaginas={hooks.totalPaginas}
        pageSize={hooks.pageSize}
      />

      <div className="card-footer bg-transparent d-flex justify-content-end py-3 border-0 mt-2 px-0">
        <button
          type="button"
          className="btn btn-outline-dark px-4 fw-semibold border-2"
          onClick={onBack}
        >
          <i className="bi bi-arrow-left me-2" />Volver
        </button>
      </div>
    </div>
  );
}

export default ControlCobranzaUsuariosView;
