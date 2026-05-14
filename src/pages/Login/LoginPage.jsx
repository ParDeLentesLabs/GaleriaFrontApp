import React from 'react';
import Spinner from '../../components/Spinner';
import LoginForm from './components/LoginForm';
import LoginBanner from './components/LoginBanner';
import { useLogin } from './hooks/useLogin';
import '../../styles/pages/Login.css';

const LoginPage = () => {
  const loginProps = useLogin();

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
