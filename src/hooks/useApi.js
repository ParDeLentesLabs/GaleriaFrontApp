import { useState, useEffect } from 'react';

/**
 * Hook personalizado para realizar peticiones a la API
 * @param {Function} apiFunction - Función del servicio a ejecutar
 * @param {boolean} immediate - Si se debe ejecutar inmediatamente al montar el componente
 * @returns {Object} Estado de la petición y funciones de control
 */
const useApi = (apiFunction, immediate = false) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Ejecutar la petición a la API
   * @param  {...any} params - Parámetros para la función de la API
   */
  const execute = async (...params) => {
    setLoading(true);
    setError(null);

    try {
      const result = await apiFunction(...params);
      setData(result);
      return result;
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Error desconocido';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Resetear el estado del hook
   */
  const reset = () => {
    setData(null);
    setError(null);
    setLoading(false);
  };

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    data,
    loading,
    error,
    execute,
    reset,
  };
};

export default useApi;
