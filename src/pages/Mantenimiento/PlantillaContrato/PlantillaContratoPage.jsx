import { useState, useEffect, useCallback } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { useToast } from '../../../context/ToastContext';
import contratoDocumentoService from '../../../api/services/contratoDocumentoService';
import { ButtonSpinner } from '../../../components/Spinner';

const breadcrumb = [
  { label: 'Mantenimiento', path: '/mantenimiento' },
  { label: 'Plantilla de Contrato', path: '/mantenimiento/plantilla-contrato' },
];

export default function PlantillaContratoPage() {
  const { notify } = useToast();
  const [clausulas, setClausulas] = useState([]);
  const [meta, setMeta]     = useState({ fechaModificacion: null, modificadoPor: null });
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const data = await contratoDocumentoService.obtenerPlantilla();
      setClausulas(data.clausulas ?? []);
      setMeta({ fechaModificacion: data.fechaModificacion, modificadoPor: data.modificadoPor });
    } catch {
      notify('Error al cargar la plantilla de contrato.', 'danger');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => { cargar(); }, [cargar]);

  const handleChange = (idx, value) => {
    setClausulas(prev => prev.map((c, i) => i === idx ? { ...c, cuerpo: value } : c));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await contratoDocumentoService.guardarPlantilla(clausulas);
      notify('Plantilla guardada correctamente.', 'success');
      await cargar();
    } catch {
      notify('Error al guardar la plantilla.', 'danger');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container-fluid px-3 pt-2">
      <Breadcrumb items={breadcrumb} />

      <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <h5 className="mb-0 fw-semibold">
          <i className="bi bi-file-earmark-text me-2 text-primary" />
          Plantilla de Contrato
        </h5>
        <button
          className="btn btn-primary btn-sm"
          onClick={handleSave}
          disabled={saving || loading}
        >
          {saving ? <ButtonSpinner /> : <i className="bi bi-save me-1" />}
          Guardar cambios
        </button>
      </div>

      {meta.fechaModificacion && (
        <div className="alert alert-info py-2 px-3 small mb-3">
          <i className="bi bi-clock-history me-1" />
          Última modificación:{' '}
          <strong>{new Date(meta.fechaModificacion).toLocaleString('es-PE')}</strong>
          {meta.modificadoPor && <> por <strong>{meta.modificadoPor}</strong></>}
        </div>
      )}

      {loading ? (
        <div className="text-center py-5 text-muted">
          <ButtonSpinner /> Cargando plantilla...
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="card-body">
            <p className="text-muted small mb-3">
              Edita el texto de cada cláusula. Usa los marcadores <code>{'{{PLACEHOLDER}}'}</code> para insertar datos dinámicos del contrato.
            </p>

            <div className="mb-3 p-3 border rounded bg-light small">
              <strong>Marcadores disponibles:</strong>{' '}
              {[
                '{{ARRENDADOR_NOMBRE}}', '{{ARRENDADOR_RUC}}', '{{ARRENDADOR_DIRECCION}}',
                '{{NOMBRE}}', '{{DNI}}', '{{RUC}}', '{{DIRECCION}}',
                '{{PUESTO}}', '{{PISO}}', '{{AREA}}',
                '{{MONTO}}', '{{MONTO_TEXTO}}', '{{MONEDA}}',
                '{{FECHA_INICIO}}', '{{FECHA_FIN}}', '{{MESES}}',
              ].map(m => (
                <code key={m} className="me-1 badge bg-secondary text-white">{m}</code>
              ))}
            </div>

            {clausulas.map((c, idx) => (
              <div key={c.numero} className="mb-4">
                <label className="form-label fw-semibold text-primary mb-1">
                  {c.numero}
                </label>
                <textarea
                  className="form-control form-control-sm"
                  rows={4}
                  value={c.cuerpo}
                  onChange={e => handleChange(idx, e.target.value)}
                  style={{ fontFamily: 'monospace', fontSize: '0.82rem', resize: 'vertical' }}
                />
              </div>
            ))}

            <div className="text-end mt-2">
              <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={saving || loading}
              >
                {saving ? <ButtonSpinner /> : <i className="bi bi-save me-1" />}
                Guardar cambios
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
