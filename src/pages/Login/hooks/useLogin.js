import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../../api/services';

export const useLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [googleReady, setGoogleReady] = useState(false);

  const handleGoogleCredential = async (response) => {
    const credential = response?.credential;
    if (!credential) {
      setErrorMessage('No se pudo completar el inicio de sesión con Google.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const apiResponse = await authService.googleLogin(credential);

      if (!apiResponse?.success) {
        setErrorMessage('No se pudo iniciar sesión con Google.');
        return;
      }

      navigate('/seleccion-galeria');
    } catch (error) {
      const backendMessage = error?.response?.data?.message;
      setErrorMessage(backendMessage || 'Error al conectar con el servidor de autenticación.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) return;

    const initializeGoogle = () => {
      if (!window.google?.accounts?.id) return;

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleGoogleCredential,
        ux_mode: 'popup',
      });

      setGoogleReady(true);
    };

    const existingScript = document.getElementById('google-identity');
    if (existingScript) {
      if (window.google?.accounts?.id) {
        initializeGoogle();
      } else {
        existingScript.addEventListener('load', initializeGoogle);
      }
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-identity';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initializeGoogle;
    document.body.appendChild(script);
  }, []);

  const handleGoogleButtonClick = () => {
    if (!window.google?.accounts?.id) return;
    window.google.accounts.id.prompt();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      const response = await authService.login(email.trim(), password);

      if (!response?.success) {
        setErrorMessage('No se pudo iniciar sesión. Verifica tus credenciales.');
        return;
      }

      if (rememberMe) {
        localStorage.setItem('rememberedEmail', email.trim());
      } else {
        localStorage.removeItem('rememberedEmail');
      }

      navigate('/seleccion-galeria');
    } catch (error) {
      const backendMessage = error?.response?.data?.message;
      setErrorMessage(backendMessage || 'Error al conectar con el servidor de autenticación.');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    rememberMe,
    setRememberMe,
    showPassword,
    setShowPassword,
    isLoading,
    errorMessage,
    googleReady,
    handleGoogleButtonClick,
    handleSubmit
  };
};
