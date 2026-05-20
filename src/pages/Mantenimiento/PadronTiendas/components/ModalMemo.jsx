import React, { useState, useEffect } from 'react';
import { mantenimientoService } from '../../../../api/services';

function ModalMemo({ show, onClose }) {
  const [fecha, setFecha] = useState('');
  const [r3Desde, setR3Desde] = useState('-9999.00');
  const [r3Hasta, setR3Hasta] = useState('0.00');
  const [agrupaSaldos, setAgrupaSaldos] = useState(false);
  const [numMemo, setNumMemo] = useState('');
  const [incluyeEstado, setIncluyeEstado] = useState(false);
  const [notaCheck, setNotaCheck] = useState(false);
  const [notaText, setNotaText] = useState('NOTA: SE LE ADJUNTA EL ESTADO DE CUENTA CORRIENTE PARA UN MAYOR ENTENDIMIENTO');
  const [loadingPreview, setLoadingPreview] = useState(false);

  const buildFakePreview = () => {
    return {
      fecha,
      numeroMemorandum: numMemo || `TEST-${new Date().getFullYear()}-00001`,
      agruparSaldosVencidos: agrupaSaldos,
      incluirEstadoCuenta: incluyeEstado,
      nota: notaCheck ? notaText : null,
      items: [
        {
          tienda: '20009',
          reg: 101,
          nombre: 'INQUILINO PRUEBA QA',
          r3: 1.5,
          mensual: 850,
          saldoSoles: 1200,
          saldoDolares: 0,
          deuda: 1200,
          estado: 'SALDO',
          fechaInicio: '2026-01-01',
          fechaFin: '2026-12-31'
        },
        {
          tienda: '20010',
          reg: 102,
          nombre: 'TEXTILES DEMO SAC',
          r3: 2.0,
          mensual: 900,
          saldoSoles: 0,
          saldoDolares: 450,
          deuda: 450,
          estado: 'SALDO',
          fechaInicio: '2026-02-01',
          fechaFin: '2026-12-31'
        },
        {
          tienda: '20011',
          reg: 103,
          nombre: 'COMERCIAL TEST EIRL',
          r3: 2.5,
          mensual: 780,
          saldoSoles: 780,
          saldoDolares: 0,
          deuda: 780,
          estado: 'SALDO',
          fechaInicio: '2026-03-01',
          fechaFin: '2026-12-31'
        }
      ]
    };
  };

  useEffect(() => {
    if (show) {
      const now = new Date();
      const day = String(now.getDate()).padStart(2, '0');
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const year = now.getFullYear();
      setFecha(`${day}/${month}/${year}`);
      setR3Desde('-9999.00');
      setR3Hasta('9999.00');
      setIncluyeEstado(false);
      setAgrupaSaldos(false);
      setNotaCheck(false);
      setNotaText('NOTA: SE LE ADJUNTA EL ESTADO DE CUENTA CORRIENTE PARA UN MAYOR ENTENDIMIENTO');

      mantenimientoService
        .getMemorandumNextNumber(year)
        .then((data) => {
          setNumMemo(data?.numeroFormateado || '');
        })
        .catch(() => {
          setNumMemo('');
        });
    }
  }, [show]);

  const toNumber = (value) => {
    const parsed = Number(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  const formatDate = (value) => {
    if (!value) return '';
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return '';
    return parsed.toLocaleDateString('es-PE');
  };

  const renderPrintableDocument = (preview) => {
    const rows = preview?.items || [];
    const tableRows = rows
      .map((item) => `
        <tr>
          <td>${item.tienda || ''}</td>
          <td>${item.reg ?? ''}</td>
          <td>${item.nombre || ''}</td>
          <td style="text-align:right">${Number(item.r3 || 0).toFixed(2)}</td>
          <td style="text-align:right">${Number(item.mensual || 0).toFixed(2)}</td>
          <td style="text-align:right">${Number(item.saldoSoles || 0).toFixed(2)}</td>
          <td style="text-align:right">${Number(item.saldoDolares || 0).toFixed(2)}</td>
          <td style="text-align:right">${Number(item.deuda || 0).toFixed(2)}</td>
          <td style="text-align:center">${item.estado || ''}</td>
          <td style="text-align:center">${formatDate(item.fechaInicio)}</td>
          <td style="text-align:center">${formatDate(item.fechaFin)}</td>
        </tr>
      `)
      .join('');

    const doc = `
      <html>
      <head>
        <title>Memorandum ${preview?.numeroMemorandum || ''}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 24px; }
          h1 { font-size: 18px; margin: 0 0 8px; }
          .meta { margin-bottom: 12px; font-size: 13px; }
          table { border-collapse: collapse; width: 100%; font-size: 11px; }
          th, td { border: 1px solid #ddd; padding: 6px; }
          th { background: #f5f5f5; }
        </style>
      </head>
      <body>
        <h1>MEMORANDUM</h1>
        <div class="meta"><strong>Fecha:</strong> ${preview?.fecha || ''}</div>
        <div class="meta"><strong>Nro:</strong> ${preview?.numeroMemorandum || ''}</div>
        <div class="meta"><strong>Rango R3:</strong> ${toNumber(r3Desde).toFixed(2)} - ${toNumber(r3Hasta).toFixed(2)}</div>
        <div class="meta"><strong>Agrupar saldos vencidos:</strong> ${preview?.agruparSaldosVencidos ? 'SI' : 'NO'}</div>
        <div class="meta"><strong>Incluye estado de cuenta:</strong> ${preview?.incluirEstadoCuenta ? 'SI' : 'NO'}</div>
        ${preview?.nota ? `<div class="meta"><strong>Nota:</strong> ${preview.nota}</div>` : ''}
        <table>
          <thead>
            <tr>
              <th>Tienda</th>
              <th>Reg</th>
              <th>Nombre</th>
              <th>R3</th>
              <th>Mensual</th>
              <th>Saldo S/</th>
              <th>Saldo $</th>
              <th>Deuda</th>
              <th>Estado</th>
              <th>F. Inicio</th>
              <th>F. Fin</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows || '<tr><td colspan="11" style="text-align:center">Sin registros para imprimir</td></tr>'}
          </tbody>
        </table>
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

  const handleImprimir = async () => {
    setLoadingPreview(true);
    try {
      const payload = {
        fecha,
        r3Desde: toNumber(r3Desde),
        r3Hasta: toNumber(r3Hasta),
        agruparSaldosVencidos: agrupaSaldos,
        incluirEstadoCuenta: incluyeEstado,
        numeroMemorandum: numMemo,
        nota: notaCheck ? notaText : null
      };

      const preview = await mantenimientoService.getMemorandumPreview(payload);
      if (preview?.usaFiltroRelajado) {
        alert('Se aplico filtro relajado (sin exigir Estado=SALDO) para obtener filas reales.');
      }
      const dataToPrint = (preview?.items?.length ?? 0) > 0 ? preview : buildFakePreview();
      if ((preview?.items?.length ?? 0) === 0) {
        alert('No se encontraron saldos con esos filtros. Se imprimira un ejemplo con datos ficticios para prueba.');
      }

      const opened = renderPrintableDocument(dataToPrint);
      if (!opened) {
        alert('No se pudo abrir la ventana de impresion.');
      }
    } catch (error) {
      const apiMessage = error?.response?.data?.message;
      alert(apiMessage || 'No se pudo generar el memorandum.');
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

            {/* Header */}
            <div className="modal-header text-white" style={{ backgroundColor: '#0d6efd', flexShrink: 0 }}>
              <h5 className="modal-title fw-bold" style={{ fontSize: '1rem' }}>
                <i className="bi bi-file-earmark-text me-2"></i>REPORTE MEMORÁNDUM
              </h5>
              <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
            </div>

            {/* Body */}
            <div className="modal-body p-4" style={{ backgroundColor: '#f5f5f5' }}>
              
              {/* Sección: Información General */}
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

              {/* Sección: Parámetros del Reporte */}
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
                  <div className="form-check p-2 border border-light rounded bg-light d-flex align-items-center m-0" style={{ cursor: 'pointer' }} onClick={() => setAgrupaSaldos(!agrupaSaldos)}>
                    <input className="form-check-input mt-0 me-3" type="checkbox" checked={agrupaSaldos} onChange={(e) => setAgrupaSaldos(e.target.checked)} onClick={(e) => e.stopPropagation()} />
                    <label className="form-check-label fw-semibold text-secondary pt-1" style={{ fontSize: '0.82rem', cursor: 'pointer' }}>Incluye y agrupa saldos contratos vencidos</label>
                  </div>
                  <div className="form-check p-2 border border-light rounded bg-light d-flex align-items-center m-0" style={{ cursor: 'pointer' }} onClick={() => setIncluyeEstado(!incluyeEstado)}>
                    <input className="form-check-input mt-0 me-3" type="checkbox" checked={incluyeEstado} onChange={(e) => setIncluyeEstado(e.target.checked)} onClick={(e) => e.stopPropagation()} />
                    <label className="form-check-label fw-semibold text-secondary pt-1" style={{ fontSize: '0.82rem', cursor: 'pointer' }}>Incluye estado de cuenta</label>
                  </div>
                </div>
              </div>

              {/* Sección: Observaciones */}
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

            </div>

            {/* Footer */}
            <div className="modal-footer bg-light d-block border-top-0" style={{ flexShrink: 0 }}>
              <div className="row g-2 justify-content-end">
                <div className="col-12 col-sm-auto">
                  <button type="button" className="btn btn-primary w-100 px-4 fw-medium d-flex align-items-center justify-content-center" style={{ height: '40px' }} onClick={handleImprimir} disabled={loadingPreview}>
                    <i className="bi bi-printer me-2 fs-6"></i>Imprimir
                  </button>
                </div>
                <div className="col-12 col-sm-auto">
                  <button type="button" className="btn btn-outline-dark w-100 px-4 fw-medium d-flex align-items-center justify-content-center" style={{ height: '40px' }} onClick={onClose}>
                    <i className="bi bi-door-open me-2 fs-6"></i>Salir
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
