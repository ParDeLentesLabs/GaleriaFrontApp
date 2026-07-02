import React from 'react';

function Section({ icon, color, title, children }) {
  return (
    <div className="mb-4">
      <h6 className={`fw-semibold text-${color} d-flex align-items-center gap-2 mb-2`}>
        <i className={`bi ${icon}`} />
        {title}
      </h6>
      <div className="ps-3 text-body">{children}</div>
      <hr className="mt-3 mb-0" />
    </div>
  );
}

function ModalAyuda({ show, onClose, content }) {
  if (!show || !content) return null;

  return (
    <div
      className="modal show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.45)', zIndex: 1060 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-dialog modal-lg modal-dialog-scrollable">
        <div className="modal-content shadow">
          <div className="modal-header" style={{ background: 'linear-gradient(135deg,#0d6efd,#0a58ca)', color: '#fff' }}>
            <div>
              <h5 className="modal-title mb-0">
                <i className="bi bi-book-half me-2" />
                {content.titulo}
              </h5>
              <small style={{ opacity: 0.85 }}>Manual de uso del submódulo</small>
            </div>
            <button type="button" className="btn-close btn-close-white ms-3" onClick={onClose} />
          </div>

          <div className="modal-body pt-4">
            <Section icon="bi-bullseye" color="primary" title="Finalidad">
              <p className="mb-0">{content.finalidad}</p>
            </Section>

            <Section icon="bi-arrow-right-circle-fill" color="success" title="¿Qué hacer después?">
              {Array.isArray(content.queHacerDespues) ? (
                <ul className="mb-0 ps-3">
                  {content.queHacerDespues.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="mb-0">{content.queHacerDespues}</p>
              )}
            </Section>

            <Section icon="bi-file-earmark-bar-graph-fill" color="warning" title="Reporte asociado">
              <p className="mb-0">{content.reporte}</p>
            </Section>

            <Section icon="bi-list-ol" color="secondary" title="Paso a paso">
              <ol className="mb-0 ps-3">
                {content.pasoAPaso.map((step, i) => (
                  <li key={i} className="mb-1">{step}</li>
                ))}
              </ol>
            </Section>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              <i className="bi bi-x-lg me-1" />Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalAyuda;
