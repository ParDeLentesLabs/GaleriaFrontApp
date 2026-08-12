import { useState, useEffect, useCallback, useRef } from 'react';
import padronService from '../../../../api/services/padronService';
import inquilinosService from '../../../../api/services/inquilinosService';
import { useToast } from '../../../../context/ToastContext';
import { logError } from '../../../../utils/errorLog';

const PAGE_SIZE = 20;

const EMPTY_FORM = {
  puesto:        '',
  nombre:        '',
  situacion:     'ACTUAL',
  inquilinoId:   '',
  pisoTexto:     '',
  metraje:       '',
  pagoMensual:   '',
  moneda:        'Soles',
  fechaInicio:   '',
  fechaFin:      '',
  numeroMeses:   '',
  ruc:           '',
  dni:           '',
  telefono:      '',
  celular:       '',
  representanteLegal: '',
  observaciones: '',
};

export function useAsignaciones() {
  const { notify } = useToast();

  // --- datos ---
  const [items,      setItems]      = useState([]);
  const [pisos,      setPisos]      = useState([]);
  const [inquilinos, setInquilinos] = useState([]);
  const [total,      setTotal]      = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // --- filtros ---
  const [busqueda,   setBusqueda]   = useState('');
  const [filtroPiso, setFiltroPiso] = useState('');
  const [filtroSit,  setFiltroSit]  = useState('ACTUAL');
  const [page,       setPage]       = useState(1);

  // --- estado UI ---
  const [loading,  setLoading]  = useState(false);
  const [saving,   setSaving]   = useState(false);
  const [showModal,setShowModal]= useState(false);
  const [editRow,  setEditRow]  = useState(null);
  const [form,     setForm]     = useState(EMPTY_FORM);
  const [formErr,  setFormErr]  = useState('');
  const [showDel,  setShowDel]  = useState(false);
  const [delTarget,setDelTarget]= useState(null);

  const searchTimer = useRef(null);

  const fmtDate = (iso) => iso ? iso.split('T')[0] : '';

  // ── carga datos ──────────────────────────────────────────────────────────────
  const cargar = useCallback(async (overrides = {}) => {
    setLoading(true);
    try {
      const params = {
        busqueda:          busqueda || undefined,
        piso:              filtroPiso || undefined,
        incluirInactivas:  true,
        soloMostrarActuales: filtroSit === 'ACTUAL',
        page,
        pageSize:          PAGE_SIZE,
        orderMode:         'TIENDA',
        ...overrides,
      };
      // Si hay filtro de situacion que no sea ACTUAL, no usar soloMostrarActuales
      // y filtrar client-side (el backend solo tiene flag bool para ACTUAL)
      const data = await padronService.getPaged(params);
      let filas = data.items ?? [];

      // Filtro de situacion client-side para VENCIDO / LIBRE / (todos)
      if (filtroSit && filtroSit !== 'ACTUAL') {
        filas = filas.filter(r => (r.situacion ?? '').toUpperCase() === filtroSit);
      } else if (!filtroSit) {
        // todos: no filtrar
      }

      setItems(filas);
      setTotal(data.totalCount ?? filas.length);
      setTotalPages(data.totalPages ?? 1);
      if (data.pisos?.length) setPisos(data.pisos);
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'Error al cargar los contratos.';
      notify(msg, 'danger');
      logError({ module: 'Contratos', message: msg, error: e });
    } finally {
      setLoading(false);
    }
  }, [busqueda, filtroPiso, filtroSit, page]);

  useEffect(() => { cargar(); }, [cargar]);

  // Carga inquilinos una sola vez
  useEffect(() => {
    inquilinosService.getInquilinos()
      .then(list => setInquilinos((list || []).filter(i => i.activo !== 'N')))
      .catch(() => {});
  }, []);

  // Debounce búsqueda
  const handleBusquedaChange = (e) => {
    const val = e.target.value;
    setBusqueda(val);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setPage(1), 400);
  };

  const handleFiltroPiso = (v) => { setFiltroPiso(v); setPage(1); };
  const handleFiltroSit  = (v) => { setFiltroSit(v);  setPage(1); };

  // ── modal ────────────────────────────────────────────────────────────────────
  const openNuevo = () => {
    setEditRow(null);
    setForm(EMPTY_FORM);
    setFormErr('');
    setShowModal(true);
  };

  const openEdit = (row) => {
    setEditRow(row);
    setForm({
      puesto:        row.puesto        ?? '',
      nombre:        row.nombre        ?? '',
      situacion:     row.situacion     ?? 'ACTUAL',
      inquilinoId:   row.inquilinoId   ?? '',
      pisoTexto:     row.pisoTexto     ?? '',
      metraje:       row.metraje       ?? '',
      pagoMensual:   row.pagoMensual   ?? '',
      moneda:        row.moneda        ?? 'Soles',
      fechaInicio:   fmtDate(row.fechaInicio),
      fechaFin:      fmtDate(row.fechaFin),
      numeroMeses:   row.numeroMeses   ?? '',
      ruc:           row.ruc           ?? '',
      dni:           row.dni           ?? '',
      telefono:      row.telefono      ?? '',
      celular:       row.celular       ?? '',
      representanteLegal: row.representanteLegal ?? '',
      observaciones: row.observaciones ?? '',
    });
    setFormErr('');
    setShowModal(true);
  };

  const addMonths = (dateStr, n) => {
    if (!dateStr || !n) return '';
    const d = new Date(dateStr);
    if (isNaN(d)) return '';
    d.setMonth(d.getMonth() + Number(n));
    return d.toISOString().split('T')[0];
  };

  const diffMonths = (startStr, endStr) => {
    if (!startStr || !endStr) return '';
    const s = new Date(startStr);
    const e = new Date(endStr);
    if (isNaN(s) || isNaN(e) || e <= s) return '';
    const months = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth());
    return months > 0 ? String(months) : '';
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    if (name === 'inquilinoId') {
      const inq = inquilinos.find(i => String(i.id) === String(value));
      setForm(p => ({
        ...p,
        inquilinoId: value,
        // Auto-rellena solo campos vacíos con datos del inquilino seleccionado
        ...(inq ? {
          nombre:             p.nombre             || inq.nombre             || '',
          ruc:                p.ruc                || inq.ruc                || '',
          dni:                p.dni                || inq.dni                || '',
          representanteLegal: p.representanteLegal || inq.representanteLegal || '',
          telefono:           p.telefono           || inq.telefono           || '',
          celular:            p.celular            || inq.celular            || '',
        } : {}),
      }));
    } else if (name === 'numeroMeses') {
      // Cambiar meses → recalcular fechaFin si hay fechaInicio
      setForm(p => {
        const nuevaFin = p.fechaInicio && value ? addMonths(p.fechaInicio, value) : p.fechaFin;
        return { ...p, numeroMeses: value, fechaFin: nuevaFin };
      });
    } else if (name === 'fechaInicio') {
      // Cambiar inicio → recalcular fechaFin si hay meses, o recalcular meses si hay fin
      setForm(p => {
        if (p.numeroMeses && value) {
          return { ...p, fechaInicio: value, fechaFin: addMonths(value, p.numeroMeses) };
        }
        if (p.fechaFin && value) {
          return { ...p, fechaInicio: value, numeroMeses: diffMonths(value, p.fechaFin) };
        }
        return { ...p, fechaInicio: value };
      });
    } else if (name === 'fechaFin') {
      // Cambiar fin → recalcular meses si hay inicio
      setForm(p => {
        const meses = p.fechaInicio && value ? diffMonths(p.fechaInicio, value) : p.numeroMeses;
        return { ...p, fechaFin: value, numeroMeses: meses };
      });
    } else {
      setForm(p => ({ ...p, [name]: value }));
    }
  };

  const handleSave = async () => {
    if (!form.puesto.trim()) { setFormErr('El código de tienda es obligatorio.'); return; }
    if (!form.nombre.trim()) { setFormErr('El nombre es obligatorio.'); return; }

    setSaving(true);
    setFormErr('');
    try {
      const payload = {
        puesto:        form.puesto.trim().toUpperCase(),
        nombre:        form.nombre.trim().toUpperCase(),
        situacion:     form.situacion || null,
        inquilinoId:   form.inquilinoId ? Number(form.inquilinoId) : null,
        pisoTexto:     form.pisoTexto   || null,
        metraje:       form.metraje     ? parseFloat(form.metraje) : null,
        pagoMensual:   form.pagoMensual ? parseFloat(form.pagoMensual) : null,
        moneda:        form.moneda      || null,
        fechaInicio:   form.fechaInicio || null,
        fechaFin:      form.fechaFin    || null,
        numeroMeses:   form.numeroMeses ? parseFloat(form.numeroMeses) : null,
        ruc:           form.ruc         || null,
        dni:           form.dni         || null,
        telefono:      form.telefono    || null,
        celular:       form.celular     || null,
        representanteLegal: form.representanteLegal || null,
        observaciones: form.observaciones || null,
      };

      if (editRow) {
        await padronService.update(editRow.id, payload);
        notify('Contrato actualizado correctamente.', 'success');
      } else {
        await padronService.create(payload);
        notify('Contrato creado correctamente.', 'success');
      }
      setShowModal(false);
      cargar();
    } catch (err) {
      setFormErr(err?.response?.data?.message ?? err?.message ?? 'Error al guardar.');
    } finally {
      setSaving(false);
    }
  };

  // ── eliminar ─────────────────────────────────────────────────────────────────
  const openDel = (row) => { setDelTarget(row); setShowDel(true); };

  const handleDelConfirm = async () => {
    if (!delTarget) return;
    try {
      await padronService.delete(delTarget.id);
      notify('Contrato eliminado.', 'success');
      setShowDel(false);
      setDelTarget(null);
      cargar();
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'No se pudo eliminar el contrato.';
      notify(msg, 'danger');
      logError({ module: 'Contratos', message: msg, error: e });
      setShowDel(false);
    }
  };

  // ── KPIs (sobre los items cargados en la página actual, aproximados) ─────────
  const kpi = {
    total:    total,
    actuales: items.filter(r => (r.situacion ?? '').toUpperCase() === 'ACTUAL').length,
    libres:   items.filter(r => (r.situacion ?? '').toUpperCase() === 'LIBRE').length,
    vencidos: items.filter(r => (r.situacion ?? '').toUpperCase() === 'VENCIDO').length,
  };

  return {
    // datos
    items, pisos, inquilinos, total, totalPages,
    // filtros
    busqueda, filtroPiso, filtroSit, page, setPage,
    handleBusquedaChange, handleFiltroPiso, handleFiltroSit,
    // estado UI
    loading, saving,
    showModal, setShowModal, editRow, form, formErr,
    showDel,  setShowDel,  delTarget,
    // handlers
    openNuevo, openEdit, handleFormChange, handleSave,
    openDel, handleDelConfirm,
    // kpis
    kpi,
  };
}
