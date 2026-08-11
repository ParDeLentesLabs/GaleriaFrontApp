import React from 'react';
import { ButtonSpinner } from '../../../../../components/Spinner';

const hoy = () => new Date();

function diasParaVencer(fechaFin) {
  if (!fechaFin) return null;
  const fin = new Date(fechaFin);
  if (isNaN(fin)) return null;
  return Math.ceil((fin - hoy()) / (1000 * 60 * 60 * 24));
}

function fmtFecha(fecha) {
  if (!fecha) return '';
  const d = new Date(fecha);
  if (isNaN(d)) return '';
  return d.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function fmtPago(monto, moneda) {
  if (!monto || Number(monto) === 0) return '';
  const simbolo = (moneda || '').toUpperCase() === 'DOLARES' ? '$' : 'S/';
  return `${simbolo} ${Number(monto).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function situBadge(sit) {
  const s = (sit ?? '').toUpperCase();
  if (s === 'ACTUAL')   return <span className="badge bg-success badge-sit">ACTUAL</span>;
  if (s === 'VENCIDO')  return <span className="badge bg-danger badge-sit">VENCIDO</span>;
  if (s === 'LIBRE')    return <span className="badge bg-info text-dark badge-sit">LIBRE</span>;
  if (s === 'INACTIVO') return <span className="badge bg-secondary badge-sit">INACTIVO</span>;
  return sit ? <span className="badge bg-secondary badge-sit">{sit}</span> : <span className="text-muted">—</span>;
}

function pagoBadge(val) {
  const v = (val ?? '').toUpperCase();
  if (v === 'PENDIENTE') return <span className="badge bg-danger badge-pago">PEND.</span>;
  if (v === 'CANCELADO') return <span className="badge bg-success badge-pago">AL DÍA</span>;
  return val ? <span className="badge bg-secondary badge-pago">{val}</span> : <span className="text-muted">—</span>;
}

const truncStyle = { maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const nowrap = { whiteSpace: 'nowrap' };

const VerPadronTable = ({
  filteredRows,
  isLoading,
  loadError,
  selectedRow,
  setSelectedRow,
  handleModificarFila,
  handleEliminarFila,
}) => {
  return (
    <div className="table-responsive">
      <table className="table table-bordered table-hover table-sm mb-0 ver-padron-table">
        <thead className="table-dark" style={{ fontSize: '11px' }}>
          <tr>
            <th style={nowrap}>Reg.</th>
            <th style={nowrap}>Tienda</th>
            <th style={nowrap}>Piso</th>
            <th>Inquilino</th>
            <th style={nowrap}>Situación</th>
            <th style={nowrap}>RUC</th>
            <th style={nowrap}>DNI</th>
            <th>Representante</th>
            <th style={nowrap}>Teléfono</th>
            <th className="text-center" style={nowrap}>Alquileres</th>
            <th className="text-center" style={nowrap}>Mantenimiento</th>
            <th style={nowrap}>U.P.E</th>
            <th style={nowrap}>Pago Mens.</th>
            <th style={nowrap}>F. Inicio</th>
            <th className="text-center" style={nowrap}>Acción</th>
          </tr>
        </thead>
        <tbody style={{ fontSize: '12px' }}>
          {isLoading ? (
            <tr>
              <td colSpan="15" className="text-center py-4 text-muted">
                <ButtonSpinner />Cargando registros...
              </td>
            </tr>
          ) : loadError ? (
            <tr>
              <td colSpan="15" className="text-center py-4 text-danger">
                <i className="bi bi-exclamation-triangle me-1" />{loadError}
              </td>
            </tr>
          ) : filteredRows.length === 0 ? (
            <tr>
              <td colSpan="15" className="text-center py-5 text-muted">
                <i className="bi bi-inbox fs-3 d-block mb-1" />
                No hay registros para mostrar.
              </td>
            </tr>
          ) : (
            filteredRows.map((item) => {
              const dias = item.situacion?.toUpperCase() === 'ACTUAL' ? diasParaVencer(item.fechaFinal) : null;
              const porVencer = dias !== null && dias >= 0 && dias <= 60;
              const isSelected = selectedRow?.id === item.id;

              let rowClass = '';
              if (isSelected) {
                rowClass = 'table-primary';
              } else if (porVencer) {
                rowClass = dias <= 30 ? 'table-danger' : 'table-warning';
              }

              return (
                <tr
                  key={item.id ?? item.reg}
                  className={rowClass}
                  onClick={() => setSelectedRow(item)}
                  style={{ cursor: 'pointer' }}
                >
                  <td style={nowrap} className="text-muted">{item.reg}</td>
                  <td style={nowrap} className="fw-semibold">
                    {item.tienda}
                    {porVencer && (
                      <span
                        className={`ms-1 badge ${dias <= 30 ? 'bg-danger' : 'bg-warning text-dark'}`}
                        title={`Vence en ${dias} día(s)`}
                        style={{ fontSize: '0.6rem' }}
                      >
                        {dias}d
                      </span>
                    )}
                  </td>
                  <td style={nowrap}>{item.piso}</td>
                  <td style={truncStyle} title={item.inquilino}>{item.inquilino}</td>
                  <td style={nowrap}>{situBadge(item.situacion)}</td>
                  <td style={nowrap} className="text-muted small">{item.ruc}</td>
                  <td style={nowrap} className="text-muted small">{item.dni}</td>
                  <td style={truncStyle} title={item.representante} className="text-muted small">{item.representante}</td>
                  <td style={nowrap} className="text-muted small">{item.telefono}</td>
                  <td className="text-center" style={nowrap}>{pagoBadge(item.alquileres)}</td>
                  <td className="text-center" style={nowrap}>{pagoBadge(item.mantenimiento)}</td>
                  <td style={nowrap} className="text-muted small">{item.upe}</td>
                  <td style={{ ...nowrap, fontWeight: item.pagoMensual ? 600 : 'normal', color: item.pagoMensual ? '#0a3d62' : '#aaa' }}>
                    {fmtPago(item.pagoMensual, item.moneda)}
                  </td>
                  <td style={nowrap} className="text-muted small" title={item.fechaInicio ? `Inicio: ${fmtFecha(item.fechaInicio)}` : ''}>
                    {fmtFecha(item.fechaInicio)}
                  </td>
                  <td className="text-center" style={nowrap}>
                    <button
                      className="btn btn-sm btn-outline-primary me-1"
                      style={{ width: '28px', height: '28px', padding: '0.2rem' }}
                      title="Modificar"
                      aria-label="Modificar"
                      onClick={(e) => { e.stopPropagation(); handleModificarFila(item); }}
                    >
                      <i className="bi bi-pencil-fill" style={{ fontSize: '0.75rem' }} />
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      style={{ width: '28px', height: '28px', padding: '0.2rem' }}
                      title="Eliminar"
                      aria-label="Eliminar"
                      onClick={(e) => { e.stopPropagation(); handleEliminarFila(item); }}
                    >
                      <i className="bi bi-trash-fill" style={{ fontSize: '0.75rem' }} />
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default VerPadronTable;
