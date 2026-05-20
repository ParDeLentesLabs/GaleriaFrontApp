import { useState, useMemo } from 'react';
import { conceptosEgresoMock, usuariosEgresoMock } from '../../../../data/comprobantesSubmodulosMock';

export const useEgresoCaja = () => {
  const [showSearch, setShowSearch] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [concepto, setConcepto] = useState(conceptosEgresoMock[0]);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return usuariosEgresoMock;
    return usuariosEgresoMock.filter((u) => 
      [u.nombre, u.documento, u.tienda].some((v) => String(v).toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const handleNameKeyDown = (e) => {
    if (e.key === 'F2') {
      e.preventDefault();
      setShowSearch(true);
    }
  };

  const handleConceptoChange = (e) => {
    setConcepto(conceptosEgresoMock.find((c) => c.codigo === e.target.value) || conceptosEgresoMock[0]);
  };

  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setShowSearch(false);
  };

  return {
    showSearch, setShowSearch,
    selectedUser, setSelectedUser,
    concepto, handleConceptoChange,
    searchQuery, setSearchQuery,
    filteredUsers,
    handleNameKeyDown,
    handleUserSelect,
    conceptosEgresoMock
  };
};
