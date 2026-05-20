import React from 'react';
import { useEgresoCaja } from './hooks/useEgresoCaja';
import EgresoCajaForm from './components/EgresoCajaForm';
import UserSearchModal from './components/UserSearchModal';

function EgresoCajaView({ onBack }) {
  const hooks = useEgresoCaja();

  return (
    <div className="egreso-module position-relative">
      <EgresoCajaForm
        selectedUser={hooks.selectedUser}
        concepto={hooks.concepto}
        conceptosEgresoMock={hooks.conceptosEgresoMock}
        handleNameKeyDown={hooks.handleNameKeyDown}
        handleConceptoChange={hooks.handleConceptoChange}
        setShowSearch={hooks.setShowSearch}
        onBack={onBack}
      />

      <UserSearchModal
        show={hooks.showSearch}
        onClose={() => hooks.setShowSearch(false)}
        onSelect={hooks.handleUserSelect}
        searchQuery={hooks.searchQuery}
        setSearchQuery={hooks.setSearchQuery}
        filteredUsers={hooks.filteredUsers}
      />
    </div>
  );
}

export default EgresoCajaView;
