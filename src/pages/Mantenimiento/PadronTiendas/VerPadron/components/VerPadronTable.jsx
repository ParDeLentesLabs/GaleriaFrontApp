import React from 'react';
import { ButtonSpinner } from '../../../../../components/Spinner';
import { MOTIVO_SOLO_CONSULTA, MOTIVO_SOLO_ADMINISTRACION } from '../../../../../utils/roleUtils';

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
  const simbolo = (moneda || '').toUpperCase() === 'DOLARES' ? 'US$' : 'S/';
  return `${simbolo} ${Number(monto).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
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
  soloConsulta = false,
  puedeAnular = false,
}) => {
  return (
    <div className="table-responsive">
      <table className="table table-bordered table-sm mb-0 ver-padron-table" style={{ fontSize: '12px' }}>
        <thead className="table-light" style={{ fontSize: '11px' }}>
          <tr>
            <th style={nowrap}>Reg.</th>
            <th style={nowrap}>Tienda</th>
            <th style={nowrap}>Piso</th>
            <th>Inquilino</th>
            <th style={nowrap}>Situacion</th>
            <th style={nowrap}>Ruc</th>
            <th style={nowrap}>Dni</th>
            <th>Representante</th>
            <th style={nowrap}>Teléfono</th>
            <th style={nowrap}>Alquileres</th>
            <th style={nowrap}>Mantenimiento</th>
            <th style={nowrap}>U.P.E</th>
            <th style={nowrap}>Pago Mens.</th>
            <th style={nowrap}>F. Cobro</th>
            <th className="col-acciones text-center" style={nowrap}>Acción</th>
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            <tr>
              <td colSpan="15" className="text-center py-3 text-muted">
                <ButtonSpinner />Cargando registros...
              </td>
            </tr>
          ) : loadError ? (
            <tr>
              <td colSpan="15" className="text-center py-3 text-danger">
                <i className="bi bi-exclamation-triangle me-1" />{loadError}
              </td>
            </tr>
          ) : filteredRows.length === 0 ? (
            <tr>
              <td colSpan="15" className="text-center py-3 text-muted">
                No hay registros para mostrar.
              </td>
            </tr>
          ) : (
            filteredRows.map((item) => {
              const dias = item.situacion?.toUpperCase() === 'ACTUAL' ? diasParaVencer(item.fechaFinal) : null;
              const porVencer = dias !== null && dias >= 0 && dias <= 60;
              const isSelected = selectedRow?.id === item.id;
              return (
                <tr
                  key={item.id ?? item.reg}
                  className={isSelected ? 'table-primary' : porVencer ? (dias <= 30 ? 'table-danger' : 'table-warning') : ''}
                  onClick={() => setSelectedRow(item)}
                  style={{ cursor: 'pointer' }}
                >
                  <td style={nowrap}>{item.reg}</td>
                  <td style={nowrap}>
                    {item.tienda}
                    {porVencer && (
                      <span
                        className={`ms-1 badge ${dias <= 30 ? 'bg-danger' : 'bg-warning text-dark'}`}
                        title={`Vence en ${dias} día(s)`}
                        style={{ fontSize: '0.65rem' }}
                      >
                        {dias}d
                      </span>
                    )}
                  </td>
                  <td style={nowrap}>{item.piso}</td>
                  <td style={truncStyle} title={item.referencia ? `${item.inquilino}\nReferencia: ${item.referencia}` : item.inquilino}>
                    {item.inquilino}
                    {item.referencia && (
                      <div className="text-muted" style={{ fontSize: '10px', whiteSpace: 'normal' }}>
                        <i className="bi bi-chat-left-text me-1" />{item.referencia}
                      </div>
                    )}
                  </td>
                  <td style={nowrap}>{item.situacion}</td>
                  <td style={nowrap}>{item.ruc}</td>
                  <td style={nowrap}>{item.dni}</td>
                  <td style={truncStyle} title={item.representante}>{item.representante}</td>
                  <td style={nowrap}>{item.telefono}</td>
                  <td
                    style={item.alquileres === 'PENDIENTE'
                      ? { ...nowrap, backgroundColor: '#a40404', color: '#fff', fontWeight: 700 }
                      : { ...nowrap, backgroundColor: '#fff', color: '#155724' }}
                  >
                    {item.alquileres}
                  </td>
                  <td
                    style={item.mantenimiento === 'PENDIENTE'
                      ? { ...nowrap, backgroundColor: '#a40404', color: '#fff', fontWeight: 700 }
                      : { ...nowrap, backgroundColor: '#fff', color: '#155724' }}
                  >
                    {item.mantenimiento}
                  </td>
                  <td style={nowrap}>{item.upe}</td>
                  <td style={{ ...nowrap, fontWeight: item.pagoMensual ? 600 : 'normal', color: item.pagoMensual ? '#0a3d62' : '#aaa' }}>
                    {fmtPago(item.pagoMensual, item.moneda)}
                  </td>
                  <td style={nowrap} title={item.fechaInicio ? `Desde: ${fmtFecha(item.fechaInicio)}` : ''}>
                    {fmtFecha(item.fechaInicio)}
                  </td>
                  <td className="text-center" style={nowrap}>
                    <button
                      className="btn btn-sm btn-outline-primary me-1"
                      style={{ width: '28px', height: '28px', padding: '0.2rem' }}
                      title={soloConsulta ? MOTIVO_SOLO_CONSULTA : 'Modificar'}
                      aria-label="Modificar"
                      disabled={soloConsulta}
                      onClick={(e) => { e.stopPropagation(); handleModificarFila(item); }}
                    >
                      <i className="bi bi-pencil-fill" style={{ fontSize: '0.8rem' }} />
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      style={{ width: '28px', height: '28px', padding: '0.2rem' }}
                      title={soloConsulta ? MOTIVO_SOLO_CONSULTA : puedeAnular ? 'Anular contrato' : MOTIVO_SOLO_ADMINISTRACION}
                      aria-label="Anular contrato"
                      disabled={soloConsulta || !puedeAnular}
                      onClick={(e) => { e.stopPropagation(); handleEliminarFila(item); }}
                    >
                      <i className="bi bi-file-earmark-x" style={{ fontSize: '0.8rem' }} />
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
