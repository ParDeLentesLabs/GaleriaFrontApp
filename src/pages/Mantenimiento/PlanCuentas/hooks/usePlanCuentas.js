import { useState, useMemo, useEffect, useCallback } from 'react';
import planCuentasService from '../../../../api/services/planCuentasService';

const PAGE_SIZE = 10;

export const usePlanCuentas = () => {
  const [search,            setSearch]            = useState('');
  const [data,              setData]              = useState([]);
  const [loading,           setLoading]           = useState(true);
  const [showModal,         setShowModal]         = useState(false);
  const [modalMode,         setModalMode]         = useState('new');
  const [modalData,         setModalData]         = useState(null);
  const [selected,          setSelected]          = useState(null);
  const [showDelete,        setShowDelete]        = useState(false);
  const [showImprimirModal, setShowImprimirModal] = useState(false);
  const [page,              setPage]              = useState(1);
  const [toast,             setToast]             = useState(null);

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const items = await planCuentasService.listar();
      setData(items);
    } catch (e) {
      showToast('danger', e?.response?.data?.message ?? e?.message ?? 'Error al cargar el plan de cuentas.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const filteredData = useMemo(() => {
    if (!search) return data;
    const q = search.toLowerCase();
    return data.filter(row =>
      Object.values(row).some(val => String(val).toLowerCase().includes(q))
    );
  }, [search, data]);

  const totalPages = Math.ceil(filteredData.length / PAGE_SIZE) || 1;
  const paginatedRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredData.slice(start, start + PAGE_SIZE);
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
  const handleSalir    = () => window.history.back();

  const handleRefresh = () => {
    setSearch('');
    setPage(1);
    cargar();
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleSave = async (form) => {
    try {
      if (modalMode === 'new') {
        const created = await planCuentasService.crear(form);
        setData(prev => [created, ...prev]);
        showToast('success', 'Concepto creado correctamente.');
      } else {
        const updated = await planCuentasService.actualizar(form.id, form);
        setData(prev => prev.map(row => row.id === updated.id ? updated : row));
        showToast('success', 'Concepto actualizado correctamente.');
      }
      setShowModal(false);
    } catch (err) {
      showToast('danger', err?.response?.data?.message ?? err?.message ?? 'Error al guardar.');
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await planCuentasService.eliminar(selected.id);
      setData(prev => prev.filter(row => row.id !== selected.id));
      showToast('success', 'Concepto eliminado.');
    } catch (e) {
      showToast('danger', e?.response?.data?.message ?? e?.message ?? 'Error al eliminar el concepto.');
    } finally {
      setSelected(null);
      setShowDelete(false);
    }
  };

  return {
    search, setSearch, data, loading, toast, setToast,
    showModal, setShowModal, modalMode, modalData,
    selected, showDelete, setShowDelete, showImprimirModal, setShowImprimirModal,
    page, setPage, filteredData, totalPages, paginatedRows,
    handleNuevo, handleModificar, handleEliminar, handleImprimir, handleSalir,
    handleRefresh, handleSearchChange, handleSave, handleDeleteConfirm,
  };
};
