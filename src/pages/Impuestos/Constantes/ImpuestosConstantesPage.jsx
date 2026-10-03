import React, { useState, useEffect, useCallback } from 'react';
import impuestosService from '../../../api/services/impuestosService';
import '../../../styles/pages/NuevosModulos.css';
import { ButtonSpinner } from '../../../components/Spinner';
import { baseSoles, netoDe, tributoDe } from '../calculoFoxpro';

export default function ImpuestosConstantesPage() {
  const [form, setForm]       = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState(null);
  const [success, setSuccess] = useState('');

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const res = await impuestosService.obtenerConstantes();
      setForm({
        porcentajeRenta: res?.porcentajeRenta ?? 5,
        porcentajeIGV:   res?.porcentajeIGV   ?? 18,
        uit:             res?.uit             ?? 5150,
        tasaRetencion:   res?.tasaRetencion   ?? 3,
        observacion:     res?.observacion     ?? '',
      });
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error al cargar las constantes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const guardar = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await impuestosService.guardarConstantes({
        porcentajeRenta: Number(form.porcentajeRenta),
        porcentajeIGV:   Number(form.porcentajeIGV),
        uit:             Number(form.uit),
        tasaRetencion:   Number(form.tasaRetencion),
        observacion:     form.observacion,
      });
      setSuccess('Constantes guardadas correctamente.');
      setTimeout(() => setSuccess(''), 4000);
      cargar();
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error al guardar las constantes.');
    } finally {
      setSaving(false);
    }
  };

  const numField = (field, label, suffix, min, max, helper) => (
    <div className="col-12 col-sm-6">
      <label htmlFor="impuestos-constantes-campo" className="form-label fw-semibold mb-1" style={{ fontSize: '.88rem' }}>{label}</label>
      <div className="input-group input-group-sm">
        <input id="impuestos-constantes-campo"
          type="number" className="form-control"
          min={min} max={max} step={0.01}
          value={form[field] ?? ''}
          onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
        />
        <span className="input-group-text">{suffix}</span>
      </div>
      {helper && <div className="form-text" style={{ fontSize: '.75rem' }}>{helper}</div>}
    </div>
  );

  return (
    <div className="nm-page" style={{ maxWidth: 820, margin: '0 auto' }}>
      {/* Header */}
      <div className="nm-header d-flex align-items-center justify-content-between mb-3">
        <div>
          <h5 className="nm-header-title"><i className="bi bi-percent me-2 text-primary" />Constantes de Impuestos</h5>
          <p className="nm-header-subtitle">
            Tasas y valores base para el cálculo de arrendamiento SUNAT — tabla <code>iconsta</code> del sistema FoxPro.
          </p>
        </div>
      </div>

      {error && (
        <div className="nm-alert-bar nm-alert-bar--danger mb-3">
          <span className="nm-alert-bar__icon"><i className="bi bi-exclamation-circle-fill" /></span>
          <div style={{ flex: 1 }}>
            <p className="nm-alert-bar__title mb-0">{error}</p>
          </div>
          <button className="btn-close btn-close-sm" onClick={() => setError(null)} style={{ flexShrink: 0 }} />
        </div>
      )}
      {success && (
        <div className="nm-alert-bar nm-alert-bar--info mb-3" style={{ background: '#f0fdf4', border: '1px solid #86efac', color: '#065f46' }}>
          <span className="nm-alert-bar__icon"><i className="bi bi-check-circle-fill" /></span>
          <div><p className="nm-alert-bar__title mb-0">{success}</p></div>
        </div>
      )}

      {loading ? (
        <div className="nm-form-section">
          <div className="nm-form-section__body">
            {[1,2,3].map(n => <div key={n} className="nm-skeleton nm-skeleton-row" style={{ margin: '.6rem 0' }} />)}
          </div>
        </div>
      ) : (
        <form onSubmit={guardar}>
          {/* Tasas */}
          <div className="nm-form-section">
            <div className="nm-form-section__header">
              <i className="bi bi-sliders" />Tasas tributarias vigentes
            </div>
            <div className="nm-form-section__body">
              <div className="row g-3">
                {numField('porcentajeRenta', 'Renta 1ra Categoría', '%', 0, 100,
                  'Tasa efectiva sobre el alquiler devengado de cada mes (habitualmente 5%: 6.25% sobre el 80%).')}
                {numField('porcentajeIGV', 'IGV', '%', 0, 100,
                  'Solo si el alquiler incluye IGV (arrendador que emite factura). Persona natural con renta de 1ra categoría: 0%.')}
                {numField('tasaRetencion', 'Tasa de Retención', '%', 0, 100,
                  'Retención en la fuente aplicada por el arrendatario.')}
                {numField('uit', 'UIT', 'S/', 1000, 20000,
                  `Unidad Impositiva Tributaria. Año ${new Date().getFullYear()}.`)}
              </div>
            </div>
          </div>

          {/* Vista previa con las reglas de FoxPro (las mismas del servidor): todo sube al sol entero */}
          {form.porcentajeRenta !== '' && form.porcentajeIGV !== '' && (
            <div className="nm-form-section mb-3">
              <div className="nm-form-section__header">
                <i className="bi bi-calculator" />Vista previa (ejemplo: contrato de US$ 170 con TC 3.370)
              </div>
              <div className="nm-form-section__body">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                  {(() => {
                    const base  = baseSoles('DOLARES', 170, 3.37);
                    const neto  = netoDe(base, form.porcentajeIGV);
                    return [
                      { label: 'Soles', value: `S/ ${base.toFixed(2)}` },
                      { label: 'IGV', value: `S/ ${(base - neto).toFixed(2)}` },
                      { label: 'Neto', value: `S/ ${neto.toFixed(2)}` },
                      { label: 'Impuesto', value: `S/ ${tributoDe(neto, form.porcentajeRenta).toFixed(2)}` },
                    ];
                  })().map(({ label, value }) => (
                    <div key={label} style={{ textAlign: 'center', minWidth: 100 }}>
                      <div style={{ fontSize: '.75rem', color: '#6b7280', textTransform: 'uppercase', fontWeight: 600 }}>{label}</div>
                      <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#1a2340' }}>{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Observaciones */}
          <div className="nm-form-section mb-3">
            <div className="nm-form-section__header">
              <i className="bi bi-chat-left-text" />Observaciones
            </div>
            <div className="nm-form-section__body">
              <textarea
                className="form-control form-control-sm"
                rows={3}
                placeholder="Notas adicionales sobre la configuración tributaria..."
                value={form.observacion || ''}
                onChange={e => setForm(f => ({ ...f, observacion: e.target.value }))}
              />
            </div>
          </div>

          <div className="d-flex gap-2 flex-wrap">
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving
                ? <><ButtonSpinner />Guardando...</>
                : <><i className="bi bi-save me-1" />Guardar constantes</>
              }
            </button>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={cargar} disabled={loading}>
              <i className="bi bi-arrow-clockwise me-1" />Recargar
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
