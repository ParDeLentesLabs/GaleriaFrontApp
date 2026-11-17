import { useCallback, useContext, useState, useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { AuthContext } from '../context/AuthContext';
import userAvatar from '../assets/images/user.jpg';
import '../styles/components/DashboardLayout.css';
import useExchangeRate from '../hooks/useExchangeRate';
import ToastContainer from '../components/ToastContainer';
import AyudaTactil from '../components/AyudaTactil';
import ErrorLogModal from '../components/ErrorLogModal';
import TipoCambioDiaBarra from '../components/TipoCambioDiaBarra';
import AvisosSeguridadCampana from '../components/AvisosSeguridadCampana';
import AvisoSinConexion from '../components/AvisoSinConexion';
import ModalInactividad from '../components/ModalInactividad';
import useSesionInactividad from '../hooks/useSesionInactividad';
import { CLAVE_MOTIVO_FIN_SESION } from '../api/axios.config';
import { leerInfoDeSesion } from '../utils/sesionActividad';
import { getErrorLog } from '../utils/errorLog';

// Debajo de este ancho el menú lateral se oculta y se abre con ☰ (antes era 992: en una tablet
// acostada, de 1024 px, el menú fijo de 300 px dejaba la barra superior y las pantallas sin lugar
// y todo se corría de costado).
const ANCHO_MENU_FIJO = 1200;

function DashboardLayout() {
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const selectedGaleria = authContext?.selectedGaleria;
  const [isMobile, setIsMobile] = useState(window.innerWidth < ANCHO_MENU_FIJO);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [showErrorLog, setShowErrorLog] = useState(false);
  const [errorCount, setErrorCount] = useState(() => getErrorLog().length);

  useEffect(() => {
    const sync = () => setErrorCount(getErrorLog().length);
    window.addEventListener('galeia:error-log-updated', sync);
    return () => window.removeEventListener('galeia:error-log-updated', sync);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    setIsDropdownOpen(false);
    authContext?.logout();
    navigate('/', { replace: true });
  };

  // Cierre por inactividad (S-11): el servidor cierra la sesión a los 30 minutos sin uso; aquí se avisa 2 minutos antes, se
  // dice «sigo aquí» si la persona trabaja sin hacer pedidos y se vuelve al ingreso con el motivo a la vista.
  // `logout` cambia en cada render: se guarda en una referencia para que el cierre sea una función estable.
  const logoutRef = useRef(null);
  useEffect(() => { logoutRef.current = authContext?.logout; }, [authContext]);
  const cerrarPorInactividad = useCallback((motivo) => {
    const minutos = Number(leerInfoDeSesion()?.inactividadMinutos) || 30;
    const texto = motivo === 'vencida'
      ? 'Su sesión llegó a su hora de cierre (las sesiones duran hasta 12 horas y todas se cierran a las 8 p. m.). Vuelva a ingresar.'
      : `Su sesión se cerró por inactividad (${minutos} minutos sin usar el sistema). Vuelva a ingresar.`;
    try {
      sessionStorage.setItem(CLAVE_MOTIVO_FIN_SESION, texto);
    } catch { /* sin sessionStorage el ingreso sale sin el motivo */ }
    logoutRef.current?.();
    navigate('/', { replace: true });
  }, [navigate]);
  const { aviso: avisoInactividad, seguirTrabajando } = useSesionInactividad(cerrarPorInactividad);

  const userEmail = user?.email || user?.nombreUsuario || 'Usuario';
  const galeriaNombre = selectedGaleria?.nombre || 'Sin galeria seleccionada';
  const tc = useExchangeRate();

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < ANCHO_MENU_FIJO;
      setIsMobile(mobile);

      if (!mobile) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (isMobile) {
      setIsSidebarOpen(false);
    }
  }, [location.pathname, isMobile]);

  return (
    <div className="dashboard-layout">
      <div className={`dashboard-sidebar-shell ${isMobile ? 'mobile' : ''} ${isSidebarOpen ? 'open' : ''}`}>
        <Sidebar onNavigate={() => isMobile && setIsSidebarOpen(false)} />
      </div>

      {isMobile && isSidebarOpen && (
        <div className="dashboard-backdrop" onClick={() => setIsSidebarOpen(false)} aria-hidden="true" />
      )}

      <div className="dashboard-main">
        <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom dashboard-navbar">
          <div className="container-fluid">
            {isMobile && (
              <button
                type="button"
                className="btn btn-outline-primary dashboard-mobile-menu-btn"
                onClick={() => setIsSidebarOpen((prev) => !prev)}
                aria-label="Abrir menú"
              >
                <i className="bi bi-list" />
              </button>
            )}

            <div className="ms-auto d-flex align-items-center gap-2" ref={dropdownRef} style={{ position: 'relative' }}>
              {/* Widget tipo de cambio USD/PEN */}
              {/* El de los cobros: lo escribe la oficina. Va antes del referencial a propósito,
                  porque es el que manda y el que hay que mirar primero. */}
              <TipoCambioDiaBarra referencial={tc.rate} />

              <div
                className="d-flex align-items-center gap-1 px-2 rounded"
                style={{
                  height: '34px',
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  fontSize: '0.73rem',
                  cursor: tc.loading ? 'default' : 'pointer',
                  userSelect: 'none',
                  minWidth: '94px',
                  justifyContent: 'center',
                }}
                onClick={() => !tc.loading && tc.refresh()}
                title={tc.date ? `Fuente: Frankfurter (ECB) · ${tc.date} · Clic para actualizar` : 'Clic para obtener tipo de cambio'}
              >
                {tc.loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm text-success" style={{ width: '10px', height: '10px', borderWidth: '1.5px' }} />
                    <span className="text-muted d-none d-sm-inline">TC…</span>
                  </>
                ) : tc.error ? (
                  <>
                    <i className="bi bi-exclamation-triangle-fill text-warning" style={{ fontSize: '0.75rem' }} />
                    <span className="text-muted d-none d-sm-inline" style={{ fontSize: '0.7rem' }}>TC</span>
                  </>
                ) : (
                  <>
                    <span className="fw-semibold text-success">$1</span>
                    <span className="text-muted">=</span>
                    <span className="fw-bold" style={{ color: '#15803d' }}>S/&nbsp;{tc.rate?.toFixed(3)}</span>
                    <i className="bi bi-arrow-clockwise text-muted d-none d-lg-inline" style={{ fontSize: '0.7rem', marginLeft: '2px' }} />
                  </>
                )}
              </div>

              <AvisosSeguridadCampana />

              {errorCount > 0 && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1 position-relative"
                  style={{ fontSize: '0.75rem', height: '34px' }}
                  onClick={() => setShowErrorLog(true)}
                  title="Ver log de errores"
                >
                  <i className="bi bi-exclamation-triangle-fill" style={{ fontSize: '0.9rem' }} />
                  <span
                    className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                    style={{ fontSize: '0.6rem', padding: '2px 5px' }}
                  >
                    {errorCount > 99 ? '99+' : errorCount}
                  </span>
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
                style={{ fontSize: '0.75rem', height: '34px', whiteSpace: 'nowrap' }}
                onClick={() => navigate('/changelog')}
                title="Historial de cambios"
              >
                <i className="bi bi-clock-history" style={{ fontSize: '0.9rem' }} />
                <span className="d-none d-lg-inline">Changelog</span>
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                style={{ fontSize: '0.75rem', height: '34px', whiteSpace: 'nowrap' }}
                onClick={() => navigate('/tutoriales')}
                title="Tutoriales de uso"
              >
                <i className="bi bi-journal-text" style={{ fontSize: '0.9rem' }} />
                <span className="d-none d-lg-inline">Tutoriales</span>
              </button>
              <div 
                className="db-navbar-user-trigger"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <div className="d-flex flex-column align-items-end lh-sm d-none d-md-flex">
                  <span className="fw-medium text-dark">{userEmail}</span>
                  <small className="text-muted">{galeriaNombre}</small>
                </div>
                <img
                  src={userAvatar}
                  alt="Usuario"
                  style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', backgroundColor: '#d0d0d0' }}
                />
                <i className={`bi bi-chevron-down db-dropdown-icon ${isDropdownOpen ? 'open' : ''}`}></i>
              </div>

              {isDropdownOpen && (
                <div className="db-dropdown-menu">
                  <button className="db-dropdown-item" onClick={() => navigate('/seleccion-galeria')}>
                    <i className="bi bi-buildings me-2 text-primary"></i>
                    Cambiar galería
                  </button>
                  <hr className="dropdown-divider my-1" />
                  <button className="db-dropdown-item logout-item" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right me-2"></i>
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          </div>
        </nav>

        <AvisoSinConexion />

        <div className="dashboard-content">
          <Outlet />
        </div>
      </div>

      <ToastContainer />
      <AyudaTactil />
      <ModalInactividad aviso={avisoInactividad} onSeguir={seguirTrabajando} onSalir={handleLogout} />
      <ErrorLogModal
        show={showErrorLog}
        onClose={() => { setShowErrorLog(false); setErrorCount(getErrorLog().length); }}
      />
    </div>
  );
}

export default DashboardLayout;
