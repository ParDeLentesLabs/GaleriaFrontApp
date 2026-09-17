import { useState, useEffect, useCallback, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../../api/services';
import { AuthContext } from '../../../context/AuthContext';

export const useSeleccionGaleria = () => {
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  const [galerias, setGalerias] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [userEmail, setUserEmail] = useState(localStorage.getItem('preAuthEmail') || '');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const loadEmpresas = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await authService.selectEmpresa();

      if (!response?.success) {
        setError('No se pudo cargar la lista de galerías.');
        return;
      }

      const empresas = (response.empresasDisponibles || []).map((empresa) => ({
        id: empresa.empresaId,
        nombre: empresa.nombreComercial || empresa.razonSocial,
        ubicacion: empresa.direccion || 'Sin dirección registrada',
        ruc: empresa.ruc || 'Sin RUC',
        telefono: empresa.telefono || 'Sin teléfono',
        imagen: empresa.logo || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
        estado: 'activo',
        source: empresa,
      }));

      setGalerias(empresas);
      if (response.email) {
        setUserEmail(response.email);
        localStorage.setItem('preAuthEmail', response.email);
      }
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'No se pudo cargar la lista de galerías. Inicia sesión nuevamente.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadEmpresas(); }, [loadEmpresas]);

  const handleSelectGaleria = async (galeria) => {
    setIsNavigating(true);

    try {
      const response = await authService.confirmarEmpresa(galeria.id);

      if (!response?.success) {
        setError('No se pudo confirmar la galería seleccionada.');
        return;
      }

      localStorage.setItem('selectedGaleria', JSON.stringify(galeria));
      if (authContext?.selectGaleria) {
        authContext.selectGaleria(galeria);
      }
      const profileResponse = await authService.getCurrentUser();
      if (profileResponse?.success && profileResponse?.data && authContext?.updateUser) {
        authContext.updateUser(profileResponse.data);
      }
      navigate('/inicio');
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'No se pudo confirmar la galería seleccionada.');
    } finally {
      setIsNavigating(false);
    }
  };

  const galeriaPrevia = JSON.parse(localStorage.getItem('selectedGaleria') || 'null');

  const handleLogout = () => {
    if (authContext?.logout) authContext.logout();
    else authService.clearAuthStorage();
    navigate('/', { replace: true });
  };

  const handleGoBack = () => navigate(-1);

  return {
    galerias,
    isLoading,
    error,
    isNavigating,
    userEmail,
    isDropdownOpen,
    setIsDropdownOpen,
    dropdownRef,
    galeriaPrevia,
    handleSelectGaleria,
    handleLogout,
    handleGoBack,
    loadEmpresas,
  };
};
