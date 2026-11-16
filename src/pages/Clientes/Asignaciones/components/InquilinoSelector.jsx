import { useState, useRef, useEffect } from 'react';
import { claveInquilino } from '../utils/inquilinos';

export default function InquilinoSelector({ value, inquilinos, onChange }) {
  const [filter, setFilter] = useState('');
  const inputRef = useRef(null);

  const selected = (inquilinos ?? []).find(i => claveInquilino(i) === String(value));

  useEffect(() => {
    if (!value && inputRef.current) inputRef.current.focus();
  }, [value]);

  const handleSelect = (clave) => {
    onChange({ target: { name: 'inquilinoId', value: String(clave) } });
    setFilter('');
  };

  const handleClear = () => {
    onChange({ target: { name: 'inquilinoId', value: '' } });
    setFilter('');
  };

  const filtered = (() => {
    const q = filter.trim().toLowerCase();
    if (!q) return inquilinos ?? [];
    return (inquilinos ?? []).filter(i =>
      i.nombre?.toLowerCase().includes(q) ||
      i.ruc?.includes(q) ||
      i.dni?.includes(q)
    );
  })();

  if (value && selected) {
    return (
      <div
        className="d-flex align-items-center gap-2 px-3 py-2 rounded border"
        style={{ backgroundColor: '#f0fff4', borderColor: '#198754' }}
      >
        <i className="bi bi-person-fill text-success fs-5 flex-shrink-0" />
        <div className="flex-grow-1 min-w-0">
          <div className="fw-semibold small text-truncate">{selected.nombre}</div>
          <div className="text-muted" style={{ fontSize: '0.72rem' }}>
            {selected.ruc ? `RUC: ${selected.ruc}` : selected.dni ? `DNI: ${selected.dni}` : 'Sin documento'}
          </div>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary flex-shrink-0"
          onClick={handleClear}
          style={{ padding: '1px 7px', fontSize: '0.78rem' }}
        >
          <i className="bi bi-x me-1" />Cambiar
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="input-group input-group-sm mb-2">
        <span className="input-group-text bg-white">
          <i className="bi bi-person-search text-muted" />
        </span>
        <input
          ref={inputRef}
          type="search"
          className="form-control"
          placeholder="Buscar por nombre, DNI o RUC..."
          value={filter}
          onChange={e => setFilter(e.target.value)}
          autoComplete="off"
        />
        {filter && (
          <button className="btn btn-outline-secondary" type="button" onClick={() => setFilter('')}>
            <i className="bi bi-x" />
          </button>
        )}
      </div>

      <div
        style={{
          maxHeight: 200,
          overflowY: 'auto',
          border: '1px solid #dee2e6',
          borderRadius: 6,
          backgroundColor: '#fff',
        }}
      >
        {/* Opción: Sin asignar */}
        <div
          role="button"
          tabIndex={0}
          className="px-3 py-2 border-bottom d-flex align-items-center gap-2"
          style={{ cursor: 'pointer', color: '#6c757d' }}
          onClick={() => handleSelect('')}
          onKeyDown={e => e.key === 'Enter' && handleSelect('')}
          onMouseEnter={e => { e.currentTarget.style.background = '#f8f9fa'; }}
          onMouseLeave={e => { e.currentTarget.style.background = ''; }}
        >
          <i className="bi bi-dash-circle" />
          <span className="small fst-italic">Sin inquilino asignado</span>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center text-muted py-3 small">
            <i className="bi bi-person-x d-block mb-1 fs-5" />
            Sin resultados para &ldquo;{filter}&rdquo;
          </div>
        ) : (
          filtered.map(i => (
            <div
              key={claveInquilino(i)}
              role="button"
              tabIndex={0}
              className="px-3 py-2 border-bottom d-flex align-items-center gap-2"
              style={{ cursor: 'pointer', transition: 'background 0.1s' }}
              onClick={() => handleSelect(claveInquilino(i))}
              onKeyDown={e => e.key === 'Enter' && handleSelect(claveInquilino(i))}
              onMouseEnter={e => { e.currentTarget.style.background = '#f0f4ff'; }}
              onMouseLeave={e => { e.currentTarget.style.background = ''; }}
            >
              <i className="bi bi-person-circle text-primary flex-shrink-0" style={{ fontSize: '1.1rem' }} />
              <div className="flex-grow-1 min-w-0">
                <div className="fw-semibold small text-truncate">{i.nombre}</div>
                <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                  {i.ruc ? `RUC: ${i.ruc}` : i.dni ? `DNI: ${i.dni}` : '—'}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="d-flex justify-content-between mt-1">
        <small className="text-muted">
          {filtered.length} de {(inquilinos ?? []).length} inquilinos
        </small>
        {filter && (
          <small>
            <button className="btn btn-link btn-sm p-0 text-muted" style={{ fontSize: '0.72rem' }}
              onClick={() => setFilter('')}>
              Limpiar filtro
            </button>
          </small>
        )}
      </div>
    </div>
  );
}
