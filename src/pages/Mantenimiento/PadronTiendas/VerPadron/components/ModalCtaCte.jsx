import { useEffect, useState } from 'react';
import { ButtonSpinner } from '../../../../../components/Spinner';
import ModalImpresionGenerico from '../../../../../components/shared/ModalImpresionGenerico';
import cobranzasService from '../../../../../api/services/cobranzasService';
import { simboloMoneda } from '../../../../../utils/formatters';
import useModulos from '../../../../../hooks/useModulos';
import { TIPOS_LINEA, ordenarLineas, tipoLinea, totalesPorMoneda } from '../../../../../utils/estadoCuenta';

const GRUPO_POR_CONCEPTO = {
  Alquileres: 'ALQUILER',
  Mantenimiento: 'MANTENIMIENTO',
  Ambos: '',
};

function fmtNum(v) {
  return Number(v ?? 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function ModalCtaCte({ show, onClose, tiendaData }) {
  // DEUDORES imprime la lista del reporte de Deudores (módulo 4026): sin él la API respondía 403.
  const { tiene } = useModulos();
  const [concepto, setConcepto] = useState('Alquileres');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);
  const [ctaPage, setCtaPage] = useState(1);
  const [deudoresPage, setDeudoresPage] = useState(1);
  const CTA_PAGE_SIZE = 12;
  const DEUDORES_PAGE_SIZE = 8;

  useEffect(() => {
    if (!show) return;
    setConcepto('Alquileres');
    setError('');
    setPreview(null);
    setCtaPage(1);
    setDeudoresPage(1);
  }, [show, tiendaData?.tienda, tiendaData?.reg]);

  if (!show) return null;

  const grupo = GRUPO_POR_CONCEPTO[concepto];
  const grupoLabel = grupo || 'ALQUILER / MANTENIMIENTO';

  const buildPreviewConfig = (kind, rows) => {
    if (kind === 'cta') {
      const ordenadas = ordenarLineas(rows);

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

    const soles = rows.reduce((total, item) => total + Number(item.soles || 0), 0);
    const dolares = rows.reduce((total, item) => total + Number(item.dolares || 0), 0);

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

  const deudoresTotalPages = preview?.kind === 'deudores'
    ? Math.max(1, Math.ceil((preview.rows?.length || 0) / DEUDORES_PAGE_SIZE))
    : 1;
  const ctaTotalPages = preview?.kind === 'cta'
    ? Math.max(1, Math.ceil((preview.rows?.length || 0) / CTA_PAGE_SIZE))
    : 1;
  const currentCtaPage = Math.min(ctaPage, ctaTotalPages);
  const currentCtaRows = preview?.kind === 'cta'
    ? (preview.rows || []).slice((currentCtaPage - 1) * CTA_PAGE_SIZE, currentCtaPage * CTA_PAGE_SIZE)
    : [];
  const currentDeudoresPage = Math.min(deudoresPage, deudoresTotalPages);
  const currentDeudoresRows = preview?.kind === 'deudores'
    ? (preview.rows || []).slice((currentDeudoresPage - 1) * DEUDORES_PAGE_SIZE, currentDeudoresPage * DEUDORES_PAGE_SIZE)
    : [];

  const renderCtaTable = (viewRows, summaryRows, includePageRange = false, pageRangeStart = 0, pageRangeEnd = 0) => {
    // Un total por moneda: el alquiler puede estar en dólares y el mantenimiento en soles.
    const totales = totalesPorMoneda(summaryRows);

    return (
      <>
        <thead className="table-light">
          <tr>
            <th>Op</th>
            <th>Fecha</th>
            <th>Recibo</th>
            <th>Concepto</th>
            <th className="text-center">Mes</th>
            <th className="text-center">Año</th>
            <th className="text-end">Monto</th>
            <th>Moneda</th>
            <th>Piso</th>
          </tr>
        </thead>
        <tbody>
          {viewRows.length === 0 ? (
            <tr>
              <td colSpan="9" className="text-center py-4 text-muted">Sin movimientos para los filtros seleccionados.</td>
            </tr>
          ) : (
            viewRows.map((row, index) => {
              const badge = TIPOS_LINEA[tipoLinea(row)];
              return (
                <tr key={row.recibo ? `${row.recibo}-${index}` : index}>
                  <td><span className={`badge ${badge.clase}`}>{badge.texto}</span></td>
                  <td>{fmtDate(row.fecha)}</td>
                  <td>{row.recibo ?? '—'}</td>
                  <td>{row.concepto ?? '—'}</td>
                  <td className="text-center">{row.mes ?? '—'}</td>
                  <td className="text-center">{row.anno ?? '—'}</td>
                  <td className="text-end fw-semibold">{fmtNum(row.monto)}</td>
                  <td>{simboloMoneda(row.moneda)}</td>
                  <td>{row.piso ?? '—'}</td>
                </tr>
              );
            })
          )}
        </tbody>
        <tfoot>
          {totales.length === 0 && (
            <tr>
              <th colSpan="9" className="text-end">Totales {includePageRange ? `(${pageRangeStart}-${pageRangeEnd} de ${summaryRows.length})` : ''}</th>
            </tr>
          )}
          {totales.map((t, i) => (
            <tr key={t.codigo}>
              <th colSpan="6" className="text-end">
                {i === 0 ? `Totales ${includePageRange ? `(${pageRangeStart}-${pageRangeEnd} de ${summaryRows.length}) ` : ''}` : ''}
                {t.codigo === 'USD' ? 'Dólares' : 'Soles'}
              </th>
              <th className="text-end text-danger">{t.simbolo} {fmtNum(t.cargos)}</th>
              <th className="text-end text-success">
                Abonos: {t.simbolo} {fmtNum(t.pagos + t.descuentos)}
              </th>
              <th className={t.saldo > 0 ? 'text-danger' : 'text-success'}>Saldo: {t.simbolo} {fmtNum(t.saldo)}</th>
            </tr>
          ))}
        </tfoot>
      </>
    );
  };

  const renderDeudoresTable = (viewRows, summaryRows, includePageRange = false, pageRangeStart = 0, pageRangeEnd = 0) => {
    const soles = summaryRows.reduce((total, item) => total + Number(item.soles || 0), 0);
    const dolares = summaryRows.reduce((total, item) => total + Number(item.dolares || 0), 0);

    return (
      <>
        <thead className="table-light">
          <tr>
            <th>TIENDA</th>
            <th>PISO</th>
            <th>NOMBRE</th>
            <th className="text-end">SOLES</th>
            <th className="text-end">DOLARES</th>
          </tr>
        </thead>
        <tbody>
          {viewRows.length === 0 ? (
            <tr>
              <td colSpan="5" className="text-center py-4 text-muted">Sin deudores con saldo vencido.</td>
            </tr>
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
            <th colSpan="3" className="text-end">TOTALES : {includePageRange ? `(${pageRangeStart}-${pageRangeEnd} de ${summaryRows.length})` : ''}</th>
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
      const pageEnd = Math.min(currentCtaPage * CTA_PAGE_SIZE, preview.rows.length);
      return renderCtaTable(currentCtaRows, preview.rows, true, pageStart, pageEnd);
    }

    const pageStart = (currentDeudoresPage - 1) * DEUDORES_PAGE_SIZE + 1;
    const pageEnd = Math.min(currentDeudoresPage * DEUDORES_PAGE_SIZE, preview.rows.length);

    return renderDeudoresTable(currentDeudoresRows, preview.rows, true, pageStart, pageEnd);
  })();

  const printTable = preview?.kind === 'deudores'
    ? renderDeudoresTable(preview.rows || [], preview.rows || [], false)
    : preview?.kind === 'cta'
      ? renderCtaTable(preview.rows || [], preview.rows || [], false)
      : previewTable;

  return (
    <>
      <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
        <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '720px' }}>
          <div className="modal-content shadow-lg border-2" style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}>
          {/* Header */}
          <div className="modal-header bg-white py-2 px-3 border-bottom">
            <h6 className="modal-title mb-0 fw-bold" style={{ fontSize: '0.9rem', color: '#222', letterSpacing: '0.02em' }}>CUENTA CORRIENTE</h6>
            <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar"></button>
          </div>

          {/* Body */}
          <div className="modal-body p-3 bg-body-tertiary">
            <div className="row g-3 align-items-stretch">
              <div className="col-lg-8">
                <div className="border rounded-3 bg-white p-3 h-100 shadow-sm">
                  <div className="d-flex align-items-center mb-3 gap-2 flex-wrap">
                    <label htmlFor="modal-cta-cte-tienda" className="fw-bold mb-0" style={{ fontSize: '0.85rem', width: '70px' }}>Tienda :</label>
                    <input id="modal-cta-cte-tienda"
                      type="text"
                      className="form-control form-control-sm text-center fw-bold bg-white text-dark"
                      style={{ width: '80px', border: '1px solid #9e9e9e' }}
                      value={tiendaData?.tienda || ''}
                      readOnly
                    />
                    <label htmlFor="modal-cta-cte-inquilino" className="fw-bold mb-0" style={{ fontSize: '0.85rem', width: '78px' }}>Inquilino :</label>
                    <input id="modal-cta-cte-inquilino"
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
                    <div className="form-check form-check-inline m-0">
                      <input className="form-check-input" type="radio" name="conceptoOptions" id="radioAlquileres" value="Alquileres" checked={concepto === 'Alquileres'} onChange={() => setConcepto('Alquileres')} />
                      <label className="form-check-label" style={{ fontSize: '0.85rem' }} htmlFor="radioAlquileres">Alquileres</label>
                    </div>
                    <div className="form-check form-check-inline m-0">
                      <input className="form-check-input" type="radio" name="conceptoOptions" id="radioMantenimiento" value="Mantenimiento" checked={concepto === 'Mantenimiento'} onChange={() => setConcepto('Mantenimiento')} />
                      <label className="form-check-label" style={{ fontSize: '0.85rem' }} htmlFor="radioMantenimiento">Mantenimiento</label>
                    </div>
                    <div className="form-check form-check-inline m-0">
                      <input className="form-check-input" type="radio" name="conceptoOptions" id="radioAmbos" value="Ambos" checked={concepto === 'Ambos'} onChange={() => setConcepto('Ambos')} />
                      <label className="form-check-label" style={{ fontSize: '0.85rem' }} htmlFor="radioAmbos">Ambos</label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="border rounded-3 bg-white p-3 h-100 shadow-sm">
                  <div className="d-grid gap-2 h-100">
                    <button
                      className="btn btn-outline-danger bg-white text-danger fw-bold d-flex flex-column align-items-center justify-content-center py-2 shadow-sm"
                      style={{ fontSize: '0.76rem', minHeight: '72px', border: '1px solid #dc3545' }}
                      onClick={handleGenerarCtaCte}
                      disabled={loading}
                    >
                      {loading ? <ButtonSpinner /> : <i className="bi bi-printer mb-1" style={{ fontSize: '1.2rem' }} />}
                      IMPRIMIR
                    </button>
                    {tiene(4026) && (
                      <button
                        className="btn btn-outline-danger bg-white text-danger fw-bold d-flex flex-column align-items-center justify-content-center py-2 shadow-sm"
                        style={{ fontSize: '0.76rem', minHeight: '72px', border: '1px solid #dc3545' }}
                        onClick={handleGenerarDeudores}
                        disabled={loading}
                      >
                        {loading ? <ButtonSpinner /> : <i className="bi bi-printer-fill mb-1" style={{ fontSize: '1.2rem' }} />}
                        DEUDORES
                      </button>
                    )}
                    <button
                      className="btn btn-outline-success bg-white text-success fw-bold d-flex flex-column align-items-center justify-content-center py-2 shadow-sm"
                      style={{ fontSize: '0.76rem', minHeight: '72px', border: '1px solid #198754' }}
                      onClick={onClose}
                    >
                      <i className="bi bi-box-arrow-right mb-2" style={{ fontSize: '1.8rem' }}></i>
                      SALIR
                    </button>
                  </div>
                </div>
              </div>
            </div>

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
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setDeudoresPage((page) => Math.max(1, page - 1))}
              disabled={currentDeudoresPage <= 1}
            >
              <i className="bi bi-chevron-left me-1" />Anterior
            </button>
            <span className="small text-muted fw-semibold">
              Página {currentDeudoresPage} de {deudoresTotalPages}
            </span>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setDeudoresPage((page) => Math.min(deudoresTotalPages, page + 1))}
              disabled={currentDeudoresPage >= deudoresTotalPages}
            >
              Siguiente<i className="bi bi-chevron-right ms-1" />
            </button>
          </div>
        ) : preview?.kind === 'cta' ? (
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setCtaPage((page) => Math.max(1, page - 1))}
              disabled={currentCtaPage <= 1}
            >
              <i className="bi bi-chevron-left me-1" />Anterior
            </button>
            <span className="small text-muted fw-semibold">
              Página {currentCtaPage} de {ctaTotalPages}
            </span>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setCtaPage((page) => Math.min(ctaTotalPages, page + 1))}
              disabled={currentCtaPage >= ctaTotalPages}
            >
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
