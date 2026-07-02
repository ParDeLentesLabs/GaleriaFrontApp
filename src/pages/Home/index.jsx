import { useContext, useMemo, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { resolveEffectiveRole } from '../../utils/roleUtils';
import useMenusByRole from '../../hooks/useMenusByRole';
import { mantenimientoService } from '../../api/services';
import reportesService from '../../api/services/reportesService';
import { getSubmoduleHighlight } from '../../utils/submoduleHighlights';
import '../../styles/pages/Home.css';

const hoy = new Date().toISOString().split('T')[0];
const primerDiaMes = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  .toISOString().split('T')[0];

const fmtInt = (n) => (Number(n) || 0).toLocaleString('es-PE');
const fmtMoney = (n) => (Number(n) || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const QUICK_MODULES = [
  { icon: 'bi-file-earmark-text-fill', label: 'Comprobantes',  path: '/comprobantes',   color: '#2563eb' },
  { icon: 'bi-cash-coin',              label: 'Cobranza',       path: '/mantenimiento/padron-tiendas/ver-padron', color: '#16a34a' },
  { icon: 'bi-bar-chart-line-fill',    label: 'Reportes',       path: '/reportes',       color: '#ea580c' },
  { icon: 'bi-tools',                  label: 'Mantenimiento',  path: '/mantenimiento',  color: '#7c3aed' },
  { icon: 'bi-people-fill',            label: 'Clientes',       path: '/clientes',       color: '#0891b2' },
  { icon: 'bi-shield-check',           label: 'Accesos',        path: '/accesos',        color: '#dc2626' },
  { icon: 'bi-calculator-fill',        label: 'Impuestos',      path: '/impuestos',      color: '#d97706' },
  { icon: 'bi-grid-3x3-gap-fill',      label: 'Ver todos',      path: null,              color: '#64748b', isAll: true },
];

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Buenos días';
  if (h < 18) return 'Buenas tardes';
  return 'Buenas noches';
};

function Home() {
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const galeria = authContext?.selectedGaleria;
  const userRole = resolveEffectiveRole(user);
  const menus = useMenusByRole(userRole, user?.menu || []);
  const navigate = useNavigate();

  const [padron, setPadron] = useState({ total: 0, actual: 0, loading: true });
  const [caja, setCaja]     = useState({ items: [], loading: true, error: null });
  const [showAll, setShowAll] = useState(false);

  const loadPadron = useCallback(async () => {
    try {
      const [resAll, resActual] = await Promise.all([
        mantenimientoService.getPadronPaged({ pageSize: 1, incluirInactivas: true }),
        mantenimientoService.getPadronPaged({ pageSize: 1, soloMostrarActuales: true, incluirInactivas: true }),
      ]);
      const total  = Number(resAll?.totalCount  ?? resAll?.TotalCount  ?? 0);
      const actual = Number(resActual?.totalCount ?? resActual?.TotalCount ?? 0);
      setPadron({ total, actual, loading: false });
    } catch {
      setPadron(s => ({ ...s, loading: false }));
    }
  }, []);

  const loadCaja = useCallback(async () => {
    try {
      const items = await reportesService.movimientoCaja({ fechaDesde: primerDiaMes, fechaHasta: hoy });
      setCaja({ items: Array.isArray(items) ? items : [], loading: false, error: null });
    } catch (e) {
      setCaja({ items: [], loading: false, error: e.message });
    }
  }, []);

  useEffect(() => {
    loadPadron();
    loadCaja();
  }, [loadPadron, loadCaja]);

  const ocupacion = padron.total > 0
    ? Math.round((padron.actual / padron.total) * 1000) / 10
    : 0;

  const cajaSummary = useMemo(() => {
    const totalS = caja.items.reduce((s, i) =>
      s + (Number(i.montoS) || Number(i.totalSoles) || Number(i.soles) || 0), 0);
    const totalD = caja.items.reduce((s, i) =>
      s + (Number(i.montoD) || Number(i.totalDolares) || Number(i.dolares) || 0), 0);
    return { count: caja.items.length, totalS, totalD };
  }, [caja.items]);

  const allModules = useMemo(() =>
    menus.flatMap(m => (m.submenus || []).map(s => ({ ...s, menuParent: m.label }))),
    [menus]
  );

  const dateStr = new Date().toLocaleDateString('es-PE', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  const userName = user?.nombre || user?.username || 'Usuario';
  const galeriaName = galeria?.nombre || galeria?.nombreComercial || 'Galería';

  return (
    <div className="dashboard-wrap">

      {/* ── Header ── */}
      <div className="db-header">
        <div>
          <h1 className="db-greeting">{greeting()}, {userName}</h1>
          <p className="db-sub">{galeriaName} · <span style={{ textTransform: 'capitalize' }}>{dateStr}</span></p>
        </div>
        <div className="db-header-actions">
          <button className="btn btn-outline-secondary btn-sm"
            onClick={() => navigate('/mantenimiento/padron-tiendas/ver-padron')}>
            <i className="bi bi-cash-coin me-1" />Cobrar rápido
          </button>
          <button className="btn btn-primary btn-sm"
            onClick={() => navigate('/reportes/movimiento-caja')}>
            <i className="bi bi-bar-chart-line me-1" />Ver caja
          </button>
        </div>
      </div>

      {/* ── KPI cards ── */}
      <div className="db-kpi-row">
        <div className="db-kpi db-kpi--blue">
          <div className="db-kpi-icon"><i className="bi bi-building" /></div>
          <div>
            <div className="db-kpi-val">{padron.loading ? '—' : fmtInt(padron.total)}</div>
            <div className="db-kpi-lbl">Total Padrón</div>
          </div>
        </div>
        <div className="db-kpi db-kpi--green">
          <div className="db-kpi-icon"><i className="bi bi-shop-window" /></div>
          <div>
            <div className="db-kpi-val">{padron.loading ? '—' : fmtInt(padron.actual)}</div>
            <div className="db-kpi-lbl">Tiendas ACTUAL</div>
          </div>
        </div>
        <div className="db-kpi db-kpi--orange">
          <div className="db-kpi-icon"><i className="bi bi-pie-chart-fill" /></div>
          <div>
            <div className="db-kpi-val">{padron.loading ? '—' : `${ocupacion}%`}</div>
            <div className="db-kpi-lbl">Ocupación</div>
          </div>
        </div>
        <div className="db-kpi db-kpi--purple">
          <div className="db-kpi-icon"><i className="bi bi-receipt" /></div>
          <div>
            <div className="db-kpi-val">{caja.loading ? '—' : fmtInt(cajaSummary.count)}</div>
            <div className="db-kpi-lbl">Movimientos caja (mes)</div>
          </div>
        </div>
      </div>

      {/* ── Occupation bar ── */}
      {!padron.loading && padron.total > 0 && (
        <div className="db-occ-wrap">
          <div className="db-occ-labels">
            <span>
              Ocupación del padrón
              <span title="ACTUAL = tiendas con contrato vigente. Vencido/Libre = puestos sin inquilino activo."
                    style={{ marginLeft: 6, cursor: 'help', color: '#94a3b8', fontSize: '0.8rem' }}>
                <i className="bi bi-question-circle" />
              </span>
            </span>
            <span>{fmtInt(padron.actual)} activas de {fmtInt(padron.total)} registros ({ocupacion}%)</span>
          </div>
          <div className="db-occ-bar">
            <div className="db-occ-fill" style={{ width: `${Math.min(ocupacion, 100)}%` }} />
          </div>
          <div className="db-occ-legend">
            <span className="db-pill db-pill--green">
              <i className="bi bi-circle-fill" style={{ fontSize: '.45rem', verticalAlign: 'middle', marginRight: 4 }} />
              Con contrato activo: {fmtInt(padron.actual)}
            </span>
            <span className="db-pill db-pill--gray">
              <i className="bi bi-circle-fill" style={{ fontSize: '.45rem', verticalAlign: 'middle', marginRight: 4 }} />
              Vencidos / Libres: {fmtInt(padron.total - padron.actual)}
            </span>
          </div>
        </div>
      )}

      {/* ── Main grid ── */}
      <div className="db-main-grid">

        {/* Quick modules */}
        <div className="db-card">
          <div className="db-card-title"><i className="bi bi-grid-3x3-gap me-2" />Acceso rápido</div>
          <div className="db-quick-grid">
            {QUICK_MODULES.map((m, i) => (
              <div
                key={i}
                className="db-quick-btn"
                style={{ '--qc': m.color }}
                onClick={() => m.isAll ? setShowAll(v => !v) : navigate(m.path)}
                role="button"
                tabIndex={0}
                onKeyPress={(e) => { if (e.key === 'Enter') m.isAll ? setShowAll(v => !v) : navigate(m.path); }}
              >
                <i className={`bi ${m.icon} db-quick-icon`} />
                <span className="db-quick-lbl">{m.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Caja del mes */}
        <div className="db-card">
          <div className="db-card-title"><i className="bi bi-calendar3 me-2" />Caja del mes actual</div>

          {caja.loading && (
            <div className="db-caja-center">
              <span className="spinner-border spinner-border-sm text-primary me-2" />
              Cargando...
            </div>
          )}

          {!caja.loading && caja.error && (
            <div className="db-caja-center db-caja-err">
              <i className="bi bi-exclamation-circle me-2" />
              No disponible — <a onClick={() => navigate('/reportes/movimiento-caja')} role="button" className="db-link ms-1">ir al reporte</a>
            </div>
          )}

          {!caja.loading && !caja.error && (
            <>
              <div className="db-caja-kpi">
                <div className="db-ck db-ck--blue">
                  <i className="bi bi-receipt-cutoff db-ck-icon" />
                  <div className="db-ck-val">{fmtInt(cajaSummary.count)}</div>
                  <div className="db-ck-lbl">Movimientos</div>
                </div>
                <div className="db-ck db-ck--green">
                  <i className="bi bi-currency-dollar db-ck-icon" />
                  <div className="db-ck-val" style={{ fontSize: '1rem' }}>S/ {fmtMoney(cajaSummary.totalS)}</div>
                  <div className="db-ck-lbl">Total Soles</div>
                </div>
                {cajaSummary.totalD > 0 && (
                  <div className="db-ck db-ck--orange">
                    <i className="bi bi-currency-exchange db-ck-icon" />
                    <div className="db-ck-val" style={{ fontSize: '1rem' }}>$ {fmtMoney(cajaSummary.totalD)}</div>
                    <div className="db-ck-lbl">Total Dólares</div>
                  </div>
                )}
              </div>

              {/* Últimos movimientos */}
              {caja.items.length > 0 && (
                <div className="mt-3">
                  <div style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Últimos movimientos del mes
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {caja.items.slice(-5).reverse().map((mv, i) => {
                      const esIngreso = (mv.op ?? '').toUpperCase() !== 'EC';
                      const monto = Number(mv.montoS ?? mv.soles ?? 0);
                      const fecha = (mv.fecha ?? '').split('T')[0];
                      return (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', padding: '3px 0', borderBottom: '1px solid #f1f5f9' }}>
                          <i className={`bi ${esIngreso ? 'bi-arrow-down-circle-fill' : 'bi-arrow-up-circle-fill'}`}
                             style={{ color: esIngreso ? '#16a34a' : '#dc2626', flexShrink: 0 }} />
                          <span style={{ flex: 1, color: '#334155', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {mv.concepto ?? mv.tienda ?? '—'}
                          </span>
                          <span style={{ fontWeight: 600, color: esIngreso ? '#16a34a' : '#dc2626', whiteSpace: 'nowrap' }}>
                            S/ {fmtMoney(monto)}
                          </span>
                          <span style={{ color: '#94a3b8', whiteSpace: 'nowrap', fontSize: '0.72rem' }}>{fecha}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-3">
                <button className="btn btn-outline-primary btn-sm w-100"
                  onClick={() => navigate('/reportes/movimiento-caja')}>
                  Ver reporte completo <i className="bi bi-arrow-right ms-1" />
                </button>
              </div>
              <div className="mt-2">
                <button className="btn btn-outline-success btn-sm w-100"
                  onClick={() => navigate('/reportes/acumulado-ingresos')}>
                  Acumulado anual <i className="bi bi-graph-up ms-1" />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Shortcuts card */}
        <div className="db-card">
          <div className="db-card-title"><i className="bi bi-lightning-charge me-2" />Acciones frecuentes</div>
          <div className="db-shortcuts">
            {[
              { icon: 'bi-file-earmark-plus', label: 'Nueva deuda alquiler',      path: '/comprobantes/deuda-alquiler',       color: '#2563eb' },
              { icon: 'bi-cash-stack',         label: 'Registrar cobranza',         path: '/mantenimiento/padron-tiendas/ver-padron', color: '#16a34a' },
              { icon: 'bi-person-plus',        label: 'Nuevo inquilino',             path: '/clientes/inquilinos',               color: '#0891b2' },
              { icon: 'bi-arrow-repeat',       label: 'Tipo de cambio',              path: '/mantenimiento/tipo-cambio',         color: '#d97706' },
              { icon: 'bi-list-check',         label: 'Ver padrón',                  path: '/mantenimiento/padron-tiendas/ver-padron', color: '#7c3aed' },
              { icon: 'bi-graph-up-arrow',     label: 'Reporte deudores',           path: '/reportes/deudores',                 color: '#dc2626' },
              { icon: 'bi-box-arrow-up',       label: 'Egreso de caja',             path: '/comprobantes/egreso-caja',          color: '#64748b' },
              { icon: 'bi-gear',               label: 'Constantes del sistema',      path: '/mantenimiento/constantes',          color: '#94a3b8' },
            ].map((s, i) => (
              <button
                key={i}
                className="db-shortcut-btn"
                style={{ '--sc': s.color }}
                onClick={() => navigate(s.path)}
              >
                <i className={`bi ${s.icon}`} style={{ color: s.color }} />
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Getting started banner ── */}
      <div className="db-card mt-3" style={{ borderLeft: '4px solid #0891b2', background: 'linear-gradient(to right, #f0f9ff, #ffffff)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <i className="bi bi-journal-text" style={{ fontSize: '1.6rem', color: '#0891b2' }} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0c4a6e' }}>¿Primera vez en el sistema?</div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 2 }}>
                Consulta los tutoriales por módulo y el historial de cambios para entender el flujo de trabajo.
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
            <button className="btn btn-sm btn-outline-info" style={{ fontSize: '0.78rem' }}
              onClick={() => navigate('/tutoriales')}>
              <i className="bi bi-book me-1" />Tutoriales
            </button>
            <button className="btn btn-sm btn-outline-secondary" style={{ fontSize: '0.78rem' }}
              onClick={() => navigate('/changelog')}>
              <i className="bi bi-clock-history me-1" />Changelog
            </button>
          </div>
        </div>
      </div>

      {/* ── All modules (expandable) ── */}
      {showAll && (
        <div className="db-card mt-3">
          <div className="db-card-title d-flex justify-content-between align-items-center">
            <span><i className="bi bi-grid me-2" />Todos los módulos</span>
            <button className="btn btn-outline-secondary btn-sm" onClick={() => setShowAll(false)}>
              <i className="bi bi-x me-1" />Cerrar
            </button>
          </div>
          <div className="db-all-grid mt-2">
            {allModules.map((mod) => {
              const hl = getSubmoduleHighlight(mod.path);
              return (
                <div
                  key={mod.id}
                  className={`db-mod-card${hl ? ` db-mod-card--${hl.tone}` : ''}`}
                  onClick={() => navigate(mod.path)}
                  role="button"
                  tabIndex={0}
                  onKeyPress={(e) => { if (e.key === 'Enter') navigate(mod.path); }}
                >
                  <i className={`bi ${mod.icon} db-mod-icon`} />
                  {hl && <span className={`db-mod-badge db-mod-badge--${hl.tone}`}>{hl.label}</span>}
                  <div className="db-mod-label">{mod.label}</div>
                  <div className="db-mod-parent">{mod.menuParent}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
