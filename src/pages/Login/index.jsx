import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Spinner from '../../components/Spinner';
import './Login.css';
import Test from './Test';

const DEMO_EMAIL = 'demo@galeria.com';
const DEMO_PASSWORD = 'Galeria123';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (email.trim() !== DEMO_EMAIL || password !== DEMO_PASSWORD) {
      setErrorMessage('Credenciales incorrectas. Usa las credenciales de ejemplo para continuar.');
      return;
    }

    setIsLoading(true);
    // Simular autenticación
    setTimeout(() => {
      navigate('/seleccion-galeria');
    }, 1500);
  };

  return (
    <div className="login-container">
      {isLoading && <Spinner message="Iniciando sesión..." />}
      <div className="login-card">
        {/* Sección del formulario */}
        <div className="login-form-section">
        <Test></Test>
          <h1 className="login-title">LOGIN</h1>
          <p className="login-subtitle">Gestión Galería</p>
          <p className="login-demo-info">
            Correo: {DEMO_EMAIL} | Contraseña: {DEMO_PASSWORD}
          </p>
          
          <form onSubmit={handleSubmit}>
          
            <div className="login-input-group">
              <input
                type="email"
                className="login-input"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="login-input-group">
              <div className="login-password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  className="login-input"
                  placeholder="Contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <i 
                  className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'} login-password-icon`}
                  onClick={() => setShowPassword(!showPassword)}
                ></i>
              </div>
            </div>

            <div className="login-checkbox-group">
              <input
                type="checkbox"
                id="rememberMe"
                className="login-checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <label htmlFor="rememberMe" className="login-checkbox-label">
                Recordar contraseña
              </label>
            </div>

            <button type="submit" className="login-button">
              Ingresar
            </button>

            {errorMessage && <p className="login-error-message">{errorMessage}</p>}
          </form>
        </div>

        {/* Sección de imagen */}
        <div className="login-image-section"></div>
      </div>
    </div>
  );
}

export default Login;
