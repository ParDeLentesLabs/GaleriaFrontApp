import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { authService } from '../api/services';
import AccesoDenegado from './AccesoDenegado';
import { esAdministrador, esSuperAdmin, tieneModulo } from '../utils/modulos';

const getStoredGaleria = () => {
  try {
    const raw = localStorage.getItem('selectedGaleria');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function RequireToken() {
  const authContext = useContext(AuthContext);

  if (authContext?.loading) {
    return null;
  }

  if (!authService.getToken()) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export function RequireSelectedGaleria() {
  const authContext = useContext(AuthContext);

  if (authContext?.loading) {
    return null;
  }

  if (!authService.getToken()) {
    return <Navigate to="/" replace />;
  }

  const selectedGaleria = authContext?.selectedGaleria || getStoredGaleria();
  if (!selectedGaleria) {
    return <Navigate to="/seleccion-galeria" replace />;
  }

  return <Outlet />;
}

/**
 * Una pantalla solo se abre con alguno de los módulos que la API le pide a sus datos (S-18 del 369): antes la pantalla cargaba
 * vacía y cada llamada respondía 403. <code>ids</code> son los módulos que la abren (basta uno; el SuperAdmin entra siempre);
 * <code>soloAdministracion</code> la deja para el administrador de la galería y el SuperAdmin (Usuarios y accesos), y
 * <code>soloSuperAdmin</code>, solo para el SuperAdmin.
 */
export function RequireModulo({ ids = [], soloAdministracion = false, soloSuperAdmin = false, modulo = 'esta pantalla' }) {
  const authContext = useContext(AuthContext);

  if (authContext?.loading) {
    return null;
  }

  const user = authContext?.user;
  const permitido = soloSuperAdmin
    ? esSuperAdmin(user)
    : soloAdministracion
      ? esAdministrador(user)
      : tieneModulo(user, ids);

  return permitido
    ? <Outlet />
    : <AccesoDenegado modulo={modulo} backPath="/inicio" backLabel="Ir al inicio" />;
}
