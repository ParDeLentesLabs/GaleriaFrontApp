import { useState, useEffect, useCallback } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { useToast } from '../../../context/ToastContext';
import contratoDocumentoService from '../../../api/services/contratoDocumentoService';
import { ButtonSpinner } from '../../../components/Spinner';
import useAuth from '../../../hooks/useAuth';
import { esSoloConsulta, MOTIVO_SOLO_CONSULTA } from '../../../utils/roleUtils';

const breadcrumb = [
  { label: 'Mantenimiento', path: '/mantenimiento' },
  { label: 'Plantilla de Contrato', path: '/mantenimiento/plantilla-contrato' },
];

// Marcadores que reemplaza el backend (ContratoHelper.Resolver), con un ejemplo de salida.
const MARCADORES = [
  { grupo: 'Arrendador (empresa)', items: [
    ['{{ARRENDADOR_NOMBRE}}', 'Yheason S. NINA CHIPANA'],
    ['{{ARRENDADOR_RUC}}', '10404787972'],
    ['{{ARRENDADOR_DIRECCION}}', 'Jr. Antonio Bazo Nº 1140'],
  ]},
  { grupo: 'Arrendatario (cliente)', items: [
    ['{{ARRENDATARIO_NOMBRE}}', 'Roger VERONICA QUISPE'],
    ['{{ARRENDATARIO_DNI}}', '76178821 (o el RUC si no tiene DNI)'],
    ['{{DNI}}', '76178821'],
    ['{{RUC}}', '10761788211'],
    ['{{DIRECCION}}', 'Calle Sargento Enrique Villar 563'],
  ]},
  { grupo: 'Tienda', items: [
    ['{{TIENDA_PUESTO}}', '02'],
    ['{{TIENDA_UPE}}', '19'],
    ['{{TIENDA_PISO}}', 'La Victoria'],
    ['{{TIENDA_AREA}}', '4.50'],
  ]},
  { grupo: 'Plazo y fechas del contrato', items: [
    ['{{PLAZO_MESES_NUM}}', '03'],
    ['{{PLAZO_MESES_TEXTO}}', 'TRES'],
    ['{{FECHA_INICIO_DIA}}', '01'],
    ['{{FECHA_INICIO_MES}}', 'Abril'],
    ['{{FECHA_INICIO_ANNO}}', '2026'],
    ['{{FECHA_INICIO_ANNO_TEXTO}}', 'Dos Mil Veintiséis'],
    ['{{FECHA_INICIO}}', '01 de Abril del 2026'],
    ['{{FECHA_FIN_DIA}}', '30'],
    ['{{FECHA_FIN_MES}}', 'Junio'],
    ['{{FECHA_FIN_ANNO}}', '2026'],
    ['{{FECHA_FIN}}', '30 de Junio del 2026'],
  ]},
  { grupo: 'Monto mensual', items: [
    ['{{MONEDA_SIMBOLO}}', 'USD$ o S/'],
    ['{{MONEDA_NOMBRE}}', 'Dólares Americanos o Soles'],
    ['{{MONTO_NUM}}', '150.00'],
    ['{{MONTO_TEXTO}}', 'Ciento cincuenta y 00/100'],
  ]},
  { grupo: 'Fecha en que se genera el documento', items: [
    ['{{FECHA_ACTUAL_DIA}}', '04'],
    ['{{FECHA_ACTUAL_MES}}', 'Setiembre'],
    ['{{FECHA_ACTUAL_ANNO}}', '2026'],
    ['{{FECHA_ACTUAL_ANNO_TEXTO}}', 'Dos Mil Veintiséis'],
  ]},
];

export default function PlantillaContratoPage() {
  const { notify } = useToast();
  const { user } = useAuth();
  // Consulta (Lector): lee la plantilla; no la guarda (la API lo frena igual).
  const soloConsulta = esSoloConsulta(user);
  const motivo = soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined;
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
          disabled={saving || loading || soloConsulta}
          title={motivo}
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
              <div className="fw-semibold mb-2">
                Marcadores disponibles
                <span className="text-muted fw-normal ms-2">(pasa el cursor sobre cada uno para ver un ejemplo)</span>
              </div>
              {MARCADORES.map(g => (
                <div key={g.grupo} className="mb-1">
                  <span className="text-muted me-2">{g.grupo}:</span>
                  {g.items.map(([m, ejemplo]) => (
                    <code key={m} className="me-1 mb-1 badge bg-secondary text-white" title={`Ejemplo: ${ejemplo}`}>{m}</code>
                  ))}
                </div>
              ))}
            </div>

            {clausulas.map((c, idx) => (
              <div key={c.numero} className="mb-4">
                <label className="form-label fw-semibold text-primary mb-1" htmlFor={`clausula-${idx}`}>
                  {c.numero}
                </label>
                <textarea
                  id={`clausula-${idx}`}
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
                disabled={saving || loading || soloConsulta}
                title={motivo}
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
