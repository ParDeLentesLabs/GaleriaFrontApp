import React, { useState, useEffect, useCallback } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { configuracionGaleriaService } from '../../../api/services';
import { ButtonSpinner, SectionSpinner } from '../../../components/Spinner';

const breadcrumbItems = [
  { label: 'Mantenimiento', path: '/mantenimiento' },
  { label: 'Configuración de Galería', path: '/mantenimiento/configuracion-galeria' },
];

/**
 * sinUso: el dato se guarda pero ningún cálculo lo usa todavía (revisión funcional del 07/12/2026). Se muestra
 * deshabilitado y con el motivo, para que nadie crea que el sistema lo aplica.
 */
function Campo({ label, name, value, onChange, type = 'text', placeholder = '', sinUso = '' }) {
  const id = `configuracion-galeria-${name}`;
  return (
    <div className="mb-2">
      <label htmlFor={id} className="form-label form-label-sm fw-semibold">
        {label}
        {sinUso && <span className="badge text-bg-light border ms-2 fw-normal">Todavía no se usa</span>}
      </label>
      <input id={id}
        className="form-control form-control-sm"
        type={type}
        name={name}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        step={type === 'number' ? 'any' : undefined}
        disabled={!!sinUso}
        aria-describedby={sinUso ? `${id}-sin-uso` : undefined}
      />
      {sinUso && <small id={`${id}-sin-uso`} className="form-text text-muted d-block">{sinUso}</small>}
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
                  <label htmlFor="configuracion-galeria-moneda-por-defecto" className="form-label form-label-sm fw-semibold">
                    Moneda por defecto
                    <span className="badge text-bg-light border ms-2 fw-normal">Todavía no se usa</span>
                  </label>
                  <select id="configuracion-galeria-moneda-por-defecto"
                    className="form-select form-select-sm"
                    name="monedaDefecto"
                    value={config.monedaDefecto ?? ''}
                    onChange={handleChange}
                    disabled
                    aria-describedby="configuracion-galeria-moneda-sin-uso"
                  >
                    <option value="SOLES">SOLES — Sol Peruano</option>
                    <option value="DOLARES">DOLARES — Dólar Americano</option>
                  </select>
                  <small id="configuracion-galeria-moneda-sin-uso" className="form-text text-muted d-block">
                    La moneda la decide cada contrato.
                  </small>
                </div>
                <Campo
                  label="Tasa de mora diaria (%)"
                  name="tasaMoraDiaria"
                  value={config.tasaMoraDiaria}
                  onChange={handleChange}
                  type="number"
                  sinUso="El sistema no calcula mora: queda pendiente saber si FoxPro la cobraba."
                />
                <Campo
                  label="Días de gracia al vencimiento"
                  name="diasGraciaVencimiento"
                  value={config.diasGraciaVencimiento}
                  onChange={handleChange}
                  type="number"
                  sinUso="Va con la mora, que todavía no se calcula."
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
                  sinUso="Los números de recibo (CO-, CM-, EC1-) salen de Mantenimiento → Series."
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
