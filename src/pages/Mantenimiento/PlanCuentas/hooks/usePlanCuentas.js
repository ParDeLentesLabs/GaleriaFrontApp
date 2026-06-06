import { useState, useMemo } from 'react';
import { planCuentasMock } from '../../../../data/planCuentasMock';

const PAGE_SIZE = 10;

export const usePlanCuentas = () => {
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

  return {
    search, setSearch, data, setData,
    showModal, setShowModal, modalMode, setModalMode, modalData, setModalData,
    selected, setSelected, showDelete, setShowDelete, showImprimirModal, setShowImprimirModal,
    page, setPage, filteredData, totalPages, paginatedRows,
    handleNuevo, handleModificar, handleEliminar, handleImprimir, handleSalir,
    handleRefresh, handleSearchChange, handleSave, handleDeleteConfirm
  };
};
