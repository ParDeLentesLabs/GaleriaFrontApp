import { useState } from 'react';
import { VIDEOS } from '../data/videosTutoriales';
import { VideoTutorial } from './VideoTutorial';

const COLOR_MAP = {
  primary:   { bg: 'linear-gradient(135deg,#0d6efd,#0a58ca)', badge: '#0d6efd' },
  success:   { bg: 'linear-gradient(135deg,#198754,#146c43)', badge: '#198754' },
  warning:   { bg: 'linear-gradient(135deg,#fd7e14,#dc6b0a)', badge: '#fd7e14' },
  danger:    { bg: 'linear-gradient(135deg,#dc3545,#b02a37)', badge: '#dc3545' },
  info:      { bg: 'linear-gradient(135deg,#0dcaf0,#0aa2c0)', badge: '#0dcaf0' },
  secondary: { bg: 'linear-gradient(135deg,#6c757d,#565e64)', badge: '#6c757d' },
};

function StepCard({ step, index, active, onClick }) {
  const isObj = typeof step === 'object';
  return (
    <div
      onClick={onClick}
      style={{
        cursor: 'pointer',
        border: active ? '2px solid #0d6efd' : '1px solid #dee2e6',
        borderRadius: '10px',
        padding: '10px 14px',
        marginBottom: '10px',
        background: active ? '#eff6ff' : '#fff',
        transition: 'all 0.15s',
      }}
    >
      <div className="d-flex align-items-start gap-3">
        <div
          style={{
            minWidth: '28px', height: '28px', borderRadius: '50%',
            background: active ? '#0d6efd' : '#e9ecef',
            color: active ? '#fff' : '#6c757d',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 'bold', fontSize: '0.8rem', flexShrink: 0,
          }}
        >
          {index + 1}
        </div>
        <div>
          {isObj ? (
            <>
              <div className="fw-semibold" style={{ fontSize: '0.85rem', color: active ? '#0d6efd' : '#212529' }}>
                <i className={`bi ${step.icono} me-1`} />{step.titulo}
              </div>
              {active && <div className="text-muted mt-1" style={{ fontSize: '0.8rem' }}>{step.desc}</div>}
            </>
          ) : (
            <div style={{ fontSize: '0.83rem', color: active ? '#1e3a5f' : '#495057' }}>{step}</div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * La captura del paso, con las señales numeradas debajo. La imagen trae dibujados los recuadros
 * y los números; el texto de cada número va aquí fuera, para poder leerlo, buscarlo y corregirlo
 * sin volver a capturar la pantalla.
 *
 * Solo se descarga la del paso que se está viendo: el modal monta un paso a la vez, así que
 * abrir una ayuda de ocho pasos no baja ocho capturas, sino la que el lector mira. El hueco se
 * reserva con la proporción de la imagen para que no dé un salto al cargarla.
 */
function CapturaPaso({ paso, onAmpliar }) {
  if (!paso?.imagen) return null;
  const senales = paso.senales || [];
  return (
    <figure className="mt-3 mb-0">
      <img
        src={paso.imagen}
        alt={paso.titulo}
        decoding="async"
        onClick={() => onAmpliar(paso)}
        style={{
          width: '100%',
          aspectRatio: paso.ratio ? String(paso.ratio) : undefined,
          objectFit: 'contain',
          background: '#f8f9fa',
          border: '1px solid #dee2e6',
          borderRadius: '10px',
          cursor: 'zoom-in',
          display: 'block',
        }}
      />
      <figcaption className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
        <i className="bi bi-zoom-in me-1" />Clic en la imagen para verla más grande
      </figcaption>
      {senales.length > 0 && (
        <ol className="ayuda-senales mt-2 mb-0">
          {senales.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
      )}
    </figure>
  );
}

function ModalAyuda({ show, onClose, content }) {
  const [tabElegida, setTab] = useState(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [ampliada, setAmpliada] = useState(null);

  if (!show || !content) return null;

  const color  = content.color || 'primary';
  const theme  = COLOR_MAP[color] || COLOR_MAP.primary;
  const pasos  = content.pasos || (content.pasoAPaso || []).map(s => s);
  const tips   = content.tips   || [];
  const errores = content.errores || [];
  const hasTips = tips.length > 0 || errores.length > 0;

  // Si la guía tiene video, es la primera pestaña: muestra el uso de la pantalla de punta a punta.
  const video  = content.video && VIDEOS[content.video] ? content.video : null;
  const TABS = [
    ...(video ? [{ key: 'video', label: 'Video', icon: 'bi-play-btn' }] : []),
    { key: 'resumen', label: 'Resumen',      icon: 'bi-info-circle'  },
    { key: 'pasos',   label: 'Paso a paso',  icon: 'bi-list-ol'      },
    ...(hasTips ? [{ key: 'tips', label: 'Tips', icon: 'bi-lightbulb' }] : []),
  ];
  // La pestaña elegida antes puede no existir en esta guía (p. ej. «Video»): entonces se abre la primera.
  const tab = TABS.some(t => t.key === tabElegida) ? tabElegida : TABS[0].key;

  const handleStepClick = (i) => setStepIdx(i);

  return (
    <div
      className="modal show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <style>{`
        .ayuda-tab { cursor:pointer; padding:8px 16px; border-radius:8px 8px 0 0; border:none; background:transparent; font-size:0.82rem; font-weight:500; color:#6c757d; transition:.15s; }
        .ayuda-tab.active { background:#fff; color:#0d6efd; border-bottom:2px solid #0d6efd; }
        .ayuda-tab:hover:not(.active) { background:#f0f4ff; color:#0d6efd; }
        .ayuda-step-nav { background:none; border:none; padding:0; color:#6c757d; font-size:1.1rem; }
        .ayuda-step-nav:hover { color:#0d6efd; }
        .ayuda-step-nav:disabled { opacity:.3; }
        .ayuda-senales { counter-reset:senal; list-style:none; padding-left:0; margin:0; }
        .ayuda-senales li { counter-increment:senal; position:relative; padding:5px 0 5px 34px; font-size:0.83rem; color:#374151; }
        .ayuda-senales li::before {
          content:counter(senal); position:absolute; left:0; top:4px;
          width:22px; height:22px; border-radius:50%; background:#e11d48; color:#fff;
          font:700 12px/22px Arial,sans-serif; text-align:center;
        }
        .ayuda-senales li + li { border-top:1px solid #f1f3f5; }
      `}</style>

      {/* Ancho: las capturas de pantalla necesitan sitio para leerse sin ampliar */}
      <div className="modal-dialog modal-xl modal-dialog-scrollable modal-dialog-centered">
        <div className="modal-content shadow-lg" style={{ borderRadius: '14px', overflow: 'hidden', border: 'none' }}>

          {/* Header */}
          <div style={{ background: theme.bg, color: '#fff', padding: '18px 24px 14px' }}>
            <div className="d-flex align-items-start justify-content-between">
              <div>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <i className={`bi ${content.icono || 'bi-book-half'} fs-5`} />
                  <h5 className="mb-0 fw-bold" style={{ fontSize: '1rem' }}>{content.titulo}</h5>
                </div>
                {content.resumen && (
                  <small style={{ opacity: 0.9, fontSize: '0.8rem' }}>{content.resumen}</small>
                )}
              </div>
              <button
                type="button"
                className="btn-close btn-close-white ms-3 flex-shrink-0"
                onClick={onClose}
                style={{ marginTop: '2px' }}
              />
            </div>
          </div>

          {/* Tabs */}
          <div style={{ background: '#f8f9fa', padding: '8px 16px 0', borderBottom: '1px solid #dee2e6' }}>
            <div className="d-flex gap-1">
              {TABS.map(t => (
                <button
                  key={t.key}
                  className={`ayuda-tab ${tab === t.key ? 'active' : ''}`}
                  onClick={() => { setTab(t.key); setStepIdx(0); }}
                >
                  <i className={`bi ${t.icon} me-1`} />{t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Body */}
          <div className="modal-body" style={{ padding: '20px 24px', minHeight: '320px' }}>

            {/* Video: la pantalla explicada con voz, paso a paso y con sus marcas numeradas */}
            {tab === 'video' && (
              <div>
                <VideoTutorial clave={video} />
                <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.8rem' }}>
                  El video recorre los mismos pasos de la pestaña «Paso a paso»: el número naranja indica qué marca de la foto se está explicando.
                </p>
              </div>
            )}

            {/* Resumen */}
            {tab === 'resumen' && (
              <div>
                {/* Finalidad */}
                <div className="p-3 rounded mb-3" style={{ background: '#eff6ff', border: '1px solid #bfdbfe' }}>
                  <div className="d-flex gap-2 align-items-start">
                    <i className="bi bi-bullseye text-primary mt-1" />
                    <div>
                      <div className="fw-semibold text-primary mb-1" style={{ fontSize: '0.8rem' }}>¿PARA QUÉ SIRVE?</div>
                      <p className="mb-0" style={{ fontSize: '0.85rem', color: '#374151' }}>{content.finalidad}</p>
                    </div>
                  </div>
                </div>

                {/* Qué hacer después */}
                {content.queHacerDespues?.length > 0 && (
                  <div className="p-3 rounded mb-3" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                    <div className="fw-semibold text-success mb-2" style={{ fontSize: '0.8rem' }}>
                      <i className="bi bi-arrow-right-circle-fill me-1" />¿QUÉ HAGO DESPUÉS?
                    </div>
                    <ul className="mb-0 ps-3" style={{ fontSize: '0.83rem' }}>
                      {content.queHacerDespues.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                  </div>
                )}

                {/* Reporte */}
                {content.reporte && (
                  <div className="p-3 rounded" style={{ background: '#fffbeb', border: '1px solid #fde68a' }}>
                    <div className="fw-semibold mb-1" style={{ fontSize: '0.8rem', color: '#92400e' }}>
                      <i className="bi bi-file-earmark-bar-graph-fill me-1 text-warning" />REPORTE ASOCIADO
                    </div>
                    <p className="mb-0" style={{ fontSize: '0.83rem', color: '#78350f' }}>{content.reporte}</p>
                  </div>
                )}
              </div>
            )}

            {/* Paso a Paso */}
            {tab === 'pasos' && (
              <div>
                {pasos.length === 0 ? (
                  <p className="text-muted text-center py-4">No hay pasos detallados para este módulo.</p>
                ) : (
                  <>
                    {/* Progress bar */}
                    <div className="mb-3">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span style={{ fontSize: '0.75rem', color: '#6c757d' }}>
                          Paso {stepIdx + 1} de {pasos.length}
                        </span>
                        <div className="d-flex gap-1 align-items-center">
                          <button
                            className="ayuda-step-nav"
                            disabled={stepIdx === 0}
                            onClick={() => setStepIdx(i => i - 1)}
                            title="Paso anterior"
                          ><i className="bi bi-chevron-left" /></button>
                          <button
                            className="ayuda-step-nav"
                            disabled={stepIdx === pasos.length - 1}
                            onClick={() => setStepIdx(i => i + 1)}
                            title="Siguiente paso"
                          ><i className="bi bi-chevron-right" /></button>
                        </div>
                      </div>
                      <div className="progress" style={{ height: '4px' }}>
                        <div
                          className="progress-bar bg-primary"
                          style={{ width: `${((stepIdx + 1) / pasos.length) * 100}%`, transition: 'width 0.3s' }}
                        />
                      </div>
                    </div>

                    {/* Step cards */}
                    <div>
                      {pasos.map((step, i) => (
                        <StepCard
                          key={i}
                          step={step}
                          index={i}
                          active={stepIdx === i}
                          onClick={() => handleStepClick(i)}
                        />
                      ))}
                    </div>

                    {/* Active step detail card (for object steps) */}
                    {typeof pasos[stepIdx] === 'object' && (
                      <>
                        <div
                          className="mt-3 p-3 rounded"
                          style={{ background: '#eff6ff', border: '1px solid #bfdbfe' }}
                        >
                          <div className="d-flex align-items-center gap-2 mb-1">
                            <i className={`bi ${pasos[stepIdx].icono} text-primary`} />
                            <span className="fw-semibold text-primary" style={{ fontSize: '0.85rem' }}>{pasos[stepIdx].titulo}</span>
                          </div>
                          <p className="mb-0 text-secondary" style={{ fontSize: '0.83rem' }}>{pasos[stepIdx].desc}</p>
                        </div>
                        <CapturaPaso paso={pasos[stepIdx]} onAmpliar={setAmpliada} />
                      </>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Tips */}
            {tab === 'tips' && (
              <div>
                {tips.length > 0 && (
                  <div className="mb-4">
                    <div className="fw-semibold mb-2" style={{ fontSize: '0.8rem', color: '#854d0e' }}>
                      <i className="bi bi-lightbulb-fill text-warning me-1" />CONSEJOS ÚTILES
                    </div>
                    {tips.map((t, i) => (
                      <div key={i} className="d-flex gap-2 mb-2 p-2 rounded" style={{ background: '#fffbeb', border: '1px solid #fde68a' }}>
                        <i className="bi bi-check-circle-fill text-warning flex-shrink-0 mt-1" style={{ fontSize: '0.85rem' }} />
                        <span style={{ fontSize: '0.83rem' }}>{t}</span>
                      </div>
                    ))}
                  </div>
                )}
                {errores.length > 0 && (
                  <div>
                    <div className="fw-semibold mb-2" style={{ fontSize: '0.8rem', color: '#991b1b' }}>
                      <i className="bi bi-exclamation-triangle-fill text-danger me-1" />ERRORES COMUNES
                    </div>
                    {errores.map((e, i) => (
                      <div key={i} className="d-flex gap-2 mb-2 p-2 rounded" style={{ background: '#fff1f2', border: '1px solid #fecdd3' }}>
                        <i className="bi bi-x-circle-fill text-danger flex-shrink-0 mt-1" style={{ fontSize: '0.85rem' }} />
                        <span style={{ fontSize: '0.83rem' }}>{e}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="modal-footer py-2" style={{ background: '#f8f9fa' }}>
            <span className="text-muted me-auto" style={{ fontSize: '0.75rem' }}>
              <i className="bi bi-book me-1" />Sistema de Gestión Galería
            </span>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onClose}>
              <i className="bi bi-x-lg me-1" />Cerrar
            </button>
          </div>
        </div>
      </div>

      {/* La captura a pantalla completa, para leer los campos chicos */}
      {ampliada && (
        <div
          onClick={() => setAmpliada(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 1080, background: 'rgba(0,0,0,.85)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', cursor: 'zoom-out',
          }}
        >
          <img
            src={ampliada.imagen}
            alt={ampliada.titulo}
            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: '8px', background: '#fff' }}
          />
          <button
            type="button"
            className="btn btn-light btn-sm"
            onClick={() => setAmpliada(null)}
            style={{ position: 'absolute', top: '16px', right: '20px' }}
          >
            <i className="bi bi-x-lg me-1" />Cerrar
          </button>
        </div>
      )}
    </div>
  );
}

export default ModalAyuda;
