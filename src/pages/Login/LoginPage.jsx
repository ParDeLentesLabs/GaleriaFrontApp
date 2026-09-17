import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { authService } from '../../api/services';
import Spinner from '../../components/Spinner';
import LoginForm from './components/LoginForm';
import LoginBanner from './components/LoginBanner';
import { useLogin } from './hooks/useLogin';
import '../../styles/pages/Login.css';

const getStoredGaleria = () => {
  try { return JSON.parse(localStorage.getItem('selectedGaleria')); } catch { return null; }
};

const LoginPage = () => {
  const authContext = useContext(AuthContext);
  const loginProps = useLogin();

  if (authContext?.loading) {
    return <Spinner message="Verificando sesión..." />;
  }

  // Sin token no hay sesión aunque el contexto diga lo contrario: redirigir igual provocaba un
  // ida y vuelta con las rutas protegidas (que sí miran el token) y la página quedaba en blanco.
  if (authContext?.isAuthenticated && authService.getToken()) {
    const galeria = authContext?.selectedGaleria || getStoredGaleria();
    if (galeria) return <Navigate to="/inicio" replace />;
    return <Navigate to="/seleccion-galeria" replace />;
  }

  return (
    <div className="login-container">
      {loginProps.isLoading && <Spinner message="Iniciando sesión..." />}
      <div className="login-card">
        <LoginForm {...loginProps} />
        <LoginBanner />
      </div>
    </div>
  );
};

export default LoginPage;
