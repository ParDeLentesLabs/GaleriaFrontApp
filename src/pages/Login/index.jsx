import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Spinner from '../../components/Spinner';
import '../../styles/pages/Login.css';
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
      // Guardar usuario con rol por defecto (Admin para maqueta)
      const user = {
        id: 1,
        email: email,
        nombre: 'Admin',
        apellido: 'Demo',
        role: 'Admin' // Rol por defecto en maqueta
      };
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('authToken', 'demo-token-' + Date.now());
      navigate('/seleccion-galeria');
    }, 1500);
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
