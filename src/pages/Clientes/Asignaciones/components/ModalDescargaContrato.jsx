import { useState } from 'react';
import contratoDocumentoService, { descargarBlob } from '../../../../api/services/contratoDocumentoService';
import { useToast } from '../../../../context/ToastContext';

export default function ModalDescargaContrato({ padronId, nombre, onClose, titulo }) {
  const { notify } = useToast();
  const [loadingWord, setLoadingWord] = useState(false);
  const [loadingPdf,  setLoadingPdf]  = useState(false);

  const descargar = async (tipo) => {
    const setLoading = tipo === 'word' ? setLoadingWord : setLoadingPdf;
    setLoading(true);
    try {
      const resp = tipo === 'word'
        ? await contratoDocumentoService.descargarWord(padronId)
        : await contratoDocumentoService.descargarPdf(padronId);
      descargarBlob(resp.data, `contrato_${padronId}.${tipo === 'word' ? 'docx' : 'pdf'}`);
      notify(`Contrato descargado en ${tipo.toUpperCase()}.`, 'success');
    } catch {
      notify(`Error al descargar el contrato en ${tipo.toUpperCase()}.`, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const icono = titulo ? 'bi-file-earmark-text' : 'bi-check-circle-fill';
  const colorIcono = titulo ? 'text-primary' : 'text-success';

  return (
    <div
      className="modal show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-dialog-centered"
        style={{ maxWidth: 460 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="modal-content">
          <div className="modal-header border-0 pb-0 justify-content-end">
            <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar" />
          </div>

          <div className="modal-body pt-0 text-center px-4">
            <i className={`bi ${icono} ${colorIcono}`} style={{ fontSize: 48 }} />

            <h5 className="fw-bold mt-2 mb-1">
              {titulo ?? 'Contrato creado exitosamente'}
            </h5>

            {nombre && (
              <p className="text-muted small mb-3">
                A nombre de: <strong>{nombre}</strong>
              </p>
            )}

            <p className="text-muted small mb-4">
              Puedes descargar el contrato ahora o más adelante desde la lista.
            </p>

            <div className="d-flex gap-2 justify-content-center mb-3">
              <button
                className="btn btn-primary d-flex align-items-center gap-2"
                onClick={() => descargar('word')}
                disabled={loadingWord || loadingPdf}
              >
                {loadingWord
                  ? <span className="spinner-border spinner-border-sm" />
                  : <i className="bi bi-file-earmark-word" />}
                Word
              </button>

              <button
                className="btn btn-danger d-flex align-items-center gap-2"
                onClick={() => descargar('pdf')}
                disabled={loadingWord || loadingPdf}
              >
                {loadingPdf
                  ? <span className="spinner-border spinner-border-sm" />
                  : <i className="bi bi-file-earmark-pdf" />}
                PDF
              </button>
            </div>
          </div>

          <div className="modal-footer border-0 pt-0 justify-content-center">
            <button className="btn btn-secondary btn-sm" onClick={onClose}>
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
