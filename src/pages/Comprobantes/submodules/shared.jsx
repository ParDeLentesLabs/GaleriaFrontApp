import React from 'react';

export const formatNumber = (value) => Number(value || 0).toFixed(2);

export function CardHeader({ title, description }) {
  return (
    <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
      <div>
        <h2 className="h4 mb-1">{title}</h2>
        <p className="text-muted mb-0">{description}</p>
      </div>
    </div>
  );
}

export function GridWithActionPanel({ title, description, rows, rightButtons, columns }) {
  return (
    <div className="card shadow-sm">
      <div className="card-body p-0">
        <div className="p-3 border-bottom">
          <CardHeader title={title} description={description} />
          <div className="comprobantes-legacy-hint">Para marcar o desmarcar usa la accion directa en la columna Marca.</div>
        </div>
        <div className="row g-0">
          <div className="col-xl-9">
            <div className="table-responsive">
              <table className="table table-bordered table-sm mb-0 comprobantes-submodule-grid">
                <thead className="table-light">
                  <tr>
                    {columns.map((c) => <th key={c.key}>{c.label}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((item, i) => (
                    <tr key={`${item.tienda}-${i}`}>
                      {columns.map((c) => (
                        <td key={c.key} className={c.align === 'end' ? 'text-end' : ''}>{item[c.key]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="col-xl-3">
            <div className="comprobantes-side-panel d-grid gap-2 p-3">
              {rightButtons.map((btn) => (
                <button key={btn.label} className={btn.className}>{btn.label}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
