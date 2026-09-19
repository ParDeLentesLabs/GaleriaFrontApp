import React, { useEffect, useRef, useState } from 'react';
import { CSS_HOJA, PAPEL } from './hoja';
import { descargarPdf, imprimirDocumento } from './salida';
import './VisorImpresion.css';

const PX_MM = 96 / 25.4;

/**
 * Visor de los reportes calcados de FoxPro: muestra la hoja tal como va a salir impresa,
 * permite recorrer las páginas, imprimir y descargar el PDF.
 *
 * @param {object} documento - { titulo, archivo, orientacion, hojas: [html] }
 * @param {function} onCerrar
 * @param {string} [subtitulo] - línea informativa bajo el título (filtros, período…)
 * @param {React.ReactNode} [acciones] - botones extra a la izquierda del pie
 */
function VisorImpresion({ documento, onCerrar, subtitulo, acciones }) {
  const [pagina, setPagina] = useState(0);
  const [ajustar, setAjustar] = useState(true);
  const [caja, setCaja] = useState({ ancho: 0, alto: 0 });
  const [pdf, setPdf] = useState(null);
  const [error, setError] = useState('');
  const cajaRef = useRef(null);

  const hojas = documento?.hojas ?? [];
  const papel = PAPEL[documento?.orientacion] ?? PAPEL.vertical;
  const total = hojas.length;

  useEffect(() => { setPagina(0); setError(''); }, [documento]);

  // El ancho disponible manda: la hoja se escala para verse completa sin scroll horizontal.
  useEffect(() => {
    const nodo = cajaRef.current;
    if (!nodo) return undefined;
    const medir = () => setCaja({ ancho: nodo.clientWidth, alto: nodo.clientHeight });
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(nodo);
    return () => observador.disconnect();
  }, [documento]);

  useEffect(() => {
    const tecla = (e) => {
      if (e.key === 'Escape') onCerrar?.();
      if (e.key === 'ArrowRight' || e.key === 'PageDown') setPagina((p) => Math.min(p + 1, total - 1));
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') setPagina((p) => Math.max(p - 1, 0));
    };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }, [onCerrar, total]);

  if (!documento) return null;

  // Como la vista previa de FoxPro: por defecto se ve la hoja entera; el botón de zoom la deja a tamaño real.
  const escala = ajustar && caja.ancho
    ? Math.min(1, (caja.ancho - 24) / (papel.ancho * PX_MM), (caja.alto - 24) / (papel.alto * PX_MM))
    : 1;

  const handleImprimir = () => {
    setError('');
    if (!imprimirDocumento(documento)) setError('El navegador no dejó abrir la impresión.');
  };

  const handlePdf = async () => {
    setError('');
    setPdf({ hecho: 0, total });
    try {
      await descargarPdf(documento, (hecho) => setPdf({ hecho, total }));
    } catch {
      setError('No se pudo generar el PDF. Intente de nuevo.');
    } finally {
      setPdf(null);
    }
  };

  return (
    <div className="modal fade show d-block visor-impresion" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1080 }}>
      <div className="modal-dialog modal-xl modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header py-2 px-3 bg-white border-bottom">
            <div className="me-auto">
              <h6 className="modal-title mb-0 fw-semibold">{documento.titulo}</h6>
              {subtitulo && <small className="text-secondary">{subtitulo}</small>}
            </div>
            <div className="d-flex align-items-center gap-2">
              <div className="btn-group btn-group-sm" role="group">
                <button type="button" className="btn btn-outline-secondary" disabled={pagina === 0}
                  onClick={() => setPagina((p) => Math.max(p - 1, 0))} title="Página anterior">
                  <i className="bi bi-chevron-left" />
                </button>
                <span className="btn btn-outline-secondary disabled text-dark" style={{ minWidth: '92px' }}>
                  {total ? `${pagina + 1} / ${total}` : '0 / 0'}
                </span>
                <button type="button" className="btn btn-outline-secondary" disabled={pagina >= total - 1}
                  onClick={() => setPagina((p) => Math.min(p + 1, total - 1))} title="Página siguiente">
                  <i className="bi bi-chevron-right" />
                </button>
              </div>
              <button type="button" className={`btn btn-sm ${ajustar ? 'btn-outline-secondary' : 'btn-secondary'}`}
                onClick={() => setAjustar((v) => !v)} title="Tamaño real / ajustar a la ventana">
                <i className={`bi ${ajustar ? 'bi-zoom-in' : 'bi-arrows-angle-contract'}`} />
              </button>
              <button type="button" className="btn-close ms-1" onClick={onCerrar} aria-label="Cerrar" />
            </div>
          </div>

          <div className="modal-body p-0 visor-cuerpo" ref={cajaRef}>
            <style>{CSS_HOJA}</style>
            {total === 0 ? (
              <p className="text-center text-secondary py-5 mb-0">No hay nada para imprimir.</p>
            ) : (
              <div className="visor-marco" style={{
                width: `${papel.ancho * PX_MM * escala}px`,
                height: `${papel.alto * PX_MM * escala}px`,
              }}>
                <div
                  className="hoja visor-hoja"
                  style={{
                    width: `${papel.ancho}mm`,
                    height: `${papel.alto}mm`,
                    transform: `scale(${escala})`,
                    transformOrigin: 'top left',
                  }}
                  dangerouslySetInnerHTML={{ __html: hojas[pagina] ?? '' }}
                />
              </div>
            )}
            {pdf && (
              <div className="visor-cargando">
                <div className="spinner-border text-light mb-2" role="status" />
                <div className="text-light small">Generando PDF… {pdf.hecho} / {pdf.total}</div>
              </div>
            )}
          </div>

          <div className="modal-footer py-2 px-3 bg-white border-top">
            {error && <span className="text-danger small me-auto">{error}</span>}
            {!error && <div className="me-auto d-flex gap-2">{acciones}</div>}
            <button type="button" className="btn btn-secondary btn-sm px-3" onClick={onCerrar}>
              <i className="bi bi-x-circle me-1" />Cerrar
            </button>
            <button type="button" className="btn btn-outline-primary btn-sm px-3" onClick={handlePdf} disabled={!!pdf || !total}>
              <i className="bi bi-file-earmark-pdf me-1" />Descargar PDF
            </button>
            <button type="button" className="btn btn-primary btn-sm px-3" onClick={handleImprimir} disabled={!total}>
              <i className="bi bi-printer-fill me-1" />Imprimir
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VisorImpresion;
