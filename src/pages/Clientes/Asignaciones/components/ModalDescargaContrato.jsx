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

  return (
    <div className="modal-overlay" style={{ zIndex: 1100 }} onClick={onClose}>
      <div
        className="modal-box"
        style={{ maxWidth: 460 }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: 40 }}>{titulo ? '📄' : '✅'}</span>
        </div>

        <h2 className="modal-title" style={{ textAlign: 'center' }}>
          {titulo ?? 'Contrato creado exitosamente'}
        </h2>

        {nombre && (
          <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)', marginBottom: 16 }}>
            Tienda: <strong>{nombre}</strong>
          </p>
        )}

        <p style={{ textAlign: 'center', marginBottom: 20 }}>
          Puedes descargar el contrato ahora o más adelante desde la lista.
        </p>

        {/* Botones de descarga */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 16 }}>
          <button
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            onClick={() => descargar('word')}
            disabled={loadingWord || loadingPdf}
          >
            {loadingWord
              ? <span className="spinner-sm" />
              : <span>📄</span>}
            Descargar Word
          </button>

          <button
            className="btn btn-danger"
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            onClick={() => descargar('pdf')}
            disabled={loadingWord || loadingPdf}
          >
            {loadingPdf
              ? <span className="spinner-sm" />
              : <span>📕</span>}
            Descargar PDF
          </button>
        </div>

        <div style={{ textAlign: 'center' }}>
          <button className="btn btn-secondary" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
