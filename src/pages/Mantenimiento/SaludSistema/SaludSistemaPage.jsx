import { useState, useCallback } from 'react';
import { saludSistemaService } from '../../../api/services';

const ESTADO_CONFIG = {
  ok:          { color: '#198754', bg: '#d1fae5', label: 'OK',          icon: 'bi-check-circle-fill' },
  advertencia: { color: '#fd7e14', bg: '#fff3cd', label: 'Advertencia', icon: 'bi-exclamation-triangle-fill' },
  critico:     { color: '#dc3545', bg: '#fee2e2', label: 'Crítico',     icon: 'bi-x-circle-fill' },
};

function DiskCard({ icono, titulo, metrica, descripcion }) {
  if (!metrica) return null;

  if (!metrica.disponible) {
    return (
      <div className="col-md-4 mb-4">
        <div className="card h-100 border-0 shadow-sm" style={{ borderRadius: '14px' }}>
          <div className="card-body p-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <i className={`bi ${icono} fs-4 text-secondary`} />
              <span className="fw-semibold">{titulo}</span>
            </div>
            <div className="text-center py-3 text-muted" style={{ fontSize: '0.85rem' }}>
              <i className="bi bi-wifi-off me-2" />
              No disponible
              {metrica.mensajeError && (
                <div className="mt-1 text-danger" style={{ fontSize: '0.75rem', wordBreak: 'break-word' }}>
                  {metrica.mensajeError}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const estado   = ESTADO_CONFIG[metrica.estado] || ESTADO_CONFIG.ok;
  const pct      = Math.min(metrica.porcentajeUso ?? 0, 100);
  const barColor = estado.color;

  return (
    <div className="col-md-4 mb-4">
      <div
        className="card h-100 border-0 shadow-sm"
        style={{ borderRadius: '14px', borderLeft: `4px solid ${barColor}` }}
      >
        <div className="card-body p-4">
          {/* Header */}
          <div className="d-flex align-items-center justify-content-between mb-3">
            <div className="d-flex align-items-center gap-2">
              <i className={`bi ${icono} fs-4`} style={{ color: barColor }} />
              <span className="fw-semibold" style={{ fontSize: '0.95rem' }}>{titulo}</span>
            </div>
            <span
              className="badge"
              style={{ background: estado.bg, color: estado.color, fontSize: '0.72rem', padding: '4px 8px' }}
            >
              <i className={`bi ${estado.icon} me-1`} />
              {estado.label}
            </span>
          </div>

          {/* Progress bar */}
          <div className="mb-3">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <span style={{ fontSize: '0.75rem', color: '#6c757d' }}>Uso de partición</span>
              <span className="fw-bold" style={{ fontSize: '0.9rem', color: barColor }}>{pct.toFixed(1)}%</span>
            </div>
            <div className="progress" style={{ height: '10px', borderRadius: '8px', background: '#e9ecef' }}>
              <div
                className="progress-bar"
                style={{
                  width: `${pct}%`,
                  background: barColor,
                  borderRadius: '8px',
                  transition: 'width 0.6s ease',
                }}
              />
            </div>
          </div>

          {/* Numbers */}
          <div className="row g-2 mb-3">
            <div className="col-4 text-center">
              <div style={{ fontSize: '0.7rem', color: '#6c757d', textTransform: 'uppercase' }}>Total</div>
              <div className="fw-semibold" style={{ fontSize: '0.9rem' }}>{metrica.totalGB?.toFixed(1)} GB</div>
            </div>
            <div className="col-4 text-center" style={{ borderLeft: '1px solid #dee2e6', borderRight: '1px solid #dee2e6' }}>
              <div style={{ fontSize: '0.7rem', color: '#6c757d', textTransform: 'uppercase' }}>Usado</div>
              <div className="fw-semibold" style={{ fontSize: '0.9rem', color: barColor }}>{metrica.usadoGB?.toFixed(2)} GB</div>
            </div>
            <div className="col-4 text-center">
              <div style={{ fontSize: '0.7rem', color: '#6c757d', textTransform: 'uppercase' }}>Libre</div>
              <div className="fw-semibold" style={{ fontSize: '0.9rem', color: '#198754' }}>{metrica.libreGB?.toFixed(1)} GB</div>
            </div>
          </div>

          {/* Extra info */}
          {metrica.archivos != null && (
            <div
              className="d-flex align-items-center gap-2 p-2 rounded"
              style={{ background: '#f8f9fa', fontSize: '0.8rem' }}
            >
              <i className="bi bi-files text-primary" />
              <span>{metrica.archivos} archivo{metrica.archivos !== 1 ? 's' : ''} en la carpeta</span>
            </div>
          )}

          {/* Description */}
          {descripcion && (
            <div className="mt-2 text-muted" style={{ fontSize: '0.75rem' }}>
              {descripcion}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AlertaBanner({ data }) {
  if (!data) return null;

  const alertas = [
    data.discoServidor,
    data.discoUploads,
    data.discoBaseDatos,
  ].filter(m => m?.disponible && (m.estado === 'critico' || m.estado === 'advertencia'));

  if (alertas.length === 0) return null;

  const esCritico = alertas.some(m => m.estado === 'critico');

  return (
    <div
      className="alert d-flex align-items-start gap-3 mb-4"
      style={{
        background: esCritico ? '#fee2e2' : '#fff3cd',
        border: `1px solid ${esCritico ? '#fca5a5' : '#fde68a'}`,
        borderRadius: '12px',
      }}
    >
      <i
        className={`bi ${esCritico ? 'bi-exclamation-octagon-fill' : 'bi-exclamation-triangle-fill'} fs-5 flex-shrink-0 mt-1`}
        style={{ color: esCritico ? '#dc3545' : '#fd7e14' }}
      />
      <div>
        <div className="fw-semibold mb-1" style={{ color: esCritico ? '#991b1b' : '#92400e', fontSize: '0.9rem' }}>
          {esCritico ? '🚨 Espacio en disco crítico' : '⚠️ Espacio en disco bajo'}
        </div>
        <div style={{ fontSize: '0.82rem', color: '#374151' }}>
          {alertas.length === 1
            ? 'Una métrica superó el umbral recomendado.'
            : `${alertas.length} métricas superaron el umbral recomendado.`}{' '}
          Considera liberar espacio pronto para evitar fallos en el sistema.
        </div>
      </div>
    </div>
  );
}

export default function SaludSistemaPage() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await saludSistemaService.get();
      setData(result);
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || 'Error al consultar el estado del sistema.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Carga inicial automática
  useState(() => { cargar(); }, []);

  const ultimaActualizacion = data?.consultadoEn
    ? new Date(data.consultadoEn).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'medium' })
    : null;

  return (
    <div className="container-fluid py-4" style={{ maxWidth: '1100px' }}>

      {/* Encabezado */}
      <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-3">
        <div>
          <h4 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <i className="bi bi-hdd-rack-fill text-primary" />
            Estado del Sistema
          </h4>
          <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>
            Espacio en disco del servidor, uploads y base de datos
          </p>
        </div>
        <div className="d-flex align-items-center gap-3">
          {ultimaActualizacion && (
            <span className="text-muted" style={{ fontSize: '0.78rem' }}>
              <i className="bi bi-clock me-1" />
              {ultimaActualizacion}
            </span>
          )}
          {data?.entorno && (
            <span
              className="badge"
              style={{
                background: data.entorno === 'Production' ? '#fee2e2' : '#dbeafe',
                color:      data.entorno === 'Production' ? '#991b1b' : '#1e40af',
                fontSize: '0.75rem',
              }}
            >
              {data.entorno}
            </span>
          )}
          <button
            className="btn btn-outline-primary btn-sm"
            onClick={cargar}
            disabled={loading}
            style={{ borderRadius: '8px' }}
          >
            {loading
              ? <><span className="spinner-border spinner-border-sm me-1" />Consultando...</>
              : <><i className="bi bi-arrow-clockwise me-1" />Actualizar</>
            }
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" style={{ borderRadius: '12px' }}>
          <i className="bi bi-exclamation-circle-fill" />
          {error}
        </div>
      )}

      {/* Alerta global si hay algo crítico */}
      {!loading && data && <AlertaBanner data={data} />}

      {/* Skeleton mientras carga */}
      {loading && !data && (
        <div className="row">
          {[1, 2, 3].map(i => (
            <div key={i} className="col-md-4 mb-4">
              <div className="card border-0 shadow-sm" style={{ borderRadius: '14px', height: '220px' }}>
                <div className="card-body p-4">
                  <div className="placeholder-glow">
                    <span className="placeholder col-6 mb-3" style={{ height: '20px', display: 'block', borderRadius: '6px' }} />
                    <span className="placeholder col-12 mb-2" style={{ height: '10px', display: 'block', borderRadius: '4px' }} />
                    <span className="placeholder col-12 mb-3" style={{ height: '10px', display: 'block', borderRadius: '4px' }} />
                    <div className="row g-2">
                      <div className="col-4"><span className="placeholder col-12" style={{ height: '40px', display: 'block', borderRadius: '6px' }} /></div>
                      <div className="col-4"><span className="placeholder col-12" style={{ height: '40px', display: 'block', borderRadius: '6px' }} /></div>
                      <div className="col-4"><span className="placeholder col-12" style={{ height: '40px', display: 'block', borderRadius: '6px' }} /></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cards */}
      {data && (
        <div className="row">
          <DiskCard
            icono="bi-hdd-stack-fill"
            titulo="Disco del Servidor"
            metrica={data.discoServidor}
            descripcion="Partición principal donde corren los contenedores Docker y la API."
          />
          <DiskCard
            icono="bi-folder2-open"
            titulo="Uploads de Tiendas"
            metrica={data.discoUploads}
            descripcion="Imágenes y PDFs subidos desde el módulo de Tiendas (bind-mount en el VPS)."
          />
          <DiskCard
            icono="bi-database-fill"
            titulo="Base de Datos SQL Server"
            metrica={data.discoBaseDatos}
            descripcion="Partición donde SQL Server almacena los archivos .mdf y .ldf de la base de datos."
          />
        </div>
      )}

      {/* Leyenda de umbrales */}
      <div
        className="mt-2 p-3 rounded"
        style={{ background: '#f8f9fa', border: '1px solid #e9ecef', fontSize: '0.78rem', color: '#6c757d' }}
      >
        <i className="bi bi-info-circle me-2" />
        <strong>Umbrales:</strong>{' '}
        <span className="me-3">✅ Normal: &lt; 85%</span>
        <span className="me-3">⚠️ Advertencia: 85–94%</span>
        <span>🚨 Crítico: ≥ 95%</span>
      </div>
    </div>
  );
}
