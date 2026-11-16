import { useState, useCallback, useEffect, useContext, useMemo } from 'react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, Cell, LabelList,
  AreaChart, Area, CartesianGrid,
} from 'recharts';
import { saludSistemaService } from '../../../api/services';
import { AuthContext } from '../../../context/AuthContext';
import { resolveEffectiveRole } from '../../../utils/roleUtils';

const ADMIN_ROLES = new Set(['SuperAdmin', 'AdminGaleria']);

const ESTADO_CONFIG = {
  ok:          { color: '#198754', bg: '#d1fae5', label: 'OK',          icon: 'bi-check-circle-fill' },
  advertencia: { color: '#fd7e14', bg: '#fff3cd', label: 'Advertencia', icon: 'bi-exclamation-triangle-fill' },
  critico:     { color: '#dc3545', bg: '#fee2e2', label: 'Crítico',     icon: 'bi-x-circle-fill' },
};

const CARD_STYLE = { borderRadius: '14px' };

const fmtMB = (mb) => {
  const n = Number(mb) || 0;
  if (n >= 1024) return `${(n / 1024).toFixed(2)} GB`;
  return `${n.toFixed(n < 10 ? 1 : 0)} MB`;
};

const fmtInt = (n) => Number(n || 0).toLocaleString('es-PE');

function EstadoBadge({ estado }) {
  const cfg = ESTADO_CONFIG[estado] || ESTADO_CONFIG.ok;
  return (
    <span className="badge" style={{ background: cfg.bg, color: cfg.color, fontSize: '0.72rem', padding: '4px 8px' }}>
      <i className={`bi ${cfg.icon} me-1`} />{cfg.label}
    </span>
  );
}

function CardShell({ icono, titulo, subtitulo, estado, children, className = 'col-12', accent }) {
  const color = accent || (ESTADO_CONFIG[estado]?.color ?? '#0d6efd');
  return (
    <div className={`${className} mb-4`}>
      <div className="card h-100 border-0 shadow-sm" style={{ ...CARD_STYLE, borderLeft: `4px solid ${color}` }}>
        <div className="card-body p-4">
          <div className="d-flex align-items-start justify-content-between mb-3 gap-2">
            <div className="d-flex align-items-center gap-2">
              <i className={`bi ${icono} fs-4`} style={{ color }} />
              <div>
                <div className="fw-semibold" style={{ fontSize: '0.95rem' }}>{titulo}</div>
                {subtitulo && <div className="text-muted" style={{ fontSize: '0.76rem' }}>{subtitulo}</div>}
              </div>
            </div>
            {estado && <EstadoBadge estado={estado} />}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

function NoDisponible({ mensaje }) {
  return (
    <div className="text-center py-3 text-muted" style={{ fontSize: '0.85rem' }}>
      <i className="bi bi-wifi-off me-2" />No disponible
      {mensaje && <div className="mt-1 text-danger" style={{ fontSize: '0.75rem', wordBreak: 'break-word' }}>{mensaje}</div>}
    </div>
  );
}

// ── Discos (existente) ────────────────────────────────────────────────────────
function DiskCard({ icono, titulo, metrica, descripcion }) {
  if (!metrica) return null;

  if (!metrica.disponible) {
    return (
      <CardShell className="col-md-4" icono={icono} titulo={titulo} accent="#6c757d">
        <NoDisponible mensaje={metrica.mensajeError} />
      </CardShell>
    );
  }

  const estado   = ESTADO_CONFIG[metrica.estado] || ESTADO_CONFIG.ok;
  const pct      = Math.min(metrica.porcentajeUso ?? 0, 100);
  const barColor = estado.color;

  return (
    <CardShell className="col-md-4" icono={icono} titulo={titulo} estado={metrica.estado}>
      <div className="mb-3">
        <div className="d-flex justify-content-between align-items-center mb-1">
          <span style={{ fontSize: '0.75rem', color: '#6c757d' }}>Uso de partición</span>
          <span className="fw-bold" style={{ fontSize: '0.9rem', color: barColor }}>{pct.toFixed(1)}%</span>
        </div>
        <div className="progress" style={{ height: '10px', borderRadius: '8px', background: '#e9ecef' }}>
          <div className="progress-bar" style={{ width: `${pct}%`, background: barColor, borderRadius: '8px', transition: 'width 0.6s ease' }} />
        </div>
      </div>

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

      {metrica.archivos != null && (
        <div className="d-flex align-items-center gap-2 p-2 rounded" style={{ background: '#f8f9fa', fontSize: '0.8rem' }}>
          <i className="bi bi-files text-primary" />
          <span>{metrica.archivos} archivo{metrica.archivos !== 1 ? 's' : ''} en la carpeta</span>
        </div>
      )}

      {descripcion && <div className="mt-2 text-muted" style={{ fontSize: '0.75rem' }}>{descripcion}</div>}
    </CardShell>
  );
}

// ── SQL Server: memoria ───────────────────────────────────────────────────────
function StatTile({ label, value, hint, color }) {
  return (
    <div className="col-6 col-md-4">
      <div className="p-2 rounded h-100" style={{ background: '#f8f9fa' }}>
        <div style={{ fontSize: '0.68rem', color: '#6c757d', textTransform: 'uppercase', letterSpacing: '0.03em' }}>{label}</div>
        <div className="fw-bold" style={{ fontSize: '1.05rem', color: color || '#212529' }}>{value}</div>
        {hint && <div className="text-muted" style={{ fontSize: '0.7rem' }}>{hint}</div>}
      </div>
    </div>
  );
}

function SqlMemoriaCard({ sql }) {
  const m = sql?.memoria;
  if (!sql?.disponible || !m?.disponible) {
    return (
      <CardShell className="col-lg-6" icono="bi-memory" titulo="SQL Server · Memoria" accent="#6c757d">
        <NoDisponible mensaje={sql?.mensajeError || m?.mensajeError} />
      </CardShell>
    );
  }

  const sinLimite = m.maxServerMemoryMB == null;
  const data = [
    { name: 'En uso',       mb: m.totalMB,       color: '#0d6efd' },
    { name: 'Objetivo',     mb: m.targetMB,      color: '#6ea8fe' },
    { name: 'Recomendado',  mb: m.recomendadoMB, color: '#198754' },
    { name: sinLimite ? 'Límite (sin fijar)' : 'Límite configurado', mb: sinLimite ? m.ramVistaMB : m.maxServerMemoryMB, color: sinLimite ? '#fd7e14' : '#6c757d' },
    { name: 'RAM vista',    mb: m.ramVistaMB,    color: '#adb5bd' },
  ];

  const inicio = sql.inicioServicio
    ? new Date(sql.inicioServicio).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' })
    : null;

  return (
    <CardShell
      className="col-lg-6"
      icono="bi-memory"
      titulo="SQL Server · Memoria"
      subtitulo={`${sql.version ? `v${sql.version} · ` : ''}${inicio ? `en línea desde ${inicio}` : ''}`}
      estado={m.estado}
    >
      <div style={{ width: '100%', height: 190 }}>
        <ResponsiveContainer>
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 70, bottom: 4, left: 4 }}>
            <XAxis type="number" hide domain={[0, 'dataMax']} />
            <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v) => [fmtMB(v), 'Memoria']} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
            <Bar dataKey="mb" barSize={16} radius={[0, 6, 6, 0]} isAnimationActive={false}>
              {data.map((d) => <Cell key={d.name} fill={d.color} />)}
              <LabelList dataKey="mb" position="right" formatter={fmtMB} style={{ fontSize: 11, fill: '#495057' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="row g-2 mt-1">
        <StatTile label="Recomendado" value={fmtMB(m.recomendadoMB)} color="#198754" hint="max server memory" />
        <StatTile
          label="Límite actual"
          value={sinLimite ? 'Sin límite' : fmtMB(m.maxServerMemoryMB)}
          color={sinLimite ? '#fd7e14' : undefined}
          hint={sinLimite ? 'puede usar toda la RAM' : 'sp_configure'}
        />
        <StatTile label="RAM disponible" value={fmtMB(m.ramDisponibleMB)} hint={`de ${fmtMB(m.ramVistaMB)} vistos`} />
        <StatTile label="Caché de datos" value={fmtMB(m.cacheDatosMB)} hint="buffer pool" />
        <StatTile
          label="Page life expectancy"
          value={`${fmtInt(m.pageLifeExpectancySeg)} s`}
          color={m.pageLifeExpectancySeg > 0 && m.pageLifeExpectancySeg < 300 ? '#dc3545' : undefined}
          hint="> 300 s es saludable"
        />
        <StatTile label="Base de la API" value={sql.baseAplicacion || '—'} />
      </div>

      <div className="mt-3 text-muted" style={{ fontSize: '0.74rem' }}>
        <i className="bi bi-calculator me-1" />Criterio del recomendado: {m.criterioRecomendacion}
      </div>
    </CardShell>
  );
}

// ── SQL Server: bases de datos ────────────────────────────────────────────────
function BasesDatosCard({ sql }) {
  const bases = sql?.basesDatos || [];
  const data = useMemo(() => bases.map((b) => {
    const usados = b.datosUsadosMB ?? b.datosMB;
    return {
      nombre: b.nombre,
      usados,
      libres: Math.max(0, (b.datosMB ?? 0) - usados),
      log: b.logMB ?? 0,
    };
  }), [bases]);

  if (!sql?.disponible || bases.length === 0) {
    return (
      <CardShell className="col-lg-6" icono="bi-database-fill" titulo="SQL Server · Bases de datos" accent="#6c757d">
        <NoDisponible mensaje={sql?.mensajeError} />
      </CardShell>
    );
  }

  const peor = bases.some((b) => b.estado === 'critico') ? 'critico' : bases.some((b) => b.estado === 'advertencia') ? 'advertencia' : 'ok';
  const alto = Math.max(140, 34 * data.length + 50);

  return (
    <CardShell
      className="col-lg-6"
      icono="bi-database-fill"
      titulo="SQL Server · Bases de datos"
      subtitulo="Tamaño en disco de cada base: datos usados, reservado libre y log"
      estado={peor}
    >
      <div style={{ width: '100%', height: alto }}>
        <ResponsiveContainer>
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 4 }}>
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="nombre" width={110} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v, name) => [fmtMB(v), name]} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="usados" name="Datos usados"    stackId="a" fill="#0d6efd" isAnimationActive={false} />
            <Bar dataKey="libres" name="Reservado libre" stackId="a" fill="#cfe2ff" isAnimationActive={false} />
            <Bar dataKey="log"    name="Log"             stackId="a" fill="#fd7e14" isAnimationActive={false} radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="table-responsive mt-2">
        <table className="table table-sm align-middle mb-0" style={{ fontSize: '0.8rem' }}>
          <thead className="table-light">
            <tr>
              <th>Base</th>
              <th>Recovery</th>
              <th className="text-end">Datos</th>
              <th className="text-end">Log</th>
              <th className="text-center">Estado</th>
            </tr>
          </thead>
          <tbody>
            {bases.map((b) => (
              <tr key={b.nombre}>
                <td className="fw-semibold">
                  {b.nombre}
                  {b.esAplicacion && <span className="badge bg-primary ms-2" style={{ fontSize: '0.62rem' }}>API</span>}
                </td>
                <td><span className={`badge ${b.recovery === 'FULL' ? 'bg-warning text-dark' : 'bg-light text-secondary border'}`} style={{ fontSize: '0.66rem' }}>{b.recovery}</span></td>
                <td className="text-end">
                  {b.datosUsadosMB != null
                    ? <>{fmtMB(b.datosUsadosMB)} <span className="text-muted">/ {fmtMB(b.datosMB)}</span></>
                    : fmtMB(b.datosMB)}
                </td>
                <td className="text-end">
                  {fmtMB(b.logMB)}
                  {b.logUsadoPct != null && <span className="text-muted"> · {b.logUsadoPct.toFixed(0)}% usado</span>}
                </td>
                <td className="text-center" title={b.observacion || ''}>
                  <EstadoBadge estado={b.estado} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </CardShell>
  );
}

// ── SQL Server: crecimiento ───────────────────────────────────────────────────
function CrecimientoCard({ sql }) {
  const serie = useMemo(() => (sql?.crecimiento || [])
    .filter((p) => !sql?.baseAplicacion || p.baseDatos === sql.baseAplicacion)
    .map((p) => ({
      fecha: new Date(p.fechaUtc).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }),
      datosUsados: p.datosUsadosMB ?? p.datosMB,
      log: p.logMB,
    })), [sql]);

  const suficientes = serie.length >= 2;
  const ritmo = sql?.crecimientoMBPorMes;

  return (
    <CardShell
      className="col-12"
      icono="bi-graph-up-arrow"
      titulo="Crecimiento de la base de datos"
      subtitulo={`Historial diario de ${sql?.baseAplicacion || 'la base'} (últimos 90 días)`}
      accent="#0d6efd"
    >
      {ritmo != null && (
        <div className="d-inline-flex align-items-center gap-2 px-3 py-2 rounded mb-3" style={{ background: '#f8f9fa', fontSize: '0.82rem' }}>
          <i className="bi bi-speedometer2 text-primary" />
          <span>Ritmo observado: <strong>{ritmo > 0 ? `+${ritmo}` : ritmo} MB/mes</strong></span>
        </div>
      )}

      {suficientes ? (
        <div style={{ width: '100%', height: 240 }}>
          <ResponsiveContainer>
            <AreaChart data={serie} margin={{ top: 8, right: 16, bottom: 4, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="fecha" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={fmtMB} width={70} />
              <Tooltip formatter={(v, name) => [fmtMB(v), name]} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area type="monotone" dataKey="datosUsados" name="Datos usados" stroke="#0d6efd" fill="#0d6efd" fillOpacity={0.15} isAnimationActive={false} />
              <Area type="monotone" dataKey="log" name="Log" stroke="#fd7e14" fill="#fd7e14" fillOpacity={0.1} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="text-center py-4 text-muted" style={{ fontSize: '0.85rem' }}>
          <i className="bi bi-hourglass-split fs-3 d-block mb-2" />
          {serie.length === 1
            ? <>Primer punto registrado hoy: <strong>{fmtMB(serie[0].datosUsados)}</strong> de datos y <strong>{fmtMB(serie[0].log)}</strong> de log. La gráfica aparece con 2 o más días.</>
            : 'Aún no hay historial. Se registra un punto por día automáticamente.'}
        </div>
      )}
    </CardShell>
  );
}

// ── SQL Server: tablas y recomendaciones ──────────────────────────────────────
function TablasCard({ sql }) {
  const tablas = sql?.tablasMasGrandes || [];
  return (
    <CardShell className="col-lg-6" icono="bi-table" titulo="Tablas más grandes" subtitulo={sql?.baseAplicacion ? `Base ${sql.baseAplicacion}` : undefined} accent="#6c757d">
      {tablas.length === 0 ? (
        <NoDisponible mensaje={sql?.mensajeError} />
      ) : (
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0" style={{ fontSize: '0.8rem' }}>
            <thead className="table-light">
              <tr><th>Tabla</th><th className="text-end">Filas</th><th className="text-end">Tamaño</th></tr>
            </thead>
            <tbody>
              {tablas.map((t) => (
                <tr key={t.nombre}>
                  <td className="text-truncate" style={{ maxWidth: 220 }} title={t.nombre}>{t.nombre}</td>
                  <td className="text-end">{fmtInt(t.filas)}</td>
                  <td className="text-end fw-semibold">{fmtMB(t.totalMB)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </CardShell>
  );
}

function RecomendacionesCard({ sql }) {
  const items = sql?.recomendaciones || [];
  const esAviso = (texto) => /sin límite|log de|Page life|Solo .* MB de RAM|< 512/i.test(texto);
  return (
    <CardShell className="col-lg-6" icono="bi-lightbulb" titulo="Recomendaciones" subtitulo="Calculadas con los datos actuales de la instancia" accent="#198754">
      {items.length === 0 ? (
        <div className="text-muted text-center py-3" style={{ fontSize: '0.85rem' }}>
          <i className="bi bi-check2-circle text-success me-1" />Sin observaciones.
        </div>
      ) : (
        <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
          {items.map((r, i) => {
            const aviso = esAviso(r);
            return (
              <li key={i} className="d-flex gap-2 p-2 rounded" style={{ background: aviso ? '#fff8e6' : '#f8f9fa', fontSize: '0.82rem' }}>
                <i className={`bi ${aviso ? 'bi-exclamation-triangle-fill text-warning' : 'bi-info-circle-fill text-primary'} flex-shrink-0 mt-1`} />
                <span>{r}</span>
              </li>
            );
          })}
        </ul>
      )}
    </CardShell>
  );
}

// ── Revisión de configuración de la galería ───────────────────────────────────
function ConfiguracionCard({ items }) {
  const lista = items || [];
  const avisos = lista.filter((c) => c.estado === 'aviso').length;
  return (
    <CardShell
      className="col-12"
      icono="bi-clipboard-check"
      titulo="Revisión de configuración"
      subtitulo={avisos === 0 ? 'Todo listo para operar' : `${avisos} punto(s) por revisar`}
      accent={avisos === 0 ? '#198754' : '#fd7e14'}
    >
      {lista.length === 0 ? (
        <div className="text-muted text-center py-3" style={{ fontSize: '0.85rem' }}>
          <i className="bi bi-info-circle me-1" />Sin datos de configuración.
        </div>
      ) : (
        <div className="row g-2">
          {lista.map((c, i) => {
            const aviso = c.estado === 'aviso';
            return (
              <div className="col-md-6" key={i}>
                <div
                  className="d-flex gap-2 p-2 rounded h-100"
                  style={{ background: aviso ? '#fff8e6' : '#f8f9fa', fontSize: '0.82rem' }}
                >
                  <i className={`bi ${aviso ? 'bi-exclamation-triangle-fill text-warning' : 'bi-check-circle-fill text-success'} flex-shrink-0 mt-1`} />
                  <div>
                    <div className="fw-semibold">{c.nombre}</div>
                    <div className="text-muted">{c.detalle}</div>
                    {aviso && c.ruta && (
                      <a href={c.ruta} className="small text-decoration-none">
                        Ir a configurar <i className="bi bi-arrow-right-short" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </CardShell>
  );
}

// ── Alerta global ─────────────────────────────────────────────────────────────
function AlertaBanner({ data }) {
  if (!data) return null;

  const discos = [data.discoServidor, data.discoUploads, data.discoBaseDatos]
    .filter((m) => m?.disponible && (m.estado === 'critico' || m.estado === 'advertencia'));
  const sql = data.sqlServer;
  const sqlAlertas = [];
  if (sql?.disponible) {
    if (sql.memoria?.estado && sql.memoria.estado !== 'ok') sqlAlertas.push(sql.memoria);
    (sql.basesDatos || []).forEach((b) => { if (b.estado !== 'ok') sqlAlertas.push(b); });
  }
  const total = discos.length + sqlAlertas.length;
  if (total === 0) return null;

  const esCritico = [...discos, ...sqlAlertas].some((m) => m.estado === 'critico');

  return (
    <div
      className="alert d-flex align-items-start gap-3 mb-4"
      style={{ background: esCritico ? '#fee2e2' : '#fff3cd', border: `1px solid ${esCritico ? '#fca5a5' : '#fde68a'}`, borderRadius: '12px' }}
    >
      <i className={`bi ${esCritico ? 'bi-exclamation-octagon-fill' : 'bi-exclamation-triangle-fill'} fs-5 flex-shrink-0 mt-1`} style={{ color: esCritico ? '#dc3545' : '#fd7e14' }} />
      <div>
        <div className="fw-semibold mb-1" style={{ color: esCritico ? '#991b1b' : '#92400e', fontSize: '0.9rem' }}>
          {esCritico ? '🚨 Hay métricas en estado crítico' : '⚠️ Hay métricas que requieren atención'}
        </div>
        <div style={{ fontSize: '0.82rem', color: '#374151' }}>
          {discos.length > 0 && <span className="me-3">{discos.length} de disco</span>}
          {sqlAlertas.length > 0 && <span>{sqlAlertas.length} de SQL Server</span>}
          {' — revisa las tarjetas marcadas y las recomendaciones.'}
        </div>
      </div>
    </div>
  );
}

// ── Página ────────────────────────────────────────────────────────────────────
export default function SaludSistemaPage() {
  const authCtx = useContext(AuthContext);
  const rol = resolveEffectiveRole(authCtx?.user);
  const esAdmin = ADMIN_ROLES.has(rol);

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

  useEffect(() => { if (esAdmin) cargar(); }, [cargar, esAdmin]);

  const ultimaActualizacion = data?.consultadoEn
    ? new Date(data.consultadoEn).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'medium' })
    : null;

  if (!esAdmin) {
    return (
      <div className="container-fluid py-4" style={{ maxWidth: '1100px' }}>
        <div className="alert alert-warning d-flex align-items-center gap-2" style={{ borderRadius: '12px' }}>
          <i className="bi bi-shield-lock-fill" />
          Esta pantalla es solo para administradores.
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4" style={{ maxWidth: '1200px' }}>

      {/* Encabezado */}
      <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-3">
        <div>
          <h4 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <i className="bi bi-hdd-rack-fill text-primary" />
            Estado del Sistema
          </h4>
          <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>
            Disco del servidor, uploads, y memoria y tamaño de SQL Server
          </p>
        </div>
        <div className="d-flex align-items-center gap-3">
          {ultimaActualizacion && (
            <span className="text-muted" style={{ fontSize: '0.78rem' }}>
              <i className="bi bi-clock me-1" />{ultimaActualizacion}
            </span>
          )}
          {data?.entorno && (
            <span className="badge" style={{ background: data.entorno === 'Production' ? '#fee2e2' : '#dbeafe', color: data.entorno === 'Production' ? '#991b1b' : '#1e40af', fontSize: '0.75rem' }}>
              {data.entorno}
            </span>
          )}
          <button className="btn btn-outline-primary btn-sm" onClick={cargar} disabled={loading} style={{ borderRadius: '8px' }}>
            {loading
              ? <><span className="spinner-border spinner-border-sm me-1" />Consultando...</>
              : <><i className="bi bi-arrow-clockwise me-1" />Actualizar</>}
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" style={{ borderRadius: '12px' }}>
          <i className="bi bi-exclamation-circle-fill" />{error}
        </div>
      )}

      {!loading && data && <AlertaBanner data={data} />}

      {loading && !data && (
        <div className="row">
          {[1, 2, 3].map((i) => (
            <div key={i} className="col-md-4 mb-4">
              <div className="card border-0 shadow-sm" style={{ ...CARD_STYLE, height: '220px' }}>
                <div className="card-body p-4 placeholder-glow">
                  <span className="placeholder col-6 mb-3" style={{ height: '20px', display: 'block', borderRadius: '6px' }} />
                  <span className="placeholder col-12 mb-2" style={{ height: '10px', display: 'block', borderRadius: '4px' }} />
                  <span className="placeholder col-12 mb-3" style={{ height: '10px', display: 'block', borderRadius: '4px' }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {data && (
        <>
          <h6 className="text-muted fw-semibold text-uppercase mb-3" style={{ fontSize: '0.72rem', letterSpacing: '0.06em' }}>Almacenamiento</h6>
          <div className="row">
            <DiskCard icono="bi-hdd-stack-fill" titulo="Disco del Servidor" metrica={data.discoServidor} descripcion="Partición principal donde corren los contenedores Docker y la API." />
            <DiskCard icono="bi-folder2-open" titulo="Uploads de Tiendas" metrica={data.discoUploads} descripcion="Imágenes y PDFs subidos desde el módulo de Tiendas (bind-mount en el VPS)." />
            <DiskCard icono="bi-database-fill" titulo="Disco de SQL Server" metrica={data.discoBaseDatos} descripcion="Partición donde SQL Server almacena los archivos .mdf y .ldf." />
          </div>

          <h6 className="text-muted fw-semibold text-uppercase mb-3 mt-2" style={{ fontSize: '0.72rem', letterSpacing: '0.06em' }}>SQL Server</h6>
          <div className="row">
            <SqlMemoriaCard sql={data.sqlServer} />
            <BasesDatosCard sql={data.sqlServer} />
            <CrecimientoCard sql={data.sqlServer} />
            <TablasCard sql={data.sqlServer} />
            <RecomendacionesCard sql={data.sqlServer} />
            <ConfiguracionCard items={data.configuracion} />
          </div>
        </>
      )}

      <div className="mt-2 p-3 rounded" style={{ background: '#f8f9fa', border: '1px solid #e9ecef', fontSize: '0.78rem', color: '#6c757d' }}>
        <i className="bi bi-info-circle me-2" />
        <strong>Umbrales de disco:</strong>{' '}
        <span className="me-3">✅ Normal: &lt; 85%</span>
        <span className="me-3">⚠️ Advertencia: 85–94%</span>
        <span className="me-3">🚨 Crítico: ≥ 95%</span>
        <strong className="ms-2">Memoria SQL:</strong>{' '}
        <span className="me-3">⚠️ sin 'max server memory' o RAM libre &lt; 15%</span>
        <span>🚨 page life expectancy &lt; 300 s</span>
      </div>
    </div>
  );
}
