import React from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';

export default function ControlCobranzaForm({
  tienda, setTienda,
  piso, setPiso,
  busqueda, setBusqueda,
  grupo, setGrupo,
  fechaDesde, setFechaDesde,
  fechaHasta, setFechaHasta,
  usuario, setUsuario,
  control, setControl,
  incluirAnulados, setIncluirAnulados,
  usuarios = [],
  cargando,
  buscar,
  limpiar,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    buscar();
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
      <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">FILTROS DE BÚSQUEDA</h6>
      <div className="row g-3 align-items-end">

        <div className="col-md-3">
          <label htmlFor="control-cobranza-tienda" className="form-label fw-semibold small">Tienda:</label>
          <input id="control-cobranza-tienda"
            type="text"
            className="form-control"
            placeholder="Número de tienda"
            value={tienda}
            onChange={(e) => setTienda(e.target.value.toUpperCase())}
            style={{ height: '38px' }}
          />
        </div>

        <div className="col-md-2">
          <label htmlFor="control-cobranza-piso" className="form-label fw-semibold small">Piso:</label>
          <input id="control-cobranza-piso"
            type="text"
            className="form-control"
            placeholder="Piso"
            value={piso}
            onChange={(e) => setPiso(e.target.value)}
            style={{ height: '38px' }}
          />
        </div>

        <div className="col-md-3">
          <label htmlFor="control-cobranza-cliente-dni" className="form-label fw-semibold small">Cliente / DNI:</label>
          <input id="control-cobranza-cliente-dni"
            type="text"
            className="form-control"
            placeholder="Nombre o DNI"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{ height: '38px' }}
          />
        </div>

        <div className="col-md-2">
          <label htmlFor="control-cobranza-concepto" className="form-label fw-semibold small">Concepto:</label>
          <select id="control-cobranza-concepto"
            className="form-select"
            value={grupo}
            onChange={(e) => setGrupo(e.target.value)}
            style={{ height: '38px' }}
          >
            <option value="">Todos</option>
            <option value="ALQUILER">Alquiler</option>
            <option value="MANTENIMIENTO">Mantenimiento</option>
          </select>
        </div>

        <div className="col-md-2">
          <label htmlFor="control-cobranza-fecha-desde" className="form-label fw-semibold small">Fecha desde:</label>
          <input id="control-cobranza-fecha-desde"
            type="date"
            className="form-control"
            value={fechaDesde}
            onChange={(e) => setFechaDesde(e.target.value)}
            style={{ height: '38px' }}
          />
        </div>

        <div className="col-md-2">
          <label htmlFor="control-cobranza-fecha-hasta" className="form-label fw-semibold small">Fecha hasta:</label>
          <input id="control-cobranza-fecha-hasta"
            type="date"
            className="form-control"
            value={fechaHasta}
            onChange={(e) => setFechaHasta(e.target.value)}
            style={{ height: '38px' }}
          />
        </div>

        <div className="col-md-2">
          <label className="form-label fw-semibold small" htmlFor="control-usuario">Usuario:</label>
          <select
            id="control-usuario"
            className="form-select"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            style={{ height: '38px' }}
          >
            <option value="">Todos los cajeros</option>
            {usuario && !usuarios.includes(usuario) && <option value={usuario}>{usuario}</option>}
            {usuarios.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>

        {/* Como el formulario FoxPro: todos, los ya revisados o los que faltan revisar */}
        <div className="col-md-2">
          <label className="form-label fw-semibold small" htmlFor="control-estado">Control:</label>
          <select
            id="control-estado"
            className="form-select"
            value={control}
            onChange={(e) => setControl(e.target.value)}
            style={{ height: '38px' }}
          >
            <option value="">Todos</option>
            <option value="sinMarcar">Sin revisar</option>
            <option value="marcados">Revisados</option>
          </select>
        </div>

        <div className="col-md-2 d-flex align-items-center" style={{ height: '38px' }}>
          <div className="form-check mb-0">
            <input
              id="control-anulados"
              type="checkbox"
              className="form-check-input"
              checked={incluirAnulados}
              onChange={(e) => setIncluirAnulados(e.target.checked)}
            />
            <label className="form-check-label small" htmlFor="control-anulados">Incluir anulados</label>
          </div>
        </div>

        <div className="col-md-3 d-flex gap-2">
          <button
            type="submit"
            className="btn btn-primary fw-semibold flex-fill"
            style={{ height: '38px' }}
            disabled={cargando}
          >
            {cargando
              ? <><ButtonSpinner />Buscando...</>
              : <><i className="bi bi-search me-2" />Buscar</>}
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary fw-semibold"
            style={{ height: '38px' }}
            onClick={limpiar}
            disabled={cargando}
            aria-label="Limpiar filtros"
            title="Limpiar filtros"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>
      </div>
    </form>
  );
}

