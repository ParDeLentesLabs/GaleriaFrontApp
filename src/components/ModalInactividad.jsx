import { useEffect, useRef } from 'react';

const formato = (segundos) => {
  const m = Math.floor(segundos / 60);
  const s = segundos % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

/**
 * Aviso de cierre por inactividad: faltan unos minutos para que la sesión se cierre. «Seguir trabajando» cuenta como uso
 * (y se lo dice al servidor); «Cerrar sesión» sale de una vez. Mientras está a la vista, cualquier tecla cuenta también.
 */
export default function ModalInactividad({ aviso, onSeguir, onSalir }) {
  const botonRef = useRef(null);

  useEffect(() => {
    if (aviso) botonRef.current?.focus();
  }, [aviso !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!aviso) return null;

  return (
    <div className="modal show d-block" tabIndex="-1" role="alertdialog" aria-modal="true" aria-labelledby="inactividad-titulo"
         style={{ backgroundColor: 'rgba(15,23,42,0.55)', zIndex: 2000 }}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 440 }}>
        <div className="modal-content" style={{ borderRadius: 14, border: 'none' }}>
          <div className="modal-header py-3 px-4" style={{ background: '#92400e', color: '#fff' }}>
            <h6 id="inactividad-titulo" className="modal-title mb-0 fw-semibold">
              <i className="bi bi-hourglass-split me-2" />Su sesión está por cerrarse
            </h6>
          </div>
          <div className="modal-body p-4 text-center">
            <p className="mb-2">Por seguridad, la sesión se cierra cuando pasan unos minutos sin usar el sistema.</p>
            <div className="display-6 fw-semibold text-danger my-2" aria-live="polite">{formato(aviso.segundos)}</div>
            <p className="small text-muted mb-0">Lo que haya sin guardar se perdería. Pulse «Seguir trabajando» para continuar.</p>
          </div>
          <div className="modal-footer py-3 px-4" style={{ background: '#f8fafc' }}>
            <button type="button" className="btn btn-outline-secondary" onClick={onSalir}>
              <i className="bi bi-box-arrow-right me-1" />Cerrar sesión
            </button>
            <button ref={botonRef} type="button" className="btn btn-primary" onClick={onSeguir}>
              <i className="bi bi-check2 me-1" />Seguir trabajando
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
