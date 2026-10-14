import { useEffect, useRef } from 'react';

function StatusBadge({ situacion }) {
  const s = (situacion ?? '').toUpperCase();
  if (s === 'ACTUAL')
    return <span className="badge" style={{ backgroundColor: '#dc3545', fontSize: '0.62rem' }}>OCUPADA</span>;
  if (s === 'FUTURO')
    return <span className="badge text-dark" style={{ backgroundColor: '#ffc107', fontSize: '0.62rem' }}>A FUTURO</span>;
  return <span className="badge" style={{ backgroundColor: '#198754', fontSize: '0.62rem' }}>LIBRE</span>;
}

export default function TiendaSelector({
  value,
  filter,
  onFilterChange,
  filteredTiendas,
  onSelect,
}) {
  const inputRef = useRef(null);
  const selected = (filteredTiendas ?? []).find(t => String(t.tiendaId) === String(value));

  useEffect(() => {
    if (!value && inputRef.current) inputRef.current.focus();
  }, [value]);

  const handleClear = () => {
    onSelect({ target: { value: '' } });
    if (onFilterChange) onFilterChange({ target: { value: '' } });
  };

  if (value && selected) {
    return (
      <div
        className="d-flex align-items-center gap-2 px-3 py-2 rounded border"
        style={{ backgroundColor: '#eef3ff', borderColor: '#4a7eff' }}
      >
        <div className="d-flex align-items-center gap-2 flex-grow-1">
          <span className="fw-bold fs-5 text-primary" style={{ lineHeight: 1 }}>{selected.codigo}</span>
          {selected.pisoTexto && (
            <span className="badge bg-secondary" style={{ fontSize: '0.68rem' }}>{selected.pisoTexto}</span>
          )}
          {selected.metraje && (
            <span className="text-muted small">{selected.metraje} m²</span>
          )}
          <StatusBadge situacion={selected.situacion} />
          {selected.nombre && selected.nombre.toUpperCase() !== 'LIBRE' && (
            <span className="text-muted small text-truncate" style={{ maxWidth: 200 }}>
              {selected.nombre}
            </span>
          )}
        </div>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={handleClear}
          title="Cambiar tienda"
          style={{ padding: '1px 7px', fontSize: '0.78rem' }}
        >
          <i className="bi bi-pencil me-1" />Cambiar
        </button>
      </div>
    );
  }

  const lista = filteredTiendas ?? [];

  return (
    <div>
      <div className="input-group input-group-sm mb-2">
        <span className="input-group-text bg-white">
          <i className="bi bi-search text-muted" />
        </span>
        <input
          ref={inputRef}
          type="search"
          className="form-control"
          placeholder="Buscar por número de tienda, piso, nombre, DNI o RUC..."
          value={filter}
          onChange={onFilterChange}
          autoComplete="off"
        />
        {filter && (
          <button className="btn btn-outline-secondary" type="button"
            onClick={() => onFilterChange({ target: { value: '' } })}>
            <i className="bi bi-x" />
          </button>
        )}
      </div>

      <div
        style={{
          maxHeight: 230,
          overflowY: 'auto',
          border: '1px solid #dee2e6',
          borderRadius: 6,
          backgroundColor: '#fff',
        }}
      >
        {lista.length === 0 ? (
          <div className="text-center text-muted py-4 small">
            <i className="bi bi-search d-block mb-1 fs-5" />
            Sin resultados para &ldquo;{filter}&rdquo;
          </div>
        ) : (
          <div className="row g-0 p-1">
            {lista.map(t => {
              const sit = (t.situacion ?? '').toUpperCase();
              const ocupada = (sit === 'ACTUAL' || sit === 'FUTURO')
                && (t.nombre ?? '').toUpperCase() !== 'LIBRE';
              return (
                <div key={t.tiendaId} className="col-6 col-sm-4 col-lg-3 p-1">
                  <div
                    role="button"
                    tabIndex={0}
                    className={`border rounded p-2 h-100 d-flex flex-column gap-1${ocupada ? ' border-danger-subtle' : ''}`}
                    style={{
                      cursor: 'pointer',
                      transition: 'background 0.12s, box-shadow 0.12s',
                      fontSize: '0.78rem',
                    }}
                    onClick={() => onSelect({ target: { value: String(t.tiendaId) } })}
                    onKeyDown={e => e.key === 'Enter' && onSelect({ target: { value: String(t.tiendaId) } })}
                    onMouseEnter={e => { e.currentTarget.style.background = '#f0f4ff'; e.currentTarget.style.boxShadow = '0 1px 4px rgba(74,126,255,.18)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.boxShadow = ''; }}
                  >
                    <div className="fw-bold text-primary" style={{ fontSize: '1rem', lineHeight: 1.1 }}>
                      {t.codigo}
                    </div>
                    {t.pisoTexto && (
                      <div className="text-muted" style={{ fontSize: '0.7rem' }}>{t.pisoTexto}</div>
                    )}
                    {t.metraje && (
                      <div className="text-muted" style={{ fontSize: '0.7rem' }}>{t.metraje} m²</div>
                    )}
                    <div className="mt-auto pt-1">
                      <StatusBadge situacion={t.situacion} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="d-flex justify-content-between mt-1">
        <small className="text-muted">
          {lista.length} tienda{lista.length !== 1 ? 's' : ''}
          {filter ? ` para "${filter}"` : ' en total'}
        </small>
        <small className="text-muted">
          <span className="badge" style={{ backgroundColor: '#dc3545', fontSize: '0.6rem' }}>OCUPADA</span>
          {' '}tiene contrato activo
        </small>
      </div>
    </div>
  );
}
