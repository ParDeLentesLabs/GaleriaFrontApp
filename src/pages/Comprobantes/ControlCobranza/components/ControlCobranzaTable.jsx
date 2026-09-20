import React from 'react';
import { formatNumber } from '../../shared';
import { exportXlsx } from '../../../../utils/exportXlsx';
import { simboloMoneda } from '../../../../utils/formatters';
import { ButtonSpinner } from '../../../../components/Spinner';
import { estaRevisado } from '../hooks/useControlCobranza';

/** 'yyyy-MM-dd…' → 'dd/MM/yyyy' sin pasar por Date (evita el corrimiento de zona horaria). */
const fechaCorta = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '');

const textoControl = (r) =>
  estaRevisado(r) ? `${fechaCorta(r.fechaCon)} ${(r.horaCon ?? '').trim()}`.trim() : '';

function Paginacion({ pagina, totalPaginas, totalRows, pageSize, setPagina }) {
  if (totalPaginas <= 1) return null;

  const desde = (pagina - 1) * pageSize + 1;
  const hasta = Math.min(pagina * pageSize, totalRows);

  // Genera rango de páginas visibles (máx 5, con elipsis)
  const genPaginas = () => {
    if (totalPaginas <= 7) return Array.from({ length: totalPaginas }, (_, i) => i + 1);
    const pages = [];
    if (pagina <= 4) {
      pages.push(1, 2, 3, 4, 5, '...', totalPaginas);
    } else if (pagina >= totalPaginas - 3) {
      pages.push(1, '...', totalPaginas - 4, totalPaginas - 3, totalPaginas - 2, totalPaginas - 1, totalPaginas);
    } else {
      pages.push(1, '...', pagina - 1, pagina, pagina + 1, '...', totalPaginas);
    }
    return pages;
  };

  return (
    <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
      <span className="text-muted small">
        Mostrando {desde}–{hasta} de <strong>{totalRows}</strong> registros
      </span>
      <nav>
        <ul className="pagination pagination-sm mb-0">
          <li className={`page-item ${pagina === 1 ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => setPagina(pagina - 1)}>‹</button>
          </li>
          {genPaginas().map((p, i) =>
            p === '...'
              ? <li key={`e${i}`} className="page-item disabled"><span className="page-link">…</span></li>
              : <li key={p} className={`page-item ${p === pagina ? 'active' : ''}`}>
                  <button className="page-link" onClick={() => setPagina(p)}>{p}</button>
                </li>
          )}
          <li className={`page-item ${pagina === totalPaginas ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => setPagina(pagina + 1)}>›</button>
          </li>
        </ul>
      </nav>
    </div>
  );
}

export default function ControlCobranzaTable({
  rows, rowsPagina, totalRows, buscado, error, pagina, setPagina, totalPaginas, pageSize,
  resumen, seleccion, toggleFila, togglePagina, porMarcar, porDesmarcar, marcando, onMarcar, onDesmarcar,
  onReimprimir,
}) {
  if (!buscado) {
    return (
      <div className="bg-white p-4 rounded shadow-sm border border-light text-center text-muted">
        <i className="bi bi-search fs-2 d-block mb-2" />
        Use los filtros y presione <strong>Buscar</strong> para ver el historial de cobranzas.
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger">
        <i className="bi bi-exclamation-triangle me-2" />{error}
      </div>
    );
  }

  return (
    <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
      <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
        <h6 className="fw-bold text-primary mb-0">RESULTADOS</h6>
        <div className="d-flex align-items-center gap-2">
          <span className="badge bg-secondary">{totalRows} registro{totalRows !== 1 ? 's' : ''}</span>
          {totalRows > 0 && (
            <button
              className="btn btn-outline-success btn-sm"
              onClick={() => exportXlsx([
                { label: 'Fecha',    value: r => r.fecha ? new Date(r.fecha).toLocaleDateString('es-PE') : '' },
                { label: 'Recibo',   value: r => r.recibo ?? '' },
                { label: 'Tienda',   value: r => r.tienda ?? '' },
                { label: 'Reg',      value: r => r.reg ?? '' },
                { label: 'Piso',     value: r => r.piso ?? '' },
                { label: 'Inquilino',value: r => r.inquilino ?? '' },
                { label: 'DNI',      value: r => r.dni ?? '' },
                { label: 'Grupo',    value: r => r.grupo ?? '' },
                { label: 'Concepto', value: r => r.concepto ?? '' },
                { label: 'Monto',    value: r => r.monto ?? 0 },
                { label: 'Moneda',   value: r => r.moneda ?? '' },
                { label: 'Estado',   value: r => r.estado ? 'Pagado' : 'Anulado' },
                { label: 'Usuario',  value: r => r.usuario ?? '' },
                { label: 'Control',  value: r => textoControl(r) || 'Sin revisar' },
              ], rows, 'Historial_Cobranzas.xlsx', { title: 'Historial de Cobranzas' })}
              title="Exportar todos los registros a Excel"
            >
              <i className="bi bi-file-earmark-excel me-1" />Excel ({totalRows})
            </button>
          )}
        </div>
      </div>
      {totalRows > 0 && (
        <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
          <span className="small text-muted" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {resumen.recibos} recibo(s) · Cobrado: <strong className="text-body">S/ {formatNumber(resumen.soles)}</strong>
            {resumen.dolares > 0 && <> · <strong className="text-body">US$ {formatNumber(resumen.dolares)}</strong></>}
            {' '}· {resumen.revisados} revisado(s) · {resumen.sinRevisar} sin revisar
            {resumen.anulados > 0 && <> · {resumen.anulados} anulado(s), no suman</>}
          </span>
          <div className="ms-auto d-flex gap-2">
            <button type="button" className="btn btn-success btn-sm" onClick={onMarcar}
                    disabled={marcando || porMarcar === 0}
                    title="Guarda la fecha y la hora de control en los recibos marcados">
              {marcando ? <ButtonSpinner /> : <i className="bi bi-check2-all me-1" />}
              Dar por revisados{porMarcar > 0 ? ` (${porMarcar})` : ''}
            </button>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onDesmarcar}
                    disabled={marcando || porDesmarcar === 0}>
              <i className="bi bi-arrow-counterclockwise me-1" />
              Quitar revisión{porDesmarcar > 0 ? ` (${porDesmarcar})` : ''}
            </button>
          </div>
        </div>
      )}
      <div className="table-responsive">
        <table className="table table-bordered table-hover table-sm align-middle mb-0">
          <thead className="table-primary">
            <tr>
              <th className="text-center" style={{ width: 36 }}>
                <input
                  type="checkbox"
                  className="form-check-input"
                  aria-label="Seleccionar los recibos de esta página"
                  checked={rowsPagina.length > 0 && rowsPagina.every(r => seleccion.has(r.movimientoId))}
                  disabled={rowsPagina.length === 0 || marcando}
                  onChange={togglePagina}
                />
              </th>
              <th>Fecha</th>
              <th>Recibo</th>
              <th>Tienda</th>
              <th className="text-center">Reg</th>
              <th>Piso</th>
              <th>Inquilino</th>
              <th>DNI</th>
              <th>Grupo</th>
              <th>Concepto</th>
              <th className="text-end">Monto</th>
              <th className="text-center">Moneda</th>
              <th className="text-center">Estado</th>
              <th>Usuario</th>
              <th>Control</th>
              <th className="text-center" title="Reimprimir el recibo">Recibo</th>
            </tr>
          </thead>
          <tbody>
            {totalRows === 0 ? (
              <tr>
                <td colSpan="16" className="text-center py-4 text-muted">
                  No se encontraron cobranzas para los filtros seleccionados.
                </td>
              </tr>
            ) : rowsPagina.map((r) => (
              <tr key={r.movimientoId}
                  className={seleccion.has(r.movimientoId) ? 'table-active' : (!r.estado ? 'text-body-secondary' : '')}
                  onClick={() => !marcando && toggleFila(r.movimientoId)}
                  style={{ cursor: marcando ? 'default' : 'pointer' }}>
                <td className="text-center" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    className="form-check-input"
                    aria-label={`Recibo ${r.recibo ?? r.movimientoId}`}
                    checked={seleccion.has(r.movimientoId)}
                    disabled={marcando}
                    onChange={() => toggleFila(r.movimientoId)}
                  />
                </td>
                <td className="text-nowrap">
                  {r.fecha ? new Date(r.fecha).toLocaleDateString('es-PE') : '-'}
                </td>
                <td className="fw-semibold text-nowrap">{r.recibo || '-'}</td>
                <td className="fw-semibold text-primary">{r.tienda || '-'}</td>
                <td className="text-center text-muted">{r.reg ?? '-'}</td>
                <td>{r.piso || '-'}</td>
                <td>{r.inquilino || '-'}</td>
                <td className="text-nowrap">{r.dni || '-'}</td>
                <td className="text-center">
                  <span className={`badge ${
                    r.grupo?.toUpperCase() === 'ALQUILER'
                      ? 'bg-info text-dark'
                      : r.grupo?.toUpperCase() === 'MANTENIMIENTO'
                        ? 'bg-warning text-dark'
                        : 'bg-secondary'
                  }`}>
                    {r.grupo || '-'}
                  </span>
                </td>
                <td className="small">{r.concepto || '-'}</td>
                <td className={`text-end fw-bold text-nowrap ${!r.estado ? 'text-decoration-line-through' : ''}`}>
                  {formatNumber(r.monto)}
                </td>
                <td className="text-center">
                  <span className={`badge ${simboloMoneda(r.moneda) === 'US$' ? 'bg-success' : 'bg-primary'}`}>
                    {simboloMoneda(r.moneda)}
                  </span>
                </td>
                <td className="text-center">
                  <span className={`badge ${r.estado ? 'bg-success' : 'bg-danger'}`}>
                    {r.estado ? 'Pagado' : 'Anulado'}
                  </span>
                </td>
                <td className="text-muted small">{r.usuario || '-'}</td>
                <td className="small text-nowrap">
                  {estaRevisado(r)
                    ? <span className="text-success"><i className="bi bi-check2-circle me-1" />{textoControl(r)}</span>
                    : <span className="badge text-bg-light border">Sin revisar</span>}
                </td>
                <td className="text-center" onClick={(e) => e.stopPropagation()}>
                  {r.recibo && (
                    <button type="button" className="btn btn-sm btn-outline-secondary py-0 px-1"
                            title={`Reimprimir el recibo ${r.recibo}`} onClick={() => onReimprimir?.(r.recibo)}>
                      <i className="bi bi-printer" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Paginacion
        pagina={pagina}
        totalPaginas={totalPaginas}
        totalRows={totalRows}
        pageSize={pageSize}
        setPagina={setPagina}
      />
    </div>
  );
}
