import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { accesosService } from '../api/services';
import { resolveEffectiveRole } from '../utils/roleUtils';

/**
 * Para los SuperAdmin: avisa en la cabecera cuando una cuenta quedó bloqueada por intentos fallidos (S-09). El aviso queda a
 * la vista hasta que alguien desbloquea la cuenta o lo marca como revisado en Accesos. Se consulta al entrar, al cambiar de
 * pantalla y al volver a la pestaña: no hay consultas de fondo.
 */
export default function AvisosSeguridadCampana() {
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const esSuperAdmin = Boolean(user?.isSuperAdmin) || resolveEffectiveRole(user) === 'SuperAdmin';
  const location = useLocation();
  const navigate = useNavigate();
  const [avisos, setAvisos] = useState([]);
  const [abierto, setAbierto] = useState(false);
  const contenedor = useRef(null);

  // Sin la lista no se muestra nada: no es un error para quien está trabajando.
  const cargar = useCallback(() => {
    if (!esSuperAdmin) return;
    accesosService.getAvisos().then(setAvisos).catch(() => {});
  }, [esSuperAdmin]);

  useEffect(() => {
    if (!esSuperAdmin) return undefined;
    let vivo = true;
    accesosService.getAvisos().then((lista) => { if (vivo) setAvisos(lista); }).catch(() => {});
    return () => { vivo = false; };
  }, [esSuperAdmin, location.pathname]);

  useEffect(() => {
    const alVolver = () => { if (document.visibilityState === 'visible') cargar(); };
    document.addEventListener('visibilitychange', alVolver);
    // Accesos avisa cuando se desbloquea una cuenta o se descarta un aviso.
    window.addEventListener('galeia:avisos-actualizados', cargar);
    return () => {
      document.removeEventListener('visibilitychange', alVolver);
      window.removeEventListener('galeia:avisos-actualizados', cargar);
    };
  }, [cargar]);

  useEffect(() => {
    if (!abierto) return undefined;
    const fuera = (e) => { if (contenedor.current && !contenedor.current.contains(e.target)) setAbierto(false); };
    document.addEventListener('mousedown', fuera);
    return () => document.removeEventListener('mousedown', fuera);
  }, [abierto]);

  if (!esSuperAdmin || avisos.length === 0) return null;

  const irAAccesos = () => {
    setAbierto(false);
    navigate('/accesos');
  };

  return (
    <div className="position-relative" ref={contenedor}>
      <button
        type="button"
        className="btn btn-sm btn-danger d-flex align-items-center gap-1 position-relative"
        style={{ fontSize: '0.75rem', height: '34px' }}
        onClick={() => setAbierto((v) => !v)}
        aria-haspopup="true"
        aria-expanded={abierto}
        title="Avisos de seguridad"
      >
        <i className="bi bi-bell-fill" style={{ fontSize: '0.9rem' }} />
        <span className="d-none d-lg-inline">{avisos.length === 1 ? 'Cuenta bloqueada' : 'Cuentas bloqueadas'}</span>
        <span className="badge rounded-pill text-bg-light">{avisos.length}</span>
      </button>

      {abierto && (
        <div className="card shadow position-absolute end-0 mt-2" style={{ width: 340, zIndex: 1050 }} role="dialog" aria-label="Avisos de seguridad">
          <div className="card-header py-2 fw-semibold small">
            <i className="bi bi-shield-exclamation text-danger me-1" />Cuentas bloqueadas por intentos fallidos
          </div>
          <ul className="list-group list-group-flush" style={{ maxHeight: 280, overflowY: 'auto' }}>
            {avisos.map((aviso) => (
              <li key={aviso.avisoSeguridadId} className="list-group-item small">
                <div className="fw-semibold">{aviso.titulo}</div>
                <div className="text-muted">{new Date(aviso.fechaUtc).toLocaleString('es-PE')}</div>
              </li>
            ))}
          </ul>
          <div className="card-footer py-2 text-end">
            <button type="button" className="btn btn-primary btn-sm" onClick={irAAccesos}>
              Revisar en Accesos <i className="bi bi-arrow-right ms-1" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
