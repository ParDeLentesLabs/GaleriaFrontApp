import { MINIMO_DE_LETRAS } from '../hooks/useHistorial';
import { pisoLegible } from '../utils/historial';

const SITUACION_TIENDA = {
  ACTUAL: { texto: 'Ocupada', clase: 'success' },
  FUTURO: { texto: 'A futuro', clase: 'info' },
  VENCIDO: { texto: 'Vencido', clase: 'warning' },
  LIBRE: { texto: 'Libre', clase: 'secondary' },
};

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

function Persona({ persona, abierta, onAbrir }) {
  const estado = persona.contratos === 0
    ? { texto: 'Sin contratos', clase: 'secondary' }
    : persona.vigentes > 0
      ? { texto: plural(persona.vigentes, 'vigente', 'vigentes'), clase: 'success' }
      : { texto: 'Sin vigentes', clase: 'warning' };

  return (
    <button
      type="button"
      className={`list-group-item list-group-item-action historial-resultado ${abierta ? 'active' : ''}`}
      onClick={onAbrir}
      aria-current={abierta ? 'true' : undefined}
    >
      <div className="d-flex justify-content-between align-items-start gap-2">
        <span className="fw-semibold text-break">{persona.nombre}</span>
        <span className={`badge text-bg-${estado.clase} flex-shrink-0`}>{estado.texto}</span>
      </div>
      <div className="small historial-resultado-detalle">
        {[persona.documento, persona.contratos ? plural(persona.contratos, 'contrato', 'contratos') : null, persona.tiendas]
          .filter(Boolean).join(' · ') || 'Solo su ficha de inquilino'}
      </div>
    </button>
  );
}

function Tienda({ tienda, abierta, onAbrir }) {
  const situacion = SITUACION_TIENDA[tienda.situacion] ?? SITUACION_TIENDA.LIBRE;

  return (
    <button
      type="button"
      className={`list-group-item list-group-item-action historial-resultado ${abierta ? 'active' : ''}`}
      onClick={onAbrir}
      aria-current={abierta ? 'true' : undefined}
    >
      <div className="d-flex justify-content-between align-items-start gap-2">
        <span className="fw-semibold text-break"><i className="bi bi-shop me-1" />Tienda {tienda.codigo}</span>
        <span className={`badge text-bg-${situacion.clase} flex-shrink-0`}>{situacion.texto}</span>
      </div>
      <div className="small historial-resultado-detalle">
        {[
          tienda.nombre && tienda.nombre !== tienda.codigo ? tienda.nombre : null,
          pisoLegible(tienda.piso),
          tienda.ocupadaPor ? `de ${tienda.ocupadaPor}` : null,
          tienda.contratos ? plural(tienda.contratos, 'contrato', 'contratos') : 'sin contratos',
        ].filter(Boolean).join(' · ')}
      </div>
    </button>
  );
}

export default function BuscadorHistorial({
  texto,
  setTexto,
  limpiar,
  hayBusqueda,
  buscando,
  resultados,
  errorBusqueda,
  clavePersona,
  codigoTienda,
  onAbrirPersona,
  onAbrirTienda,
}) {
  const { personas, tiendas } = resultados;
  const sinNada = hayBusqueda && !buscando && !errorBusqueda && personas.length === 0 && tiendas.length === 0;

  return (
    <div className="card historial-buscador">
      <div className="card-body">
        <label htmlFor="historial-texto" className="form-label fw-semibold">¿A quién o qué tienda busca?</label>
        <div className="input-group">
          <span className="input-group-text bg-white"><i className="bi bi-search text-secondary" /></span>
          <input
            id="historial-texto"
            type="text"
            className="form-control"
            placeholder="Nombre, DNI, RUC o código de tienda"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            autoComplete="off"
            autoFocus
          />
          {texto && (
            <button type="button" className="btn btn-outline-secondary" onClick={limpiar} title="Borrar lo escrito">
              <i className="bi bi-x-lg" /><span className="visually-hidden">Borrar</span>
            </button>
          )}
        </div>
        <div className="form-text d-flex justify-content-between">
          <span>{hayBusqueda ? 'Sin importar mayúsculas ni tildes.' : `Escriba al menos ${MINIMO_DE_LETRAS} letras o números.`}</span>
          {buscando ? <span className="text-primary"><span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true" />Buscando…</span> : null}
        </div>
      </div>

      {errorBusqueda && (
        <div className="alert alert-danger mx-3 mb-3 py-2 small" role="alert">
          <i className="bi bi-exclamation-circle me-2" />{errorBusqueda}
        </div>
      )}

      {!hayBusqueda && (
        <div className="card-body pt-0 small text-muted">
          <p className="mb-2">Aquí está todo lo que pasó con una persona o con una tienda:</p>
          <ul className="mb-0 ps-3">
            <li>sus contratos, también los vencidos y los anulados;</li>
            <li>los recibos que pagó y las cuotas que debe;</li>
            <li>los descuentos y los memorándums que recibió.</li>
          </ul>
        </div>
      )}

      {sinNada && (
        <div className="card-body pt-0 text-center text-muted">
          <i className="bi bi-search fs-2 d-block mb-2" />
          <span className="small">No hay nadie ni ninguna tienda con «{texto.trim()}». Pruebe con otra parte del nombre o con el documento.</span>
        </div>
      )}

      {personas.length > 0 && (
        <>
          <div className="historial-grupo"><i className="bi bi-people me-1" />Personas <span className="text-muted">({personas.length})</span></div>
          <div className="list-group list-group-flush historial-lista">
            {personas.map((p) => (
              <Persona key={p.clave} persona={p} abierta={p.clave === clavePersona} onAbrir={() => onAbrirPersona(p.clave)} />
            ))}
          </div>
        </>
      )}

      {tiendas.length > 0 && (
        <>
          <div className="historial-grupo"><i className="bi bi-shop me-1" />Tiendas <span className="text-muted">({tiendas.length})</span></div>
          <div className="list-group list-group-flush historial-lista">
            {tiendas.map((t) => (
              <Tienda
                key={t.codigo}
                tienda={t}
                abierta={Boolean(codigoTienda) && t.codigo.toUpperCase() === codigoTienda.toUpperCase()}
                onAbrir={() => onAbrirTienda(t.codigo)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
