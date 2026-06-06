import { useContext, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../../context/AuthContext';
import { lecturaLuzPreviewMock } from '../../../../data/lecturaLuzMock';

export const useLecturaLuz = () => {
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const selectedGaleria = authContext?.selectedGaleria || JSON.parse(localStorage.getItem('selectedGaleria') || 'null');

  const now = useMemo(() => new Date(), []);
  const fecha = now.toLocaleDateString('es-PE');
  const hora = now.toLocaleTimeString('es-PE', { hour12: false });

  const handleImprimir = () => window.print();
  const handleSalir = () => navigate('/mantenimiento');

  return {
    user, selectedGaleria, fecha, hora,
    data: lecturaLuzPreviewMock,
    handleImprimir, handleSalir
  };
};
