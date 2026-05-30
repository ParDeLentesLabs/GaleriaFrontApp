import { useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../../../../../context/AuthContext';
import { localesService, mantenimientoService, pisosEdificioService } from '../../../../../api/services';

function ModalAgregarTienda({ show, onClose, onSave }) {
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

  const testSeedForm = useMemo(() => ({
    ruc: '20555555555',
    inquilino: 'INQUILINO PRUEBA QA',
    tienda: '20009',
    dni: '44556677',
    nOrden: '101',
    fechaInicio: '2026-04-24',
    fechaFinal: '2027-04-24',
    meses: '12',
    metraje: '18.50',
    pisoId: '',
    pisoTexto: '',
    moneda: 'SOLES',
    telefono: '014567890',
    celular: '987654321',
    fax: '014567891',
    direccion: 'Av. Prueba 123, Lima',
    partidaElectronica: 'PE-PRUEBA-001',
    carnetExtra: 'CE-PRUEBA-01',
    upe: 'UPE-01',
    representante: 'REPRESENTANTE PRUEBA',
    referencia: 'REGISTRO DE PRUEBA TEMPORAL',
    tiendaLibre: 'N',
    activo: '',
    situacion: 'ACTUAL',
    tiendaId: ''
  }), []);

  const emptyForm = useMemo(() => ({
    ruc: '',
    inquilino: '',
    tienda: '',
    dni: '',
    nOrden: '',
    fechaInicio: '',
    fechaFinal: '',
    meses: '',
    metraje: '',
    pisoId: '',
    pisoTexto: '',
    moneda: '',
    telefono: '',
    celular: '',
    fax: '',
    direccion: '',
    partidaElectronica: '',
    carnetExtra: '',
    upe: '',
    representante: '',
    referencia: '',
    tiendaLibre: '',
    activo: '',
    situacion: '',
    tiendaId: ''
  }), []);
  const [form, setForm] = useState(emptyForm);
  const [searching, setSearching] = useState(false);
  const [pisosOptions, setPisosOptions] = useState([]);
  const [tiendas, setTiendas] = useState([]);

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
      return raw.replace(/\D/g, '').slice(0, 8);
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
    if (show) {
      // Temporary QA seed values to test end-to-end save flow.
      setForm({ ...emptyForm, ...testSeedForm });
      localesService.getLocales()
        .then((data) => setTiendas(data || []))
        .catch(() => setTiendas([]));
    }
  }, [show, emptyForm, testSeedForm]);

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    const sanitized = sanitizeValueByField(name, value);
    setForm((prev) => ({ ...prev, [name]: sanitized }));
  };

  const handleSave = () => {
    const dni = String(form.dni || '').trim();
    const ruc = String(form.ruc || '').trim();

    if (!String(form.tienda || '').trim()) {
      alert('Debe ingresar la tienda.');
      return;
    }
    if (!String(form.inquilino || '').trim()) {
      alert('Debe ingresar el inquilino.');
      return;
    }
    if (!form.dni.trim()) {
      alert('Debe ingresar el DNI.');
      return;
    }
    if (dni && !/^\d{8}$/.test(dni)) {
      alert('El DNI debe tener 8 digitos numericos.');
      return;
    }
    if (ruc && !/^\d{11}$/.test(ruc)) {
      alert('El RUC debe tener 11 digitos numericos.');
      return;
    }
    if (form.fechaInicio && form.fechaFinal && new Date(form.fechaInicio) > new Date(form.fechaFinal)) {
      alert('La fecha inicio no puede ser mayor que la fecha final.');
      return;
    }

    onSave?.({ ...form });
  };

  const normalizeValue = (value) => String(value || '').trim().toUpperCase();

  const applyPadronMatch = (match) => {
    setForm((prev) => ({
      ...prev,
      ruc: match.ruc || prev.ruc,
      dni: match.dni || prev.dni,
      inquilino: match.nombre || prev.inquilino,
      partidaElectronica: match.numeroPartida || prev.partidaElectronica,
      carnetExtra: match.numeroCarnet || prev.carnetExtra,
      telefono: match.telefono || prev.telefono,
      celular: match.celular || prev.celular,
      fax: match.fax || prev.fax,
      direccion: match.direccion || prev.direccion,
      representante: match.representanteLegal || prev.representante,
      referencia: match.observaciones || prev.referencia,
    }));
  };

  const applyPuestoMatch = (match) => {
    const pisoId = match.pisoId ?? match.piso_id ?? null;
    const pisoTexto = match.pisoTexto || match.piso || '';
    setForm((prev) => ({
      ...prev,
      metraje: match.metraje ?? prev.metraje,
      pisoId: pisoId ? String(pisoId) : prev.pisoId,
      pisoTexto: pisoTexto || prev.pisoTexto,
      upe: match.upe || prev.upe,
      nOrden: match.orden ?? prev.nOrden,
      situacion: match.situacion || prev.situacion,
      moneda: match.moneda || prev.moneda,
      tiendaLibre: match.libre || prev.tiendaLibre,
      activo: match.activo === false ? 'N' : prev.activo,
      fechaInicio: toDateInputValue(match.fechaInicio) || prev.fechaInicio,
      fechaFinal: toDateInputValue(match.fechaFin) || prev.fechaFinal,
      meses: match.numeroMeses ?? prev.meses,
    }));
  };

  const handlePisoChange = (e) => {
    const { value } = e.target;
    const selected = pisosOptions.find((piso) => piso.value === value);
    setForm((prev) => ({
      ...prev,
      pisoId: value,
      pisoTexto: selected?.label || prev.pisoTexto
    }));
  };

  const handleBuscar = async (mode) => {
    const value = mode === 'RUC' ? form.ruc : form.dni;
    if (!value.trim()) {
      alert(`Debe ingresar ${mode}.`);
      return;
    }

    setSearching(true);
    try {
      const data = await mantenimientoService.getPadron();
      const target = normalizeValue(value);
      const match = (data || []).find((item) => normalizeValue(item[mode === 'RUC' ? 'ruc' : 'dni']) === target);
      if (match) {
        applyPadronMatch(match);
      } else {
        alert(`${mode} no encontrado.`);
      }
    } catch (error) {
      alert('No se pudo buscar en el padrón.');
    } finally {
      setSearching(false);
    }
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

  const handleBuscarTienda = async () => {
    if (!form.tienda.trim()) {
      return;
    }

    setSearching(true);
    try {
      const data = await mantenimientoService.getPadron();
      const target = normalizeValue(form.tienda);
      const match = (data || []).find((item) => normalizeValue(item.puesto) === target);
      if (match) {
        applyPuestoMatch(match);
      }
    } catch (error) {
      // Silent on blur to avoid noisy alerts
    } finally {
      setSearching(false);
    }
  };

  if (!show) return null;

  return (
    <>
      <style>{`
        .modal-agregar-custom-font {
          font-size: 0.82rem;
        }
        .modal-agregar-custom-font .form-control,
        .modal-agregar-custom-font .form-select,
        .modal-agregar-custom-font textarea {
          height: 36.06px;
          font-size: 0.82rem;
        }
        .modal-agregar-custom-font textarea.form-control {
          height: auto; /* textarea usually needs to expand based on rows */
        }
        .modal-agregar-custom-font .form-label {
          margin-bottom: 0.2rem;
        }
      `}</style>
      <div className="modal show d-block modal-agregar-custom-font" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '800px' }}>
          <div className="modal-content" style={{ width: '800px', height: '860px', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <div className="modal-header text-white" style={{ backgroundColor: '#0d6efd', flexShrink: 0 }}>
              <h5 className="modal-title fw-bold" style={{ fontSize: '0.95rem' }}>AGREGAR TIENDA</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          {/* Body */}
          <div className="modal-body" style={{ backgroundColor: '#f5f5f5', overflowY: 'auto', flex: 1 }}>
            {/* Sección 1: Información General */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">INFORMACIÓN GENERAL</h6>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label fw-semibold small">VINCULAR A TIENDA:</label>
                  <select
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
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">R.U.C:</label>
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      name="ruc"
                      value={form.ruc}
                      onChange={handleChange}
                      inputMode="numeric"
                      maxLength={11}
                      placeholder="11 digitos"
                    />
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => handleBuscar('RUC')}
                      disabled={searching}
                    >
                      Buscar
                    </button>
                  </div>
                </div>
                <div className="col-md-8">
                  <label className="form-label fw-semibold small">INQUILINO:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="inquilino"
                    value={form.inquilino}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">TIENDA:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="tienda"
                    value={form.tienda}
                    onChange={handleChange}
                    onBlur={handleBuscarTienda}
                    autoComplete="off"
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">DNI:</label>
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      name="dni"
                      value={form.dni}
                      onChange={handleChange}
                      inputMode="numeric"
                      maxLength={8}
                      placeholder="8 digitos"
                    />
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => handleBuscar('DNI')}
                      disabled={searching}
                    >
                      Buscar
                    </button>
                  </div>
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">N°ORDEN:</label>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name="nOrden"
                    value={form.nOrden}
                    onChange={handleChange}
                    min="0"
                    step="1"
                  />
                  <small className="d-block mt-1" style={{ color: '#dc2626', fontWeight: 600 }}>
                    3er.Sot=01,2do.Sot=02,1er.Sot=03,1er.Piso=04,2do.Piso=05...
                  </small>
                </div>
              </div>
            </div>

            {/* Sección 2: Fechas y Medidas */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">FECHAS Y MEDIDAS</h6>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">FECHA INICIO:</label>
                  <input
                    type="date"
                    className="form-control form-control-sm"
                    name="fechaInicio"
                    value={form.fechaInicio}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">FECHA FINAL:</label>
                  <input
                    type="date"
                    className="form-control form-control-sm"
                    name="fechaFinal"
                    value={form.fechaFinal}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">N° DE MESES:</label>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name="meses"
                    value={form.meses}
                    onChange={handleChange}
                    min="0"
                    step="1"
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">METRAJE:</label>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name="metraje"
                    value={form.metraje}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">PISO:</label>
                  <select className="form-select form-select-sm" name="pisoId" value={form.pisoId} onChange={handlePisoChange}>
                    <option value="">Seleccionar...</option>
                    {pisosOptions.map((piso) => (
                      <option key={piso.value} value={piso.value}>{piso.label}</option>
                    ))}
                    {form.pisoId && !pisosOptions.some((piso) => piso.value === form.pisoId) && (
                      <option value={form.pisoId}>{form.pisoTexto || form.pisoId}</option>
                    )}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">MONEDA:</label>
                  <select className="form-select form-select-sm" name="moneda" value={form.moneda} onChange={handleChange}>
                    <option value="">Seleccionar...</option>
                    <option value="SOLES">SOLES</option>
                    <option value="DOLARES">DOLARES</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Sección 3: Contacto */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">DATOS DE CONTACTO</h6>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">TELEFONO:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="telefono"
                    value={form.telefono}
                    onChange={handleChange}
                    inputMode="numeric"
                    maxLength={15}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">CELULAR:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="celular"
                    value={form.celular}
                    onChange={handleChange}
                    inputMode="numeric"
                    maxLength={15}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">FAX:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="fax"
                    value={form.fax}
                    onChange={handleChange}
                    inputMode="numeric"
                    maxLength={15}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label fw-semibold small">DIRECCION:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="direccion"
                    value={form.direccion}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Sección 4: Información Administrativa */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">INFORMACIÓN ADMINISTRATIVA</h6>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">N°PARTIDA ELECTRONICA:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="partidaElectronica"
                    value={form.partidaElectronica}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">N°CARNET EXTRA:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="carnetExtra"
                    value={form.carnetExtra}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">U.P.E:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="upe"
                    value={form.upe}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">REPRESENTACION LEGAL:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="representante"
                    value={form.representante}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label fw-semibold small">REFERENCIA:</label>
                  <textarea
                    className="form-control form-control-sm"
                    rows="3"
                    name="referencia"
                    value={form.referencia}
                    onChange={handleChange}
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Sección 5: Estado y Configuración */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">ESTADO Y CONFIGURACIÓN</h6>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">TIENDA LIBRE:</label>
                  <select className="form-select form-select-sm" name="tiendaLibre" value={form.tiendaLibre} onChange={handleChange}>
                    <option value="">Seleccionar...</option>
                    <option value="S">S</option>
                    <option value="N">N</option>
                  </select>
                  <small className="d-block mt-1" style={{ color: '#dc2626', fontWeight: 600 }}>
                    Seleccione "S" cuando la tienda esta libre.
                  </small>
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">ACTIVO:</label>
                  <select className="form-select form-select-sm" name="activo" value={form.activo} onChange={handleChange}>
                    <option value="">Seleccionar...</option>
                    <option value="N">Inactivo</option>
                  </select>
                  <small className="d-block mt-1" style={{ color: '#dc2626', fontWeight: 600 }}>
                    Seleccionar "N" cuando la tienda este inactiva / dejar el cuadro vacio cuando este activo.
                  </small>
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">SITUACION DE CONTRATO:</label>
                  <select className="form-select form-select-sm" name="situacion" value={form.situacion} onChange={handleChange}>
                    <option value="">Seleccionar...</option>
                    <option value="ACTUAL">ACTUAL</option>
                    <option value="VENCIDO">VENCIDO</option>
                  </select>
                  <small className="d-block mt-1" style={{ color: '#dc2626', fontWeight: 600 }}>
                    Seleccione ACTUAL cuando el contrato esta vigente.
                  </small>
                  <small className="d-block" style={{ color: '#dc2626', fontWeight: 600 }}>
                    Seleccione VENCIDO cuando el contrato no esta vigente.
                  </small>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="modal-footer bg-light" style={{ flexShrink: 0 }}>
            <button type="button" className="btn btn-outline-secondary px-5 fw-bold" style={{ fontSize: '0.82rem' }} onClick={onClose}>
              SALIR
            </button>
            <button
              type="button"
              className="btn btn-primary px-5 fw-bold"
              style={{ backgroundColor: '#0d6efd', fontSize: '0.82rem' }}
              onClick={handleSave}
            >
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
