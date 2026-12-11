import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../../../../context/AuthContext';
import { localesService, pisosEdificioService, inquilinosService } from '../../../../../api/services';
import { isValidDNI, LARGO_DOCUMENTO } from '../../../../../utils/validators';
import { finParaPlazo, mesesEntre } from '../../../../../utils/plazoContrato';

function ModalModificarTienda({ show, tiendaData, onClose, onSave }) {
  const authContext = useContext(AuthContext);
  let selectedGaleria = authContext?.selectedGaleria;
  if (!selectedGaleria) {
    const galeriaFromStorage = localStorage.getItem('selectedGaleria');
    if (galeriaFromStorage) {
      try {
        selectedGaleria = JSON.parse(galeriaFromStorage);
      } catch (error) {
        selectedGaleria = null;
      }
    }
  }

  const [form, setForm] = useState({
    reg: '',
    tienda: '',
    pisoId: '',
    pisoTexto: '',
    inquilino: '',
    situacion: '',
    ruc: '',
    dni: '',
    representante: '',
    telefono: '',
    alquileres: '',
    mantenimiento: '',
    upe: '',
    activo: 'S',
    tiendaLibre: 'N',
    nOrden: '',
    fechaInicio: '',
    fechaFinal: '',
    meses: '',
    metraje: '',
    pagoMensual: '',
    moneda: '',
    celular: '',
    fax: '',
    direccion: '',
    partidaElectronica: '',
    carnetExtra: '',
    referencia: '',
    tiendaId: '',
    inquilinoId: ''
  });
  const [pisosOptions, setPisosOptions] = useState([]);
  const [tiendas, setTiendas] = useState([]);
  const [inquilinos, setInquilinos] = useState([]);
  const [formError, setFormError] = useState('');

  const toDateInputValue = (value) => {
    if (!value) {
      return '';
    }

    const text = String(value).trim();
    const match = text.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) {
      return match[1];
    }

    const parsed = new Date(text);
    if (Number.isNaN(parsed.getTime())) {
      return '';
    }

    return parsed.toISOString().slice(0, 10);
  };

  const sanitizeValueByField = (name, value) => {
    const raw = String(value ?? '');

    if (name === 'dni') {
      return raw.replace(/\D/g, '').slice(0, LARGO_DOCUMENTO);
    }

    if (name === 'ruc') {
      return raw.replace(/\D/g, '').slice(0, 11);
    }

    if (name === 'telefono' || name === 'celular' || name === 'fax') {
      return raw.replace(/\D/g, '').slice(0, 15);
    }

    if (name === 'nOrden') {
      return raw.replace(/\D/g, '').slice(0, 4);
    }

    if (name === 'meses') {
      return raw.replace(/\D/g, '').slice(0, 3);
    }

    if (name === 'metraje') {
      const normalized = raw.replace(/,/g, '.').replace(/[^\d.]/g, '');
      const [intPart, ...rest] = normalized.split('.');
      return rest.length > 0 ? `${intPart}.${rest.join('')}` : intPart;
    }

    return raw;
  };

  useEffect(() => {
    if (show && tiendaData) {
      setFormError('');
      setForm({
        reg: tiendaData.reg || '',
        tienda: tiendaData.tienda || '',
        pisoId: tiendaData.pisoId ? String(tiendaData.pisoId) : '',
        pisoTexto: tiendaData.piso || '',
        inquilino: tiendaData.inquilino || '',
        situacion: tiendaData.situacion || '',
        ruc: tiendaData.ruc || '',
        dni: tiendaData.dni || '',
        representante: tiendaData.representante || '',
        telefono: tiendaData.telefono || '',
        alquileres: tiendaData.alquileres || '',
        mantenimiento: tiendaData.mantenimiento || '',
        upe: tiendaData.upe || '',
        activo: tiendaData.activo === 'N' ? 'N' : 'S',
        tiendaLibre: tiendaData.tiendaLibre === 'S' ? 'S' : 'N',
        nOrden: tiendaData.nOrden || tiendaData.orden || '',
        fechaInicio: toDateInputValue(tiendaData.fechaInicio),
        fechaFinal: toDateInputValue(tiendaData.fechaFinal || tiendaData.fechaFin),
        meses: tiendaData.meses || '',
        metraje: tiendaData.metraje || '',
        pagoMensual: tiendaData.pagoMensual != null && tiendaData.pagoMensual > 0 ? String(tiendaData.pagoMensual) : '',
        moneda: tiendaData.moneda || '',
        celular: tiendaData.celular || '',
        fax: tiendaData.fax || '',
        direccion: tiendaData.direccion || '',
        partidaElectronica: tiendaData.partidaElectronica || '',
        carnetExtra: tiendaData.carnetExtra || '',
        referencia: tiendaData.referencia || '',
        tiendaId: tiendaData.tiendaId ? String(tiendaData.tiendaId) : '',
        inquilinoId: tiendaData.inquilinoId ? String(tiendaData.inquilinoId) : ''
      });
    }
  }, [show, tiendaData]);

  useEffect(() => {
    if (show) {
      localesService.getLocales()
        .then((data) => setTiendas(data || []))
        .catch(() => setTiendas([]));
    }
  }, [show]);

  useEffect(() => {
    if (show) {
      inquilinosService.getInquilinos()
        .then((data) => setInquilinos(data || []))
        .catch(() => setInquilinos([]));
    }
  }, [show]);

  const handleInquilinoSelect = (e) => {
    const id = e.target.value;
    const selected = inquilinos.find((inq) => String(inq.id) === id);
    if (!selected) {
      setForm((prev) => ({ ...prev, inquilinoId: '' }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      inquilinoId: id,
      inquilino: selected.nombre || prev.inquilino,
      dni: selected.dni || prev.dni,
      ruc: selected.ruc || prev.ruc,
      representante: selected.representanteLegal || prev.representante,
      telefono: selected.telefono || prev.telefono,
      celular: selected.celular || prev.celular,
      fax: selected.fax || prev.fax,
      direccion: selected.direccion || prev.direccion,
    }));
  };

  useEffect(() => {
    const fetchPisos = async () => {
      if (!show || !selectedGaleria?.id) {
        setPisosOptions([]);
        return;
      }

      try {
        const data = await pisosEdificioService.getPisosByGaleria(selectedGaleria.id);
        const mapped = (data || [])
          .filter((piso) => piso?.activo !== false)
          .sort((a, b) => Number(a?.numero ?? 0) - Number(b?.numero ?? 0))
          .map((piso) => ({
            value: String(piso.id),
            label: piso.nombre || String(piso.numero)
          }));
        setPisosOptions(mapped);
      } catch (error) {
        setPisosOptions([]);
      }
    };

    fetchPisos();
  }, [show, selectedGaleria?.id]);

  useEffect(() => {
    if (!form.pisoId && form.pisoTexto && pisosOptions.length > 0) {
      const match = pisosOptions.find((piso) => piso.label === form.pisoTexto);
      if (match) {
        setForm((prev) => ({ ...prev, pisoId: match.value }));
      }
    }
  }, [form.pisoId, form.pisoTexto, pisosOptions]);

  const handlePisoChange = (e) => {
    const { value } = e.target;
    const selected = pisosOptions.find((piso) => piso.value === value);
    setForm((prev) => ({
      ...prev,
      pisoId: value,
      pisoTexto: selected?.label || prev.pisoTexto
    }));
  };

  const handleTiendaSelect = (e) => {
    const id = e.target.value;
    const selected = tiendas.find((t) => String(t.tiendaId) === id);
    if (!selected) {
      setForm((prev) => ({ ...prev, tiendaId: '' }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      tiendaId: id,
      tienda: selected.codigo || '',
      pisoId: selected.pisoId ? String(selected.pisoId) : prev.pisoId,
      pisoTexto: selected.pisoTexto || prev.pisoTexto,
      metraje: selected.metraje != null ? String(selected.metraje) : prev.metraje,
      upe: selected.upe || prev.upe,
      nOrden: selected.orden != null ? String(selected.orden) : prev.nOrden,
    }));
  };

  // Fechas y plazo se mueven juntos, como al registrar la tienda: cambiar el N° de meses sin tocar las fechas dejaba un
  // plazo que no calzaba con ellas, meses sin cuota y el contrato siguiente corrido (B-37).
  const handleChange = (e) => {
    const { name, value } = e.target;
    const sanitized = sanitizeValueByField(name, value);
    setForm((prev) => {
      const next = { ...prev, [name]: sanitized };
      if (name === 'meses' && prev.fechaInicio) {
        const fin = finParaPlazo(prev.fechaInicio, prev.fechaFinal, sanitized);
        if (fin) next.fechaFinal = fin;
      } else if ((name === 'fechaInicio' || name === 'fechaFinal') && next.fechaInicio && next.fechaFinal) {
        const meses = mesesEntre(next.fechaInicio, next.fechaFinal);
        if (meses) next.meses = meses;
      }
      return next;
    });
  };

  useEffect(() => {
    if (form.tiendaLibre === 'S' && form.situacion) {
      setForm((prev) => ({ ...prev, situacion: '' }));
    }
    if (form.tiendaLibre === 'N' && !form.situacion) {
      setForm((prev) => ({ ...prev, situacion: 'ACTUAL' }));
    }
  }, [form.tiendaLibre]);

  if (!show) return null;

  const handleSave = () => {
    const dni = String(form.dni || '').trim();
    const ruc = String(form.ruc || '').trim();

    if (!String(form.tienda || '').trim()) {
      setFormError('Debe ingresar la tienda.'); return;
    }
    if (!String(form.inquilino || '').trim()) {
      setFormError('Debe ingresar el inquilino.'); return;
    }
    if (!dni) {
      setFormError('Debe ingresar el DNI.'); return;
    }
    if (!isValidDNI(dni)) {
      setFormError('El documento debe tener entre 6 y 12 dígitos (DNI o carné de extranjería).'); return;
    }
    if (ruc && !/^\d{11}$/.test(ruc)) {
      setFormError('El RUC debe tener 11 dígitos numéricos.'); return;
    }
    if (form.fechaInicio && form.fechaFinal && new Date(form.fechaInicio) > new Date(form.fechaFinal)) {
      setFormError('La fecha inicio no puede ser mayor que la fecha final.'); return;
    }

    setFormError('');
    onSave({ ...form });
  };

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-xl modal-dialog-scrollable">
        <div className="modal-content d-flex flex-column">
          {/* Header */}
          <div className="modal-header bg-primary text-white" style={{ flexShrink: 0 }}>
            <h5 className="modal-title fw-bold">MODIFICAR TIENDA</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          {/* Body */}
          <div className="modal-body bg-light" style={{ overflowY: 'auto', flex: 1 }}>
            {formError && (
              <div className="alert alert-danger alert-dismissible py-2 mb-3" role="alert">
                <i className="bi bi-exclamation-circle-fill me-1" />{formError}
                <button type="button" className="btn-close" onClick={() => setFormError('')} aria-label="Cerrar" />
              </div>
            )}
            {/* Sección 1: Información General */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">INFORMACIÓN GENERAL</h6>
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label htmlFor="modal-modificar-tienda-inquilino-fuente-de-datos" className="form-label fw-semibold small">INQUILINO (fuente de datos):</label>
                  <select id="modal-modificar-tienda-inquilino-fuente-de-datos"
                    className="form-select form-select-sm"
                    value={form.inquilinoId}
                    onChange={handleInquilinoSelect}
                  >
                    <option value="">Seleccionar inquilino...</option>
                    {inquilinos.map((inq) => (
                      <option key={inq.id} value={String(inq.id)}>
                        {inq.nombre}{inq.dni ? ` — DNI: ${inq.dni}` : ''}{inq.ruc ? ` / RUC: ${inq.ruc}` : ''}
                      </option>
                    ))}
                  </select>
                  <small className="text-muted">Al seleccionar un inquilino se autocompletan sus datos.</small>
                </div>
                <div className="col-12 col-md-6">
                  <label htmlFor="modal-modificar-tienda-vincular-a-tienda" className="form-label fw-semibold small">VINCULAR A TIENDA:</label>
                  <select id="modal-modificar-tienda-vincular-a-tienda"
                    className="form-select form-select-sm"
                    value={form.tiendaId}
                    onChange={handleTiendaSelect}
                  >
                    <option value="">Seleccionar tienda (opcional)...</option>
                    {tiendas.map((t) => (
                      <option key={t.tiendaId} value={String(t.tiendaId)}>
                        {t.codigo} — {t.nombre || t.codigo}{t.pisoTexto ? ` (Piso: ${t.pisoTexto})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-12 col-md-6 col-lg-4">
                  <label htmlFor="modal-modificar-tienda-tienda" className="form-label fw-semibold small">TIENDA: <span className="text-danger">*</span></label>
                  <input id="modal-modificar-tienda-tienda"
                    type="text"
                    className="form-control form-control-sm"
                    name="tienda"
                    value={form.tienda}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-6 col-md-3 col-lg-2">
                  <label htmlFor="modal-modificar-tienda-reg" className="form-label fw-semibold small">REG:</label>
                  <input id="modal-modificar-tienda-reg"
                    type="text"
                    className="form-control form-control-sm"
                    name="reg"
                    value={form.reg}
                    onChange={handleChange}
                    inputMode="numeric"
                    maxLength={6}
                  />
                </div>
                <div className="col-6 col-md-3 col-lg-2">
                  <label htmlFor="modal-modificar-tienda-n-orden" className="form-label fw-semibold small">N° ORDEN:</label>
                  <input id="modal-modificar-tienda-n-orden"
                    type="number"
                    className="form-control form-control-sm"
                    name="nOrden"
                    value={form.nOrden || ''}
                    onChange={handleChange}
                    min="0"
                    step="1"
                  />
                </div>
                <div className="col-12 col-md-6 col-lg-4">
                  <label htmlFor="modal-modificar-tienda-piso" className="form-label fw-semibold small">PISO:</label>
                  <select id="modal-modificar-tienda-piso" className="form-select form-select-sm" name="pisoId" value={form.pisoId} onChange={handlePisoChange}>
                    <option value="">Seleccionar...</option>
                    {pisosOptions.map((piso) => (
                      <option key={piso.value} value={piso.value}>{piso.label}</option>
                    ))}
                    {form.pisoId && !pisosOptions.some((piso) => piso.value === form.pisoId) && (
                      <option value={form.pisoId}>{form.pisoTexto || form.pisoId}</option>
                    )}
                  </select>
                </div>
                <div className="col-12 col-md-6 col-lg-8">
                  <label htmlFor="modal-modificar-tienda-inquilino" className="form-label fw-semibold small">INQUILINO: <span className="text-danger">*</span></label>
                  <input id="modal-modificar-tienda-inquilino"
                    type="text"
                    className="form-control form-control-sm"
                    name="inquilino"
                    value={form.inquilino}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-6 col-md-4 col-lg-3">
                  <label htmlFor="modal-modificar-tienda-dni" className="form-label fw-semibold small">DNI: <span className="text-danger">*</span></label>
                  <input id="modal-modificar-tienda-dni"
                    type="text"
                    className="form-control form-control-sm"
                    name="dni"
                    value={form.dni}
                    onChange={handleChange}
                    inputMode="numeric"
                    maxLength={12}
                    placeholder="DNI o carné (8 a 12)"
                  />
                </div>
                <div className="col-6 col-md-4 col-lg-3">
                  <label htmlFor="modal-modificar-tienda-r-u-c" className="form-label fw-semibold small">R.U.C:</label>
                  <input id="modal-modificar-tienda-r-u-c"
                    type="text"
                    className="form-control form-control-sm"
                    name="ruc"
                    value={form.ruc}
                    onChange={handleChange}
                    inputMode="numeric"
                    maxLength={11}
                    placeholder="11 dígitos"
                  />
                </div>
                <div className="col-12 col-md-4 col-lg-6">
                  <label htmlFor="modal-modificar-tienda-u-p-e" className="form-label fw-semibold small">U.P.E:</label>
                  <input id="modal-modificar-tienda-u-p-e"
                    type="text"
                    className="form-control form-control-sm"
                    name="upe"
                    value={form.upe}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Sección 2: Fechas y Medidas */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">FECHAS Y MEDIDAS</h6>
              <div className="row g-3">
                <div className="col-12 col-md-6 col-lg-4">
                  <label htmlFor="modal-modificar-tienda-fecha-inicio" className="form-label fw-semibold small">FECHA INICIO:</label>
                  <input id="modal-modificar-tienda-fecha-inicio"
                    type="date"
                    className="form-control form-control-sm"
                    name="fechaInicio"
                    value={form.fechaInicio || ''}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-12 col-md-6 col-lg-4">
                  <label htmlFor="modal-modificar-tienda-fecha-final" className="form-label fw-semibold small">FECHA FINAL:</label>
                  <input id="modal-modificar-tienda-fecha-final"
                    type="date"
                    className="form-control form-control-sm"
                    name="fechaFinal"
                    value={form.fechaFinal || ''}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-12 col-md-6 col-lg-4">
                  <label htmlFor="modal-modificar-tienda-n-de-meses" className="form-label fw-semibold small">N° DE MESES:</label>
                  <input id="modal-modificar-tienda-n-de-meses"
                    type="number"
                    className="form-control form-control-sm"
                    name="meses"
                    value={form.meses || ''}
                    onChange={handleChange}
                    min="0"
                    step="1"
                  />
                </div>
                <div className="col-12 col-md-6 col-lg-4">
                  <label htmlFor="modal-modificar-tienda-metraje" className="form-label fw-semibold small">METRAJE:</label>
                  <input id="modal-modificar-tienda-metraje"
                    type="number"
                    className="form-control form-control-sm"
                    name="metraje"
                    value={form.metraje || ''}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="col-12 col-md-6 col-lg-4">
                  <label htmlFor="modal-modificar-tienda-pago-mensual" className="form-label fw-semibold small">PAGO MENSUAL:</label>
                  <input id="modal-modificar-tienda-pago-mensual"
                    type="number"
                    className="form-control form-control-sm"
                    name="pagoMensual"
                    value={form.pagoMensual || ''}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    placeholder="Monto a cobrar en este contrato"
                  />
                </div>
                <div className="col-12 col-md-6 col-lg-4">
                  <label htmlFor="modal-modificar-tienda-piso-2" className="form-label fw-semibold small">PISO:</label>
                  <select id="modal-modificar-tienda-piso-2" className="form-select form-select-sm" name="pisoId" value={form.pisoId} onChange={handlePisoChange}>
                    <option value="">Seleccionar...</option>
                    {pisosOptions.map((piso) => (
                      <option key={piso.value} value={piso.value}>{piso.label}</option>
                    ))}
                    {form.pisoId && !pisosOptions.some((piso) => piso.value === form.pisoId) && (
                      <option value={form.pisoId}>{form.pisoTexto || form.pisoId}</option>
                    )}
                  </select>
                </div>
                <div className="col-12 col-md-6 col-lg-4">
                  <label htmlFor="modal-modificar-tienda-moneda" className="form-label fw-semibold small">MONEDA:</label>
                  <select id="modal-modificar-tienda-moneda" className="form-select form-select-sm" name="moneda" value={form.moneda || ''} onChange={handleChange}>
                    <option value="">Seleccionar...</option>
                    <option value="SOLES">SOLES</option>
                    <option value="DOLARES">DÓLARES</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Sección 3: Contacto */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">DATOS DE CONTACTO</h6>
              <div className="row g-3">
                <div className="col-12 col-md-6 col-lg-4">
                  <label htmlFor="modal-modificar-tienda-telefono" className="form-label fw-semibold small">TELÉFONO:</label>
                  <input id="modal-modificar-tienda-telefono"
                    type="text"
                    className="form-control form-control-sm"
                    name="telefono"
                    value={form.telefono}
                    onChange={handleChange}
                    inputMode="numeric"
                    maxLength={15}
                  />
                </div>
                <div className="col-12 col-md-6 col-lg-4">
                  <label htmlFor="modal-modificar-tienda-celular" className="form-label fw-semibold small">CELULAR:</label>
                  <input id="modal-modificar-tienda-celular"
                    type="text"
                    className="form-control form-control-sm"
                    name="celular"
                    value={form.celular || ''}
                    onChange={handleChange}
                    inputMode="numeric"
                    maxLength={15}
                  />
                </div>
                <div className="col-12 col-md-6 col-lg-4">
                  <label htmlFor="modal-modificar-tienda-fax" className="form-label fw-semibold small">FAX:</label>
                  <input id="modal-modificar-tienda-fax"
                    type="text"
                    className="form-control form-control-sm"
                    name="fax"
                    value={form.fax || ''}
                    onChange={handleChange}
                    inputMode="numeric"
                    maxLength={15}
                  />
                </div>
                <div className="col-12">
                  <label htmlFor="modal-modificar-tienda-direccion" className="form-label fw-semibold small">DIRECCIÓN:</label>
                  <input id="modal-modificar-tienda-direccion"
                    type="text"
                    className="form-control form-control-sm"
                    name="direccion"
                    value={form.direccion || ''}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Sección 4: Información Administrativa */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">INFORMACIÓN ADMINISTRATIVA</h6>
              <div className="row g-3">
                <div className="col-12 col-md-6 col-lg-4">
                  <label htmlFor="modal-modificar-tienda-n-partida-electronica" className="form-label fw-semibold small">N° PARTIDA ELECTRÓNICA:</label>
                  <input id="modal-modificar-tienda-n-partida-electronica"
                    type="text"
                    className="form-control form-control-sm"
                    name="partidaElectronica"
                    value={form.partidaElectronica || ''}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-12 col-md-6 col-lg-4">
                  <label htmlFor="modal-modificar-tienda-n-carnet-extra" className="form-label fw-semibold small">N° CARNET EXTRA:</label>
                  <input id="modal-modificar-tienda-n-carnet-extra"
                    type="text"
                    className="form-control form-control-sm"
                    name="carnetExtra"
                    value={form.carnetExtra || ''}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-12 col-md-6 col-lg-4">
                  <label htmlFor="modal-modificar-tienda-u-p-e-2" className="form-label fw-semibold small">U.P.E:</label>
                  <input id="modal-modificar-tienda-u-p-e-2"
                    type="text"
                    className="form-control form-control-sm"
                    name="upe"
                    value={form.upe}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-12 col-md-6 col-lg-4">
                  <label htmlFor="modal-modificar-tienda-representante-legal" className="form-label fw-semibold small">REPRESENTANTE LEGAL:</label>
                  <input id="modal-modificar-tienda-representante-legal"
                    type="text"
                    className="form-control form-control-sm"
                    name="representante"
                    value={form.representante}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-12">
                  <label htmlFor="modal-modificar-tienda-referencia" className="form-label fw-semibold small">REFERENCIA:</label>
                  <textarea id="modal-modificar-tienda-referencia"
                    className="form-control form-control-sm"
                    rows="3"
                    name="referencia"
                    value={form.referencia || ''}
                    onChange={handleChange}
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Sección 5: Estado y Configuración */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">ESTADO Y CONFIGURACIÓN</h6>
              <div className="row g-3">
                <div className="col-12 col-md-4">
                  <label htmlFor="modal-modificar-tienda-tienda-libre" className="form-label fw-semibold small">TIENDA LIBRE:</label>
                  <select id="modal-modificar-tienda-tienda-libre" className="form-select form-select-sm" name="tiendaLibre" value={form.tiendaLibre} onChange={handleChange}>
                    <option value="N">No</option>
                    <option value="S">Sí</option>
                  </select>
                  <small className="d-block mt-1 text-muted">
                    Marca la tienda como libre cuando no hay contrato activo. Esto limpiará automáticamente la situación de contrato.
                  </small>
                </div>
                <div className="col-12 col-md-4">
                  <label htmlFor="modal-modificar-tienda-activo" className="form-label fw-semibold small">ACTIVO:</label>
                  <select id="modal-modificar-tienda-activo" className="form-select form-select-sm" name="activo" value={form.activo} onChange={handleChange}>
                    <option value="S">S — Activo</option>
                    <option value="N">N — Inactivo</option>
                  </select>
                  <small className="d-block mt-1 text-muted">
                    Selecciona Inactivo cuando la tienda no debe aparecer como activa en el padrón.
                  </small>
                </div>
                <div className="col-12 col-md-4">
                  <label htmlFor="modal-modificar-tienda-situacion-de-contrato" className="form-label fw-semibold small">SITUACIÓN DE CONTRATO:</label>
                  <select id="modal-modificar-tienda-situacion-de-contrato" className="form-select form-select-sm" name="situacion" value={form.situacion} onChange={handleChange}>
                    <option value="">N/A</option>
                    <option value="ACTUAL">ACTUAL</option>
                    {/* Un contrato firmado que todavía no empieza: pasa solo a ACTUAL el día de su inicio. */}
                    {String(form.situacion ?? '').toUpperCase() === 'FUTURO' && <option value="FUTURO">A FUTURO</option>}
                    <option value="VENCIDO">VENCIDO</option>
                  </select>
                  <small className="d-block mt-1 text-muted">
                    Si la tienda está libre, deja la situación en vacío. Si no, usa ACTUAL o VENCIDO según corresponda.
                  </small>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="modal-footer bg-light" style={{ flexShrink: 0 }}>
            <button type="button" className="btn btn-outline-secondary px-5" onClick={onClose}>
              SALIR
            </button>
            <button type="button" className="btn btn-primary px-5" onClick={handleSave}>
              GRABAR
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalModificarTienda;
