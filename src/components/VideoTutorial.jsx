import { VIDEOS, SECCIONES_VIDEO, formatoDuracion } from '../data/videosTutoriales';

// Orden del curso de corrido, para ofrecer «Siguiente video».
const EN_ORDEN = SECCIONES_VIDEO.flatMap(s => s.videos.map(v => v.clave));

/**
 * Reproductor de un video tutorial. Con preload="none" no se descarga nada hasta que se pulsa
 * reproducir: abrir la ayuda de una pantalla solo baja la portada (una imagen chica).
 * Los subtítulos van grabados en el video, así que se leen aunque el equipo no tenga parlantes.
 */
export function VideoTutorial({ clave, autoPlay = false }) {
  const v = VIDEOS[clave];
  if (!v) return null;
  return (
    <div>
      <video
        key={v.src}
        controls
        playsInline
        preload="none"
        poster={v.poster}
        autoPlay={autoPlay}
        style={{ width: '100%', aspectRatio: '16 / 9', background: '#0f1b2d', borderRadius: '10px', display: 'block' }}
      >
        <source src={v.src} type="video/mp4" />
        Este navegador no puede reproducir el video.
      </video>
      <div className="d-flex flex-wrap align-items-center gap-2 mt-2 text-muted" style={{ fontSize: '0.75rem' }}>
        <span className="badge text-bg-light border">{v.orden}</span>
        <span>{v.seccion}</span>
        <span>·</span>
        <span><i className="bi bi-clock me-1" />{formatoDuracion(v.duracion)}</span>
        <span>·</span>
        <span><i className="bi bi-badge-cc me-1" />Con voz y subtítulos</span>
      </div>
    </div>
  );
}

/** Ventana con un video del curso, con paso al siguiente y, si es guía de pantalla, acceso a su guía escrita. */
export function ModalVideo({ clave, onClose, onCambiar, onVerGuia }) {
  const v = clave ? VIDEOS[clave] : null;
  if (!v) return null;
  const i = EN_ORDEN.indexOf(clave);
  const siguiente = i >= 0 && i < EN_ORDEN.length - 1 ? VIDEOS[EN_ORDEN[i + 1]] : null;
  return (
    <div
      className="modal show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1060 }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-dialog modal-xl modal-dialog-centered">
        <div className="modal-content shadow-lg" style={{ borderRadius: '14px', overflow: 'hidden', border: 'none' }}>
          <div className="d-flex align-items-start justify-content-between px-4 pt-3 pb-2" style={{ background: '#1e3a5f', color: '#fff' }}>
            <div>
              <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>
                {v.orden} · {v.seccion} · {v.tipo === 'flujo' ? 'Flujo de trabajo' : 'Guía de pantalla'}
              </div>
              <h5 className="mb-0 fw-bold" style={{ fontSize: '1rem' }}>{v.titulo}</h5>
            </div>
            <button type="button" className="btn-close btn-close-white ms-3 mt-1" onClick={onClose} aria-label="Cerrar" />
          </div>
          <div className="modal-body p-3">
            <VideoTutorial clave={clave} autoPlay />
            {v.resumen && <p className="mb-0 mt-2" style={{ fontSize: '0.85rem', color: '#374151' }}>{v.resumen}</p>}
          </div>
          <div className="modal-footer py-2" style={{ background: '#f8f9fa' }}>
            {v.tipo === 'guia' && onVerGuia && (
              <button type="button" className="btn btn-outline-primary btn-sm me-auto" onClick={() => onVerGuia(clave)}>
                <i className="bi bi-book me-1" />Ver la guía escrita
              </button>
            )}
            {siguiente && (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => onCambiar(siguiente.clave)}>
                Siguiente: {siguiente.orden} · {siguiente.titulo}<i className="bi bi-chevron-right ms-1" />
              </button>
            )}
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onClose}>
              <i className="bi bi-x-lg me-1" />Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VideoTutorial;
