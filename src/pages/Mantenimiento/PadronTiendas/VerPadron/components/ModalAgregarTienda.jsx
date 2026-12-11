import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AuthContext } from '../../../../../context/AuthContext';
import { inquilinosService, localesService, mantenimientoService, pisosEdificioService } from '../../../../../api/services';
import padronService from '../../../../../api/services/padronService';
import { sumarMeses, toLocalISODate } from '../../../../../utils/formatters';
import { mesesEntre } from '../../../../../utils/plazoContrato';
import { claveInquilino } from '../../../../Clientes/Asignaciones/utils/inquilinos';
import { isValidDNI, LARGO_DOCUMENTO } from '../../../../../utils/validators';

const todayStr = () => toLocalISODate();

const toDateInput = (value) => {
  if (!value) return '';
  const text = String(value).trim();
  const m = text.match(/^(\d{4}-\d{2}-\d{2})/);
  if (m) return m[1];
  const d = new Date(text);
  return isNaN(d) ? '' : d.toISOString().slice(0, 10);
};

// El mismo cálculo que Contratos y el servidor: 01/01–31/12 son 12 meses, sin corrimientos por zona horaria (B-28).
const calcMeses = (inicio, fin) => mesesEntre(inicio, fin);

// Como AddMonths del servidor: 31/01 + 1 mes es 28/02 (con setMonth daba 03/03, y en UTC podía correrse un día).
const addMonths = (dateStr, months) => {
  if (!dateStr || !months || Number(months) <= 0) return '';
  return sumarMeses(dateStr, Number(months));
};

const fechaCorta = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
};

const sanitize = (name, value) => {
  const raw = String(value ?? '');
  if (name === 'dni')    return raw.replace(/\D/g, '').slice(0, LARGO_DOCUMENTO);
  if (name === 'ruc')    return raw.replace(/\D/g, '').slice(0, 11);
  if (name === 'telefono' || name === 'celular' || name === 'fax') return raw.replace(/\D/g, '').slice(0, 15);
  if (name === 'nOrden') return raw.replace(/\D/g, '').slice(0, 4);
  if (name === 'meses')  return raw.replace(/\D/g, '').slice(0, 3);
  if (name === 'metraje') {
    const n = raw.replace(/,/g, '.').replace(/[^\d.]/g, '');
    const [i, ...r] = n.split('.');
    return r.length ? `${i}.${r.join('')}` : i;
  }
  return raw;
};

function ModalAgregarTienda({ show, onClose, onSave }) {
  const authContext = useContext(AuthContext);
  let selectedGaleria = authContext?.selectedGaleria;
  if (!selectedGaleria) {
    try { selectedGaleria = JSON.parse(localStorage.getItem('selectedGaleria')); } catch { selectedGaleria = null; }
  }

  const emptyForm = useMemo(() => ({
    ruc: '', inquilino: '', tienda: '', dni: '', nOrden: '',
    fechaInicio: todayStr(), fechaFinal: '', meses: '',
    metraje: '', pagoMensual: '',
    pisoId: '', pisoTexto: '', moneda: '',
    telefono: '', celular: '', fax: '', direccion: '',
    partidaElectronica: '', carnetExtra: '', upe: '',
    representante: '', referencia: '',
    tiendaLibre: '', activo: '', situacion: 'ACTUAL',
    tiendaId: '', inquilinoId: '',
  }), []);

  const [form,               setForm]               = useState(emptyForm);
  const [searching,          setSearching]          = useState(false);
  const [pisosOptions,       setPisosOptions]       = useState([]);
  const [tiendas,            setTiendas]            = useState([]);
  const [inquilinos,         setInquilinos]         = useState([]);
  const [tiendaFilter,       setTiendaFilter]       = useState('');
  const [filteredTiendas,    setFilteredTiendas]    = useState([]);
  const [isInquilinoReadOnly,setIsInquilinoReadOnly]= useState(false);
  const [formError,          setFormError]          = useState('');
  const [tiendaOcupada,      setTiendaOcupada]      = useState(null);
  // Tienda con contrato vigente: el usuario confirma que registra el contrato siguiente.
  const [confirmaSiguiente,  setConfirmaSiguiente]  = useState(false);
  // Tienda cuya consulta de contrato vigente vale: la respuesta tardía de otra tienda se descarta (B-29).
  const tiendaConsultada = useRef(null);

  // Cargar catálogos al abrir
  useEffect(() => {
    if (!show) return;
    setFormError('');
    setForm({ ...emptyForm, fechaInicio: todayStr() });
    setTiendaFilter('');
    setIsInquilinoReadOnly(false);
    setTiendaOcupada(null);
    setConfirmaSiguiente(false);
    tiendaConsultada.current = null;
    localesService.getLocales()
      .then(data => setTiendas(data || []))
      .catch(() => setTiendas([]));
    inquilinosService.getInquilinos()
      .then(data => setInquilinos(data || []))
      .catch(() => setInquilinos([]));
  }, [show, emptyForm]);

  // Pisos
  useEffect(() => {
    if (!show || !selectedGaleria?.id) { setPisosOptions([]); return; }
    pisosEdificioService.getPisosByGaleria(selectedGaleria.id)
      .then(data => {
        const opts = (data || [])
          .filter(p => p?.activo !== false)
          .sort((a, b) => Number(a?.numero ?? 0) - Number(b?.numero ?? 0))
          .map(p => ({ value: String(p.id), label: p.nombre || String(p.numero) }));
        setPisosOptions(opts);
      })
      .catch(() => setPisosOptions([]));
  }, [show, selectedGaleria?.id]);

  // Filtro dinámico tiendas
  useEffect(() => {
    const q = tiendaFilter.trim().toLowerCase();
    setFilteredTiendas(
      tiendas.filter(t => !q || [t.codigo, t.nombre, t.ruc, t.dni, t.pisoTexto]
        .some(v => String(v || '').toLowerCase().includes(q)))
    );
  }, [tiendas, tiendaFilter]);

  // Validar y guardar
  const handleSave = () => {
    if (!String(form.tienda || '').trim()) { setFormError('Debe ingresar la tienda.'); return; }
    if (!String(form.inquilino || '').trim()) { setFormError('Debe ingresar el inquilino.'); return; }
    if (!form.dni.trim()) { setFormError('Debe ingresar el DNI.'); return; }
    if (form.dni && !isValidDNI(form.dni)) { setFormError('El documento debe tener entre 6 y 12 dígitos (DNI o carné de extranjería).'); return; }
    if (form.ruc && !/^\d{11}$/.test(form.ruc.trim())) { setFormError('El RUC debe tener 11 dígitos.'); return; }
    if (form.fechaInicio && form.fechaFinal && new Date(form.fechaInicio) > new Date(form.fechaFinal)) {
      setFormError('La fecha inicio no puede ser mayor que la fecha final.'); return;
    }
    if (tiendaOcupada) {
      const desde = tiendaOcupada.inicioSiguiente || tiendaOcupada.fechaFin;
      if (!form.fechaInicio) { setFormError('Indique desde qué fecha empieza el contrato nuevo.'); return; }
      if (desde && form.fechaInicio < desde) {
        setFormError(`La tienda tiene contrato vigente hasta el ${fechaCorta(tiendaOcupada.fechaFin || desde)}: el contrato nuevo tiene que empezar el ${fechaCorta(desde)} o después. Para sumar meses al vigente use «Ampliar o renovar».`);
        return;
      }
      if (!confirmaSiguiente) {
        setFormError('Marque la confirmación: la tienda ya tiene contrato y este es un contrato nuevo, aparte del vigente.');
        return;
      }
    }
    setFormError('');
    // Los inquilinos que solo están en el padrón no tienen id: se eligen por su clave y se graban sin id (B-32).
    onSave?.({ ...form, inquilinoId: Number(form.inquilinoId) > 0 ? form.inquilinoId : '' });
  };

  // Cambios genéricos con lógica bidireccional de fechas
  const handleChange = (e) => {
    const { name, value } = e.target;
    const san = sanitize(name, value);

    if (name === 'fechaInicio') {
      setForm(p => {
        if (p.fechaFinal) {
          const m = calcMeses(san, p.fechaFinal);
          return { ...p, fechaInicio: san, ...(m ? { meses: m } : {}) };
        } else if (p.meses) {
          const fin = addMonths(san, p.meses);
          return { ...p, fechaInicio: san, ...(fin ? { fechaFinal: fin } : {}) };
        }
        return { ...p, fechaInicio: san };
      });
      return;
    }
    if (name === 'fechaFinal') {
      setForm(p => {
        const m = calcMeses(p.fechaInicio, san);
        return { ...p, fechaFinal: san, ...(m ? { meses: m } : {}) };
      });
      return;
    }
    if (name === 'meses') {
      setForm(p => {
        const fin = addMonths(p.fechaInicio, san);
        return { ...p, meses: san, ...(fin ? { fechaFinal: fin } : {}) };
      });
      return;
    }

    setForm(p => ({ ...p, [name]: san }));
  };

  // Piso select
  const handlePisoChange = (e) => {
    const val = e.target.value;
    const opt = pisosOptions.find(p => p.value === val);
    setForm(p => ({ ...p, pisoId: val, pisoTexto: opt?.label || p.pisoTexto }));
  };

  // Selección de tienda desde catálogo
  const handleTiendaSelect = (e) => {
    const id = e.target.value;
    const t = tiendas.find(x => String(x.tiendaId) === id);
    tiendaConsultada.current = t ? id : null;
    setConfirmaSiguiente(false);
    if (!t) {
      setForm(p => ({ ...p, tiendaId: '', tienda: '' }));
      setIsInquilinoReadOnly(false);
      setTiendaOcupada(null);
      return;
    }

    const nombreNorm  = (t.nombre ?? '').trim().toUpperCase();
    const sitTienda   = (t.situacion ?? '').toUpperCase();
    const estaOcupada = (sitTienda === 'ACTUAL' || sitTienda === 'FUTURO')
      && nombreNorm !== '' && nombreNorm !== 'LIBRE' && t.tiendaLibre !== 'S';
    setTiendaOcupada(estaOcupada ? { nombre: t.nombre, situacion: t.situacion } : null);

    // Contrato siguiente: empieza el primer día libre del vigente (o del último firmado a futuro), el día siguiente a
    // su última cuota: con fin «último día» (31/12) es el 01/01.
    if (estaOcupada && t.codigo) {
      padronService.vigenteDeTienda(t.codigo)
        .then((c) => {
          if (!c || tiendaConsultada.current !== id) return;
          const fin = c.fechaFin ? String(c.fechaFin).slice(0, 10) : '';
          const libre = c.inicioSiguiente ? String(c.inicioSiguiente).slice(0, 10) : fin;
          setTiendaOcupada({ nombre: c.nombre || t.nombre, situacion: c.situacion, reg: c.reg, fechaFin: fin, inicioSiguiente: libre });
          if (libre) {
            setForm(p => (p.tiendaId === id
              ? { ...p, fechaInicio: libre, fechaFinal: p.meses ? addMonths(libre, p.meses) : p.fechaFinal }
              : p));
          }
        })
        // Sin esta consulta no se sabe desde cuándo puede empezar el contrato nuevo: se avisa en vez de callar (M-12).
        .catch(() => {
          if (tiendaConsultada.current === id) setTiendaOcupada(p => (p ? { ...p, errorConsulta: true } : p));
        });
    }

    const pisoId    = t.pisoId ?? t.piso_id ?? null;
    const pisoIdStr = pisoId ? String(pisoId) : null;
    const pisoOpt   = pisoIdStr ? pisosOptions.find(p => p.value === pisoIdStr) : null;
    const pisoTexto = t.pisoTexto || pisoOpt?.label || '';

    setForm(p => ({
      ...p,
      tiendaId:           id,
      tienda:             t.codigo          || p.tienda,
      // El nombre del local no es el inquilino: no se copia (el inquilino se elige o se escribe).
      ruc:                t.ruc             || p.ruc,
      dni:                t.dni             || p.dni,
      metraje:            t.metraje != null ? String(t.metraje) : p.metraje,
      pisoId:             pisoId            ? String(pisoId) : p.pisoId,
      pisoTexto:          pisoTexto         || p.pisoTexto,
      upe:                t.upe             || p.upe,
      nOrden:             t.orden != null   ? String(t.orden) : p.nOrden,
      moneda:             t.moneda          || p.moneda,
      pagoMensual:        t.pagoMensual != null && Number(t.pagoMensual) > 0 ? String(t.pagoMensual) : p.pagoMensual,
      telefono:           estaOcupada ? p.telefono   : (t.telefono   || p.telefono),
      celular:            estaOcupada ? p.celular    : (t.celular    || p.celular),
      fax:                p.fax, // fax no existe en LocalComercialDto — viene del inquilino
      direccion:          estaOcupada ? p.direccion  : (t.direccion  || p.direccion),
      representante:      estaOcupada ? p.representante : (t.representanteLegal || p.representante),
      partidaElectronica: t.partidaElectronica || p.partidaElectronica, // campo correcto en LocalComercialDto
      carnetExtra:        p.carnetExtra, // carnet es del inquilino (Ce), no de la tienda
      referencia:         estaOcupada ? p.referencia : (t.observaciones || p.referencia),
      situacion:          'ACTUAL',
      // Un contrato ocupa la tienda: «N», aunque en el catálogo figure libre (B-65).
      tiendaLibre:        'N',
      activo:             t.activo === false ? 'N' : p.activo,
      fechaInicio:        todayStr(),
      fechaFinal:         '',
      meses:              '',
    }));
  };

  // Inquilino desde select
  const handleInquilinoSelect = (e) => {
    const id  = e.target.value;
    // Por la clave, no por el id: los inquilinos que solo están en el padrón comparten el id 0 (B-32).
    const inq = inquilinos.find(i => claveInquilino(i) === id);
    if (!inq) { setForm(p => ({ ...p, inquilinoId: '' })); setIsInquilinoReadOnly(false); return; }
    setForm(p => ({
      ...p,
      inquilinoId:   id,
      inquilino:     inq.nombre             || p.inquilino,
      dni:           inq.dni                || p.dni,
      ruc:           inq.ruc                || p.ruc,
      representante: inq.representanteLegal || p.representante,
      telefono:      inq.telefono           || p.telefono,
      celular:       inq.celular            || p.celular,
      fax:           inq.fax                || p.fax,
      direccion:     inq.direccion          || p.direccion,
      carnetExtra:   p.carnetExtra          || inq.ce || '', // Ce = carnet en InquilinoDto
    }));
    setIsInquilinoReadOnly(true);
  };

  // Búsqueda por RUC o DNI en padrón
  const handleBuscar = async (mode) => {
    const val = mode === 'RUC' ? form.ruc : form.dni;
    if (!val?.trim()) { setFormError(`Ingrese el ${mode} antes de buscar.`); return; }
    setSearching(true);
    try {
      const data  = await mantenimientoService.getPadron();
      const key   = mode === 'RUC' ? 'ruc' : 'dni';
      const match = (data || []).find(r => String(r[key] ?? '').trim().toUpperCase() === val.trim().toUpperCase());
      if (match) {
        setFormError('');
        setForm(p => ({
          ...p,
          tiendaId:           match.tiendaId ? String(match.tiendaId) : p.tiendaId,
          tienda:             match.puesto    || p.tienda,
          ruc:                match.ruc       || p.ruc,
          dni:                match.dni       || p.dni,
          inquilino:          match.nombre    || p.inquilino,
          partidaElectronica: match.numeroPartida || p.partidaElectronica,
          carnetExtra:        match.numeroCarnet  || p.carnetExtra,
          telefono:           match.telefono  || p.telefono,
          celular:            match.celular   || p.celular,
          fax:                match.fax       || p.fax,
          direccion:          match.direccion || p.direccion,
          representante:      match.representanteLegal || p.representante,
          referencia:         match.observaciones || p.referencia,
        }));
        setIsInquilinoReadOnly(Boolean(match.nombre));
      } else {
        setFormError(`${mode} no encontrado en el padrón.`);
      }
    } catch {
      setFormError('Error al buscar en el padrón.');
    } finally {
      setSearching(false);
    }
  };

  if (!show) return null;

  const desdeCat = !!form.tiendaId;

  return (
    <>
      <style>{`
        .modal-agregar-font { font-size: 0.82rem; }
        .modal-agregar-font .form-control,
        .modal-agregar-font .form-select { font-size: 0.82rem; }
        .modal-agregar-font .form-label  { margin-bottom: 0.2rem; }
      `}</style>
      <div className="modal show d-block modal-agregar-font" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <div className="modal-dialog modal-dialog-centered modal-xl" style={{ maxWidth: '860px' }}>
          <div className="modal-content" style={{ display: 'flex', flexDirection: 'column', maxHeight: '92vh' }}>

            {/* Header */}
            <div className="modal-header bg-primary text-white py-2" style={{ flexShrink: 0 }}>
              <h5 className="modal-title fw-bold" style={{ fontSize: '0.95rem' }}>
                <i className="bi bi-file-earmark-text me-2" />AGREGAR TIENDA AL PADRÓN
              </h5>
              <button type="button" className="btn-close btn-close-white" onClick={onClose} />
            </div>

            {/* Body */}
            <div className="modal-body bg-light" style={{ overflowY: 'auto', flex: 1 }}>

              {formError && (
                <div className="alert alert-danger alert-dismissible py-2 mb-3">
                  <i className="bi bi-exclamation-circle-fill me-1" />{formError}
                  <button type="button" className="btn-close" onClick={() => setFormError('')} />
                </div>
              )}

              {/* Alerta tienda ocupada */}
              {tiendaOcupada && (
                <div className="alert alert-warning py-2 mb-3 d-flex gap-2 align-items-start">
                  <i className="bi bi-exclamation-triangle-fill fs-5 flex-shrink-0 mt-1" />
                  <div>
                    <div>
                      <strong>La tienda ya tiene contrato</strong>
                      {tiendaOcupada.situacion?.toUpperCase() === 'FUTURO' ? ' firmado a futuro' : ' vigente'} con{' '}
                      <strong>{tiendaOcupada.nombre}</strong>
                      {tiendaOcupada.reg ? ` (Reg ${tiendaOcupada.reg})` : ''}
                      {tiendaOcupada.fechaFin ? <> hasta el <strong>{fechaCorta(tiendaOcupada.fechaFin)}</strong></> : ''}.
                    </div>
                    {tiendaOcupada.errorConsulta && (
                      <div className="mt-1 text-danger">
                        No se pudo consultar hasta cuándo va ese contrato: revise la fecha de inicio. Al guardar, el sistema
                        vuelve a comprobar que no se cruce con él.
                      </div>
                    )}
                    <div className="mt-1">
                      Este es un contrato nuevo, aparte de ese: empieza
                      {tiendaOcupada.inicioSiguiente ? <> el <strong>{fechaCorta(tiendaOcupada.inicioSiguiente)}</strong></> : ' el día en que aquel termina'} o
                      después. Si empieza después de hoy queda <strong>A FUTURO</strong> y ese día pasa solo a ACTUAL. Para
                      sumar meses al contrato vigente use <strong>«Ampliar o renovar»</strong>.
                    </div>
                    <div className="form-check mt-2 mb-0">
                      <input className="form-check-input" type="checkbox" id="modal-agregar-tienda-confirma-siguiente"
                        checked={confirmaSiguiente} onChange={(e) => setConfirmaSiguiente(e.target.checked)} />
                      <label className="form-check-label fw-semibold" htmlFor="modal-agregar-tienda-confirma-siguiente">
                        Entendido: registrar un contrato nuevo para esta tienda.
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Sección 1: Tienda e Inquilino ── */}
              <div className="bg-white p-3 rounded mb-3 shadow-sm">
                <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">
                  <i className="bi bi-shop me-2" />TIENDA E INQUILINO
                </h6>
                <div className="row g-2">

                  {/* Catálogo tiendas */}
                  <div className="col-12 col-md-6">
                    <label htmlFor="modal-agregar-tienda-seleccionar-tienda-del-catal" className="form-label fw-semibold small">SELECCIONAR TIENDA DEL CATÁLOGO:</label>
                    <input id="modal-agregar-tienda-seleccionar-tienda-del-catal" type="search" className="form-control form-control-sm mb-1"
                      placeholder="Filtrar por número de tienda, nombre, RUC, DNI o piso..."
                      value={tiendaFilter} onChange={e => setTiendaFilter(e.target.value)} />
                    <select className="form-select form-select-sm" value={form.tiendaId} onChange={handleTiendaSelect}>
                      <option value="">— Seleccionar tienda (autocompleta campos) —</option>
                      {filteredTiendas.map(t => (
                        <option key={t.tiendaId} value={String(t.tiendaId)}>
                          {t.codigo} — {t.nombre || t.codigo}{t.pisoTexto ? ` (${t.pisoTexto})` : ''}
                          {['ACTUAL', 'FUTURO'].includes((t.situacion ?? '').toUpperCase()) && t.nombre?.toUpperCase() !== 'LIBRE' ? ' ●' : ''}
                        </option>
                      ))}
                    </select>
                    <small className="text-muted">Las tiendas con ● tienen contrato activo.</small>
                  </div>

                  {/* Inquilino */}
                  <div className="col-12 col-md-6">
                    <label htmlFor="modal-agregar-tienda-inquilino-fuente-de-datos" className="form-label fw-semibold small">INQUILINO (fuente de datos):</label>
                    <select id="modal-agregar-tienda-inquilino-fuente-de-datos" className="form-select form-select-sm" value={form.inquilinoId} onChange={handleInquilinoSelect}>
                      <option value="">Seleccionar inquilino...</option>
                      {inquilinos.map(inq => (
                        <option key={claveInquilino(inq)} value={claveInquilino(inq)}>
                          {inq.nombre}{inq.dni ? ` — DNI: ${inq.dni}` : ''}{inq.ruc ? ` / RUC: ${inq.ruc}` : ''}
                        </option>
                      ))}
                    </select>
                    <small className="text-muted">Al seleccionar se autocompletan sus datos.</small>
                  </div>

                  {/* RUC */}
                  <div className="col-md-4">
                    <label htmlFor="modal-agregar-tienda-ruc" className="form-label fw-semibold small">RUC:</label>
                    <div className="input-group input-group-sm">
                      <input id="modal-agregar-tienda-ruc" name="ruc" type="text" className="form-control form-control-sm"
                        value={form.ruc} onChange={handleChange} inputMode="numeric" maxLength={11} placeholder="11 dígitos" />
                      <button type="button" className="btn btn-outline-primary btn-sm"
                        onClick={() => handleBuscar('RUC')} disabled={searching}>
                        {searching ? '…' : <i className="bi bi-search" />}
                      </button>
                    </div>
                  </div>

                  {/* DNI */}
                  <div className="col-md-3">
                    <label htmlFor="modal-agregar-tienda-dni" className="form-label fw-semibold small">DNI: <span className="text-danger">*</span></label>
                    <div className="input-group input-group-sm">
                      <input id="modal-agregar-tienda-dni" name="dni" type="text" className="form-control form-control-sm"
                        value={form.dni} onChange={handleChange} inputMode="numeric" maxLength={12} placeholder="DNI o carné (8 a 12)" />
                      <button type="button" className="btn btn-outline-primary btn-sm"
                        onClick={() => handleBuscar('DNI')} disabled={searching}>
                        {searching ? '…' : <i className="bi bi-search" />}
                      </button>
                    </div>
                  </div>

                  {/* Número de tienda */}
                  <div className="col-md-2">
                    <label htmlFor="modal-agregar-tienda-tienda" className="form-label fw-semibold small">TIENDA: <span className="text-danger">*</span></label>
                    <input id="modal-agregar-tienda-tienda" name="tienda" type="text" className="form-control form-control-sm fw-semibold"
                      value={form.tienda} onChange={handleChange}
                      readOnly={desdeCat}
                      style={desdeCat ? { backgroundColor: '#f8f9fa', cursor: 'default' } : {}}
                      placeholder="Ej: 809" />
                  </div>

                  {/* Nombre inquilino */}
                  <div className="col-md-9">
                    <label htmlFor="modal-agregar-tienda-inquilino" className="form-label fw-semibold small">INQUILINO: <span className="text-danger">*</span></label>
                    <input id="modal-agregar-tienda-inquilino" name="inquilino" type="text" className="form-control form-control-sm"
                      value={form.inquilino} onChange={handleChange}
                      readOnly={isInquilinoReadOnly} />
                  </div>
                </div>
              </div>

              {/* ── Sección 2: Fechas y medidas ── */}
              <div className="bg-white p-3 rounded mb-3 shadow-sm">
                <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">
                  <i className="bi bi-calendar-range me-2" />FECHAS Y CONDICIONES DEL CONTRATO
                </h6>
                <div className="row g-2">
                  <div className="col-md-3">
                    <label htmlFor="modal-agregar-tienda-fecha-inicio" className="form-label fw-semibold small">FECHA INICIO:</label>
                    <input id="modal-agregar-tienda-fecha-inicio" name="fechaInicio" type="date" className="form-control form-control-sm"
                      value={form.fechaInicio} onChange={handleChange} />
                  </div>
                  <div className="col-md-3">
                    <label htmlFor="modal-agregar-tienda-fecha-final" className="form-label fw-semibold small">FECHA FINAL:</label>
                    <input id="modal-agregar-tienda-fecha-final" name="fechaFinal" type="date" className="form-control form-control-sm"
                      value={form.fechaFinal} onChange={handleChange} />
                  </div>
                  <div className="col-md-2">
                    <label htmlFor="modal-agregar-tienda-n-meses" className="form-label fw-semibold small">N° MESES:</label>
                    <input id="modal-agregar-tienda-n-meses" name="meses" type="number" className="form-control form-control-sm text-end"
                      value={form.meses} onChange={handleChange} min="1" step="1"
                      title="Al ingresar meses se calcula la fecha final. Al cambiar fechas se recalculan los meses." />
                    <small className="text-muted">Meses ↔ Fechas se sincronizan.</small>
                  </div>
                  <div className="col-md-2">
                    <label htmlFor="modal-agregar-tienda-pago-mensual" className="form-label fw-semibold small">PAGO MENSUAL:</label>
                    <input id="modal-agregar-tienda-pago-mensual" name="pagoMensual" type="number" className="form-control form-control-sm text-end"
                      value={form.pagoMensual} onChange={handleChange} min="0" step="0.01" placeholder="Monto" />
                  </div>
                  <div className="col-md-2">
                    <label htmlFor="modal-agregar-tienda-moneda" className="form-label fw-semibold small">MONEDA:</label>
                    <select id="modal-agregar-tienda-moneda" name="moneda" className="form-select form-select-sm" value={form.moneda} onChange={handleChange}>
                      <option value="">Seleccionar...</option>
                      <option value="SOLES">SOLES</option>
                      <option value="DOLARES">DOLARES</option>
                    </select>
                  </div>

                  {/* Metraje readonly */}
                  <div className="col-md-2">
                    <label htmlFor="modal-agregar-tienda-metraje-m2" className="form-label fw-semibold small">METRAJE (m²):</label>
                    <input id="modal-agregar-tienda-metraje-m2" className="form-control form-control-sm text-end"
                      value={form.metraje || '—'} readOnly tabIndex={-1}
                      style={{ backgroundColor: '#f8f9fa', cursor: 'default' }}
                      title="Dato fijo de la tienda" />
                  </div>

                  {/* Piso readonly si viene de catálogo */}
                  <div className="col-md-3">
                    <label htmlFor="modal-agregar-tienda-piso" className="form-label fw-semibold small">PISO:</label>
                    {desdeCat || form.pisoTexto ? (
                      <input id="modal-agregar-tienda-piso" className="form-control form-control-sm"
                        value={form.pisoTexto || '—'} readOnly tabIndex={-1}
                        style={{ backgroundColor: '#f8f9fa', cursor: 'default' }} />
                    ) : (
                      <select name="pisoId" className="form-select form-select-sm"
                        value={form.pisoId} onChange={handlePisoChange}>
                        <option value="">Seleccionar...</option>
                        {pisosOptions.map(p => (
                          <option key={p.value} value={p.value}>{p.label}</option>
                        ))}
                        {form.pisoId && !pisosOptions.some(p => p.value === form.pisoId) && (
                          <option value={form.pisoId}>{form.pisoTexto || form.pisoId}</option>
                        )}
                      </select>
                    )}
                  </div>

                  {/* Situación siempre ACTUAL */}
                  <div className="col-md-2">
                    <label className="form-label fw-semibold small">SITUACIÓN:</label>
                    <div className="form-control form-control-sm d-flex align-items-center"
                      style={{ backgroundColor: '#f8f9fa', cursor: 'default' }}>
                      <span className="badge bg-success">ACTUAL</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Sección 3: Contacto ── */}
              <div className="bg-white p-3 rounded mb-3 shadow-sm">
                <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">
                  <i className="bi bi-telephone me-2" />DATOS DE CONTACTO
                </h6>
                <div className="row g-2">
                  <div className="col-md-4">
                    <label htmlFor="modal-agregar-tienda-telefono" className="form-label fw-semibold small">TELÉFONO:</label>
                    <input id="modal-agregar-tienda-telefono" name="telefono" className="form-control form-control-sm"
                      value={form.telefono} onChange={handleChange} inputMode="numeric" maxLength={15} />
                  </div>
                  <div className="col-md-4">
                    <label htmlFor="modal-agregar-tienda-celular" className="form-label fw-semibold small">CELULAR:</label>
                    <input id="modal-agregar-tienda-celular" name="celular" className="form-control form-control-sm"
                      value={form.celular} onChange={handleChange} inputMode="numeric" maxLength={15} />
                  </div>
                  <div className="col-md-4">
                    <label htmlFor="modal-agregar-tienda-fax" className="form-label fw-semibold small">FAX:</label>
                    <input id="modal-agregar-tienda-fax" name="fax" className="form-control form-control-sm"
                      value={form.fax} onChange={handleChange} inputMode="numeric" maxLength={15} />
                  </div>
                  <div className="col-md-4">
                    <label htmlFor="modal-agregar-tienda-n-carnet-extra" className="form-label fw-semibold small">N° CARNET EXTRA:</label>
                    <input id="modal-agregar-tienda-n-carnet-extra" name="carnetExtra" className="form-control form-control-sm"
                      value={form.carnetExtra} onChange={handleChange} maxLength={50}
                      title="Carnet del cliente — se autocompleta al seleccionar inquilino" />
                  </div>
                  <div className="col-md-4">
                    <label htmlFor="modal-agregar-tienda-representacion-legal" className="form-label fw-semibold small">REPRESENTACIÓN LEGAL:</label>
                    <input id="modal-agregar-tienda-representacion-legal" name="representante" className="form-control form-control-sm"
                      value={form.representante} onChange={handleChange} maxLength={100} />
                  </div>
                  <div className="col-md-4">
                    <label htmlFor="modal-agregar-tienda-direccion" className="form-label fw-semibold small">DIRECCIÓN:</label>
                    <input id="modal-agregar-tienda-direccion" name="direccion" className="form-control form-control-sm"
                      value={form.direccion} onChange={handleChange} maxLength={200} />
                  </div>
                  <div className="col-12">
                    <label htmlFor="modal-agregar-tienda-referencia-observaciones" className="form-label fw-semibold small">REFERENCIA / OBSERVACIONES:</label>
                    <textarea id="modal-agregar-tienda-referencia-observaciones" name="referencia" className="form-control form-control-sm" rows="2"
                      value={form.referencia} onChange={handleChange} />
                  </div>
                </div>
              </div>

              {/* ── Sección 4: Info administrativa — readonly desde catálogo ── */}
              <div className="bg-white p-3 rounded mb-3 shadow-sm">
                <h6 className="fw-bold text-primary mb-2 pb-2 border-bottom">
                  <i className="bi bi-archive me-2" />INFORMACIÓN ADMINISTRATIVA
                  {desdeCat && <small className="text-muted fw-normal ms-2">(datos de la tienda)</small>}
                </h6>
                <div className="row g-2">
                  {[
                    { label: 'N° PARTIDA ELECTRÓNICA', name: 'partidaElectronica' },
                    { label: 'U.P.E.',                 name: 'upe' },
                  ].map(({ label, name }) => (
                    <div className="col-md-6" key={name}>
                      <label className="form-label fw-semibold small" htmlFor={`agregar-tienda-${name}`}>{label}:</label>
                      <input id={`agregar-tienda-${name}`} name={name} className="form-control form-control-sm"
                        value={form[name]}
                        onChange={desdeCat ? undefined : handleChange}
                        readOnly={desdeCat} tabIndex={desdeCat ? -1 : undefined}
                        style={desdeCat ? { backgroundColor: '#f8f9fa', cursor: 'default' } : {}}
                        placeholder={desdeCat ? '—' : ''} />
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Sección 5: Estado ── */}
              <div className="bg-white p-3 rounded mb-3 shadow-sm">
                <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">
                  <i className="bi bi-toggles me-2" />ESTADO
                </h6>
                {desdeCat ? (
                  <div className="row g-2">
                    <div className="col-md-4">
                      <label className="form-label fw-semibold small">TIENDA:</label>
                      <div>
                        {tiendaOcupada ? (
                          <span className="badge bg-danger px-3 py-2">
                            <i className="bi bi-lock-fill me-1" />OCUPADA
                          </span>
                        ) : (
                          <span className="badge bg-success px-3 py-2">
                            <i className="bi bi-door-open me-1" />LIBRE
                          </span>
                        )}
                        {tiendaOcupada && (
                          <small className="d-block text-muted mt-1">
                            Contrato {tiendaOcupada.situacion?.toUpperCase() === 'FUTURO' ? 'a futuro' : 'vigente'}:
                            {' '}<strong>{tiendaOcupada.nombre}</strong>
                            {tiendaOcupada.fechaFin ? ` hasta el ${fechaCorta(tiendaOcupada.fechaFin)}` : ''}.
                          </small>
                        )}
                      </div>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-semibold small">ACTIVO:</label>
                      <div>
                        <span className="badge bg-success px-3 py-2">
                          <i className="bi bi-check-circle me-1" />ACTIVO
                        </span>
                        <small className="d-block text-muted mt-1">El registro se crea activo.</small>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="row g-2">
                    <div className="col-md-4">
                      <label htmlFor="modal-agregar-tienda-tienda-libre" className="form-label fw-semibold small">TIENDA LIBRE:</label>
                      <select id="modal-agregar-tienda-tienda-libre" name="tiendaLibre" className="form-select form-select-sm"
                        value={form.tiendaLibre} onChange={handleChange}>
                        <option value="">Seleccionar...</option>
                        <option value="S">S — Libre</option>
                        <option value="N">N — Ocupada</option>
                      </select>
                      <small className="text-danger fw-semibold d-block mt-1">
                        "S" cuando la tienda está libre.
                      </small>
                    </div>
                    <div className="col-md-4">
                      <label htmlFor="modal-agregar-tienda-activo" className="form-label fw-semibold small">ACTIVO:</label>
                      <select id="modal-agregar-tienda-activo" name="activo" className="form-select form-select-sm"
                        value={form.activo} onChange={handleChange}>
                        <option value="">Activo (dejar vacío)</option>
                        <option value="N">N — Inactivo</option>
                      </select>
                      <small className="text-danger fw-semibold d-block mt-1">
                        "N" solo cuando esté inactiva.
                      </small>
                    </div>
                  </div>
                )}
              </div>

            </div>

            {/* Footer */}
            <div className="modal-footer bg-light" style={{ flexShrink: 0 }}>
              <button type="button" className="btn btn-outline-secondary px-5 fw-bold"
                style={{ fontSize: '0.82rem' }} onClick={onClose}>
                SALIR
              </button>
              <button type="button" className="btn btn-primary px-5 fw-bold"
                style={{ fontSize: '0.82rem' }} onClick={handleSave}
                disabled={!!tiendaOcupada && !confirmaSiguiente}
                title={tiendaOcupada && !confirmaSiguiente ? 'Marque la confirmación del contrato nuevo' : undefined}>
                GRABAR
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ModalAgregarTienda;
