import { useState, useEffect } from 'react';

/**
 * Hook personalizado para realizar peticiones GET con auto-ejecución
 * @param {Function} apiFunction - Función del servicio a ejecutar
 * @param {any} params - Parámetros para la función
 * @param {Array} dependencies - Dependencias para re-ejecutar
 * @returns {Object} Estado de la petición
 */
const useFetch = (apiFunction, params = null, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = params !== null 
        ? await apiFunction(params) 
        : await apiFunction();
      setData(result);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Error desconocido';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Refrescar los datos
   */
  const refresh = () => {
    fetchData();
  };

  useEffect(() => {
    fetchData();
  }, dependencies); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    data,
    loading,
    error,
    refresh,
  };
};

export default useFetch;
