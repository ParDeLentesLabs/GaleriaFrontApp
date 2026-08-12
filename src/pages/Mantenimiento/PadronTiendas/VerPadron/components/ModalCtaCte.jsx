import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ButtonSpinner } from '../../../../../components/Spinner';
import ModalImpresionGenerico from '../../../../../components/shared/ModalImpresionGenerico';
import cobranzasService from '../../../../../api/services/cobranzasService';

const GRUPO_POR_CONCEPTO = {
  Alquileres: 'ALQUILER',
  Mantenimiento: 'MANTENIMIENTO',
  Ambos: '',
};

const OP_BADGE = {
  E: { cls: 'bg-danger', label: 'Cargo' },
  S: { cls: 'bg-success', label: 'Pago' },
};

const MESES_LABEL = ['', 'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

function fmtNum(v) {
  return Number(v ?? 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/* Agrupa filas CTA-CTE (op E/S) por (anno, mes) y por concepto dentro del mes */
function agruparPorMes(rows) {
  const map = new Map();
  for (const row of rows) {
    const key = `${row.anno}-${String(row.mes).padStart(2, '0')}`;
    if (!map.has(key)) {
      map.set(key, {
        mes: Number(row.mes),
        anno: Number(row.anno),
        key,
        alquilerCargo: 0,
        alquilerPago: 0,
        mantCargo: 0,
        mantPago: 0,
        moneda: row.moneda ?? 'SOLES',
      });
    }
    const g = map.get(key);
    const esAlquiler = (row.concepto ?? '').toUpperCase().includes('ALQUILER');
    const monto = Number(row.monto ?? 0);
    if (row.op === 'E') {
      if (esAlquiler) g.alquilerCargo += monto; else g.mantCargo += monto;
    } else if (row.op === 'S') {
      if (esAlquiler) g.alquilerPago += monto; else g.mantPago += monto;
    }
  }
  return [...map.values()].sort((a, b) =>
    a.anno !== b.anno ? a.anno - b.anno : a.mes - b.mes
  );
}

function ModalCtaCte({ show, onClose, tiendaData, onCobrarMes }) {
  const navigate = useNavigate();
  const [concepto, setConcepto] = useState('Alquileres');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);
  const [mesByRows, setMesByRows] = useState(null); // vista agrupada por mes
  const [ctaPage, setCtaPage] = useState(1);
  const [deudoresPage, setDeudoresPage] = useState(1);
  const CTA_PAGE_SIZE = 12;
  const DEUDORES_PAGE_SIZE = 8;

  useEffect(() => {
    if (!show) return;
    setConcepto('Alquileres');
    setError('');
    setPreview(null);
    setMesByRows(null);
    setCtaPage(1);
    setDeudoresPage(1);
  }, [show, tiendaData?.tienda, tiendaData?.reg]);

  if (!show) return null;

  const grupo = GRUPO_POR_CONCEPTO[concepto];
  const grupoLabel = grupo || 'ALQUILER / MANTENIMIENTO';

  const buildPreviewConfig = (kind, rows) => {
    if (kind === 'cta') {
      const ordenadas = [...rows].sort((a, b) => {
        const fechaA = a.fecha ? new Date(a.fecha) : new Date(0);
        const fechaB = b.fecha ? new Date(b.fecha) : new Date(0);
        return fechaA - fechaB;
      });
      return {
        kind,
        rows: ordenadas,
        docTitle: 'CTA CTE',
        docSubtitle: grupoLabel,
        extraHeaderLines: [
          `Tienda : ${tiendaData?.tienda || '—'}`,
          `Inquilino : ${tiendaData?.inquilino || '—'}`,
          `Reg : ${tiendaData?.reg || '—'}`,
          `Piso : ${tiendaData?.piso || '—'}`,
        ],
      };
    }
    const soles = rows.reduce((t, r) => t + Number(r.soles || 0), 0);
    const dolares = rows.reduce((t, r) => t + Number(r.dolares || 0), 0);
    return {
      kind,
      rows,
      docTitle: 'DEUDORES',
      docSubtitle: grupoLabel,
      extraHeaderLines: [
        `Galeria : ${tiendaData?.galeria || 'Exportadores'}`,
        `Filtro : ${grupoLabel}`,
        `Total tiendas : ${rows.length}`,
        `Totales preliminares : S/ ${fmtNum(soles)} | US$ ${fmtNum(dolares)}`,
      ],
      summary: { soles, dolares },
    };
  };

  const handleGenerarCtaCte = async () => {
    if (!tiendaData?.tienda) return;
    setError('');
    setLoading(true);
    setMesByRows(null);
    try {
      const tienda = String(tiendaData.tienda).trim();
      const reg = Number(tiendaData.reg) || 0;
      let rows = [];
      if (grupo === '') {
        const [alquileres, mantenimiento] = await Promise.all([
          cobranzasService.getEstadoCuenta(tienda, reg, 'ALQUILER'),
          cobranzasService.getEstadoCuenta(tienda, reg, 'MANTENIMIENTO'),
        ]);
        rows = [...(alquileres || []), ...(mantenimiento || [])];
      } else {
        rows = await cobranzasService.getEstadoCuenta(tienda, reg, grupo);
      }
      setPreview(buildPreviewConfig('cta', rows || []));
      setCtaPage(1);
    } catch (err) {
      setError(err?.response?.data?.message ?? 'No se pudo generar la cuenta corriente.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerarDeudores = async () => {
    setError('');
    setLoading(true);
    setMesByRows(null);
    try {
      const rows = await cobranzasService.getDeudores(grupo);
      setDeudoresPage(1);
      setPreview(buildPreviewConfig('deudores', rows || []));
    } catch (err) {
      setError(err?.response?.data?.message ?? 'No se pudo generar el reporte de deudores.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Vista Por Mes ──────────────────────────────────────────────────────── */
  const handleVerPorMes = async () => {
    if (!tiendaData?.tienda) return;
    setError('');
    setLoading(true);
    setPreview(null);
    try {
      const tienda = String(tiendaData.tienda).trim();
      const reg = Number(tiendaData.reg) || 0;
      const [alquileres, mantenimiento] = await Promise.all([
        cobranzasService.getEstadoCuenta(tienda, reg, 'ALQUILER'),
        cobranzasService.getEstadoCuenta(tienda, reg, 'MANTENIMIENTO'),
      ]);
      const todas = [...(alquileres || []), ...(mantenimiento || [])];
      setMesByRows(agruparPorMes(todas));
    } catch (err) {
      setError(err?.response?.data?.message ?? 'No se pudo cargar el historial mensual.');
    } finally {
      setLoading(false);
    }
  };

  const handleCobrarMes = (mesData) => {
    onClose();
    if (onCobrarMes) {
      onCobrarMes(tiendaData, mesData);
    } else {
      navigate('/mantenimiento/padron-tiendas/ver-padron/cobranza', {
        state: { tiendaData },
      });
    }
  };

  /* ── Paginación CTA ─────────────────────────────────────────────────────── */
  const deudoresTotalPages = preview?.kind === 'deudores'
    ? Math.max(1, Math.ceil((preview.rows?.length || 0) / DEUDORES_PAGE_SIZE)) : 1;
  const ctaTotalPages = preview?.kind === 'cta'
    ? Math.max(1, Math.ceil((preview.rows?.length || 0) / CTA_PAGE_SIZE)) : 1;
  const currentCtaPage = Math.min(ctaPage, ctaTotalPages);
  const currentCtaRows = preview?.kind === 'cta'
    ? (preview.rows || []).slice((currentCtaPage - 1) * CTA_PAGE_SIZE, currentCtaPage * CTA_PAGE_SIZE) : [];
  const currentDeudoresPage = Math.min(deudoresPage, deudoresTotalPages);
  const currentDeudoresRows = preview?.kind === 'deudores'
    ? (preview.rows || []).slice((currentDeudoresPage - 1) * DEUDORES_PAGE_SIZE, currentDeudoresPage * DEUDORES_PAGE_SIZE) : [];

  const renderCtaTable = (viewRows, summaryRows, includePageRange = false, pageRangeStart = 0, pageRangeEnd = 0) => {
    const totalCargos = summaryRows.filter(l => l.op === 'E').reduce((sum, l) => sum + Number(l.monto ?? 0), 0);
    const totalPagos  = summaryRows.filter(l => l.op === 'S').reduce((sum, l) => sum + Number(l.monto ?? 0), 0);
    const saldo = totalCargos - totalPagos;
    return (
      <>
        <thead className="table-light">
          <tr>
            <th>Op</th><th>Fecha</th><th>Recibo</th><th>Concepto</th>
            <th className="text-center">Mes</th><th className="text-center">Año</th>
            <th className="text-end">Monto</th><th>Moneda</th><th>Piso</th>
          </tr>
        </thead>
        <tbody>
          {viewRows.length === 0 ? (
            <tr><td colSpan="9" className="text-center py-4 text-muted">Sin movimientos para los filtros seleccionados.</td></tr>
          ) : (
            viewRows.map((row, index) => {
              const badge = OP_BADGE[row.op] ?? { cls: 'bg-secondary', label: row.op ?? '—' };
              return (
                <tr key={row.recibo ? `${row.recibo}-${index}` : index}>
                  <td><span className={`badge ${badge.cls}`}>{badge.label}</span></td>
                  <td>{fmtDate(row.fecha)}</td>
                  <td>{row.recibo ?? '—'}</td>
                  <td>{row.concepto ?? '—'}</td>
                  <td className="text-center">{row.mes ?? '—'}</td>
                  <td className="text-center">{row.anno ?? '—'}</td>
                  <td className="text-end fw-semibold">{fmtNum(row.monto)}</td>
                  <td>{row.moneda ?? '—'}</td>
                  <td>{row.piso ?? '—'}</td>
                </tr>
              );
            })
          )}
        </tbody>
        <tfoot>
          <tr>
            <th colSpan="6" className="text-end">
              Totales {includePageRange ? `(${pageRangeStart}-${pageRangeEnd} de ${summaryRows.length})` : ''}
            </th>
            <th className="text-end text-danger">{fmtNum(totalCargos)}</th>
            <th className="text-end text-success">Pagos: {fmtNum(totalPagos)}</th>
            <th className={saldo > 0 ? 'text-danger' : 'text-success'}>Saldo: {fmtNum(saldo)}</th>
          </tr>
        </tfoot>
      </>
    );
  };

  const renderDeudoresTable = (viewRows, summaryRows, includePageRange = false, pageRangeStart = 0, pageRangeEnd = 0) => {
    const soles   = summaryRows.reduce((t, r) => t + Number(r.soles || 0), 0);
    const dolares = summaryRows.reduce((t, r) => t + Number(r.dolares || 0), 0);
    return (
      <>
        <thead className="table-light">
          <tr>
            <th>TIENDA</th><th>PISO</th><th>NOMBRE</th>
            <th className="text-end">SOLES</th><th className="text-end">DOLARES</th>
          </tr>
        </thead>
        <tbody>
          {viewRows.length === 0 ? (
            <tr><td colSpan="5" className="text-center py-4 text-muted">Sin deudores con saldo pendiente.</td></tr>
          ) : (
            viewRows.map((row, index) => (
              <tr key={row.puesto ? `${row.puesto}-${index}` : index}>
                <td className="fw-semibold">{row.puesto ?? '—'}</td>
                <td>{row.piso ?? '—'}</td>
                <td>{row.nombre ?? '—'}</td>
                <td className="text-end text-danger fw-semibold">{Number(row.soles || 0) > 0 ? fmtNum(row.soles) : '—'}</td>
                <td className="text-end text-danger fw-semibold">{Number(row.dolares || 0) > 0 ? fmtNum(row.dolares) : '—'}</td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot>
          <tr>
            <th colSpan="3" className="text-end">
              TOTALES : {includePageRange ? `(${pageRangeStart}-${pageRangeEnd} de ${summaryRows.length})` : ''}
            </th>
            <th className="text-end text-danger">{fmtNum(soles)}</th>
            <th className="text-end text-danger">{fmtNum(dolares)}</th>
          </tr>
        </tfoot>
      </>
    );
  };

  const previewTable = (() => {
    if (!preview) return null;
    if (preview.kind === 'cta') {
      const pageStart = (currentCtaPage - 1) * CTA_PAGE_SIZE + 1;
      const pageEnd   = Math.min(currentCtaPage * CTA_PAGE_SIZE, preview.rows.length);
      return renderCtaTable(currentCtaRows, preview.rows, true, pageStart, pageEnd);
    }
    const pageStart = (currentDeudoresPage - 1) * DEUDORES_PAGE_SIZE + 1;
    const pageEnd   = Math.min(currentDeudoresPage * DEUDORES_PAGE_SIZE, preview.rows.length);
    return renderDeudoresTable(currentDeudoresRows, preview.rows, true, pageStart, pageEnd);
  })();

  const printTable = preview?.kind === 'deudores'
    ? renderDeudoresTable(preview.rows || [], preview.rows || [], false)
    : preview?.kind === 'cta'
      ? renderCtaTable(preview.rows || [], preview.rows || [], false)
      : previewTable;

  /* ── Vista Por Mes inline ───────────────────────────────────────────────── */
  const renderPorMes = () => {
    if (!mesByRows) return null;
    if (mesByRows.length === 0) {
      return (
        <div className="alert alert-info mt-3 py-2 small">
          <i className="bi bi-info-circle me-1" />No hay movimientos registrados para este contrato.
        </div>
      );
    }
    const totalPendiente = mesByRows.reduce((sum, m) => {
      const saldo = (m.alquilerCargo + m.mantCargo) - (m.alquilerPago + m.mantPago);
      return sum + Math.max(0, saldo);
    }, 0);
    return (
      <div className="mt-3 border rounded-3 bg-white shadow-sm overflow-hidden">
        <div className="px-3 py-2 bg-light border-bottom d-flex align-items-center justify-content-between">
          <span className="fw-bold small text-uppercase" style={{ letterSpacing: '0.04em' }}>
            <i className="bi bi-calendar3 me-2 text-primary" />
            Historial por Mes — {tiendaData?.tienda} / {tiendaData?.inquilino || '—'}
          </span>
          {totalPendiente > 0 && (
            <span className="badge bg-danger">Saldo total: {fmtNum(totalPendiente)}</span>
          )}
          {totalPendiente <= 0 && (
            <span className="badge bg-success">Sin deuda</span>
          )}
        </div>
        <div style={{ maxHeight: '340px', overflowY: 'auto' }}>
          <table className="table table-sm table-hover mb-0" style={{ fontSize: '12px' }}>
            <thead className="table-dark sticky-top" style={{ fontSize: '11px' }}>
              <tr>
                <th>Mes</th>
                <th>Año</th>
                <th className="text-end">Alquiler</th>
                <th className="text-end">Mantenimiento</th>
                <th className="text-end">Total Cargo</th>
                <th className="text-end">Pagado</th>
                <th className="text-end fw-bold">Saldo</th>
                <th className="text-center">Estado</th>
                <th className="text-center">Acción</th>
              </tr>
            </thead>
            <tbody>
              {mesByRows.map(m => {
                const totalCargo = m.alquilerCargo + m.mantCargo;
                const totalPago  = m.alquilerPago  + m.mantPago;
                const saldo      = totalCargo - totalPago;
                const pendiente  = saldo > 0;
                return (
                  <tr key={m.key} className={pendiente ? 'table-danger' : ''}>
                    <td className="fw-semibold">{MESES_LABEL[m.mes] || m.mes}</td>
                    <td className="text-muted">{m.anno}</td>
                    <td className="text-end">
                      {m.alquilerCargo > 0 ? (
                        <span>
                          <span className="text-danger small">{fmtNum(m.alquilerCargo)}</span>
                          {m.alquilerPago > 0 && <span className="text-success ms-1 small">-{fmtNum(m.alquilerPago)}</span>}
                        </span>
                      ) : <span className="text-muted">—</span>}
                    </td>
                    <td className="text-end">
                      {m.mantCargo > 0 ? (
                        <span>
                          <span className="text-danger small">{fmtNum(m.mantCargo)}</span>
                          {m.mantPago > 0 && <span className="text-success ms-1 small">-{fmtNum(m.mantPago)}</span>}
                        </span>
                      ) : <span className="text-muted">—</span>}
                    </td>
                    <td className="text-end fw-semibold">{totalCargo > 0 ? fmtNum(totalCargo) : '—'}</td>
                    <td className="text-end text-success">{totalPago > 0 ? fmtNum(totalPago) : '—'}</td>
                    <td className={`text-end fw-bold ${pendiente ? 'text-danger' : 'text-success'}`}>
                      {totalCargo > 0 ? fmtNum(Math.abs(saldo)) : '—'}
                    </td>
                    <td className="text-center">
                      {totalCargo === 0
                        ? <span className="text-muted small">—</span>
                        : pendiente
                          ? <span className="badge bg-danger" style={{ fontSize: '0.65rem' }}>PENDIENTE</span>
                          : <span className="badge bg-success" style={{ fontSize: '0.65rem' }}>PAGADO</span>}
                    </td>
                    <td className="text-center">
                      {pendiente && totalCargo > 0 && (
                        <button
                          className="btn btn-sm btn-warning fw-semibold"
                          style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem' }}
                          title={`Cobrar ${MESES_LABEL[m.mes]} ${m.anno} — Saldo: ${fmtNum(saldo)}`}
                          onClick={() => handleCobrarMes({ mes: m.mes, anno: m.anno, saldo, moneda: m.moneda })}
                        >
                          <i className="bi bi-cash-coin me-1" />Cobrar
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="table-light fw-bold">
                <td colSpan="4" className="text-end small">Totales</td>
                <td className="text-end text-danger">
                  {fmtNum(mesByRows.reduce((s, m) => s + m.alquilerCargo + m.mantCargo, 0))}
                </td>
                <td className="text-end text-success">
                  {fmtNum(mesByRows.reduce((s, m) => s + m.alquilerPago + m.mantPago, 0))}
                </td>
                <td className={`text-end ${totalPendiente > 0 ? 'text-danger' : 'text-success'}`}>
                  {fmtNum(totalPendiente)}
                </td>
                <td colSpan="2" />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
        <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '780px' }}>
          <div className="modal-content shadow-lg border-2" style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}>

            {/* Header */}
            <div className="modal-header bg-white py-2 px-3 border-bottom">
              <h6 className="modal-title mb-0 fw-bold" style={{ fontSize: '0.9rem', color: '#222', letterSpacing: '0.02em' }}>
                CUENTA CORRIENTE
              </h6>
              <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar" />
            </div>

            {/* Body */}
            <div className="modal-body p-3 bg-body-tertiary">
              <div className="row g-3 align-items-stretch">
                {/* Info tienda + concepto */}
                <div className="col-lg-8">
                  <div className="border rounded-3 bg-white p-3 h-100 shadow-sm">
                    <div className="d-flex align-items-center mb-3 gap-2 flex-wrap">
                      <label className="fw-bold mb-0" style={{ fontSize: '0.85rem', width: '70px' }}>Tienda :</label>
                      <input
                        type="text"
                        className="form-control form-control-sm text-center fw-bold bg-white text-dark"
                        style={{ width: '80px', border: '1px solid #9e9e9e' }}
                        value={tiendaData?.tienda || ''}
                        readOnly
                      />
                      <label className="fw-bold mb-0" style={{ fontSize: '0.85rem', width: '78px' }}>Inquilino :</label>
                      <input
                        type="text"
                        className="form-control form-control-sm fw-bold bg-white text-dark flex-grow-1"
                        style={{ border: '1px solid #9e9e9e' }}
                        value={tiendaData?.inquilino || ''}
                        readOnly
                      />
                    </div>
                    <div className="d-flex align-items-center mb-3 gap-2 justify-content-center flex-wrap">
                      <input
                        type="text"
                        className="form-control form-control-sm text-center fw-bold bg-white text-dark"
                        style={{ width: '64px', border: '1px solid #9e9e9e' }}
                        value={tiendaData?.reg || ''}
                        readOnly
                      />
                      <input
                        type="text"
                        className="form-control form-control-sm text-center fw-bold text-primary"
                        style={{ width: '140px', border: '1px solid #9e9e9e' }}
                        value={tiendaData?.piso || ''}
                        readOnly
                      />
                    </div>
                    <div className="p-3 border rounded-3 bg-white d-flex justify-content-center flex-wrap gap-3" style={{ borderColor: '#d5d5d5' }}>
                      {['Alquileres', 'Mantenimiento', 'Ambos'].map(op => (
                        <div key={op} className="form-check form-check-inline m-0">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="conceptoOptions"
                            id={`radio${op}`}
                            value={op}
                            checked={concepto === op}
                            onChange={() => setConcepto(op)}
                          />
                          <label className="form-check-label" style={{ fontSize: '0.85rem' }} htmlFor={`radio${op}`}>{op}</label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Botones de acción */}
                <div className="col-lg-4">
                  <div className="border rounded-3 bg-white p-3 h-100 shadow-sm">
                    <div className="d-grid gap-2 h-100">
                      <button
                        className="btn btn-outline-danger bg-white text-danger fw-bold d-flex flex-column align-items-center justify-content-center py-2 shadow-sm"
                        style={{ fontSize: '0.76rem', minHeight: '58px', border: '1px solid #dc3545' }}
                        onClick={handleGenerarCtaCte}
                        disabled={loading}
                      >
                        {loading ? <ButtonSpinner /> : <i className="bi bi-printer mb-1" style={{ fontSize: '1rem' }} />}
                        IMPRIMIR CTA CTE
                      </button>
                      <button
                        className="btn btn-outline-danger bg-white text-danger fw-bold d-flex flex-column align-items-center justify-content-center py-2 shadow-sm"
                        style={{ fontSize: '0.76rem', minHeight: '58px', border: '1px solid #dc3545' }}
                        onClick={handleGenerarDeudores}
                        disabled={loading}
                      >
                        {loading ? <ButtonSpinner /> : <i className="bi bi-printer-fill mb-1" style={{ fontSize: '1rem' }} />}
                        DEUDORES
                      </button>
                      <button
                        className="btn btn-outline-primary bg-white text-primary fw-bold d-flex flex-column align-items-center justify-content-center py-2 shadow-sm"
                        style={{ fontSize: '0.76rem', minHeight: '58px', border: '1px solid #0d6efd' }}
                        onClick={handleVerPorMes}
                        disabled={loading}
                      >
                        {loading ? <ButtonSpinner /> : <i className="bi bi-calendar3 mb-1" style={{ fontSize: '1rem' }} />}
                        POR MES
                      </button>
                      <button
                        className="btn btn-outline-success bg-white text-success fw-bold d-flex flex-column align-items-center justify-content-center py-2 shadow-sm"
                        style={{ fontSize: '0.76rem', minHeight: '58px', border: '1px solid #198754' }}
                        onClick={onClose}
                      >
                        <i className="bi bi-box-arrow-right mb-1" style={{ fontSize: '1.2rem' }} />
                        SALIR
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Vista Por Mes */}
              {renderPorMes()}

              {error && (
                <div className="alert alert-danger py-2 px-3 mt-3 mb-0" style={{ fontSize: '0.82rem' }}>
                  <i className="bi bi-exclamation-circle me-2" />{error}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>

      <ModalImpresionGenerico
        show={!!preview}
        onClose={() => setPreview(null)}
        modalTitle={preview?.kind === 'deudores' ? 'Vista Previa - Deudores' : 'Vista Previa - Cuenta Corriente'}
        docTitle={preview?.docTitle || 'REPORTE'}
        docSubtitle={preview?.docSubtitle || ''}
        extraHeaderLines={preview?.extraHeaderLines || []}
        footerLeftContent={preview?.kind === 'deudores' ? (
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <button type="button" className="btn btn-outline-secondary btn-sm"
              onClick={() => setDeudoresPage(p => Math.max(1, p - 1))} disabled={currentDeudoresPage <= 1}>
              <i className="bi bi-chevron-left me-1" />Anterior
            </button>
            <span className="small text-muted fw-semibold">Página {currentDeudoresPage} de {deudoresTotalPages}</span>
            <button type="button" className="btn btn-outline-secondary btn-sm"
              onClick={() => setDeudoresPage(p => Math.min(deudoresTotalPages, p + 1))} disabled={currentDeudoresPage >= deudoresTotalPages}>
              Siguiente<i className="bi bi-chevron-right ms-1" />
            </button>
          </div>
        ) : preview?.kind === 'cta' ? (
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <button type="button" className="btn btn-outline-secondary btn-sm"
              onClick={() => setCtaPage(p => Math.max(1, p - 1))} disabled={currentCtaPage <= 1}>
              <i className="bi bi-chevron-left me-1" />Anterior
            </button>
            <span className="small text-muted fw-semibold">Página {currentCtaPage} de {ctaTotalPages}</span>
            <button type="button" className="btn btn-outline-secondary btn-sm"
              onClick={() => setCtaPage(p => Math.min(ctaTotalPages, p + 1))} disabled={currentCtaPage >= ctaTotalPages}>
              Siguiente<i className="bi bi-chevron-right ms-1" />
            </button>
          </div>
        ) : null}
        printChildren={printTable}
      >
        {previewTable}
      </ModalImpresionGenerico>
    </>
  );
}

export default ModalCtaCte;
