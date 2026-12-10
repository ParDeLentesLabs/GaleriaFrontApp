import { createContext, useState, useEffect } from 'react';
import { authService } from '../api/services';
import { escucharCambiosDeGaleria, fijarGaleriaDeEstaPestana } from '../utils/galeriaPestana';

export const AuthContext = createContext(null);

/**
 * Provider de autenticación
 * Maneja el estado global de autenticación en toda la aplicación
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [selectedGaleria, setSelectedGaleria] = useState(null);

  // Verificar autenticación al cargar la aplicación
  useEffect(() => {
    checkAuth();
  }, []);

  // Si otra pestaña cambia de galería, esta avisa y se recarga con la vigente (S-31).
  useEffect(() => escucharCambiosDeGaleria(), []);

  /**
   * Verificar si hay un usuario autenticado
   */
  const checkAuth = async () => {
    try {
      const token = authService.getToken();
      const storedUser = authService.getStoredUser();
      const storedGaleria = localStorage.getItem('selectedGaleria');

      if (token && storedUser) {
        // Validar el token con el backend
        const isValid = await authService.validateToken();

        if (isValid === null) {
          // B-59: el servidor no respondió (corte, reinicio, despliegue). No es una sesión vencida: se conserva lo guardado y la
          // franja de «sin conexión» avisa. Si el token ya no sirviera, el primer pedido que llegue al servidor lo dirá con un 401.
          setUser(storedUser);
          setIsAuthenticated(true);
          if (storedGaleria) {
            setSelectedGaleria(JSON.parse(storedGaleria));
          }
        } else if (isValid) {
          // Refrescar perfil desde el servidor para obtener menú actualizado
          try {
            const profileResponse = await authService.getCurrentUser();
            if (profileResponse?.success && profileResponse?.data) {
              const updatedUser = { ...storedUser, ...profileResponse.data };
              setUser(updatedUser);
              localStorage.setItem('user', JSON.stringify(updatedUser));
            } else {
              setUser(storedUser);
            }
          } catch {
            setUser(storedUser);
          }
          setIsAuthenticated(true);
          if (storedGaleria) {
            setSelectedGaleria(JSON.parse(storedGaleria));
          }
        } else {
          // Token inválido, limpiar datos
          logout();
        }
      }
    } catch (error) {
      console.error('Error al verificar autenticación:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  /**
   * Iniciar sesión
   * @param {string} username - Nombre de usuario
   * @param {string} password - Contraseña
   */
  const login = async (username, password) => {
    try {
      const response = await authService.login(username, password);

      // El login inicial entrega pre-auth token; el usuario final se carga al confirmar empresa.
      if (response?.success) {
        const storedUser = authService.getStoredUser();
        if (storedUser) {
          setUser(storedUser);
          setIsAuthenticated(true);
        }
      }

      return response;
    } catch (error) {
      throw error;
    }
  };

  /**
   * Cerrar sesión: borra lo guardado de la sesión (no las preferencias, como el correo
   * recordado) y deja el contexto sin usuario. Todos los botones «Salir» deben pasar por
   * aquí: si solo se borra localStorage, el contexto sigue creyendo que hay sesión y el
   * login y las rutas protegidas se redirigen entre sí hasta dejar la página en blanco.
   */
  const logout = () => {
    try {
      authService.cerrarSesionEnServidor();
      authService.clearAuthStorage();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
      setSelectedGaleria(null);
    }
  };

  /**
   * Seleccionar una galería
   * @param {Object} galeria - Datos de la galería seleccionada
   */
  const selectGaleria = (galeria) => {
    setSelectedGaleria(galeria);
    fijarGaleriaDeEstaPestana(galeria);
    localStorage.setItem('selectedGaleria', JSON.stringify(galeria));
  };

  /**
   * Actualizar información del usuario
   * @param {Object} userData - Nuevos datos del usuario
   */
  const updateUser = (userData) => {
    const updatedUser = { ...(user || {}), ...userData };
    setUser(updatedUser);
    setIsAuthenticated(true);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    selectedGaleria,
    login,
    logout,
    selectGaleria,
    updateUser,
    checkAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
