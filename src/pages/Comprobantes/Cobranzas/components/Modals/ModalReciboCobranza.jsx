import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../../../../../context/AuthContext';
import utilService from '../../../../../api/services/utilService';

const fmtDate = (iso) => {
  if (!iso) return new Date().toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  return new Date(iso).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const fmt2 = (n) => (n || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function ModalReciboCobranza({ show, onClose, recibo }) {
  const authCtx    = useContext(AuthContext);
  const galeria    = authCtx?.selectedGaleria?.nombreComercial
    || authCtx?.selectedGaleria?.razonSocial
    || authCtx?.user?.empresa?.nombreComercial
    || authCtx?.user?.empresa?.razonSocial
    || 'Galería';
  const [letras, setLetras] = useState('');

  useEffect(() => {
    if (!show || !recibo?.monto) { setLetras(''); return; }
    const moneda = recibo.moneda === 'DOLARES' ? 'USD' : 'S/.';
    utilService.numeroALetras(recibo.monto, moneda)
      .then(setLetras)
      .catch(() => setLetras(''));
  }, [show, recibo]);

  if (!show || !recibo) return null;

  const handlePrint = () => window.print();

  return (
    <div
      className="modal fade show d-block recibo-print-root"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
    >
      <style>{`
        @page { size: A4 portrait; margin: 10mm; }

        @media print {
          body * { visibility: hidden; }
          .recibo-documento, .recibo-documento * { visibility: visible; }
          .recibo-print-root {
            position: static !important;
            background: #fff !important;
          }
          .recibo-documento {
            position: absolute;
            left: 0; top: 0;
            width: 100%;
            font-size: 11pt;
          }
          .recibo-no-print { display: none !important; }
        }
      `}</style>

      <div className="modal-dialog modal-lg" style={{ maxWidth: 680 }}>
        <div className="modal-content">
          {/* Toolbar */}
          <div className="modal-header py-2 recibo-no-print">
            <h6 className="modal-title">
              <i className="bi bi-receipt me-2" />Vista Previa — Recibo {recibo.numero}
            </h6>
            <div className="d-flex gap-2">
              <button className="btn btn-success btn-sm" onClick={handlePrint}>
                <i className="bi bi-printer me-1" />Imprimir
              </button>
              <button className="btn btn-outline-secondary btn-sm" onClick={onClose}>
                <i className="bi bi-x" />
              </button>
            </div>
          </div>

          {/* Recibo */}
          <div className="modal-body p-4">
            <div className="recibo-documento border rounded p-4" style={{ fontFamily: 'Courier New, monospace' }}>
              {/* Encabezado */}
              <div className="text-center mb-3">
                <div className="fw-bold fs-5">{galeria}</div>
                <div className="small text-muted">RECIBO DE PAGO</div>
              </div>

              <hr />

              {/* Número y fecha */}
              <div className="d-flex justify-content-between mb-3">
                <div>
                  <span className="text-muted small">Recibo N°:</span>
                  <span className="fw-bold ms-2 fs-6">{recibo.numero}</span>
                </div>
                <div>
                  <span className="text-muted small">Fecha:</span>
                  <span className="ms-2">{fmtDate(recibo.fecha)}</span>
                </div>
              </div>

              {/* Datos del pagador */}
              <table className="table table-borderless table-sm mb-3" style={{ fontSize: '0.9rem' }}>
                <tbody>
                  {recibo.tienda && (
                    <tr>
                      <td className="text-muted fw-semibold" style={{ width: 130 }}>Tienda:</td>
                      <td className="fw-bold">{recibo.tienda}</td>
                    </tr>
                  )}
                  {recibo.inquilino && (
                    <tr>
                      <td className="text-muted fw-semibold">Inquilino:</td>
                      <td>{recibo.inquilino}</td>
                    </tr>
                  )}
                  {recibo.piso && (
                    <tr>
                      <td className="text-muted fw-semibold">Piso:</td>
                      <td>{recibo.piso}</td>
                    </tr>
                  )}
                  <tr>
                    <td className="text-muted fw-semibold">Concepto:</td>
                    <td>{recibo.grupo || 'ALQUILER'}</td>
                  </tr>
                  {recibo.periodo && (
                    <tr>
                      <td className="text-muted fw-semibold">Período:</td>
                      <td>{recibo.periodo}</td>
                    </tr>
                  )}
                  {recibo.obs && (
                    <tr>
                      <td className="text-muted fw-semibold">Observación:</td>
                      <td>{recibo.obs}</td>
                    </tr>
                  )}
                </tbody>
              </table>

              <hr />

              {/* Monto */}
              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="text-muted fw-semibold">IMPORTE RECIBIDO:</span>
                  <span className="fw-bold fs-5">
                    {recibo.moneda === 'DOLARES' ? '$' : 'S/'} {fmt2(recibo.monto)}
                  </span>
                </div>
                {letras && (
                  <div
                    className="border rounded px-3 py-2 bg-light"
                    style={{ fontSize: '0.85rem', fontStyle: 'italic' }}
                  >
                    <span className="text-muted me-1">SON:</span>
                    <span className="fw-semibold text-uppercase">{letras}</span>
                  </div>
                )}
              </div>

              <hr />

              {/* Firmas */}
              <div className="row mt-4 pt-2">
                <div className="col-6 text-center">
                  <div style={{ borderTop: '1px solid #333', paddingTop: 4 }} className="small text-muted">
                    Firma del Cajero
                  </div>
                </div>
                <div className="col-6 text-center">
                  <div style={{ borderTop: '1px solid #333', paddingTop: 4 }} className="small text-muted">
                    V°B° Administración
                  </div>
                </div>
              </div>

              <div className="text-center mt-3 text-muted" style={{ fontSize: '0.75rem' }}>
                Este recibo es válido como comprobante de pago.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
