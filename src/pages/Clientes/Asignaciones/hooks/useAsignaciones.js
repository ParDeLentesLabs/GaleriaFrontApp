import { useState, useEffect, useCallback, useRef, useContext } from 'react';
import { esFichaCambiada, mensajeFichaCambiada } from '../../../../utils/fichaCambiada';
import padronService from '../../../../api/services/padronService';
import inquilinosService from '../../../../api/services/inquilinosService';
import { claveInquilino, nombreAlElegirInquilino, nombreDelContrato } from '../utils/inquilinos';
import { localesService, mantenimientoService, pisosEdificioService } from '../../../../api/services';
import { AuthContext } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import { logError } from '../../../../utils/errorLog';
import { sumarMeses, toLocalISODate } from '../../../../utils/formatters';
import { mesesEntre } from '../../../../utils/plazoContrato';
import { LARGO_DOCUMENTO } from '../../../../utils/validators';
import { exportXlsx } from '../../../../utils/exportXlsx';

const PAGE_SIZE = 20;

const today = () => toLocalISODate();

const EMPTY_FORM = {
  puesto:             '',
  tiendaId:           '',
  nombre:             '',
  situacion:          'ACTUAL',
  inquilinoId:        '',
  pisoId:             '',
  pisoTexto:          '',
  metraje:            '',
  pagoMensual:        '',
  moneda:             'Soles',
  fechaInicio:        today(),
  fechaFin:           '',
  numeroMeses:        '',
  ruc:                '',
  dni:                '',
  telefono:           '',
  celular:            '',
  fax:                '',
  direccion:          '',
  representanteLegal: '',
  observaciones:      '',
  partidaElectronica: '',
  carnetExtra:        '',
  upe:                '',
  tiendaLibre:        '',
  activo:             '',
};

// Un solo cálculo de plazos en Contratos y Ver Padrón, como el servidor: 01/01–31/12 son 12 meses (antes 11) y
// 31/01 + 1 mes es 28/02 (con setMonth daba 03/03) (B-28).
const calcMeses = (inicio, fin) => mesesEntre(inicio, fin);

const addMonths = (dateStr, months) => {
  if (!dateStr || !months || Number(months) <= 0) return '';
  return sumarMeses(dateStr, Number(months));
};

const sanitizeField = (name, value) => {
  const raw = String(value ?? '');
  if (name === 'dni')   return raw.replace(/\D/g, '').slice(0, LARGO_DOCUMENTO);
  if (name === 'ruc')   return raw.replace(/\D/g, '').slice(0, 11);
  if (name === 'telefono' || name === 'celular' || name === 'fax') return raw.replace(/\D/g, '').slice(0, 15);
  if (name === 'numeroMeses') return raw.replace(/\D/g, '').slice(0, 3);
  if (name === 'metraje') {
    const n = raw.replace(/,/g, '.').replace(/[^\d.]/g, '');
    const [i, ...r] = n.split('.');
    return r.length ? `${i}.${r.join('')}` : i;
  }
  return raw;
};

export function useAsignaciones() {
  const { notify } = useToast();
  const authCtx = useContext(AuthContext);
  const selectedGaleria = authCtx?.selectedGaleria
    ?? (() => { try { return JSON.parse(localStorage.getItem('selectedGaleria')); } catch { return null; } })();

  // --- datos principales ---
  const [items,      setItems]      = useState([]);
  const [pisos,      setPisos]      = useState([]);
  const [inquilinos, setInquilinos] = useState([]);
  const [total,      setTotal]      = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // --- filtros de lista ---
  const [busqueda,   setBusqueda]   = useState('');
  const [filtroPiso, setFiltroPiso] = useState('');
  const [filtroSit,  setFiltroSit]  = useState('ACTUAL');
  const [page,       setPage]       = useState(1);

  // --- estado UI lista ---
  const [loading, setLoading] = useState(false);
  const [saving,  setSaving]  = useState(false);

  // --- modal descarga contrato (post-creación) ---
  const [contratoNuevo,   setContratoNuevo]   = useState(null);
  const [showDescarga,    setShowDescarga]    = useState(false);
  const [descargaPadronId, setDescargaPadronId] = useState(null);
  const [descargaNombre,   setDescargaNombre]   = useState('');

  // --- modal ---
  const [showModal, setShowModal] = useState(false);
  const [editRow,   setEditRow]   = useState(null);
  const [form,      setForm]      = useState(EMPTY_FORM);
  const [formErr,   setFormErr]   = useState('');
  const [showDel,   setShowDel]   = useState(false);
  const [delTarget, setDelTarget] = useState(null);

  // --- catálogo de tiendas para el modal ---
  const [tiendas,         setTiendas]         = useState([]);
  const [tiendaFilter,    setTiendaFilter]    = useState('');
  const [filteredTiendas, setFilteredTiendas] = useState([]);
  const [pisosOptions,    setPisosOptions]    = useState([]);
  const [isInquilinoReadOnly, setIsInquilinoReadOnly] = useState(false);
  const [searchingPadron,     setSearchingPadron]     = useState(false);
  const [tiendaOcupada,       setTiendaOcupada]       = useState(null);
  // Alta en una tienda con contrato vigente: el usuario confirma que es el contrato siguiente.
  const [confirmaSiguiente,   setConfirmaSiguiente]   = useState(false);

  const searchTimer = useRef(null);
  // La tienda cuya consulta de contrato vigente vale: si se cambia de tienda antes de que llegue la respuesta, la de
  // la anterior se descarta (si no, quedaban su aviso de «tienda ocupada» y su fecha, B-29).
  const tiendaConsultada = useRef(null);
  const fmtDate = (iso) => iso ? iso.split('T')[0] : '';

  // ── carga catálogos al abrir modal ───────────────────────────────────────────
  useEffect(() => {
    if (!showModal) return;
    localesService.getLocales()
      .then(data => setTiendas(data || []))
      .catch(() => setTiendas([]));
    inquilinosService.getInquilinos()
      .then(list => setInquilinos((list || []).filter(i => i.activo !== 'N')))
      .catch(() => {});
    if (!selectedGaleria?.id) { setPisosOptions([]); return; }
    pisosEdificioService.getPisosByGaleria(selectedGaleria.id)
      .then(data => {
        const opts = (data || [])
          .filter(p => p?.activo !== false)
          .sort((a, b) => Number(a?.numero ?? 0) - Number(b?.numero ?? 0))
          .map(p => ({ value: String(p.id), label: p.nombre || String(p.numero) }));
        setPisosOptions(opts);
      })
      .catch(() => setPisosOptions([]));
  }, [showModal, selectedGaleria?.id]);

  // ── filtro dinámico de tiendas ───────────────────────────────────────────────
  useEffect(() => {
    const q = tiendaFilter.trim().toLowerCase();
    setFilteredTiendas(
      tiendas.filter(t => !q || [t.codigo, t.nombre, t.ruc, t.dni, t.pisoTexto]
        .some(v => String(v || '').toLowerCase().includes(q)))
    );
  }, [tiendas, tiendaFilter]);

  // ── carga datos de lista ─────────────────────────────────────────────────────
  const [conteosSituacion, setConteosSituacion] = useState({});

  const cargar = useCallback(async (overrides = {}) => {
    setLoading(true);
    try {
      const params = {
        busqueda:         busqueda || undefined,
        piso:             filtroPiso || undefined,
        incluirInactivas: true,
        situacion:        filtroSit || undefined,
        page,
        pageSize:         PAGE_SIZE,
        orderMode:        'TIENDA',
        ...overrides,
      };
      const data = await padronService.getPaged(params);
      setItems(data.items ?? []);
      setTotal(data.totalCount ?? 0);
      setTotalPages(data.totalPages ?? 1);
      if (data.pisos?.length) setPisos(data.pisos);
      setConteosSituacion(data.conteosSituacion ?? {});
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'Error al cargar los contratos.';
      notify(msg, 'danger');
      logError({ module: 'Contratos', message: msg, error: e });
    } finally {
      setLoading(false);
    }
  }, [busqueda, filtroPiso, filtroSit, page]);

  useEffect(() => { cargar(); }, [cargar]);

  // P-13: los contratos que se ven (todas las páginas, con los filtros) en Excel.
  const [exportando, setExportando] = useState(false);
  const exportarExcel = useCallback(async () => {
    setExportando(true);
    try {
      const todos = [];
      for (let p = 1; p <= 50; p += 1) {
        const data = await padronService.getPaged({
          busqueda: busqueda || undefined, piso: filtroPiso || undefined, incluirInactivas: true,
          situacion: filtroSit || undefined, page: p, pageSize: 200, orderMode: 'TIENDA',
        });
        todos.push(...(data.items ?? []));
        if (p >= (data.totalPages ?? 1) || !(data.items ?? []).length) break;
      }
      const fecha = (v) => (v ? String(v).slice(0, 10).split('-').reverse().join('/') : '');
      exportXlsx([
        { label: 'Tienda', value: (r) => r.puesto || '' },
        { label: 'Reg.', value: (r) => r.reg ?? '' },
        { label: 'Piso', value: (r) => r.pisoTexto || '' },
        { label: 'Inquilino', value: (r) => r.nombre || '' },
        { label: 'RUC', value: (r) => r.ruc || '' },
        { label: 'DNI', value: (r) => r.dni || '' },
        { label: 'Metraje m²', value: (r) => Number(r.metraje) || 0 },
        { label: 'Moneda', value: (r) => r.moneda || '' },
        { label: 'Pago mensual', value: (r) => Number(r.pagoMensual) || 0 },
        { label: 'Meses', value: (r) => r.numeroMeses ?? '' },
        { label: 'Inicio', value: (r) => fecha(r.fechaInicio) },
        { label: 'Fin', value: (r) => fecha(r.fechaFin) },
        { label: 'Situación', value: (r) => r.situacion || '' },
      ], todos, 'CONTRATOS.xlsx', { title: 'Contratos', textColumns: [0, 4, 5] });
    } catch (e) {
      notify(e?.response?.data?.message ?? e?.message ?? 'No se pudo armar el Excel.', 'danger');
    } finally {
      setExportando(false);
    }
  }, [busqueda, filtroPiso, filtroSit, notify]);

  // debounce búsqueda
  const handleBusquedaChange = (e) => {
    setBusqueda(e.target.value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setPage(1), 400);
  };

  const handleFiltroPiso = (v) => { setFiltroPiso(v); setPage(1); };
  const handleFiltroSit  = (v) => { setFiltroSit(v);  setPage(1); };

  // ── modal: abrir / cerrar ────────────────────────────────────────────────────
  const openNuevo = () => {
    tiendaConsultada.current = null;
    setEditRow(null);
    setForm({ ...EMPTY_FORM, fechaInicio: today() });
    setFormErr('');
    setTiendaFilter('');
    setIsInquilinoReadOnly(false);
    setTiendaOcupada(null);
    setConfirmaSiguiente(false);
    setShowModal(true);
  };

  const openEdit = (row) => {
    tiendaConsultada.current = null;
    setEditRow(row);
    setForm({
      puesto:             row.puesto             ?? '',
      tiendaId:           row.tiendaId           ? String(row.tiendaId) : '',
      nombre:             row.nombre             ?? '',
      situacion:          row.situacion          ?? 'ACTUAL',
      inquilinoId:        row.inquilinoId        ?? '',
      pisoId:             row.pisoId             ? String(row.pisoId) : '',
      pisoTexto:          row.pisoTexto          ?? '',
      metraje:            row.metraje            ?? '',
      pagoMensual:        row.pagoMensual        ?? '',
      moneda:             row.moneda             ?? 'Soles',
      fechaInicio:        fmtDate(row.fechaInicio),
      fechaFin:           fmtDate(row.fechaFin),
      numeroMeses:        row.numeroMeses        ?? '',
      ruc:                row.ruc                ?? '',
      dni:                row.dni                ?? '',
      telefono:           row.telefono           ?? '',
      celular:            row.celular            ?? '',
      fax:                row.fax                ?? '',
      direccion:          row.direccion          ?? '',
      representanteLegal: row.representanteLegal ?? '',
      observaciones:      row.observaciones      ?? '',
      partidaElectronica: row.partidaElectronica ?? row.numeroPartida ?? '',
      carnetExtra:        row.carnetExtra        ?? row.numeroCarnet ?? '',
      upe:                row.upe                ?? '',
      tiendaLibre:        row.tiendaLibre        ?? '',
      activo:             typeof row.activo === 'boolean' ? (row.activo ? 'S' : 'N') : (row.activo ?? ''),
    });
    setFormErr('');
    setTiendaFilter('');
    setIsInquilinoReadOnly(false);
    setTiendaOcupada(null);
    setConfirmaSiguiente(false);
    setShowModal(true);
  };

  // ── handlers del formulario ──────────────────────────────────────────────────
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    const sanitized = sanitizeField(name, value);

    if (name === 'inquilinoId') {
      const inq = inquilinos.find(i => claveInquilino(i) === sanitized);
      setIsInquilinoReadOnly(Boolean(inq));
      // Los datos de identidad siguen al inquilino elegido, no se rellenan solo si
      // estaban vacíos: al cambiar de persona quedaban pegados el DNI, el teléfono y
      // la dirección de la anterior, y el contrato salía con el documento de otro.
      // El nombre del contrato es la razón social de quien alquila: sigue al inquilino elegido y se va con él. El nombre del
      // local es otro dato (opcional, de la tienda) y no se mezcla aquí.
      const datosDeIdentidad = (fuente) => ({
        ruc:                fuente?.ruc                ?? '',
        dni:                fuente?.dni                ?? '',
        representanteLegal: fuente?.representanteLegal ?? '',
        telefono:           fuente?.telefono           ?? '',
        celular:            fuente?.celular            ?? '',
        fax:                fuente?.fax                ?? '',
        direccion:          fuente?.direccion          ?? '',
        carnetExtra:        fuente?.ce                 ?? '',   // Ce = carnet en InquilinoDto
      });

      setForm(p => ({
        ...p,
        // Se guarda la clave de la lista, no el id: los inquilinos que solo existen en
        // Padron comparten id 0 y con el id el selector no sabía a cuál de ellos
        // mostrar como elegido. Al grabar, esa clave se convierte en id o en null.
        inquilinoId:        sanitized,
        nombre:             nombreAlElegirInquilino(p, inq, inquilinos),
        // Al quitar el inquilino los datos se van con él: si no, el siguiente contrato
        // se grababa con el documento del anterior.
        ...datosDeIdentidad(inq),
      }));
      return;
    }

    // Lógica bidireccional: meses ↔ fechas
    if (name === 'fechaInicio') {
      setForm(p => {
        if (p.fechaFin) {
          // Si ya hay fecha fin → recalcular meses
          const m = calcMeses(sanitized, p.fechaFin);
          return { ...p, fechaInicio: sanitized, ...(m ? { numeroMeses: m } : {}) };
        } else if (p.numeroMeses) {
          // Si hay meses pero no fecha fin → calcular fecha fin
          const fin = addMonths(sanitized, p.numeroMeses);
          return { ...p, fechaInicio: sanitized, ...(fin ? { fechaFin: fin } : {}) };
        }
        return { ...p, fechaInicio: sanitized };
      });
      return;
    }

    if (name === 'fechaFin') {
      setForm(p => {
        const m = calcMeses(p.fechaInicio, sanitized);
        return { ...p, fechaFin: sanitized, ...(m ? { numeroMeses: m } : {}) };
      });
      return;
    }

    if (name === 'numeroMeses') {
      setForm(p => {
        const fin = addMonths(p.fechaInicio, sanitized);
        return { ...p, numeroMeses: sanitized, ...(fin ? { fechaFin: fin } : {}) };
      });
      return;
    }

    setForm(p => ({ ...p, [name]: sanitized }));
  };

  // Selección de tienda desde catálogo — autocompleta todos los campos
  const handleTiendaSelect = (e) => {
    const id = e.target.value;
    const t = tiendas.find(x => String(x.tiendaId) === id);
    tiendaConsultada.current = t ? id : null;
    setConfirmaSiguiente(false);
    if (!t) {
      setForm(p => ({ ...p, tiendaId: '', puesto: '' }));
      setIsInquilinoReadOnly(false);
      setTiendaOcupada(null);
      return;
    }

    // Tienda ocupada: tiene un contrato ACTUAL (o uno firmado A FUTURO) y no está marcada como libre.
    // El nombre del local (tienda) no determina si hay contrato — solo situacion y tiendaLibre
    const sitTienda = (t.situacion ?? '').toUpperCase();
    const estaOcupada = (sitTienda === 'ACTUAL' || sitTienda === 'FUTURO')
      && t.tiendaLibre !== 'S';
    setTiendaOcupada(estaOcupada ? { nombre: t.nombre, situacion: t.situacion } : null);

    // El contrato nuevo de una tienda ocupada es el siguiente: empieza el primer día libre del vigente (o del último
    // firmado a futuro), el día siguiente a su última cuota: con fin «último día» (31/12) es el 01/01. Se trae ese
    // contrato para proponer la fecha y avisar hasta cuándo va.
    if (estaOcupada && t.codigo) {
      padronService.vigenteDeTienda(t.codigo)
        .then((c) => {
          if (!c || tiendaConsultada.current !== id) return;
          const fin = c.fechaFin ? fmtDate(c.fechaFin) : '';
          const libre = c.inicioSiguiente ? fmtDate(c.inicioSiguiente) : fin;
          setTiendaOcupada({ nombre: c.nombre || t.nombre, situacion: c.situacion, reg: c.reg, fechaFin: fin, inicioSiguiente: libre });
          if (libre) {
            setForm(p => (p.tiendaId === id
              ? { ...p, fechaInicio: libre, fechaFin: p.numeroMeses ? addMonths(libre, p.numeroMeses) : p.fechaFin }
              : p));
          }
        })
        // Sin esta consulta no se sabe desde cuándo puede empezar el contrato nuevo: se avisa en vez de callar (M-12).
        .catch(() => {
          if (tiendaConsultada.current === id) setTiendaOcupada(p => (p ? { ...p, errorConsulta: true } : p));
        });
    }

    // El contrato nuevo empieza hoy: no se copian las fechas ni los meses de la tienda.
    // Un contrato ocupa la tienda: «N», aunque en el catálogo figure libre (B-65; antes se copiaba «S» y el contrato
    // quedaba fuera de impuestos, luz, mantenimiento y ocupación).
    const tiendaLibreVal = 'N';

    setForm(p => ({
      ...p,
      tiendaId:           id,
      puesto:             t.codigo          || p.puesto,
      // El nombre del local no es la razón social de quien alquila: no se copia al contrato.
      ruc:                t.ruc             || p.ruc,
      dni:                t.dni             || p.dni,
      pisoId:             t.pisoId          ? String(t.pisoId) : p.pisoId,
      pisoTexto:          t.pisoTexto       || p.pisoTexto,
      metraje:            t.metraje != null ? String(t.metraje) : p.metraje,
      pagoMensual:        t.pagoMensual != null && Number(t.pagoMensual) > 0 ? String(t.pagoMensual) : p.pagoMensual,
      upe:                t.upe             || p.upe,
      moneda:             t.moneda
                          ? (t.moneda.toUpperCase().includes('DOLAR') ? 'Dólares' : 'Soles')
                          : p.moneda,
      telefono:           estaOcupada ? p.telefono   : (t.telefono   || p.telefono),
      celular:            estaOcupada ? p.celular    : (t.celular    || p.celular),
      fax:                p.fax,  // fax no existe en LocalComercial — viene del inquilino
      direccion:          estaOcupada ? p.direccion  : (t.direccion  || p.direccion),
      representanteLegal: estaOcupada ? p.representanteLegal : (t.representanteLegal || p.representanteLegal),
      partidaElectronica: t.partidaElectronica || p.partidaElectronica, // campo correcto en LocalComercialDto
      carnetExtra:        p.carnetExtra,  // carnet es del inquilino, no de la tienda
      situacion:          'ACTUAL',
      tiendaLibre:        tiendaLibreVal,
      activo:             t.activo != null  ? String(t.activo) : p.activo,
      fechaInicio:        today(),
      fechaFin:           '',
      numeroMeses:        '',
    }));
  };

  // Buscar por RUC o DNI en el padrón
  const handleBuscarPadron = async (mode) => {
    const val = mode === 'RUC' ? form.ruc : form.dni;
    if (!val?.trim()) { setFormErr(`Ingrese el ${mode} antes de buscar.`); return; }
    setSearchingPadron(true);
    setFormErr('');
    try {
      const data = await mantenimientoService.getPadron();
      const key   = mode === 'RUC' ? 'ruc' : 'dni';
      const match = (data || []).find(r => String(r[key] ?? '').trim().toUpperCase() === val.trim().toUpperCase());
      if (match) {
        setForm(p => ({
          ...p,
          tiendaId:           match.tiendaId ? String(match.tiendaId) : p.tiendaId,
          puesto:             match.puesto    || p.puesto,
          nombre:             match.nombre    || p.nombre,
          ruc:                match.ruc       || p.ruc,
          dni:                match.dni       || p.dni,
          telefono:           match.telefono  || p.telefono,
          celular:            match.celular   || p.celular,
          fax:                match.fax       || p.fax,
          direccion:          match.direccion || p.direccion,
          representanteLegal: match.representanteLegal || p.representanteLegal,
          partidaElectronica: match.numeroPartida || p.partidaElectronica,
          carnetExtra:        match.numeroCarnet  || p.carnetExtra,
        }));
        setIsInquilinoReadOnly(Boolean(match.nombre));
      } else {
        setFormErr(`${mode} no encontrado en el padrón.`);
      }
    } catch {
      setFormErr('Error al buscar en el padrón.');
    } finally {
      setSearchingPadron(false);
    }
  };

  const handlePisoChange = (e) => {
    const val = e.target.value;
    const opt = pisosOptions.find(p => p.value === val);
    setForm(p => ({ ...p, pisoId: val, pisoTexto: opt?.label || p.pisoTexto }));
  };

  // ── guardar ──────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!form.puesto.trim()) { setFormErr('El número de tienda es obligatorio.'); return; }
    // El nombre del contrato es el de quien alquila: sale del inquilino elegido o se escribe; el nombre del local no cuenta.
    const { nombre: nombreContrato, inquilino: inquilinoElegido, error: errorNombre } = nombreDelContrato(form, inquilinos);
    if (errorNombre) { setFormErr(errorNombre); return; }
    if (form.fechaInicio && form.fechaFin && new Date(form.fechaInicio) > new Date(form.fechaFin)) {
      setFormErr('La fecha inicio no puede ser mayor que la fecha fin.'); return;
    }
    if (!editRow && tiendaOcupada) {
      const finVigente = tiendaOcupada.fechaFin;
      const desde = tiendaOcupada.inicioSiguiente || finVigente;
      if (!form.fechaInicio) { setFormErr('Indique desde qué fecha empieza el contrato nuevo.'); return; }
      if (desde && form.fechaInicio < desde) {
        const corta = (f) => f.split('-').reverse().join('/');
        setFormErr(`La tienda tiene contrato vigente hasta el ${corta(finVigente || desde)}: el contrato nuevo tiene que empezar el ${corta(desde)} o después. Para sumar meses al vigente use «Ampliar o renovar» en la lista.`);
        return;
      }
      if (!confirmaSiguiente) {
        setFormErr('Marque la confirmación: la tienda ya tiene contrato y este es un contrato nuevo, aparte del vigente.');
        return;
      }
    }

    setSaving(true);
    setFormErr('');
    try {
      const payload = {
        puesto:             form.puesto.trim().toUpperCase(),
        nombre:             nombreContrato,
        situacion:          form.situacion          || null,
        tiendaId:           form.tiendaId           ? Number(form.tiendaId) : null,
        inquilinoId:        Number(form.inquilinoId) > 0 ? Number(form.inquilinoId) : null,
        pisoId:             form.pisoId             ? Number(form.pisoId) : null,
        pisoTexto:          form.pisoTexto          || null,
        metraje:            form.metraje            ? parseFloat(form.metraje) : null,
        pagoMensual:        form.pagoMensual        ? parseFloat(form.pagoMensual) : null,
        moneda:             form.moneda             || null,
        fechaInicio:        form.fechaInicio        || null,
        fechaFin:           form.fechaFin           || null,
        numeroMeses:        form.numeroMeses        ? Number(form.numeroMeses) : null,
        ruc:                form.ruc                || null,
        dni:                form.dni                || null,
        telefono:           form.telefono           || null,
        celular:            form.celular            || null,
        fax:                form.fax                || null,
        direccion:          form.direccion          || null,
        representanteLegal: form.representanteLegal || null,
        observaciones:      form.observaciones      || null,
        // Con los nombres del DTO de la API (NumeroPartida, NumeroCarnet, Libre): con los de la pantalla
        // se perdían y quedaban en NULL (B-03).
        numeroPartida:      form.partidaElectronica || null,
        numeroCarnet:       form.carnetExtra        || null,
        upe:                form.upe                || null,
        libre:              form.tiendaLibre        || null,
        activo:             form.activo             || null,
      };

      if (editRow) {
        // S-32: con la versión que trajo la fila; si otra persona guardó antes, la API no pisa nada (409).
        await padronService.update(editRow.id, { ...payload, version: editRow.version ?? null });
        notify('Contrato actualizado correctamente.', 'success');
        setShowModal(false);
      } else {
        const resp = await padronService.create(payload);
        // Algunos backends devuelven { id, padronId } u object con el ID
        const newId = resp?.data?.id ?? resp?.data?.padronId ?? resp?.id ?? resp?.padronId ?? null;
        setShowModal(false);
        // Contrato siguiente de una tienda ocupada: queda a futuro o reemplaza al vigente; la API dice cuál.
        if (resp?.situacion === 'FUTURO' || resp?.anteriorCerrado) {
          notify(resp.message, 'info');
        }
        if (newId) {
          // El alta no genera la deuda: se pregunta aqui mismo, porque sin cuotas
          // el inquilino no aparece en Cobranzas y eso recien se nota al ir a cobrarle.
          setContratoNuevo({
            padronId:    newId,
            puesto:      payload.puesto,
            nombre:      inquilinoElegido?.nombre || payload.nombre,
            pagoMensual: payload.pagoMensual,
            moneda:      payload.moneda,
            numeroMeses: payload.numeroMeses,
            fechaInicio: payload.fechaInicio,
            fechaFin:    payload.fechaFin,
          });
          setDescargaPadronId(newId);
          setDescargaNombre(inquilinoElegido?.nombre || payload.nombre);
        } else {
          notify('Contrato creado correctamente.', 'success');
        }
      }
      cargar();
    } catch (err) {
      if (esFichaCambiada(err)) {
        setShowModal(false);
        notify(mensajeFichaCambiada(err), 'warning');
        cargar();
        return;
      }
      setFormErr(err?.response?.data?.message ?? err?.message ?? 'Error al guardar.');
    } finally {
      setSaving(false);
    }
  };

  // ── eliminar ─────────────────────────────────────────────────────────────────
  const openDel = (row) => { setDelTarget(row); setShowDel(true); };

  // La anulación la hace ModalAnularContrato (muestra qué pasará y pide el motivo); aquí solo se refresca la lista.
  const handleAnulado = (respuesta) => {
    notify(respuesta?.message || 'Contrato anulado.', 'success');
    setShowDel(false);
    setDelTarget(null);
    cargar();
  };

  // ── KPIs — from backend conteosSituacion (global, not page-limited) ──────────
  const kpi = {
    total:    Object.values(conteosSituacion).reduce((s, v) => s + v, 0),
    actuales: conteosSituacion['ACTUAL']  ?? 0,
    libres:   conteosSituacion['LIBRE']   ?? 0,
    vencidos: conteosSituacion['VENCIDO'] ?? 0,
    futuros:  conteosSituacion['FUTURO']  ?? 0,
    sinSituacion: conteosSituacion[''] ?? 0,
  };

  return {
    // datos
    items, pisos, inquilinos, total, totalPages,
    // modal descarga
    contratoNuevo, setContratoNuevo,
    showDescarga, setShowDescarga, descargaPadronId, setDescargaPadronId, descargaNombre, setDescargaNombre,
    // filtros lista
    busqueda, filtroPiso, filtroSit, page, setPage,
    handleBusquedaChange, handleFiltroPiso, handleFiltroSit,
    // estado UI
    loading, saving,
    showModal, setShowModal, editRow, form, formErr,
    showDel,  setShowDel,  delTarget,
    // catálogos modal
    tiendaFilter, setTiendaFilter, filteredTiendas,
    pisosOptions, isInquilinoReadOnly, searchingPadron, tiendaOcupada,
    confirmaSiguiente, setConfirmaSiguiente,
    // handlers modal
    openNuevo, openEdit, handleFormChange, handleSave,
    handleTiendaSelect, handleBuscarPadron, handlePisoChange,
    openDel, handleAnulado,
    // kpis
    kpi, conteosSituacion,
    // recarga (tras renovar)
    cargar,
    exportarExcel, exportando,
  };
}
