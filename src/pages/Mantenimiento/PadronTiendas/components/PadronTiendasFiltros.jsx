import React from 'react';
import { VISTAS, AGRUPACIONES, ORDEN_OPCIONES } from '../hooks/usePadronTiendas';

/**
 * Filtros de la Situación Actual. Reúnen las casillas de FoxPro: «No mostrar cancelados»,
 * «R3 descendente», «El más antiguo R3» y «Tiendas con registro antiguo».
 */
function PadronTiendasFiltros({
  busqueda, setBusqueda,
  filtro, setFiltro, tiendaOptions,
  vista, setVista,
  agrupacion, setAgrupacion,
  orden, setOrden,
}) {
  return (
    <div className="row g-2 align-items-end">
      <div className="col-12 col-md-3">
        <label className="form-label small text-muted mb-1" htmlFor="sa-buscar">Buscar</label>
        <input
          id="sa-buscar"
          type="text"
          className="form-control form-control-sm"
          placeholder="Tienda, inquilino, Reg, DNI…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>
      <div className="col-6 col-md-2">
        <label className="form-label small text-muted mb-1" htmlFor="sa-tienda">Tienda</label>
        <select id="sa-tienda" className="form-select form-select-sm" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="">Todas</option>
          {tiendaOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      </div>
      <div className="col-6 col-md-2">
        <label className="form-label small text-muted mb-1" htmlFor="sa-vista">Mostrar</label>
        <select id="sa-vista" className="form-select form-select-sm" value={vista} onChange={(e) => setVista(e.target.value)}>
          {VISTAS.map((v) => <option key={v.valor} value={v.valor}>{v.etiqueta}</option>)}
        </select>
      </div>
      <div className="col-6 col-md-3">
        <label className="form-label small text-muted mb-1" htmlFor="sa-agrupa">Por tienda</label>
        <select id="sa-agrupa" className="form-select form-select-sm" value={agrupacion} onChange={(e) => setAgrupacion(e.target.value)}>
          {AGRUPACIONES.map((a) => <option key={a.valor} value={a.valor}>{a.etiqueta}</option>)}
        </select>
      </div>
      <div className="col-6 col-md-2">
        <label className="form-label small text-muted mb-1" htmlFor="sa-orden">Ordenar por</label>
        <select id="sa-orden" className="form-select form-select-sm" value={orden} onChange={(e) => setOrden(e.target.value)}>
          {ORDEN_OPCIONES.map((o) => <option key={o.valor} value={o.valor}>{o.etiqueta}</option>)}
        </select>
      </div>
    </div>
  );
}

export default PadronTiendasFiltros;
