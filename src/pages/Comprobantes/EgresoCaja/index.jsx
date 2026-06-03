import React from 'react';
import { useEgresoCaja } from './hooks/useEgresoCaja';
import EgresoCajaForm from './components/EgresoCajaForm';
import UserSearchModal from './components/UserSearchModal';

function EgresoCajaView({ onBack }) {
  const hooks = useEgresoCaja();

  return (
    <div className="egreso-module position-relative">
      <EgresoCajaForm
        form={hooks.form}
        conceptosEgresoMock={hooks.conceptosEgresoMock}
        handleInputChange={hooks.handleInputChange}
        handleReciboLookup={hooks.handleReciboLookup}
        handleReciboKeyDown={hooks.handleReciboKeyDown}
        handleDniLookup={hooks.handleDniLookup}
        handleDniKeyDown={hooks.handleDniKeyDown}
        handleNameKeyDown={hooks.handleNameKeyDown}
        handleConceptoChange={hooks.handleConceptoChange}
        handleReciboButton={hooks.handleReciboButton}
        handleNuevo={hooks.handleNuevo}
        handleModificar={hooks.handleModificar}
        handleGrabar={hooks.handleGrabar}
        handleEliminar={hooks.handleEliminar}
        handleImprimir={hooks.handleImprimir}
        setShowSearch={hooks.setShowSearch}
        onBack={onBack}
        loading={hooks.loading}
        isLocked={hooks.isLocked}
        reciboEditable={hooks.reciboEditable}
        reciboRef={hooks.reciboRef}
        handleEfectivoChange={hooks.handleEfectivoChange}
      />

      {hooks.notice && (
        <div className={`alert alert-${hooks.notice.type === 'warning' ? 'warning' : hooks.notice.type} position-fixed top-0 end-0 m-3 shadow`} style={{ zIndex: 1090 }}>
          {hooks.notice.message}
          <button type="button" className="btn-close ms-3" onClick={() => hooks.setNotice(null)} />
        </div>
      )}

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
