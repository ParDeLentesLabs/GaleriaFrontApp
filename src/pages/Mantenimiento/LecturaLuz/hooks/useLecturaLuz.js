import { useContext, useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../../context/AuthContext';
import gastosMantenimientoService from '../../../../api/services/gastosMantenimientoService';

export const useLecturaLuz = () => {
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const selectedGaleria = authContext?.selectedGaleria || JSON.parse(localStorage.getItem('selectedGaleria') || 'null');

  const now = useMemo(() => new Date(), []);
  const fecha = now.toLocaleDateString('es-PE');
  const hora = now.toLocaleTimeString('es-PE', { hour12: false });

  const [data,    setData]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    gastosMantenimientoService.getPadronLuz()
      .then(items => setData(items.map(r => ({
        puesto:          r.puesto,
        nombreApellido:  r.nombre,
        lecturaAnterior: r.lecturaAnterior,
        lecturaActual:   r.lecturaActual,
      }))))
      .catch(e => setError(e?.response?.data?.message ?? e?.message ?? 'No se pudo cargar el padrón de lecturas.'))
      .finally(() => setLoading(false));
  }, []);

  const handleImprimir = () => window.print();
  const handleSalir = () => navigate('/mantenimiento');

  return {
    user, selectedGaleria, fecha, hora,
    data, loading, error,
    handleImprimir, handleSalir,
  };
};
