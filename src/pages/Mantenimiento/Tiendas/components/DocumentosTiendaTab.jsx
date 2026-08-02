import React, { useState, useEffect, useRef, useCallback } from 'react';
import { localesService } from '../../../../api/services';
import { ButtonSpinner, SectionSpinner } from '../../../../components/Spinner';

function formatBytes(bytes) {
  if (bytes == null) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatFecha(fechaStr) {
  if (!fechaStr) return '—';
  const d = new Date(fechaStr);
  if (isNaN(d.getTime())) return fechaStr;
  return d.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default function DocumentosTiendaTab({ tiendaId, mode }) {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [tipo, setTipo] = useState('ADJUNTO');
  const [uploadError, setUploadError] = useState(null);
  const [thumbUrls, setThumbUrls] = useState({});

  const fileInputRef = useRef(null);
  const blobUrlsRef = useRef({});

  const cargarDocs = useCallback(async () => {
    if (!tiendaId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await localesService.getDocumentos(tiendaId);
      setDocs(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error al cargar documentos.');
    } finally {
      setLoading(false);
    }
  }, [tiendaId]);

  useEffect(() => {
    cargarDocs();
  }, [cargarDocs]);

  // Load blob thumbnails for image-type documents
  useEffect(() => {
    if (!tiendaId || docs.length === 0) return;

    const imageDocs = docs.filter(d => d.contentType?.startsWith('image/'));
    if (imageDocs.length === 0) return;

    let cancelled = false;

    const loadThumbs = async () => {
      const newUrls = {};
      for (const doc of imageDocs) {
        if (cancelled) break;
        // Skip if already fetched
        if (blobUrlsRef.current[doc.tiendaDocumentoId]) {
          newUrls[doc.tiendaDocumentoId] = blobUrlsRef.current[doc.tiendaDocumentoId];
          continue;
        }
        try {
          const response = await localesService.getArchivoBlob(tiendaId, doc.tiendaDocumentoId);
          const blob = response.data;
          const url = URL.createObjectURL(blob);
          blobUrlsRef.current[doc.tiendaDocumentoId] = url;
          newUrls[doc.tiendaDocumentoId] = url;
        } catch {
          // silently skip — thumbnail will show a fallback icon
        }
      }
      if (!cancelled) {
        setThumbUrls(prev => ({ ...prev, ...newUrls }));
      }
    };

    loadThumbs();

    return () => {
      cancelled = true;
    };
  }, [tiendaId, docs]);

  // Revoke all blob URLs on unmount
  useEffect(() => {
    return () => {
      Object.values(blobUrlsRef.current).forEach(url => URL.revokeObjectURL(url));
      blobUrlsRef.current = {};
    };
  }, []);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('archivo', file);
      formData.append('tipo', tipo);
      await localesService.uploadDocumento(tiendaId, formData);
      await cargarDocs();
    } catch (e) {
      setUploadError(e?.response?.data?.message ?? e?.message ?? 'Error al subir el archivo.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (docId) => {
    setDeletingId(docId);
    setError(null);
    try {
      await localesService.deleteDocumento(tiendaId, docId);
      // Revoke blob URL if one was created for this doc
      if (blobUrlsRef.current[docId]) {
        URL.revokeObjectURL(blobUrlsRef.current[docId]);
        delete blobUrlsRef.current[docId];
        setThumbUrls(prev => {
          const next = { ...prev };
          delete next[docId];
          return next;
        });
      }
      setDocs(prev => prev.filter(d => d.tiendaDocumentoId !== docId));
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error al eliminar el documento.');
    } finally {
      setDeletingId(null);
    }
  };

  if (!tiendaId) {
    return (
      <div className="alert alert-info py-2 mt-2">
        <i className="bi bi-info-circle me-2"></i>
        Guardá primero el local para poder adjuntar documentos.
      </div>
    );
  }

  return (
    <div>
      {/* Upload controls — only in edit mode */}
      {mode === 'edit' && (
        <div className="d-flex align-items-center gap-2 mb-3 flex-wrap">
          <select
            className="form-select form-select-sm"
            style={{ width: 150 }}
            value={tipo}
            onChange={e => setTipo(e.target.value)}
            disabled={uploading}
          >
            <option value="PRINCIPAL">PRINCIPAL</option>
            <option value="ADJUNTO">ADJUNTO</option>
          </select>
          <button
            className="btn btn-sm btn-outline-primary"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? <ButtonSpinner /> : <i className="bi bi-upload me-1"></i>}
            {uploading ? 'Subiendo...' : 'Subir archivo'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            className="d-none"
            onChange={handleFileChange}
            accept="image/*,.pdf"
          />
        </div>
      )}

      {uploadError && (
        <div className="alert alert-danger py-2 mb-2">
          <i className="bi bi-exclamation-circle me-1"></i>{uploadError}
          <button className="btn-close float-end py-1" onClick={() => setUploadError(null)} />
        </div>
      )}
      {error && (
        <div className="alert alert-danger py-2 mb-2">
          <i className="bi bi-exclamation-circle me-1"></i>{error}
          <button className="btn-close float-end py-1" onClick={() => setError(null)} />
        </div>
      )}

      {loading ? (
        <SectionSpinner message="Cargando documentos..." />
      ) : docs.length === 0 ? (
        <p className="text-muted small mb-0">Sin documentos adjuntos.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-sm table-bordered align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th style={{ width: 56 }}>Vista</th>
                <th style={{ width: 110 }}>Tipo</th>
                <th>Nombre</th>
                <th style={{ width: 90 }}>Tamaño</th>
                <th style={{ width: 100 }}>Fecha</th>
                {mode === 'edit' && <th style={{ width: 56 }}></th>}
              </tr>
            </thead>
            <tbody>
              {docs.map(doc => (
                <tr key={doc.tiendaDocumentoId}>
                  <td className="text-center">
                    {doc.contentType?.startsWith('image/') ? (
                      thumbUrls[doc.tiendaDocumentoId] ? (
                        <img
                          src={thumbUrls[doc.tiendaDocumentoId]}
                          alt={doc.nombreOriginal}
                          style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }}
                        />
                      ) : (
                        <i className="bi bi-image text-muted fs-5"></i>
                      )
                    ) : (
                      <i className="bi bi-file-earmark-pdf text-danger fs-5"></i>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${doc.tipo === 'PRINCIPAL' ? 'bg-primary' : 'bg-secondary'}`}>
                      {doc.tipo}
                    </span>
                  </td>
                  <td>
                    <small className="text-break">{doc.nombreOriginal}</small>
                  </td>
                  <td><small>{formatBytes(doc.tamanioBytes)}</small></td>
                  <td><small>{formatFecha(doc.fechaCreacion)}</small></td>
                  {mode === 'edit' && (
                    <td className="text-center">
                      <button
                        className="btn btn-sm btn-outline-danger py-0 px-2"
                        title="Eliminar documento"
                        onClick={() => handleDelete(doc.tiendaDocumentoId)}
                        disabled={deletingId === doc.tiendaDocumentoId}
                      >
                        {deletingId === doc.tiendaDocumentoId
                          ? <span className="spinner-border spinner-border-sm" />
                          : <i className="bi bi-trash"></i>
                        }
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
