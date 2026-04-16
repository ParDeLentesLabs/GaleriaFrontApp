import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { authService } from '../api/services';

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
