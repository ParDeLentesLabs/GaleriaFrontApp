import React, { useEffect, useState } from 'react';

function ModalImpresionGenerico({ 
  show, 
  onClose, 
  modalTitle = "Vista Previa de Impresión",
  docTitle = "REPORTE",
  userName = "Administrador",
  galeriaName = "Galeria Exportadores",
  children 
}) {
  const [currentDate, setCurrentDate] = useState('');
  const [currentTime, setCurrentTime] = useState('');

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

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered modal-xl">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header bg-white text-dark border-bottom py-3">
            <h5 className="modal-title fs-5 mb-0">
              {modalTitle}
            </h5>
            <button type="button" className="btn-close" onClick={onClose} aria-label="Close"></button>
          </div>
          <div className="modal-body p-4 bg-white">
            
            {/* Cabecera del documento simulado */}
            <div className="row mb-3" style={{ fontSize: '0.75rem', fontFamily: 'monospace' }}>
              <div className="col-4">
                <div>{galeriaName}</div>
                <div className="mt-2">Usuario : {userName}</div>
              </div>
              <div className="col-4 text-center d-flex align-items-center justify-content-center">
                <h6 className="fw-bold fst-italic m-0" style={{ fontSize: '1rem' }}>{docTitle}</h6>
              </div>
              <div className="col-4 text-end">
                <div>Fecha : {currentDate}</div>
                <div>Hora : {currentTime}</div>
                <div>Pag. : 1</div>
              </div>
            </div>

            <div className="table-responsive" style={{ maxHeight: '60vh' }}>
              <table className="table table-bordered border-dark table-sm align-middle mb-0" style={{ fontSize: '0.75rem' }}>
                {children}
              </table>
            </div>
          </div>
          <div className="modal-footer border-0 bg-white pt-2 pb-3 px-4 justify-content-end">
            <div className="d-flex gap-2">
              <button type="button" className="btn btn-secondary d-flex align-items-center justify-content-center fw-medium px-4" style={{ height: '40px' }} onClick={onClose}>
                <i className="bi bi-x-circle me-2 fs-6"></i>Cerrar
              </button>
              <button type="button" className="btn btn-primary d-flex align-items-center justify-content-center fw-medium px-4" style={{ height: '40px' }} onClick={handlePrint}>
                <i className="bi bi-printer-fill me-2 fs-6"></i>Imprimir Documento
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalImpresionGenerico;
