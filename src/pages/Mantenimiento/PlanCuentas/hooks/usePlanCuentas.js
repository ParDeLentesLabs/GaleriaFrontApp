import { useState, useMemo, useEffect, useCallback } from 'react';
import planCuentasService from '../../../../api/services/planCuentasService';
import { useToast } from '../../../../context/ToastContext';
import { logError } from '../../../../utils/errorLog';

const PAGE_SIZE = 10;

export const usePlanCuentas = () => {
  const { notify } = useToast();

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

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const items = await planCuentasService.listar();
      setData(items);
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'Error al cargar el plan de cuentas.';
      notify(msg, 'danger');
      logError({ module: 'PlanCuentas', message: msg, error: e });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  // C1: como el plan de FoxPro (plan_5), agrupado por grupo y dentro de cada grupo por código.
  const filteredData = useMemo(() => {
    const q = search.toLowerCase();
    const lista = !search ? data : data.filter(row =>
      Object.values(row).some(val => String(val).toLowerCase().includes(q))
    );
    return [...lista].sort((a, b) =>
      String(a.grupo ?? '').localeCompare(String(b.grupo ?? ''), 'es')
      || String(a.codigo ?? '').localeCompare(String(b.codigo ?? ''), 'es', { numeric: true }));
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
        notify('Concepto creado correctamente.', 'success');
      } else {
        const updated = await planCuentasService.actualizar(form.id, form);
        setData(prev => prev.map(row => row.id === updated.id ? updated : row));
        notify('Concepto actualizado correctamente.', 'success');
      }
      setShowModal(false);
    } catch (err) {
      const msg = err?.response?.data?.message ?? err?.message ?? 'Error al guardar.';
      notify(msg, 'danger');
      logError({ module: 'PlanCuentas', message: msg, error: err });
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await planCuentasService.eliminar(selected.id);
      setData(prev => prev.filter(row => row.id !== selected.id));
      notify('Concepto eliminado.', 'success');
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'Error al eliminar el concepto.';
      notify(msg, 'danger');
      logError({ module: 'PlanCuentas', message: msg, error: e });
    } finally {
      setSelected(null);
      setShowDelete(false);
    }
  };

  return {
    search, setSearch, data, loading,
    showModal, setShowModal, modalMode, modalData,
    selected, showDelete, setShowDelete, showImprimirModal, setShowImprimirModal,
    page, setPage, filteredData, totalPages, paginatedRows,
    handleNuevo, handleModificar, handleEliminar, handleImprimir, handleSalir,
    handleRefresh, handleSearchChange, handleSave, handleDeleteConfirm,
  };
};
