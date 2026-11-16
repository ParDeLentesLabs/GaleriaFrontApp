import { useState } from 'react';
import { useEgresoCaja, esConceptoDeEgreso } from './hooks/useEgresoCaja';
import EgresoCajaForm from './components/EgresoCajaForm';
import UserSearchModal from './components/UserSearchModal';
import ModalMantenimientoConcepto from './components/ModalMantenimientoConcepto';
import ModalConfirmar from '../../../components/ModalConfirmar';

function EgresoCajaView({ onBack }) {
  const hooks = useEgresoCaja();
  const [showConceptoModal, setShowConceptoModal] = useState(false);

  const handleConceptosChange = (updated) => {
    const activos = (updated || [])
      .filter(esConceptoDeEgreso)
      .sort((a, b) => String(a.cuenta).localeCompare(String(b.cuenta), 'es', { sensitivity: 'base' }));
    hooks.setConceptosEgreso(activos);
  };

  return (
    <div className="egreso-module position-relative">
      <EgresoCajaForm
        form={hooks.form}
        conceptosEgreso={hooks.conceptosEgreso}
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
        onOpenMantenimientoConcepto={() => setShowConceptoModal(true)}
        tipoCambioEgreso={hooks.tipoCambioEgreso}
        motivoSinGrabar={hooks.motivoSinGrabar}
      />



      <UserSearchModal
        show={hooks.showSearch}
        onClose={() => hooks.setShowSearch(false)}
        onSelect={hooks.handleUserSelect}
        searchQuery={hooks.searchQuery}
        setSearchQuery={hooks.setSearchQuery}
        filteredUsers={hooks.filteredUsers}
      />

      <ModalMantenimientoConcepto
        show={showConceptoModal}
        onClose={() => setShowConceptoModal(false)}
        onConceptosChange={handleConceptosChange}
      />

      <ModalConfirmar
        show={hooks.confirmDlg.show}
        titulo={hooks.confirmDlg.titulo}
        mensaje={hooks.confirmDlg.mensaje}
        danger={hooks.confirmDlg.danger}
        onConfirm={hooks.confirmDlg.onConfirm}
        onCancel={() => hooks.setConfirmDlg(d => ({ ...d, show: false }))}
      />
    </div>
  );
}

export default EgresoCajaView;
