import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Spinner from '../../components/Spinner';
import { authService } from '../../api/services';
import '../../styles/pages/Login.css';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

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

  return (
    <div className="login-container">
      {isLoading && <Spinner message="Iniciando sesión..." />}
      <div className="login-card">
        {/* Sección del formulario */}
        <div className="login-form-section">
          <h4 className="login-title">
            <i className="bi bi-arrow-down-left-square-fill login-title-icon pe-2"></i>
            LOGIN
          </h4>

          
          <form onSubmit={handleSubmit}>
          
            <div className="login-input-group">
              <i className="bi bi-envelope-fill input-icon"></i>
              <input
                type="email"
                className="login-input"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="login-input-group">
              <i className="bi bi-lock-fill input-icon"></i>
              <div className="login-password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  className="login-input"
                  placeholder="Contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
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
              Login
            </button>

            <p className="login-help-text">¿Olvidaste tu contraseña? <span className="login-help-link">Recupera el acceso aquí</span>.</p>

            {errorMessage && <p className="login-error-message">{errorMessage}</p>}
          </form>
        </div>

        {/* Sección de imagen */}
        <div className="login-image-section">
          <div className="login-image-overlay">
            <h1>Bienvenido a Galería Gestión</h1>
            <p>Accede a métricas en vivo, controla inventario y supervisa tus tiendas con un solo clic. Tu flujo de trabajo será más ágil, seguro y centrado en crecimiento.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
