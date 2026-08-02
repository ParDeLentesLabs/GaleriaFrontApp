import React, { useContext, useEffect, useMemo, useState } from 'react';
import { mantenimientoService } from '../../../../api/services';
import { AuthContext } from '../../../../context/AuthContext';
import { formatNumber } from '../../../../utils/formatters';

const formatAmount = (value) => formatNumber(value, 2);

const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Setiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const parseMemoDate = (value) => {
  if (!value) return null;

  if (typeof value === 'string') {
    const parts = value.trim().split('/');
    if (parts.length === 3) {
      const [day, month, year] = parts.map((part) => Number(part));
      if ([day, month, year].every((part) => !Number.isNaN(part))) {
        return new Date(year, month - 1, day);
      }
    }
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const getMemoShortNumber = (value) => {
  if (!value) return '';

  const raw = String(value).trim();
  const lastPart = raw.includes('-') ? raw.split('-').pop() : raw;
  return lastPart || raw;
};

const formatDate = (value) => {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('es-PE');
};

const escapeHtml = (value) => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

const formatPrintableMemoNumber = (value) => {
  const raw = String(value ?? '').trim();
  if (!raw) return '01';

  const tail = raw.includes('-') ? raw.split('-').pop() : raw;
  const numeric = Number(tail);
  if (Number.isNaN(numeric)) {
    return tail || raw;
  }

  return String(numeric).padStart(2, '0');
};

const ModalMemo = ({ show, onClose }) => {
  const authCtx = useContext(AuthContext);
  const galeriaNombre = (
    authCtx?.selectedGaleria?.nombreComercial
    || authCtx?.selectedGaleria?.razonSocial
    || authCtx?.user?.empresa?.nombreComercial
    || authCtx?.user?.empresa?.razonSocial
    || 'GALERÍA EXPORTADORES'
  ).toUpperCase();

  const formatLongDate = (value) => {
    const parsed = parseMemoDate(value);
    if (!parsed) {
      return 'La Victoria';
    }

    const day = parsed.getDate();
    const monthName = MONTH_NAMES_ES[parsed.getMonth()] ?? '';
    const capitalizedMonth = monthName.charAt(0).toUpperCase() + monthName.slice(1);
    const year = parsed.getFullYear();
    return `La Victoria, ${day} de ${capitalizedMonth} del ${year}`;
  };

  const [fecha, setFecha] = useState(() => new Date().toLocaleDateString('es-PE'));
  const [numMemo, setNumMemo] = useState('');
  const [r3Desde, setR3Desde] = useState('1');
  const [r3Hasta, setR3Hasta] = useState('99');
  const [agrupaSaldos, setAgrupaSaldos] = useState(true);
  const [incluyeEstado, setIncluyeEstado] = useState(false);
  const [notaCheck, setNotaCheck] = useState(false);
  const [notaText, setNotaText] = useState('');
  const [search, setSearch] = useState('');
  const [preview, setPreview] = useState(null);
  const [previewError, setPreviewError] = useState('');
  const [loadingPreview, setLoadingPreview] = useState(false);

  useEffect(() => {
    if (!show) {
      return;
    }

    let cancelled = false;

    const loadNextNumber = async () => {
      try {
        const response = await mantenimientoService.getMemorandumNextNumber(new Date().getFullYear());
        const nextNumber = response?.numeroFormateado
          ?? (response?.anio != null && response?.numero != null
            ? `${response.anio}-${String(response.numero).padStart(5, '0')}`
            : '');

        if (!cancelled) {
          setNumMemo(String(nextNumber || ''));
        }
      } catch {
        if (!cancelled) {
          setNumMemo((current) => current || `${new Date().getFullYear()}-00001`);
        }
      }
    };

    loadNextNumber();

    return () => {
      cancelled = true;
    };
  }, [show]);

  const filteredPreviewItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    const items = preview?.items || [];

    if (!query) {
      return items;
    }

    return items.filter((item) => [item.tienda, item.reg, item.nombre, item.estado, item.concepto]
      .some((field) => String(field ?? '').toLowerCase().includes(query)));
  }, [preview, search]);

  const previewTotals = useMemo(() => filteredPreviewItems.reduce((accumulator, item) => ({
    r3: accumulator.r3 + Number(item.r3 ?? 0),
    mensual: accumulator.mensual + Number(item.mensual ?? 0),
    saldoSoles: accumulator.saldoSoles + Number(item.saldoSoles ?? 0),
    saldoDolares: accumulator.saldoDolares + Number(item.saldoDolares ?? 0),
    deuda: accumulator.deuda + Number(item.deuda ?? 0),
  }), {
    r3: 0,
    mensual: 0,
    saldoSoles: 0,
    saldoDolares: 0,
    deuda: 0,
  }), [filteredPreviewItems]);

  const loadPreview = async () => {
    setLoadingPreview(true);
    setPreviewError('');

    try {
      const response = await mantenimientoService.getMemorandumPreview({
        fecha,
        r3Desde: Number(r3Desde || 0),
        r3Hasta: Number(r3Hasta || 0),
        agruparSaldosVencidos: agrupaSaldos,
        incluirEstadoCuenta: incluyeEstado,
        numeroMemorandum: numMemo,
        nota: notaCheck ? notaText : '',
      });

      setPreview(response);
      return response;
    } catch (error) {
      const apiMessage = error?.response?.data?.message;
      setPreview(null);
      setPreviewError(apiMessage || 'No se pudo generar la previsualización del memorandum.');
      throw error;
    } finally {
      setLoadingPreview(false);
    }
  };

      const renderPrintableDocument = (previewData, rows) => {
        const memoNumber = formatPrintableMemoNumber(previewData?.numeroMemorandum);
        const longDate = formatLongDate(previewData?.fecha);
        const pages = (rows || []).map((item, index) => {
          const totalContrato = Number(item.totalSoles || 0) > 0
            ? Number(item.totalSoles || 0)
            : Number(item.totalDolares || 0);
          const pagosRealizados = Number(item.aCuenta || 0);
          const totalVencimiento = Math.max(totalContrato - pagosRealizados, 0);
          const deudaVencida = Number(item.xxffinal ?? item.deuda ?? 0);
          const moneda = Number(item.totalSoles || 0) > 0 ? 'SOLES' : 'DOLARES';

          return `
            <section class="memo-sheet${index < rows.length - 1 ? ' memo-page-break' : ''}">
              <div class="memo-header">
                <div class="memo-brand">
                  <div>${escapeHtml(galeriaNombre)}</div>
                </div>
                <div class="memo-doc-title">MEMORANDUM N° ${escapeHtml(memoNumber)}</div>
                <div class="memo-top-right">
                  <div class="memo-date">${escapeHtml(longDate)}</div>
                  <div class="memo-box"><span>TIENDA:</span> <strong>${escapeHtml(item.tienda)}</strong></div>
                </div>
              </div>

              <div class="memo-body-text">
                <p>Estimado inquilino:</p>
                <p><strong>Sr.(a)(es)</strong> : <span class="memo-inline-accent">${escapeHtml(item.nombre)}</span></p>
                <p><strong>ASUNTO</strong> : <strong>DEUDA DE ALQUILER - PENDIENTE DE PAGO</strong></p>
                <p>Por medio del presente, me dirijo a Usted para saludarlo a fin de poner en conocimiento lo siguiente.</p>
                <p>Que teniendo en consideración que en nuestros registros de cobranza de alquiler. Usted registra <strong>deuda pendiente de pago</strong> por concepto de arrendamiento de la tienda <strong>${escapeHtml(item.tienda)}</strong> según el detalle siguiente:</p>
              </div>

              <table class="memo-table">
                <thead>
                  <tr>
                    <th>Tda.</th>
                    <th>Fecha de Inicio</th>
                    <th>Fecha Final</th>
                    <th>Moneda</th>
                    <th>Total Deuda<br/>segun contrato</th>
                    <th>Total Pagos<br/>realizados a la fecha</th>
                    <th>Total a Pagar<br/>al vencimiento del contrato</th>
                    <th>Deuda vencida<br/>Pendiente de Pago</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="text-center"><strong>${escapeHtml(item.tienda)}</strong></td>
                    <td class="text-center"><strong>${escapeHtml(formatDate(item.fechaInicio))}</strong></td>
                    <td class="text-center"><strong>${escapeHtml(formatDate(item.fechaFin))}</strong></td>
                    <td class="text-center"><strong>${escapeHtml(moneda)}</strong></td>
                    <td class="text-end"><strong>${formatAmount(totalContrato)}</strong></td>
                    <td class="text-end"><strong>${formatAmount(pagosRealizados)}</strong></td>
                    <td class="text-end"><strong>${formatAmount(totalVencimiento)}</strong></td>
                    <td class="text-end"><strong>${formatAmount(deudaVencida)}</strong></td>
                  </tr>
                  <tr>
                    <td colSpan="7" class="memo-total-label">TOTAL:</td>
                    <td class="text-end"><strong>${formatAmount(deudaVencida)}</strong></td>
                  </tr>
                </tbody>
              </table>

              <div class="memo-body-text memo-body-spaced">
                <p>Por ello se le REQUIERE con carácter de URGENCIA acercarse a la oficina administrativa, ubicado en la Galería Exportadores piso 14 Oficina N° 1407. Con el fin de <strong>regularizar su deuda y su situación contractual</strong>.</p>
                <p>Además, se hace mención que de acuerdo al <strong>ARTICULO TERCERO del CONTRATO DE ARRENDAMIENTO</strong> los pagos se realizan de <strong>FORMA ADELANTADA</strong>.</p>
                <p>De caso contrario se aplicará un incremento en el monto del arrendamiento que será reflejado en la siguiente renovación, ya que esto genera gastos administrativos e intereses moratorios.</p>
                ${previewData?.nota ? `<p class="memo-note">${escapeHtml(previewData.nota)}</p>` : ''}
              </div>

              <div class="memo-signature">
                <div>Atentamente</div>
                <div class="memo-signature-name">LA ADMINISTRACION</div>
              </div>

              <div class="memo-page-number">Pag. ${index + 1} / ${rows.length}</div>
            </section>
          `;
        }).join('');

        const doc = `
          <html>
          <head>
            <title>Memorandum ${previewData?.numeroMemorandum || ''}</title>
            <style>
              @page {
                size: A4 portrait;
                margin: 12mm;
              }

              html, body {
                margin: 0;
                padding: 0;
                width: 100%;
                color: #000;
                font-family: Arial, Helvetica, sans-serif;
                background: #fff;
              }

              .memo-sheet {
                box-sizing: border-box;
                width: 186mm;
                min-height: 273mm;
                margin: 0 auto;
                position: relative;
              }

              .memo-page-break {
                page-break-after: always;
                break-after: page;
              }

              .memo-header {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                gap: 8mm;
                margin-bottom: 8mm;
              }

              .memo-brand {
                font-style: italic;
                font-weight: 700;
                font-size: 14pt;
                line-height: 0.95;
                text-transform: uppercase;
              }

              .memo-doc-title {
                flex: 1;
                text-align: center;
                font-size: 18pt;
                font-weight: 700;
                padding-top: 6mm;
              }

              .memo-top-right {
                text-align: right;
                font-size: 11pt;
                font-weight: 700;
                line-height: 1.35;
              }

              .memo-date {
                margin-bottom: 10px;
              }

              .memo-box {
                display: inline-flex;
                gap: 6px;
                align-items: center;
                border: 1px solid #000;
                padding: 3px 10px;
                min-width: 110px;
                justify-content: space-between;
              }

              .memo-body-text {
                font-size: 11pt;
                line-height: 1.55;
              }

              .memo-body-text p {
                margin: 0 0 3.5mm 0;
                text-align: justify;
              }

              .memo-inline-accent {
                font-weight: 700;
                text-transform: uppercase;
              }

              .memo-body-spaced {
                margin-top: 4mm;
              }

              .memo-table {
                width: 100%;
                border-collapse: collapse;
                margin: 4mm 0 4mm;
                font-size: 8.5pt;
              }

              .memo-table th,
              .memo-table td {
                border: 1px solid #000;
                padding: 1.8mm 1.5mm;
                vertical-align: middle;
              }

              .memo-table th {
                background: #f4f4f4;
                text-align: center;
                font-weight: 700;
                line-height: 1.1;
              }

              .text-center { text-align: center; }
              .text-end { text-align: right; }

              .memo-total-label {
                text-align: right;
                font-weight: 700;
              }

              .memo-note {
                margin-top: 4px;
                font-style: italic;
              }

              .memo-signature {
                margin-top: 20mm;
                text-align: right;
                font-size: 12pt;
                line-height: 1.5;
              }

              .memo-signature-name {
                font-weight: 700;
                margin-top: 10mm;
              }

              .memo-page-number {
                position: absolute;
                bottom: 0;
                right: 0;
                font-size: 9pt;
              }
            </style>
          </head>
          <body>
            ${pages || '<div class="memo-sheet"><div style="padding: 16mm;">Sin registros para imprimir</div></div>'}
          </body>
          </html>
        `;

        const printWindow = window.open('', '_blank');
        if (!printWindow) {
          return false;
        }

        printWindow.document.open();
        printWindow.document.write(doc);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        return true;
      };

      const handlePrevisualizar = async () => {
        setLoadingPreview(true);
        setPreviewError('');
        try {
          await loadPreview();
        } catch (error) {
          const apiMessage = error?.response?.data?.message;
          setPreview(null);
          setPreviewError(apiMessage || 'No se pudo generar la previsualización del memorandum.');
        } finally {
          setLoadingPreview(false);
        }
      };

      const handleImprimir = async () => {
        setLoadingPreview(true);
        setPreviewError('');
        try {
          const previewData = preview || await loadPreview();
          if (previewData?.usaFiltroRelajado) {
            setPreviewError('Se aplicó filtro relajado (sin exigir Estado=SALDO) para obtener filas reales.');
          }

          const rowsToPrint = (previewData?.items || []).filter((item) => {
            const q = search.trim().toLowerCase();
            if (!q) return true;
            return [item.tienda, item.reg, item.nombre, item.estado, item.concepto]
              .some((field) => String(field ?? '').toLowerCase().includes(q));
          });

          if (rowsToPrint.length === 0) {
            setPreviewError('No se encontraron registros para imprimir con esos filtros.');
            return;
          }

          const opened = renderPrintableDocument(previewData, rowsToPrint);
          if (!opened) {
            setPreviewError('No se pudo abrir la ventana de impresión. Verifique que el navegador permita ventanas emergentes.');
          }
        } catch (error) {
          const apiMessage = error?.response?.data?.message;
          setPreviewError(apiMessage || 'No se pudo generar el memorandum.');
        } finally {
          setLoadingPreview(false);
        }
      };

      if (!show) return null;

      return (
        <>
          <style>{`
            .modal-memo-custom-font {
              font-size: 0.82rem;
            }
            .modal-memo-custom-font .form-control,
            .modal-memo-custom-font .form-select {
              height: 36.06px;
              font-size: 0.82rem;
            }
            .modal-memo-custom-font .form-label {
              margin-bottom: 0.2rem;
              font-weight: 600;
            }
            .modal-memo-custom-font .form-check-input {
              cursor: pointer;
            }
          `}</style>
          <div className="modal fade show d-block modal-memo-custom-font" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
            <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '750px' }}>
              <div className="modal-content shadow-lg border-0">
                <div className="modal-header bg-primary text-white" style={{ flexShrink: 0 }}>
                  <h5 className="modal-title fw-bold" style={{ fontSize: '1rem' }}>
                    <i className="bi bi-file-earmark-text me-2"></i>REPORTE MEMORÁNDUM
                  </h5>
                  <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
                </div>

                <div className="modal-body p-4 bg-light">
                  <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
                    <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom" style={{ fontSize: '0.85rem' }}>INFORMACIÓN GENERAL</h6>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label text-secondary small">Fecha:</label>
                        <input type="text" className="form-control form-control-sm" value={fecha} onChange={(e) => setFecha(e.target.value)} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label text-secondary small">N° de Memorandum:</label>
                        <input type="text" className="form-control form-control-sm" value={numMemo} onChange={(e) => setNumMemo(e.target.value)} />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
                    <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom" style={{ fontSize: '0.85rem' }}>PARÁMETROS DEL REPORTE</h6>
                    <div className="row g-3 mb-3">
                      <div className="col-md-6">
                        <label className="form-label text-secondary small">R3 Desde:</label>
                        <input type="text" className="form-control form-control-sm text-end" value={r3Desde} onChange={(e) => setR3Desde(e.target.value)} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label text-secondary small">R3 Hasta:</label>
                        <input type="text" className="form-control form-control-sm text-end" value={r3Hasta} onChange={(e) => setR3Hasta(e.target.value)} />
                      </div>
                    </div>

                    <div className="d-flex flex-column gap-2">
                      <div className="form-check p-2 border border-light rounded bg-light d-flex align-items-center m-0" style={{ cursor: 'pointer' }} tabIndex={0} onClick={() => setAgrupaSaldos(!agrupaSaldos)} onKeyDown={(e) => e.key === 'Enter' && setAgrupaSaldos(v => !v)}>
                        <input className="form-check-input mt-0 me-3" type="checkbox" checked={agrupaSaldos} onChange={(e) => setAgrupaSaldos(e.target.checked)} onClick={(e) => e.stopPropagation()} />
                        <label className="form-check-label fw-semibold text-secondary pt-1" style={{ fontSize: '0.82rem', cursor: 'pointer' }}>Incluye y agrupa saldos contratos vencidos</label>
                      </div>
                      <div className="form-check p-2 border border-light rounded bg-light d-flex align-items-center m-0" style={{ cursor: 'pointer' }} tabIndex={0} onClick={() => setIncluyeEstado(!incluyeEstado)} onKeyDown={(e) => e.key === 'Enter' && setIncluyeEstado(v => !v)}>
                        <input className="form-check-input mt-0 me-3" type="checkbox" checked={incluyeEstado} onChange={(e) => setIncluyeEstado(e.target.checked)} onClick={(e) => e.stopPropagation()} />
                        <label className="form-check-label fw-semibold text-secondary pt-1" style={{ fontSize: '0.82rem', cursor: 'pointer' }}>Incluye estado de cuenta</label>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded shadow-sm border border-light">
                    <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom" style={{ fontSize: '0.85rem' }}>OBSERVACIONES</h6>
                    <div className="form-check mb-2 d-flex align-items-center">
                      <input className="form-check-input mt-0 me-2" type="checkbox" id="notaCheck" checked={notaCheck} onChange={(e) => setNotaCheck(e.target.checked)} />
                      <label className="form-check-label fw-semibold text-secondary pt-1" style={{ fontSize: '0.82rem', cursor: 'pointer' }} htmlFor="notaCheck">Añadir Nota Adicional</label>
                    </div>
                    <textarea
                      className="form-control form-control-sm"
                      rows="2"
                      style={{ resize: 'none', height: 'auto', backgroundColor: notaCheck ? '#fff' : '#f8f9fa' }}
                      value={notaText}
                      onChange={(e) => setNotaText(e.target.value)}
                      disabled={!notaCheck}
                    />
                  </div>

                  <div className="bg-white p-3 rounded mt-3 shadow-sm border border-light">
                    <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap mb-3 pb-2 border-bottom">
                      <h6 className="fw-bold text-primary mb-0" style={{ fontSize: '0.85rem' }}>PREVISUALIZACIÓN</h6>
                      <div className="text-secondary small">Registros visibles: {filteredPreviewItems.length}</div>
                    </div>
                    <div className="row g-2 align-items-center mb-3">
                      <div className="col-12 col-md-8">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Buscar por tienda, reg, nombre o estado"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      </div>
                      <div className="col-12 col-md-4 text-md-end">
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm w-100"
                          onClick={handlePrevisualizar}
                          disabled={loadingPreview}
                        >
                          <i className="bi bi-search me-2"></i>Previsualizar
                        </button>
                      </div>
                    </div>

                    {previewError && (
                      <div className="alert alert-warning py-2 mb-3 small">{previewError}</div>
                    )}

                    <div className="table-responsive" style={{ maxHeight: '210px', overflowY: 'auto' }}>
                      <table className="table table-sm table-bordered mb-0 align-middle" style={{ fontSize: '0.75rem' }}>
                        <thead className="table-light sticky-top" style={{ zIndex: 1 }}>
                          <tr>
                            <th>Tienda</th>
                            <th>Reg</th>
                            <th>Nombre</th>
                            <th className="text-end">R3</th>
                            <th className="text-end">Mensual</th>
                            <th className="text-end">Saldo S/</th>
                            <th className="text-end">Saldo $</th>
                            <th className="text-end">Deuda</th>
                            <th>Estado</th>
                            <th>F. Inicio</th>
                            <th>F. Fin</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredPreviewItems.length === 0 ? (
                            <tr>
                              <td colSpan="11" className="text-center text-secondary py-3">Sin registros para mostrar.</td>
                            </tr>
                          ) : (
                            filteredPreviewItems.map((item, index) => (
                              <tr key={`${item.tienda || 'row'}-${item.reg || index}`}>
                                <td>{item.tienda || '—'}</td>
                                <td>{item.reg ?? '—'}</td>
                                <td>{item.nombre || '—'}</td>
                                <td className="text-end">{formatAmount(item.r3)}</td>
                                <td className="text-end">{formatAmount(item.mensual)}</td>
                                <td className="text-end">{formatAmount(item.saldoSoles)}</td>
                                <td className="text-end">{formatAmount(item.saldoDolares)}</td>
                                <td className="text-end">{formatAmount(item.deuda)}</td>
                                <td>{item.estado || '—'}</td>
                                <td>{formatDate(item.fechaInicio)}</td>
                                <td>{formatDate(item.fechaFin)}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                        <tfoot className="table-secondary fw-bold">
                          <tr>
                            <td colSpan="3" className="text-end">Totales</td>
                            <td className="text-end">{formatAmount(previewTotals.r3)}</td>
                            <td className="text-end">{formatAmount(previewTotals.mensual)}</td>
                            <td className="text-end">{formatAmount(previewTotals.saldoSoles)}</td>
                            <td className="text-end">{formatAmount(previewTotals.saldoDolares)}</td>
                            <td className="text-end">{formatAmount(previewTotals.deuda)}</td>
                            <td colSpan="3"></td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                </div>

                <div className="modal-footer bg-light d-block border-top-0" style={{ flexShrink: 0 }}>
                  <div className="row g-2 justify-content-end">
                    <div className="col-12 col-sm-auto">
                      <button type="button" className="btn btn-outline-primary w-100 px-4 fw-medium d-flex align-items-center justify-content-center toolbar-btn" onClick={handlePrevisualizar} disabled={loadingPreview}>
                        <i className="bi bi-search me-2"></i>Previsualizar
                      </button>
                    </div>
                    <div className="col-12 col-sm-auto">
                      <button type="button" className="btn btn-primary w-100 px-4 fw-medium d-flex align-items-center justify-content-center toolbar-btn" onClick={handleImprimir} disabled={loadingPreview}>
                        <i className="bi bi-printer me-2"></i>Imprimir
                      </button>
                    </div>
                    <div className="col-12 col-sm-auto">
                      <button type="button" className="btn btn-outline-dark w-100 px-4 fw-medium d-flex align-items-center justify-content-center toolbar-btn" onClick={onClose}>
                        <i className="bi bi-door-open me-2"></i>Salir
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      );
    }

export default ModalMemo;
