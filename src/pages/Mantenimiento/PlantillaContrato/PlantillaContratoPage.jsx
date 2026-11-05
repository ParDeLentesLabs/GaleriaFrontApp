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

/** Fecha y hora de Lima tal como las manda la API («2026-11-05T10:30:00»). */
function fechaHora(iso) {
  if (!iso) return '—';
  const [f, h = ''] = String(iso).split('T');
  const [a, m, d] = f.split('-');
  return `${d}/${m}/${a}${h ? ` ${h.slice(0, 5)}` : ''}`;
}

/** El texto de una versión anterior, solo para leerlo: las versiones no se editan. */
function ModalVersion({ detalle, onClose }) {
  if (!detalle) return null;
  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={onClose}>
      <div className="modal-dialog modal-lg modal-dialog-scrollable modal-dialog-centered" onClick={e => e.stopPropagation()}>
        <div className="modal-content">
          <div className="modal-header py-2">
            <h6 className="modal-title fw-semibold">
              Plantilla versión {detalle.version}
              <span className="text-muted fw-normal small ms-2">
                del {fechaHora(detalle.fechaRegistro)}{detalle.usuario ? ` · ${detalle.usuario}` : ''}
              </span>
            </h6>
            <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar" />
          </div>
          <div className="modal-body">
            <p className="small text-muted">Solo lectura: los contratos que la tienen se siguen imprimiendo con este texto.</p>
            {detalle.clausulas.map(c => (
              <div key={c.numero} className="mb-3">
                <div className="fw-semibold text-primary small">{c.numero}</div>
                <div className="small" style={{ whiteSpace: 'pre-wrap' }}>{c.cuerpo}</div>
              </div>
            ))}
          </div>
          <div className="modal-footer py-2">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PlantillaContratoPage() {
  const { notify } = useToast();
  const { user } = useAuth();
  // Consulta (Lector): lee la plantilla; no la guarda (la API lo frena igual).
  const soloConsulta = esSoloConsulta(user);
  const motivo = soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined;
  const [clausulas, setClausulas] = useState([]);
  const [meta, setMeta]     = useState({ fechaModificacion: null, modificadoPor: null, version: null });
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [versiones, setVersiones] = useState([]);
  const [detalle, setDetalle]   = useState(null);
  const [abriendo, setAbriendo] = useState(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const [data, lista] = await Promise.all([
        contratoDocumentoService.obtenerPlantilla(),
        contratoDocumentoService.listarVersiones().catch(() => []),
      ]);
      setClausulas(data.clausulas ?? []);
      setMeta({ fechaModificacion: data.fechaModificacion, modificadoPor: data.modificadoPor, version: data.version ?? null });
      setVersiones(Array.isArray(lista) ? lista : []);
    } catch {
      notify('Error al cargar la plantilla de contrato.', 'danger');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  const verVersion = async (version) => {
    setAbriendo(version);
    try {
      setDetalle(await contratoDocumentoService.obtenerVersion(version));
    } catch {
      notify(`No se pudo abrir la versión ${version}.`, 'danger');
    } finally {
      setAbriendo(null);
    }
  };

  useEffect(() => { cargar(); }, [cargar]);

  const handleChange = (idx, value) => {
    setClausulas(prev => prev.map((c, i) => i === idx ? { ...c, cuerpo: value } : c));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const r = await contratoDocumentoService.guardarPlantilla(clausulas);
      notify(r?.nueva === false
        ? `No había cambios: sigue la versión ${r.version}.`
        : `Plantilla guardada como versión ${r?.version}. Los contratos ya registrados siguen con la suya.`, 'success');
      await cargar();
    } catch (e) {
      notify(e?.response?.data?.message ?? 'Error al guardar la plantilla.', 'danger');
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

      <div className="alert alert-info py-2 px-3 small mb-3">
        <i className="bi bi-bookmark-check me-1" />
        {meta.version != null ? (
          <>
            Versión vigente: <strong>{meta.version}</strong>, del <strong>{fechaHora(meta.fechaModificacion)}</strong>
            {meta.modificadoPor && <> por <strong>{meta.modificadoPor}</strong></>}.
          </>
        ) : (
          <>Todavía no hay versiones: este texto será la versión 1 al guardarlo o al imprimir el primer contrato.</>
        )}
        <div className="mt-1">
          Al guardar cambios se crea una <strong>versión nueva</strong>. Cada contrato se sigue imprimiendo con la versión que
          regía cuando se registró; los que se registren desde ahora usan la nueva.
        </div>
      </div>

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

      {!loading && versiones.length > 0 && (
        <div className="card shadow-sm mt-3 mb-4">
          <div className="card-body">
            <h6 className="fw-semibold mb-2"><i className="bi bi-clock-history me-1" />Versiones de la plantilla</h6>
            <div className="table-responsive">
              <table className="table table-sm table-bordered mb-0 align-middle">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: 80 }} className="text-center">Versión</th>
                    <th style={{ width: 150 }}>Desde</th>
                    <th>Guardada por</th>
                    <th style={{ width: 170 }} className="text-end">Contratos con esta versión</th>
                    <th style={{ width: 90 }} className="text-center">Texto</th>
                  </tr>
                </thead>
                <tbody>
                  {versiones.map(v => (
                    <tr key={v.version}>
                      <td className="text-center fw-semibold">
                        {v.version}
                        {v.version === meta.version && <span className="badge bg-success ms-1">vigente</span>}
                      </td>
                      <td className="small" style={{ fontVariantNumeric: 'tabular-nums' }}>{fechaHora(v.fechaRegistro)}</td>
                      <td className="small">{v.usuario || '—'}</td>
                      <td className="text-end small" style={{ fontVariantNumeric: 'tabular-nums' }}>{v.contratos}</td>
                      <td className="text-center">
                        <button type="button" className="btn btn-sm btn-outline-secondary py-0 px-2"
                          onClick={() => verVersion(v.version)} disabled={abriendo === v.version}>
                          {abriendo === v.version ? <ButtonSpinner /> : <i className="bi bi-eye me-1" />}Ver
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="small text-muted mt-2 mb-0">
              Los contratos de antes de las versiones quedan con la vigente la primera vez que se imprimen o cuando se guarda
              una versión nueva.
            </p>
          </div>
        </div>
      )}

      <ModalVersion detalle={detalle} onClose={() => setDetalle(null)} />
    </div>
  );
}
