import { useEffect, useState } from 'react';

function ModalModificarTienda({ show, tiendaData, onClose, onSave }) {
  const [form, setForm] = useState({
    reg: '',
    tienda: '',
    piso: '',
    inquilino: '',
    situacion: '',
    ruc: '',
    dni: '',
    representante: '',
    telefono: '',
    alquileres: '',
    mantenimiento: '',
    upe: ''
  });

  useEffect(() => {
    if (show && tiendaData) {
      setForm({
        reg: tiendaData.reg || '',
        tienda: tiendaData.tienda || '',
        piso: tiendaData.piso || '',
        inquilino: tiendaData.inquilino || '',
        situacion: tiendaData.situacion || '',
        ruc: tiendaData.ruc || '',
        dni: tiendaData.dni || '',
        representante: tiendaData.representante || '',
        telefono: tiendaData.telefono || '',
        alquileres: tiendaData.alquileres || '',
        mantenimiento: tiendaData.mantenimiento || '',
        upe: tiendaData.upe || ''
      });
    }
  }, [show, tiendaData]);

  if (!show) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    onSave({ ...form });
  };

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '800px' }}>
        <div className="modal-content" style={{ width: '800px', height: '860px', display: 'flex', flexDirection: 'column' }}>
          {/* Header */}
          <div className="modal-header text-white" style={{ backgroundColor: '#0d6efd', flexShrink: 0 }}>
            <h5 className="modal-title fw-bold">MODIFICAR TIENDA</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          {/* Body */}
          <div className="modal-body" style={{ backgroundColor: '#f5f5f5', overflowY: 'auto', flex: 1 }}>
            {/* Sección 1: Información General */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">INFORMACIÓN GENERAL</h6>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">R.U.C:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="ruc"
                    value={form.ruc}
                    onChange={handleChange}
                  />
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
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">DNI:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="dni"
                    value={form.dni}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">N°ORDEN:</label>
                  <select className="form-select form-select-sm" name="nOrden" value={form.nOrden || ''} onChange={handleChange}>
                    <option value="">Seleccionar...</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                  </select>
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
                    type="text"
                    className="form-control form-control-sm"
                    name="fechaInicio"
                    value={form.fechaInicio || ''}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">FECHA FINAL:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="fechaFinal"
                    value={form.fechaFinal || ''}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">N° DE MESES:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="meses"
                    value={form.meses || ''}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">METRAJE:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="metraje"
                    value={form.metraje || ''}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">PISO:</label>
                  <select className="form-select form-select-sm" name="piso" value={form.piso} onChange={handleChange}>
                    <option value="">Seleccionar...</option>
                    <option value="1er PISO">1er PISO</option>
                    <option value="2do PISO">2do PISO</option>
                    <option value="3er SOTANO">3er SOTANO</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">MONEDA:</label>
                  <select className="form-select form-select-sm" name="moneda" value={form.moneda || ''} onChange={handleChange}>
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
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">CELULAR:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="celular"
                    value={form.celular || ''}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">FAX:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="fax"
                    value={form.fax || ''}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label fw-semibold small">DIRECCION:</label>
                  <input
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
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">N°PARTIDA ELECTRONICA:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="partidaElectronica"
                    value={form.partidaElectronica || ''}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">N°CARNET EXTRA:</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="carnetExtra"
                    value={form.carnetExtra || ''}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">U.P.E:</label>
                  <select className="form-select form-select-sm" name="upe" value={form.upe} onChange={handleChange}>
                    <option value="">Seleccionar...</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">REPRESENTANTE LEGAL:</label>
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
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">TIENDA LIBRE:</label>
                  <select className="form-select form-select-sm" name="tiendaLibre" value={form.tiendaLibre || ''} onChange={handleChange}>
                    <option value="">Seleccionar...</option>
                    <option value="S">S</option>
                    <option value="N">N</option>
                  </select>
                  <small className="text-muted">Seleccione "S" cuando la tienda esté libre</small>
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">ACTIVO:</label>
                  <select className="form-select form-select-sm" name="activo" value={form.activo || ''} onChange={handleChange}>
                    <option value="">Seleccionar...</option>
                    <option value="S">Activo</option>
                    <option value="N">Inactivo</option>
                  </select>
                  <small className="text-muted">Seleccione "Activo" o "Inactivo"</small>
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold small">SITUACION DE CONTRATO:</label>
                  <select className="form-select form-select-sm" name="situacionContrato" value={form.situacionContrato || ''} onChange={handleChange}>
                    <option value="">Seleccionar...</option>
                    <option value="ACTUAL">ACTUAL</option>
                    <option value="VENCIDO">VENCIDO</option>
                  </select>
                  <small className="text-muted">Seleccione "ACTUAL" cuando el contrato está vigente</small>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="modal-footer bg-light" style={{ flexShrink: 0 }}>
            <button type="button" className="btn btn-outline-secondary px-5" onClick={onClose}>
              SALIR
            </button>
            <button type="button" className="btn btn-primary px-5" style={{ backgroundColor: '#0d6efd' }} onClick={handleSave}>
              GRABAR
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalModificarTienda;
