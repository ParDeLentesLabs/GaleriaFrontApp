import React from 'react';

const LoginForm = ({
  email,
  setEmail,
  password,
  setPassword,
  rememberMe,
  setRememberMe,
  showPassword,
  setShowPassword,
  errorMessage,
  googleButtonRef,
  handleSubmit
}) => {
  return (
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

        <div className="login-divider">
          <span>o</span>
        </div>

        <div className="google-login">
          <div ref={googleButtonRef}></div>
        </div>

        <p className="login-help-text">¿Olvidaste tu contraseña? <span className="login-help-link">Recupera el acceso aquí</span>.</p>

        {errorMessage && <p className="login-error-message">{errorMessage}</p>}
      </form>
    </div>
  );
};

export default LoginForm;
