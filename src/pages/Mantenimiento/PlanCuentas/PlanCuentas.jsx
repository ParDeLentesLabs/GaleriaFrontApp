import React, { useState, useMemo } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { planCuentasMock } from '../../../data/planCuentasMock';
import PlanCuentasModal from './components/PlanCuentasModal';
import PlanCuentasDeleteModal from './components/PlanCuentasDeleteModal';
import ModalImpresionGenerico from '../../../components/shared/ModalImpresionGenerico';
import '../../../styles/pages/PlanCuentas.css';

const PAGE_SIZE = 10;

const columns = [
  { key: 'codigo', label: 'Código' },
  { key: 'cuenta', label: 'Cuenta' },
  { key: 'tc', label: 'TC' },
  { key: 'descripcion', label: 'Descripción' },
  { key: 'grupo', label: 'Grupo' },
];

function PlanCuentas() {
  const [search, setSearch] = useState('');
  const [data, setData] = useState(planCuentasMock);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('new');
  const [modalData, setModalData] = useState(null);
  const [selected, setSelected] = useState(null);
  const [showDelete, setShowDelete] = useState(false);
  const [showImprimirModal, setShowImprimirModal] = useState(false);
  const [page, setPage] = useState(1);

  const filteredData = useMemo(() => {
    if (!search) return data;
    return data.filter((row) =>
      Object.values(row).some((val) =>
        String(val).toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [search, data]);

  const totalPages = Math.ceil(filteredData.length / PAGE_SIZE) || 1;
  const paginatedRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    const end = page * PAGE_SIZE;
    return filteredData.slice(start, end);
  }, [filteredData, page]);

  // Handlers para los botones
  const handleNuevo = () => {
    setModalMode('new');
    setModalData(null);
    setShowModal(true);
  };
  const handleModificar = (row) => {
    setModalMode('edit');
    setModalData(row);
    setShowModal(true);
  };
  const handleEliminar = (row) => {
    setSelected(row);
    setShowDelete(true);
  };
  const handleImprimir = () => setShowImprimirModal(true);
  const handleSalir = () => window.history.back();

  const handleRefresh = () => {
    setSearch('');
    setPage(1);
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleSave = (form) => {
    if (modalMode === 'new') {
      setData((prev) => [form, ...prev]);
    } else {
      setData((prev) => prev.map((row) => (row.codigo === form.codigo ? form : row)));
    }
    setShowModal(false);
  };

  const handleDeleteConfirm = () => {
    setData((prev) => prev.filter((row) => row.codigo !== selected.codigo));
    setSelected(null);
    setShowDelete(false);
  };

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Plan de Cuentas', path: '/mantenimiento/plan-cuentas' }
  ];

  return (
    <div className="container-fluid">
      <Breadcrumb items={breadcrumbItems} />

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-2 align-items-center">
            <div className="col-auto">
              <input
                id="plan-cuentas-search"
                className="form-control"
                style={{ width: '240px' }}
                type="text"
                value={search}
                onChange={handleSearchChange}
                placeholder="Buscar por código, cuenta o grupo..."
              />
            </div>
            <div className="col d-flex justify-content-end gap-2 plan-cuentas-top-actions">
              <button className="btn btn-primary px-4" onClick={handleNuevo}>
                <i className="bi bi-plus-square me-1" /> Nuevo
              </button>
              <button className="btn btn-outline-secondary px-4" onClick={handleRefresh}>
                <i className="bi bi-arrow-clockwise me-1" /> Actualizar
              </button>
              <button className="btn btn-outline-secondary px-4" onClick={handleImprimir}>
                <i className="bi bi-printer me-1" /> Imprimir
              </button>
              <button className="btn btn-outline-secondary px-4" onClick={handleSalir}>
                <i className="bi bi-box-arrow-left me-1" /> Salir
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body p-0">
          <div className="table-responsive plan-cuentas-table-wrapper">
            <table className="table table-hover table-bordered mb-0">
              <thead className="table-light">
                <tr>
                  {columns.map((col) => <th key={col.key}>{col.label}</th>)}
                  <th className="text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRows.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length + 1} className="text-center py-4">
                      No hay registros para mostrar.
                    </td>
                  </tr>
                ) : (
                  paginatedRows.map((row) => (
                    <tr key={row.codigo}>
                      {columns.map((col) => <td key={col.key}>{row[col.key]}</td>)}
                      <td className="text-center plan-cuentas-actions-cell">
                        <button
                          className="btn btn-sm btn-warning me-2"
                          title="Editar"
                          onClick={() => handleModificar(row)}
                        >
                          <i className="bi bi-pencil" />
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          title="Eliminar"
                          onClick={() => handleEliminar(row)}
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="d-flex justify-content-end align-items-center p-2 border-top bg-light">
            <nav aria-label="Paginacion Plan de Cuentas">
              <ul className="pagination pagination-sm mb-0">
                <li className={`page-item${page === 1 ? ' disabled' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                    disabled={page === 1}
                  >
                    &laquo;
                  </button>
                </li>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                  <li key={num} className={`page-item${page === num ? ' active' : ''}`}>
                    <button className="page-link" onClick={() => setPage(num)}>{num}</button>
                  </li>
                ))}
                <li className={`page-item${page === totalPages ? ' disabled' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                    disabled={page === totalPages}
                  >
                    &raquo;
                  </button>
                </li>
              </ul>
            </nav>
            <span className="ms-3 small text-muted">Página {page} de {totalPages}</span>
          </div>
        </div>
      </div>

      <PlanCuentasModal
        show={showModal}
        onHide={() => setShowModal(false)}
        onSave={handleSave}
        initialData={modalData}
        mode={modalMode}
      />
      <PlanCuentasDeleteModal
        show={showDelete}
        onHide={() => setShowDelete(false)}
        onConfirm={handleDeleteConfirm}
        selected={selected}
      />

      <ModalImpresionGenerico 
        show={showImprimirModal} 
        onClose={() => setShowImprimirModal(false)}
        modalTitle="Vista Previa - Plan de Cuentas"
        docTitle="PLAN DE CUENTAS"
      >
        <thead className="table-light text-center align-middle" style={{ position: 'sticky', top: 0, zIndex: 1, backgroundColor: '#f8f9fa' }}>
          <tr>
            {columns.map((col) => <th key={col.key}>{col.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {!filteredData || filteredData.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="text-center text-secondary py-3">No hay registros disponibles.</td>
            </tr>
          ) : (
            filteredData.map((row) => (
              <tr key={row.codigo}>
                {columns.map((col) => <td key={col.key} className="text-center">{row[col.key]}</td>)}
              </tr>
            ))
          )}
        </tbody>
      </ModalImpresionGenerico>
    </div>
  );
}

export default PlanCuentas;

