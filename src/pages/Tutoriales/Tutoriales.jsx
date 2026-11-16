import { useState, useMemo } from 'react';
import { AYUDA, FLUJOS } from '../../data/ayudaContent';
import ModalAyuda from '../../components/ModalAyuda';
import Breadcrumb from '../../components/Breadcrumb';
import { ModalVideo } from '../../components/VideoTutorial';
import { SECCIONES_VIDEO, VIDEOS, DURACION_TOTAL, formatoDuracion } from '../../data/videosTutoriales';

// ── Catálogo de módulos para mostrar en el Help Center ──────────────────────
const MODULOS = [
  // Flujo principal — primer contacto
  { key: 'contratos',          label: 'Contratos',              grupo: 'Clientes',       icono: 'bi-file-earmark-text',     color: 'primary' },
  { key: 'inquilinos',         label: 'Inquilinos',             grupo: 'Clientes',       icono: 'bi-people',                color: 'info'    },
  { key: 'historial',          label: 'Historial',              grupo: 'Clientes',       icono: 'bi-clock-history',         color: 'info'    },
  // Comprobantes
  { key: 'deuda-alquiler',     label: 'Deuda de Alquiler',      grupo: 'Comprobantes',   icono: 'bi-house-door',            color: 'primary' },
  { key: 'gastos-mantenimiento',label: 'Gastos Mantenimiento',  grupo: 'Comprobantes',   icono: 'bi-tools',                 color: 'warning' },
  { key: 'deuda-energia-electrica',label:'Energía Eléctrica',   grupo: 'Comprobantes',   icono: 'bi-lightning-charge',      color: 'warning' },
  { key: 'deuda-agua',         label: 'Deuda de Agua',          grupo: 'Comprobantes',   icono: 'bi-droplet',               color: 'info'    },
  { key: 'deuda-arbitrios',    label: 'Cálculo de Arbitrios',   grupo: 'Comprobantes',   icono: 'bi-building-check',        color: 'secondary'},
  { key: 'deudas-varias',      label: 'Deudas Varias',          grupo: 'Comprobantes',   icono: 'bi-receipt',               color: 'secondary'},
  { key: 'descuentos',         label: 'Descuentos',             grupo: 'Comprobantes',   icono: 'bi-percent',               color: 'info'    },
  { key: 'cobranzas',          label: 'Cobranzas',              grupo: 'Comprobantes',   icono: 'bi-cash-coin',             color: 'success' },
  { key: 'cta-cte',            label: 'Cuenta Corriente',       grupo: 'Comprobantes',   icono: 'bi-journal-bookmark',      color: 'secondary'},
  { key: 'anulacion-recibos',  label: 'Anulación de Recibos',   grupo: 'Comprobantes',   icono: 'bi-x-circle',              color: 'danger'  },
  { key: 'egreso-caja',        label: 'Egreso de Caja',         grupo: 'Comprobantes',   icono: 'bi-cash-stack',            color: 'danger'  },
  // Mantenimiento
  { key: 'ver-padron',         label: 'Ver Padrón',             grupo: 'Mantenimiento',  icono: 'bi-building',              color: 'primary' },
  { key: 'tiendas',            label: 'Catálogo Tiendas',       grupo: 'Mantenimiento',  icono: 'bi-shop-window',           color: 'primary' },
  { key: 'pisos',              label: 'Pisos',                  grupo: 'Mantenimiento',  icono: 'bi-layers',                color: 'secondary'},
  { key: 'lectura-luz',        label: 'Lectura de Luz',         grupo: 'Mantenimiento',  icono: 'bi-speedometer2',          color: 'warning' },
  { key: 'tipo-cambio',        label: 'Tipo de Cambio',         grupo: 'Mantenimiento',  icono: 'bi-currency-exchange',     color: 'success' },
  { key: 'constantes',         label: 'Constantes',             grupo: 'Mantenimiento',  icono: 'bi-sliders',               color: 'secondary'},
  { key: 'plan-cuentas',       label: 'Plan de Cuentas',        grupo: 'Mantenimiento',  icono: 'bi-diagram-3',             color: 'secondary'},
  { key: 'eliminar-recibos',   label: 'Eliminar Recibos',       grupo: 'Mantenimiento',  icono: 'bi-trash',                 color: 'danger'  },
  { key: 'series',             label: 'Series',                 grupo: 'Mantenimiento',  icono: 'bi-sort-numeric-up',       color: 'secondary'},
  // Reportes
  { key: 'ventas',             label: 'Ventas',                 grupo: 'Reportes',       icono: 'bi-graph-up-arrow',        color: 'success' },
  { key: 'ocupacion',          label: 'Ocupación',              grupo: 'Reportes',       icono: 'bi-pie-chart',             color: 'primary' },
  { key: 'ganancias',          label: 'Ganancias',              grupo: 'Reportes',       icono: 'bi-currency-dollar',       color: 'success' },
  { key: 'deudores',           label: 'Deudores',               grupo: 'Reportes',       icono: 'bi-exclamation-triangle',  color: 'danger'  },
  { key: 'movimiento-caja',    label: 'Movimiento de Caja',     grupo: 'Reportes',       icono: 'bi-cash-stack',            color: 'success' },
  { key: 'fechas-vencimiento', label: 'Fechas de Vencimiento',  grupo: 'Reportes',       icono: 'bi-calendar-x',            color: 'warning' },
  { key: 'detalle-ingresos',   label: 'Detalle de Ingresos',    grupo: 'Reportes',       icono: 'bi-list-columns',          color: 'success' },
  { key: 'detalle-gastos',     label: 'Detalle de Gastos',      grupo: 'Reportes',       icono: 'bi-receipt-cutoff',        color: 'warning' },
  { key: 'recibos-anulados',   label: 'Recibos Anulados',       grupo: 'Reportes',       icono: 'bi-x-square',              color: 'danger'  },
  { key: 'cobros-anulaciones', label: 'Cobros y Anulaciones',   grupo: 'Reportes',       icono: 'bi-arrow-left-right',      color: 'warning' },
  // Impuestos
  { key: 'generar',            label: 'Generar Impuestos',      grupo: 'Impuestos',      icono: 'bi-file-earmark-ruled',    color: 'warning' },
  { key: 'sunat',              label: 'Declaración SUNAT',      grupo: 'Impuestos',      icono: 'bi-bank',                  color: 'danger'  },
  { key: 'constantes',         label: 'Constantes de Impuestos',grupo: 'Impuestos',      icono: 'bi-sliders',               color: 'secondary'},
  { key: 'periodos',           label: 'Períodos de Impuestos',  grupo: 'Impuestos',      icono: 'bi-calendar2-check',       color: 'primary' },
  { key: 'por-periodo',        label: 'Consulta por Período',   grupo: 'Impuestos',      icono: 'bi-search',                color: 'info'    },
  { key: 'reporte',            label: 'Reporte de Impuestos',   grupo: 'Impuestos',      icono: 'bi-file-earmark-bar-graph',color: 'warning' },
  // Admin
  { key: 'accesos',            label: 'Accesos y Usuarios',     grupo: 'Administración', icono: 'bi-shield-lock',           color: 'danger'  },
  { key: 'sesion-seguridad',   label: 'Ingreso y sesión',       grupo: 'Administración', icono: 'bi-shield-check',          color: 'info'    },
  { key: 'permisos-roles',     label: 'Roles y permisos',       grupo: 'Administración', icono: 'bi-people-fill',           color: 'danger'  },
  // Las que faltaban: existian en la ayuda pero no tenian tarjeta, asi que solo se alcanzaban
  // desde el boton «Ayuda» de su propia pantalla.
  { key: 'cobranza2',          label: 'Cobranza (paso a paso)', grupo: 'Comprobantes',   icono: 'bi-cash-coin',             color: 'success' },
  { key: 'consulta-cobranzas', label: 'Consulta de Cobranzas',  grupo: 'Comprobantes',   icono: 'bi-search',                color: 'info'    },
  { key: 'gastos',             label: 'Gastos',                 grupo: 'Comprobantes',   icono: 'bi-receipt-cutoff',        color: 'warning' },
  { key: 'recibos-mantenimiento', label: 'Recibos de Mantenimiento', grupo: 'Comprobantes', icono: 'bi-file-text',        color: 'secondary'},
  { key: 'reporte-egreso-caja',label: 'Reporte de Egreso de Caja', grupo: 'Comprobantes', icono: 'bi-cash-stack',          color: 'danger'  },
  { key: 'asignaciones',       label: 'Asignaciones de Tienda', grupo: 'Clientes',       icono: 'bi-diagram-2',             color: 'primary' },
  { key: 'clientes-mantenimiento', label: 'Clientes',           grupo: 'Mantenimiento',  icono: 'bi-people-fill',           color: 'info'    },
  { key: 'constantes-sistema', label: 'Constantes del Sistema', grupo: 'Mantenimiento',  icono: 'bi-sliders2',              color: 'secondary'},
  { key: 'acumulado-ingresos', label: 'Acumulado de Ingresos',  grupo: 'Reportes',       icono: 'bi-bar-chart-line',        color: 'success' },
  { key: 'acumulado-egresos',  label: 'Acumulado de Egresos',   grupo: 'Reportes',       icono: 'bi-bar-chart',             color: 'danger'  },
  { key: 'deudas-mantenimiento', label: 'Deudas de Mantenimiento', grupo: 'Reportes',    icono: 'bi-exclamation-circle',    color: 'warning' },
  { key: 'por-concepto',       label: 'Ingresos por Concepto',  grupo: 'Reportes',       icono: 'bi-tags',                  color: 'info'    },
  // Pantallas que no tenian ninguna ayuda escrita hasta ahora.
  { key: 'inicio',             label: 'Inicio (tablero)',       grupo: 'Clientes',       icono: 'bi-speedometer2',          color: 'primary' },
  { key: 'padron-tiendas',     label: 'Padrón de Tiendas',      grupo: 'Mantenimiento',  icono: 'bi-building-fill',         color: 'primary' },
  { key: 'plantilla-contrato', label: 'Plantilla de Contrato',  grupo: 'Mantenimiento',  icono: 'bi-file-earmark-text',     color: 'secondary'},
  { key: 'configuracion-galeria', label: 'Configuración de Galería', grupo: 'Mantenimiento', icono: 'bi-gear-wide-connected', color: 'secondary'},
  { key: 'salud-sistema',      label: 'Estado del Sistema',     grupo: 'Administración', icono: 'bi-activity',              color: 'info'    },
];

const GRUPOS = ['Todos', ...Array.from(new Set(MODULOS.map(m => m.grupo)))];

// Cuántas guías traen captura de pantalla: se cuenta, no se escribe a mano.
const CON_CAPTURA = Object.values(AYUDA)
  .filter(a => (a.pasos || []).some(p => p.imagen)).length;
const TOTAL_PASOS = Object.values(AYUDA)
  .reduce((n, a) => n + (a.pasos || []).filter(p => p.imagen).length, 0);

const TOTAL_VIDEOS = Object.keys(VIDEOS).length;

function duracionLarga(segundos) {
  const h = Math.floor(segundos / 3600);
  const m = Math.round((segundos % 3600) / 60);
  return h ? `${h} h ${m} min` : `${m} min`;
}

const COLOR_BG = {
  primary: '#eff6ff', success: '#f0fdf4', warning: '#fffbeb',
  danger: '#fff1f2', info: '#ecfeff', secondary: '#f8f9fa',
};
const COLOR_BORDER = {
  primary: '#bfdbfe', success: '#bbf7d0', warning: '#fde68a',
  danger: '#fecdd3', info: '#a5f3fc', secondary: '#dee2e6',
};
const COLOR_TEXT = {
  primary: '#1e40af', success: '#166534', warning: '#92400e',
  danger: '#991b1b', info: '#155e75', secondary: '#374151',
};

function ModuloCard({ modulo, onClick }) {
  const [hover, setHover] = useState(false);
  const c = modulo.color || 'primary';
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        cursor: 'pointer',
        border: `1.5px solid ${hover ? COLOR_BORDER[c] : '#e5e7eb'}`,
        borderRadius: '12px',
        padding: '16px',
        background: hover ? COLOR_BG[c] : '#fff',
        transition: 'all 0.18s',
        transform: hover ? 'translateY(-2px)' : 'none',
        boxShadow: hover ? '0 4px 12px rgba(0,0,0,0.08)' : '0 1px 3px rgba(0,0,0,0.04)',
      }}
    >
      <div className="d-flex align-items-start gap-3">
        <div
          style={{
            width: '40px', height: '40px', borderRadius: '10px', flexShrink: 0,
            background: COLOR_BG[c], border: `1px solid ${COLOR_BORDER[c]}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <i className={`bi ${modulo.icono}`} style={{ fontSize: '1.2rem', color: COLOR_TEXT[c] }} />
        </div>
        <div>
          <div className="fw-semibold" style={{ fontSize: '0.85rem', color: '#111827' }}>{modulo.label}</div>
          <div className="text-muted" style={{ fontSize: '0.75rem' }}>
            {modulo.grupo}
            {VIDEOS[AYUDA[modulo.key]?.video] && (
              <span className="ms-2" title="Tiene video" style={{ color: '#1e40af' }}>
                <i className="bi bi-play-circle-fill me-1" />Video
              </span>
            )}
          </div>
          {AYUDA[modulo.key]?.resumen && (
            <div className="mt-1" style={{ fontSize: '0.76rem', color: '#6b7280', lineHeight: '1.3' }}>
              {AYUDA[modulo.key].resumen}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FlujoCard({ flujo, onVideo }) {
  const c = flujo.color || 'primary';
  const video = flujo.video && VIDEOS[flujo.video];
  return (
    <div className="card shadow-sm h-100" style={{ borderRadius: '12px', border: `1.5px solid ${COLOR_BORDER[c]}` }}>
      <div className="card-body p-0">
        {/* Header */}
        <div
          className="p-3 d-flex align-items-center gap-2"
          style={{ background: COLOR_BG[c], borderRadius: '11px 11px 0 0', borderBottom: `1px solid ${COLOR_BORDER[c]}` }}
        >
          <i className={`bi ${flujo.icono} fs-5`} style={{ color: COLOR_TEXT[c] }} />
          <div className="flex-grow-1">
            <div className="fw-bold" style={{ fontSize: '0.88rem', color: COLOR_TEXT[c] }}>{flujo.titulo}</div>
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>{flujo.descripcion}</div>
          </div>
          {video && (
            <button
              type="button"
              className="btn btn-sm flex-shrink-0"
              style={{ background: '#fff', color: COLOR_TEXT[c], border: `1px solid ${COLOR_BORDER[c]}`, fontSize: '0.75rem' }}
              onClick={() => onVideo(flujo.video)}
            >
              <i className="bi bi-play-circle-fill me-1" />Ver video · {formatoDuracion(video.duracion)}
            </button>
          )}
        </div>

        {/* Steps */}
        <div className="p-3">
          {flujo.pasos.map((paso, i) => (
            <div key={i} className="d-flex align-items-start gap-2 mb-2">
              <div className="d-flex flex-column align-items-center" style={{ minWidth: '24px' }}>
                <div
                  style={{
                    width: '24px', height: '24px', borderRadius: '50%', flexShrink: 0,
                    background: COLOR_TEXT[c], color: '#fff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.7rem', fontWeight: 'bold',
                  }}
                >{i + 1}</div>
                {i < flujo.pasos.length - 1 && (
                  <div style={{ width: '2px', flex: 1, minHeight: '12px', background: COLOR_BORDER[c], margin: '2px 0' }} />
                )}
              </div>
              <div style={{ paddingTop: '2px' }}>
                <span className="badge me-1" style={{ background: COLOR_BG[c], color: COLOR_TEXT[c], border: `1px solid ${COLOR_BORDER[c]}`, fontSize: '0.7rem' }}>
                  <i className={`bi ${paso.icono} me-1`} />{paso.modulo}
                </span>
                <span style={{ fontSize: '0.78rem', color: '#374151' }}>{paso.accion}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Tutoriales() {
  const [busqueda,    setBusqueda]    = useState('');
  const [grupo,       setGrupo]       = useState('Todos');
  const [activeTab,   setActiveTab]   = useState('modulos'); // 'modulos' | 'flujos' | 'inicio'
  const [ayudaKey,    setAyudaKey]    = useState(null);
  const [videoClave,  setVideoClave]  = useState(null);

  const modulosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return MODULOS.filter(m => {
      const matchGrupo  = grupo === 'Todos' || m.grupo === grupo;
      const matchBusq   = !q || m.label.toLowerCase().includes(q)
        || m.grupo.toLowerCase().includes(q)
        || (AYUDA[m.key]?.resumen || '').toLowerCase().includes(q)
        || (AYUDA[m.key]?.finalidad || '').toLowerCase().includes(q);
      return matchGrupo && matchBusq;
    });
  }, [busqueda, grupo]);

  return (
    <div className="container-fluid px-3 pt-2 pb-5">
      <Breadcrumb items={[{ label: 'Centro de Ayuda', path: '/tutoriales' }]} />

      {/* ── Hero ── */}
      <div
        className="rounded-3 mb-4 p-4 d-flex align-items-center gap-4"
        style={{ background: 'linear-gradient(135deg,#1e3a5f 0%,#0d6efd 100%)', color: '#fff' }}
      >
        <div style={{ fontSize: '3rem', lineHeight: 1 }}>📚</div>
        <div>
          <h4 className="fw-bold mb-1">Centro de Ayuda — Galería Gestión</h4>
          <p className="mb-2 opacity-90" style={{ fontSize: '0.9rem' }}>
            Guías completas, flujos de trabajo y consejos para cada módulo del sistema.
            Diseñado para que puedas operar sin necesitar soporte.
          </p>
          <div className="d-flex gap-2 flex-wrap">
            {[
              { n: MODULOS.length, label: 'Módulos documentados', icon: 'bi-book' },
              { n: FLUJOS.length,  label: 'Flujos de trabajo',    icon: 'bi-diagram-3' },
              ...(TOTAL_VIDEOS ? [{ n: TOTAL_VIDEOS, label: `Videos (${duracionLarga(DURACION_TOTAL)})`, icon: 'bi-play-btn' }] : []),
              { n: TOTAL_PASOS,    label: 'Pasos con captura',     icon: 'bi-image' },
              { n: CON_CAPTURA,    label: 'Guías ilustradas',      icon: 'bi-lightbulb' },
            ].map((s, i) => (
              <div key={i} className="d-flex align-items-center gap-1 px-2 py-1 rounded"
                style={{ background: 'rgba(255,255,255,0.15)', fontSize: '0.8rem' }}>
                <i className={`bi ${s.icon}`} />
                <strong>{s.n}</strong> {s.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tabs principales ── */}
      <div className="d-flex gap-2 mb-4 flex-wrap">
        {[
          { key: 'inicio',   icon: 'bi-house-heart', label: 'Inicio Rápido'   },
          ...(TOTAL_VIDEOS ? [{ key: 'videos', icon: 'bi-play-btn', label: 'Videos' }] : []),
          { key: 'flujos',   icon: 'bi-diagram-3',    label: 'Flujos de Trabajo' },
          { key: 'modulos',  icon: 'bi-grid-3x3-gap', label: 'Todos los Módulos' },
        ].map(t => (
          <button
            key={t.key}
            className={`btn btn-sm ${activeTab === t.key ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => setActiveTab(t.key)}
          >
            <i className={`bi ${t.icon} me-1`} />{t.label}
          </button>
        ))}
      </div>

      {/* ── TAB: Inicio Rápido ── */}
      {activeTab === 'inicio' && (
        <div>
          <h5 className="fw-bold mb-3">
            <i className="bi bi-house-heart me-2 text-primary" />Guía de Inicio Rápido
          </h5>
          <div className="alert alert-info d-flex gap-2 align-items-start mb-4">
            <i className="bi bi-info-circle-fill fs-5 flex-shrink-0 mt-1" />
            <div>
              <strong>¿Eres nuevo en el sistema?</strong> Esta guía te lleva desde cero hasta tu primera cobranza exitosa.
              Cada sección enlaza al módulo correspondiente — haz clic en cualquier módulo para ver su guía detallada.
            </div>
          </div>

          {/* Quick start cards */}
          <div className="row g-3 mb-4">
            {[
              { titulo: '1. Configura el sistema', desc: 'Antes de empezar: pisos, constantes, plan de cuentas y series de comprobantes.', icon: 'bi-gear', color: 'secondary', keys: ['pisos','constantes','plan-cuentas','series'] },
              { titulo: '2. Carga los datos', desc: 'Registra las tiendas físicas y los inquilinos actuales.', icon: 'bi-database-add', color: 'primary', keys: ['tiendas','inquilinos'] },
              { titulo: '3. Crea los contratos', desc: 'Vincula cada inquilino con su tienda, fechas y monto mensual.', icon: 'bi-file-earmark-text', color: 'primary', keys: ['contratos'] },
              { titulo: '4. Opera mensualmente', desc: 'Genera deudas, cobra y cierra el mes con reportes.', icon: 'bi-calendar-check', color: 'success', keys: ['deuda-alquiler','cobranzas','ventas'] },
            ].map((card, ci) => (
              <div key={ci} className="col-md-6">
                <div className="card h-100 shadow-sm" style={{ borderRadius: '12px', border: `1.5px solid ${COLOR_BORDER[card.color]}` }}>
                  <div className="card-body p-3">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <i className={`bi ${card.icon} fs-5`} style={{ color: COLOR_TEXT[card.color] }} />
                      <span className="fw-bold" style={{ fontSize: '0.9rem', color: COLOR_TEXT[card.color] }}>{card.titulo}</span>
                    </div>
                    <p className="text-muted mb-2" style={{ fontSize: '0.8rem' }}>{card.desc}</p>
                    <div className="d-flex flex-wrap gap-1">
                      {card.keys.map(k => {
                        const m = MODULOS.find(x => x.key === k);
                        if (!m) return null;
                        return (
                          <button
                            key={k}
                            className="btn btn-sm"
                            style={{ fontSize: '0.75rem', background: COLOR_BG[m.color], color: COLOR_TEXT[m.color], border: `1px solid ${COLOR_BORDER[m.color]}` }}
                            onClick={() => setAyudaKey(k)}
                          >
                            <i className={`bi ${m.icono} me-1`} />{m.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-2">
            <button className="btn btn-primary" onClick={() => setActiveTab('flujos')}>
              <i className="bi bi-diagram-3 me-1" />Ver flujos de trabajo completos →
            </button>
          </div>
        </div>
      )}

      {/* ── TAB: Videos (el curso en orden) ── */}
      {activeTab === 'videos' && (
        <div>
          <h5 className="fw-bold mb-1">
            <i className="bi bi-play-btn me-2 text-primary" />Videos del sistema
          </h5>
          <p className="text-muted mb-4" style={{ fontSize: '0.85rem' }}>
            {TOTAL_VIDEOS} videos con voz y subtítulos ({duracionLarga(DURACION_TOTAL)} en total), ordenados como un curso: de los primeros
            pasos al cierre del mes. Se pueden ver de corrido o ir directo al que haga falta. Cada guía de pantalla también tiene su video
            en el botón «Ayuda» de esa pantalla.
          </p>
          {SECCIONES_VIDEO.map(sec => (
            <div key={sec.id} className="mb-4">
              <div className="d-flex align-items-baseline gap-2 mb-2">
                <span className="badge text-bg-primary">{sec.id}</span>
                <h6 className="fw-bold mb-0">{sec.titulo}</h6>
                <span className="text-muted" style={{ fontSize: '0.78rem' }}>{sec.descripcion}</span>
              </div>
              <div className="row g-3">
                {sec.videos.map(v => (
                  <div key={v.clave} className="col-sm-6 col-md-4 col-xl-3">
                    <button
                      type="button"
                      className="video-card w-100 text-start p-0"
                      onClick={() => setVideoClave(v.clave)}
                      title={`Ver: ${v.titulo}`}
                    >
                      <div style={{ position: 'relative' }}>
                        <img src={v.poster} alt="" loading="lazy" decoding="async"
                          style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', display: 'block', background: '#1e3a5f' }} />
                        <span className="video-card-play"><i className="bi bi-play-fill" /></span>
                        <span className="badge text-bg-dark" style={{ position: 'absolute', right: 8, bottom: 8 }}>
                          {formatoDuracion(v.duracion)}
                        </span>
                      </div>
                      <div className="p-2">
                        <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                          {v.orden} · {v.tipo === 'flujo' ? 'Flujo de trabajo' : 'Guía de pantalla'}
                        </div>
                        <div className="fw-semibold" style={{ fontSize: '0.85rem', color: '#111827' }}>{v.titulo}</div>
                      </div>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <style>{`
            .video-card { border:1.5px solid #e5e7eb; border-radius:12px; overflow:hidden; background:#fff; transition:all .18s; }
            .video-card:hover, .video-card:focus-visible { border-color:#93c5fd; box-shadow:0 4px 12px rgba(0,0,0,.08); transform:translateY(-2px); }
            .video-card:focus-visible { outline:3px solid #93c5fd; outline-offset:2px; }
            .video-card-play { position:absolute; inset:0; margin:auto; width:56px; height:56px; border-radius:50%;
              background:rgba(15,27,45,.72); color:#fff; display:flex; align-items:center; justify-content:center; font-size:1.8rem; }
            .video-card:hover .video-card-play { background:#0d6efd; }
          `}</style>
        </div>
      )}

      {/* ── TAB: Flujos de Trabajo ── */}
      {activeTab === 'flujos' && (
        <div>
          <h5 className="fw-bold mb-1">
            <i className="bi bi-diagram-3 me-2 text-primary" />Flujos de Trabajo
          </h5>
          <p className="text-muted mb-4" style={{ fontSize: '0.85rem' }}>
            Procesos completos de principio a fin. Sigue estos flujos para no saltarte ningún paso.
          </p>
          <div className="row g-3">
            {FLUJOS.map(f => (
              <div key={f.id} className="col-md-6">
                <FlujoCard flujo={f} onVideo={setVideoClave} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB: Todos los Módulos ── */}
      {activeTab === 'modulos' && (
        <div>
          {/* Buscador + Filtro de grupo */}
          <div className="row g-2 mb-3 align-items-center">
            <div className="col-md-5">
              <div className="input-group input-group-sm">
                <span className="input-group-text"><i className="bi bi-search" /></span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Buscar módulo, concepto o función..."
                  value={busqueda}
                  onChange={e => setBusqueda(e.target.value)}
                />
                {busqueda && (
                  <button className="btn btn-outline-secondary" onClick={() => setBusqueda('')}>
                    <i className="bi bi-x" />
                  </button>
                )}
              </div>
            </div>
            <div className="col-md-7">
              <div className="d-flex flex-wrap gap-1">
                {GRUPOS.map(g => (
                  <button
                    key={g}
                    className={`btn btn-sm ${grupo === g ? 'btn-primary' : 'btn-outline-secondary'}`}
                    onClick={() => setGrupo(g)}
                    style={{ fontSize: '0.75rem' }}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Resultado búsqueda */}
          {busqueda && (
            <div className="mb-2 text-muted" style={{ fontSize: '0.8rem' }}>
              {modulosFiltrados.length === 0
                ? 'Sin resultados. Prueba con otra búsqueda.'
                : `${modulosFiltrados.length} módulo${modulosFiltrados.length !== 1 ? 's' : ''} encontrado${modulosFiltrados.length !== 1 ? 's' : ''}.`}
            </div>
          )}

          {/* Grid de módulos (agrupados si no hay búsqueda) */}
          {!busqueda && grupo === 'Todos' ? (
            GRUPOS.filter(g => g !== 'Todos').map(g => {
              const items = modulosFiltrados.filter(m => m.grupo === g);
              if (items.length === 0) return null;
              return (
                <div key={g} className="mb-4">
                  <h6 className="fw-bold text-muted mb-2 d-flex align-items-center gap-2" style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    <span className="border-bottom border-2 flex-grow-1" />
                    {g}
                    <span className="border-bottom border-2 flex-grow-1" />
                  </h6>
                  <div className="row g-2">
                    {items.map(m => (
                      <div key={m.key} className="col-sm-6 col-md-4 col-lg-3">
                        <ModuloCard modulo={m} onClick={() => setAyudaKey(m.key)} />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="row g-2">
              {modulosFiltrados.map(m => (
                <div key={m.key} className="col-sm-6 col-md-4 col-lg-3">
                  <ModuloCard modulo={m} onClick={() => setAyudaKey(m.key)} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Video del curso ── */}
      <ModalVideo
        clave={videoClave}
        onClose={() => setVideoClave(null)}
        onCambiar={setVideoClave}
        onVerGuia={k => { setVideoClave(null); setAyudaKey(k); }}
      />

      {/* ── Modal de ayuda contextual ── */}
      <ModalAyuda
        show={!!ayudaKey}
        onClose={() => setAyudaKey(null)}
        content={ayudaKey ? { ...AYUDA[ayudaKey], icono: MODULOS.find(m => m.key === ayudaKey)?.icono, color: MODULOS.find(m => m.key === ayudaKey)?.color } : null}
      />
    </div>
  );
}
