import React, { useState } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import ModalAyuda from '../../../components/ModalAyuda';
import { AYUDA } from '../../../data/ayudaContent';
import { usePlanCuentas } from './hooks/usePlanCuentas';
import PlanCuentasToolbar from './components/PlanCuentasToolbar';
import PlanCuentasTable from './components/PlanCuentasTable';
import PlanCuentasModal from './components/PlanCuentasModal';
import PlanCuentasDeleteModal from './components/PlanCuentasDeleteModal';
import ModalImpresionGenerico from '../../../components/shared/ModalImpresionGenerico';
import '../../../styles/pages/PlanCuentas.css';

export const columns = [
  { key: 'codigo', label: 'Código' },
  { key: 'cuenta', label: 'Cuenta' },
  { key: 'tc', label: 'TC' },
  { key: 'descripcion', label: 'Descripción' },
  { key: 'grupo', label: 'Grupo' },
];

function PlanCuentas() {
  const hooks = usePlanCuentas();
  const [showAyuda, setShowAyuda] = useState(false);

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Plan de Cuentas', path: '/mantenimiento/plan-cuentas' }
  ];

  return (
    <div className="container-fluid">
      <Breadcrumb items={breadcrumbItems} />

      {hooks.toast && (
        <div className={`alert alert-${hooks.toast.type} alert-dismissible position-fixed top-0 end-0 m-3`}
          style={{ zIndex: 1090 }} role="alert">
          {hooks.toast.msg}
          <button type="button" className="btn-close" onClick={() => hooks.setToast(null)} />
        </div>
      )}

      <PlanCuentasToolbar
        search={hooks.search}
        handleSearchChange={hooks.handleSearchChange}
        handleNuevo={hooks.handleNuevo}
        handleRefresh={hooks.handleRefresh}
        handleImprimir={hooks.handleImprimir}
        handleSalir={hooks.handleSalir}
        onAyuda={() => setShowAyuda(true)}
      />

      <PlanCuentasTable
        columns={columns}
        paginatedRows={hooks.paginatedRows}
        handleModificar={hooks.handleModificar}
        handleEliminar={hooks.handleEliminar}
        page={hooks.page}
        setPage={hooks.setPage}
        totalPages={hooks.totalPages}
      />

      <PlanCuentasModal
        show={hooks.showModal}
        onHide={() => hooks.setShowModal(false)}
        onSave={hooks.handleSave}
        initialData={hooks.modalData}
        mode={hooks.modalMode}
      />
      <PlanCuentasDeleteModal
        show={hooks.showDelete}
        onHide={() => hooks.setShowDelete(false)}
        onConfirm={hooks.handleDeleteConfirm}
        selected={hooks.selected}
      />

      <ModalImpresionGenerico 
        show={hooks.showImprimirModal} 
        onClose={() => hooks.setShowImprimirModal(false)}
        modalTitle="Vista Previa - Plan de Cuentas"
        docTitle="PLAN DE CUENTAS"
      >
        <thead className="table-light text-center align-middle" style={{ position: 'sticky', top: 0, zIndex: 1, backgroundColor: '#f8f9fa' }}>
          <tr>
            {columns.map((col) => <th key={col.key}>{col.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {!hooks.filteredData || hooks.filteredData.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="text-center text-secondary py-3">No hay registros disponibles.</td>
            </tr>
          ) : (
            hooks.filteredData.map((row) => (
              <tr key={row.codigo}>
                {columns.map((col) => <td key={col.key} className="text-center">{row[col.key]}</td>)}
              </tr>
            ))
          )}
        </tbody>
      </ModalImpresionGenerico>

      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['plan-cuentas']} />
    </div>
  );
}

export default PlanCuentas;
