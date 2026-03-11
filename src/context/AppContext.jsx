import { createContext, useState } from 'react';

export const AppContext = createContext(null);

/**
 * Provider de la aplicación
 * Maneja el estado global de la aplicación
 */
export const AppProvider = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [theme, setTheme] = useState('light');

  /**
   * Toggle del sidebar
   */
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  /**
   * Agregar una notificación
   * @param {Object} notification - {type: 'success'|'error'|'info'|'warning', message: string}
   */
  const addNotification = (notification) => {
    const id = Date.now();
    const newNotification = { ...notification, id };
    setNotifications([...notifications, newNotification]);

    // Auto-remover después de 5 segundos
    setTimeout(() => {
      removeNotification(id);
    }, 5000);
  };

  /**
   * Remover una notificación
   * @param {number} id - ID de la notificación
   */
  const removeNotification = (id) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  /**
   * Cambiar tema
   * @param {string} newTheme - 'light' o 'dark'
   */
  const changeTheme = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  const value = {
    sidebarOpen,
    toggleSidebar,
    notifications,
    addNotification,
    removeNotification,
    theme,
    changeTheme,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export default AppContext;
