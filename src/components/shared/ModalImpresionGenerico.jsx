import React, { useContext, useEffect, useRef, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { descargarPdfNodo } from '../impresion/salida';

function ModalImpresionGenerico({
  show,
  onClose,
  modalTitle = 'Vista Previa de Impresión',
  docTitle = 'REPORTE',
  docSubtitle = '',
  userName,
  galeriaName,
  extraHeaderLines = [],
  footerLeftContent = null,
  printChildren,
  landscape = false,
  children,
}) {
  const [currentDate, setCurrentDate] = useState('');
  const [currentTime, setCurrentTime] = useState('');
  const [generando, setGenerando] = useState(false);
  const cuerpoRef = useRef(null);

  // Quien imprime y en qué galería, como en las impresiones de FoxPro; cada pantalla puede
  // pasarlos, pero si no lo hace salen los de la sesión (antes decía siempre «Administrador»).
  const authCtx = useContext(AuthContext);
  const usuario = userName || authCtx?.user?.nombre || authCtx?.user?.username || '';
  const galeria = galeriaName || authCtx?.selectedGaleria?.nombreComercial
    || authCtx?.selectedGaleria?.razonSocial || 'Galeria Exportadores';

  useEffect(() => {
    if (!show) return;

    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    setCurrentDate(`${day}/${month}/${year}`);

    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    setCurrentTime(`${hours}:${minutes}:${seconds}`);
  }, [show]);

  if (!show) return null;

  const handlePrint = () => {
    window.print();
  };

  /** El mismo reporte que se ve en pantalla, en un PDF descargable. */
  const handlePdf = async () => {
    if (!cuerpoRef.current || generando) return;
    setGenerando(true);
    try {
      await descargarPdfNodo(cuerpoRef.current, docTitle, landscape);
    } finally {
      setGenerando(false);
    }
  };

  return (
    <div className="modal fade show d-block print-modal-root" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <style>{`
        @page {
          size: A4 ${landscape ? 'landscape' : 'portrait'};
          margin: 12mm;
          /* El número real de cada hoja (antes decía «Pag. : 1» fijo arriba, aunque fueran varias). */
          @bottom-right { content: "Pág. " counter(page) " de " counter(pages); font: 8pt monospace; color: #555; }
        }

        @media print {
          body * {
            visibility: hidden;
          }

          .print-document,
          .print-document * {
            visibility: visible;
          }

          .print-modal-root {
            position: static !important;
            background: #fff !important;
          }

          .print-document {
            position: static !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          .modal-content {
            box-shadow: none !important;
            border: none !important;
          }

          .modal-body {
            padding: 0 !important;
          }

          .print-hide,
          .screen-only {
            display: none !important;
          }

          .print-only {
            display: block !important;
          }

          .print-table-wrapper {
            max-height: none !important;
            overflow: visible !important;
          }

          table {
            page-break-inside: auto;
          }

          tr {
            page-break-inside: avoid;
            page-break-after: auto;
          }

          tfoot {
            display: table-row-group;
          }

          thead {
            display: table-header-group;
          }
        }
      `}</style>
      <div className="modal-dialog modal-dialog-centered modal-xl print-document">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header bg-white text-dark border-bottom py-3 print-hide">
            <h5 className="modal-title fs-5 mb-0">{modalTitle}</h5>
            <button type="button" className="btn-close print-hide" onClick={onClose} aria-label="Close" />
          </div>
          <div className="modal-body p-4 bg-white" ref={cuerpoRef}>
            <div className="row mb-3" style={{ fontSize: '0.75rem', fontFamily: 'monospace' }}>
              <div className="col-4">
                <div>{galeria}</div>
                <div className="mt-2">Usuario : {usuario}</div>
              </div>
              <div className="col-4 text-center d-flex align-items-center justify-content-center">
                <div className="text-center lh-1">
                  <h6 className="fw-bold fst-italic m-0" style={{ fontSize: '1rem' }}>{docTitle}</h6>
                  {docSubtitle && <div className="fw-bold mt-1" style={{ fontSize: '0.86rem' }}>{docSubtitle}</div>}
                </div>
              </div>
              <div className="col-4 text-end">
                <div>Fecha : {currentDate}</div>
                <div>Hora : {currentTime}</div>
              </div>
            </div>

            {extraHeaderLines.length > 0 && (
              <div className="mb-2" style={{ fontSize: '0.72rem', fontFamily: 'monospace' }}>
                {extraHeaderLines.map((line, index) => (
                  <div key={`${line}-${index}`}>{line}</div>
                ))}
              </div>
            )}

            <div className="table-responsive print-table-wrapper screen-only" style={{ maxHeight: '60vh' }}>
              <table className="table table-bordered border-dark table-sm align-middle mb-0" style={{ fontSize: '0.75rem' }}>
                {children}
              </table>
            </div>

            <div className="table-responsive print-only" style={{ display: 'none' }}>
              <table className="table table-bordered border-dark table-sm align-middle mb-0" style={{ fontSize: '0.75rem' }}>
                {printChildren ?? children}
              </table>
            </div>
          </div>
          <div className="modal-footer border-0 bg-white pt-2 pb-3 px-4 justify-content-end print-hide">
            <div className="d-flex w-100 align-items-center justify-content-between gap-2 flex-wrap">
              <div>{footerLeftContent}</div>
              <div className="d-flex gap-2 ms-auto">
                <button type="button" className="btn btn-secondary d-flex align-items-center justify-content-center fw-medium px-4" style={{ height: '40px' }} onClick={onClose}>
                  <i className="bi bi-x-circle me-2 fs-6"></i>Cerrar
                </button>
                <button type="button" className="btn btn-outline-primary d-flex align-items-center justify-content-center fw-medium px-4" style={{ height: '40px' }} onClick={handlePdf} disabled={generando}>
                  <i className="bi bi-file-earmark-pdf me-2 fs-6"></i>{generando ? 'Generando…' : 'Descargar PDF'}
                </button>
                <button type="button" className="btn btn-primary d-flex align-items-center justify-content-center fw-medium px-4" style={{ height: '40px' }} onClick={handlePrint}>
                  <i className="bi bi-printer-fill me-2 fs-6"></i>Imprimir Documento
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalImpresionGenerico;
