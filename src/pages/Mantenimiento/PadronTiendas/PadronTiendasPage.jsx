import React from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import ModalMemo from './components/ModalMemo';
import Spinner from '../../../components/Spinner';
import '../../../styles/pages/PadronTiendas.css';

import PadronTiendasToolbar from './components/PadronTiendasToolbar';
import PadronTiendasFiltros from './components/PadronTiendasFiltros';
import PadronTiendasTabla from './components/PadronTiendasTabla';
import PadronTiendasPaginacion from './components/PadronTiendasPaginacion';
import ModalImpresionPadron from './components/ModalImpresionPadron';
import { usePadronTiendas } from './hooks/usePadronTiendas';

function PadronTiendasPage() {
  const {
    busqueda,
    filtro,
    tiendasConRegistro,
    setTiendasConRegistro,
    soloCancelados,
    setSoloCancelados,
    page,
    setPage,
    isLoading,
    loadError,
    showImprimirModal,
    setShowImprimirModal,
    showMemoModal,
    setShowMemoModal,
    cargarDatos,
    rowsFiltradas,
    totalPages,
    paginatedRows,
    totals,
    handleVerTodos,
    handleExportExcel,
    tiendaOptions,
    handleSearchChange,
    handleFiltroChange
  } = usePadronTiendas();

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Padron de Tiendas', path: '/mantenimiento/padron-tiendas' }
  ];

  return (
    <div className="container-fluid padron-tiendas-page">
      <div className="d-flex align-items-center gap-2 flex-wrap">
        <Breadcrumb items={breadcrumbItems} />
      </div>
      
      {/* Barra de búsqueda y filtros */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <PadronTiendasToolbar 
            onVerTodos={handleVerTodos} 
            onImprimir={() => setShowImprimirModal(true)} 
            onMemoClick={() => setShowMemoModal(true)}
            onExportExcel={handleExportExcel}
            onActualizar={cargarDatos}
          />
          <PadronTiendasFiltros 
            busqueda={busqueda}
            onSearchChange={handleSearchChange}
            filtro={filtro}
            onFiltroChange={handleFiltroChange}
            tiendaOptions={tiendaOptions}
            tiendasConRegistro={tiendasConRegistro}
            setTiendasConRegistro={setTiendasConRegistro}
            soloCancelados={soloCancelados}
            setSoloCancelados={setSoloCancelados}
          />
        </div>
      </div>
      
      {/* Tabla de datos */}
      <div className="bg-transparent border-0 position-relative" style={{ minHeight: '200px' }}>
        <div className="p-0">
          <PadronTiendasTabla 
            isLoading={isLoading}
            loadError={loadError}
            paginatedRows={paginatedRows}
            totals={totals}
          />
          
          <PadronTiendasPaginacion 
            page={page}
            setPage={setPage}
            totalPages={totalPages}
          />
        </div>
        {isLoading && <Spinner local={true} />}
      </div>

      <ModalImpresionPadron 
        show={showImprimirModal} 
        onClose={() => setShowImprimirModal(false)} 
        rowsFiltradas={rowsFiltradas} 
        totals={totals}
      />
      <ModalMemo show={showMemoModal} onClose={() => setShowMemoModal(false)} />
    </div>
  );
}

export default PadronTiendasPage;
