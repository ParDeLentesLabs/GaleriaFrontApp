import React, { useState, useEffect, useCallback } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { configuracionGaleriaService } from '../../../api/services';
import { ButtonSpinner, SectionSpinner } from '../../../components/Spinner';

const breadcrumbItems = [
  { label: 'Mantenimiento', path: '/mantenimiento' },
  { label: 'Configuración de Galería', path: '/mantenimiento/configuracion-galeria' },
];

function Campo({ label, name, value, onChange, type = 'text', placeholder = '' }) {
  return (
    <div className="mb-2">
      <label htmlFor="configuracion-galeria-campo" className="form-label form-label-sm fw-semibold">{label}</label>
      <input id="configuracion-galeria-campo"
        className="form-control form-control-sm"
        type={type}
        name={name}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        step={type === 'number' ? 'any' : undefined}
      />
    </div>
  );
}

export default function ConfiguracionGaleriaPage() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await configuracionGaleriaService.get();
      setConfig(data);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error al cargar la configuración.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    const parsed = type === 'number' ? (value === '' ? null : Number(value)) : value;
    setConfig(prev => ({ ...prev, [name]: parsed }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const updated = await configuracionGaleriaService.update(config);
      setConfig(updated);
      setSuccessMsg('Configuración guardada correctamente.');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error al guardar la configuración.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container-fluid py-3">
      <Breadcrumb items={breadcrumbItems} />

      <div className="d-flex align-items-center justify-content-between mb-3 mt-2 flex-wrap gap-2">
        <h5 className="mb-0 fw-semibold">
          <i className="bi bi-gear me-2 text-primary"></i>Configuración de Galería
        </h5>
        <button
          className="btn btn-primary btn-sm"
          onClick={handleSave}
          disabled={saving || loading || !config}
        >
          {saving ? <ButtonSpinner /> : <i className="bi bi-floppy me-1"></i>}
          Guardar todo
        </button>
      </div>

      {error && (
        <div className="alert alert-danger py-2 mb-3 d-flex align-items-center justify-content-between">
          <span><i className="bi bi-exclamation-circle me-1"></i>{error}</span>
          <button className="btn-close" onClick={() => setError(null)} />
        </div>
      )}
      {successMsg && (
        <div className="alert alert-success py-2 mb-3">
          <i className="bi bi-check-circle me-1"></i>{successMsg}
        </div>
      )}

      {loading ? (
        <SectionSpinner message="Cargando configuración..." />
      ) : !config ? null : (
        <div className="row g-3">

          {/* Documentos */}
          <div className="col-12 col-lg-6">
            <div className="card h-100">
              <div className="card-header d-flex align-items-center gap-2 py-2">
                <i className="bi bi-file-earmark text-primary"></i>
                <span className="fw-semibold small">Documentos</span>
              </div>
              <div className="card-body">
                <Campo
                  label="Tipos de imagen permitidos"
                  name="docTiposImagenPermitidos"
                  value={config.docTiposImagenPermitidos}
                  onChange={handleChange}
                  placeholder="jpg,jpeg,png,webp"
                />
                <Campo
                  label="Máx. imágenes por local"
                  name="docMaxImagenes"
                  value={config.docMaxImagenes}
                  onChange={handleChange}
                  type="number"
                />
                <Campo
                  label="Máx. PDFs por local"
                  name="docMaxPDFs"
                  value={config.docMaxPDFs}
                  onChange={handleChange}
                  type="number"
                />
                <Campo
                  label="Tamaño máximo por archivo (MB)"
                  name="docTamanioMaximoMB"
                  value={config.docTamanioMaximoMB}
                  onChange={handleChange}
                  type="number"
                />
              </div>
            </div>
          </div>

          {/* Información de la Empresa */}
          <div className="col-12 col-lg-6">
            <div className="card h-100">
              <div className="card-header d-flex align-items-center gap-2 py-2">
                <i className="bi bi-building text-success"></i>
                <span className="fw-semibold small">Información de la Empresa</span>
              </div>
              <div className="card-body">
                <Campo
                  label="Razón Social"
                  name="razonSocial"
                  value={config.razonSocial}
                  onChange={handleChange}
                />
                <Campo
                  label="RUC"
                  name="ruc"
                  value={config.ruc}
                  onChange={handleChange}
                />
                <Campo
                  label="Dirección"
                  name="direccion"
                  value={config.direccion}
                  onChange={handleChange}
                />
                <Campo
                  label="Teléfono"
                  name="telefono"
                  value={config.telefono}
                  onChange={handleChange}
                />
                <Campo
                  label="Email"
                  name="email"
                  value={config.email}
                  onChange={handleChange}
                  type="email"
                />
              </div>
            </div>
          </div>

          {/* Financiero */}
          <div className="col-12 col-lg-6">
            <div className="card h-100">
              <div className="card-header d-flex align-items-center gap-2 py-2">
                <i className="bi bi-currency-dollar text-warning"></i>
                <span className="fw-semibold small">Financiero</span>
              </div>
              <div className="card-body">
                <div className="mb-2">
                  <label htmlFor="configuracion-galeria-moneda-por-defecto" className="form-label form-label-sm fw-semibold">Moneda por defecto</label>
                  <select id="configuracion-galeria-moneda-por-defecto"
                    className="form-select form-select-sm"
                    name="monedaDefecto"
                    value={config.monedaDefecto ?? ''}
                    onChange={handleChange}
                  >
                    <option value="SOLES">SOLES — Sol Peruano</option>
                    <option value="DOLARES">DOLARES — Dólar Americano</option>
                  </select>
                </div>
                <Campo
                  label="Tasa de mora diaria (%)"
                  name="tasaMoraDiaria"
                  value={config.tasaMoraDiaria}
                  onChange={handleChange}
                  type="number"
                />
                <Campo
                  label="Días de gracia al vencimiento"
                  name="diasGraciaVencimiento"
                  value={config.diasGraciaVencimiento}
                  onChange={handleChange}
                  type="number"
                />
              </div>
            </div>
          </div>

          {/* Comprobantes */}
          <div className="col-12 col-lg-6">
            <div className="card h-100">
              <div className="card-header d-flex align-items-center gap-2 py-2">
                <i className="bi bi-receipt text-info"></i>
                <span className="fw-semibold small">Comprobantes</span>
              </div>
              <div className="card-body">
                <Campo
                  label="Prefijo de recibo"
                  name="prefixRecibo"
                  value={config.prefixRecibo}
                  onChange={handleChange}
                  placeholder="Ej: REC-"
                />
                {config.fechaActualizacion && (
                  <p className="text-muted small mt-3 mb-0">
                    <i className="bi bi-clock me-1"></i>
                    Última actualización:{' '}
                    {new Date(config.fechaActualizacion).toLocaleString('es-PE')}
                  </p>
                )}
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
