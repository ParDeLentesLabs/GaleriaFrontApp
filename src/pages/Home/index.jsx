import { useContext, useMemo, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { esSoloConsulta, MOTIVO_SOLO_CONSULTA, resolveEffectiveRole } from '../../utils/roleUtils';
import useMenusByRole from '../../hooks/useMenusByRole';
import inicioService from '../../api/services/inicioService';
import { extractAllowedPathsFromBackendMenu } from '../../utils/menuVisibility';
import { getSubmoduleHighlight } from '../../utils/submoduleHighlights';
import { formatNumber } from '../../utils/formatters';
import '../../styles/pages/Home.css';

const fmt0 = (n) => formatNumber(n, 0);
const fmt2 = (n) => formatNumber(n, 2);
const fechaCorta = (d) => (d ? new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit' }) : '');

/** Accesos directos: se muestran solo los que el rol puede abrir. «cobro»: abre el cobro, no solo una pantalla. */
const ATAJOS = [
  { icon: 'bi-cash-coin',          label: 'Cobrar',                 path: '/comprobantes/cobranzas',              color: '#16a34a', cobro: true },
  { icon: 'bi-box-arrow-up',       label: 'Egreso de caja',         path: '/comprobantes/egreso-caja',            color: '#64748b' },
  { icon: 'bi-file-earmark-plus',  label: 'Deuda de alquiler',      path: '/comprobantes/deuda-alquiler',         color: '#2563eb' },
  { icon: 'bi-lightning-charge',   label: 'Energía',                path: '/comprobantes/deuda-energia-electrica', color: '#ca8a04' },
  { icon: 'bi-tools',              label: 'Gastos de mantenimiento', path: '/comprobantes/gastos-mantenimiento',  color: '#7c3aed' },
  { icon: 'bi-printer',            label: 'Recibos de mantenimiento', path: '/comprobantes/recibos-mantenimiento', color: '#0891b2' },
  { icon: 'bi-building',           label: 'Padrón de tiendas',      path: '/mantenimiento/padron-tiendas',        color: '#1d4ed8' },
  { icon: 'bi-people',             label: 'Inquilinos',             path: '/clientes/inquilinos',                 color: '#0e7490' },
  { icon: 'bi-journal-text',       label: 'Movimiento de caja',     path: '/reportes/movimiento-caja',            color: '#15803d' },
  { icon: 'bi-exclamation-diamond', label: 'Deudores',              path: '/reportes/deudores',                   color: '#dc2626' },
  { icon: 'bi-calendar-event',     label: 'Fechas de vencimiento',  path: '/reportes/fechas-vencimiento',         color: '#ea580c' },
  { icon: 'bi-bank',               label: 'Impuestos',              path: '/impuestos/generar',                   color: '#b45309' },
  { icon: 'bi-currency-exchange',  label: 'Tipo de cambio',         path: '/mantenimiento/tipo-cambio',           color: '#d97706' },
  { icon: 'bi-shield-lock',        label: 'Accesos',                path: '/accesos',                             color: '#991b1b' },
];

const ESTADO_PENDIENTE = {
  ok:        { icon: 'bi-check-circle-fill',       clase: 'db-pend--ok',        texto: 'Listo' },
  pendiente: { icon: 'bi-hourglass-split',         clase: 'db-pend--pendiente', texto: 'Pendiente' },
  alerta:    { icon: 'bi-exclamation-octagon-fill', clase: 'db-pend--alerta',   texto: 'Atención' },
  info:      { icon: 'bi-info-circle-fill',        clase: 'db-pend--info',      texto: 'Para empezar' },
};

const saludo = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Buenos días';
  if (h < 18) return 'Buenas tardes';
  return 'Buenas noches';
};

/** Cifra grande de un indicador: soles y, debajo y más chico, los dólares si los hay. */
function MontoKpi({ soles, dolares }) {
  const s = Number(soles) || 0;
  const d = Number(dolares) || 0;
  return (
    <>
      <div className="db-kpi-val">{s || !d ? `S/ ${fmt2(s)}` : `US$ ${fmt2(d)}`}</div>
      {s !== 0 && d !== 0 && <div className="db-kpi-val2">US$ {fmt2(d)}</div>}
    </>
  );
}

/** Importe en soles y, si hay, en dólares: «S/ 1,200.00 · US$ 350.00». */
function Montos({ soles, dolares, cero = 'S/ 0.00' }) {
  const s = Number(soles) || 0;
  const d = Number(dolares) || 0;
  if (!s && !d) return <span>{cero}</span>;
  return (
    <span>
      {(s || !d) && <>S/ {fmt2(s)}</>}
      {s !== 0 && d !== 0 && <span className="db-sep"> · </span>}
      {d !== 0 && <>US$ {fmt2(d)}</>}
    </span>
  );
}

function Home() {
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const galeria = authContext?.selectedGaleria;
  const menus = useMenusByRole(resolveEffectiveRole(user), user?.menu || []);
  const navigate = useNavigate();
  // Consulta (Lector): «Cobrar» queda apagado con el motivo; ir a las demás pantallas sí puede.
  const soloConsulta = esSoloConsulta(user);
  const motivo = soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined;

  const [resumen, setResumen] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [verTodos, setVerTodos] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setResumen(await inicioService.obtenerResumen());
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  // Qué pantallas puede abrir el usuario: las de su menú (y sus pantallas internas).
  const permitidas = useMemo(() => extractAllowedPathsFromBackendMenu(user?.menu || []), [user?.menu]);
  const puedeIr = useCallback((ruta) => {
    if (!ruta) return false;
    if (user?.isSuperAdmin || permitidas.has(ruta)) return true;
    for (const p of permitidas) {
      if (ruta.startsWith(`${p}/`) || p.startsWith(`${ruta}/`)) return true;
    }
    return false;
  }, [permitidas, user?.isSuperAdmin]);

  const atajos = ATAJOS.filter((a) => puedeIr(a.path));
  const todosLosModulos = useMemo(() =>
    menus.flatMap((m) => (m.submenus || []).map((s) => ({ ...s, menuParent: m.label }))), [menus]);

  const caja = resumen?.caja;
  const deudas = resumen?.deudas;
  const contratos = resumen?.contratos;
  const pendientes = resumen?.pendientes ?? [];
  const porAtender = pendientes.filter((p) => p.estado === 'pendiente' || p.estado === 'alerta').length;
  // En cero no hay nada que alarme: esos indicadores van en gris en vez de rojo o naranja.
  const sinDeuda = !cargando && deudas && !deudas.soles && !deudas.dolares;
  const nadaPorVencer = !cargando && contratos && !contratos.porVencer && !contratos.vencidosSinRenovar;

  const fechaLarga = new Date().toLocaleDateString('es-PE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const fecha = fechaLarga.charAt(0).toUpperCase() + fechaLarga.slice(1);
  const nombre = user?.nombre || user?.username || 'Usuario';
  const nombreGaleria = galeria?.nombre || galeria?.nombreComercial || 'Galería';

  return (
    <div className="dashboard-wrap">
      {/* ── Cabecera ── */}
      <div className="db-header">
        <div>
          <h1 className="db-greeting">{saludo()}, {nombre}</h1>
          <p className="db-sub">{nombreGaleria} · {fecha}</p>
        </div>
        <div className="db-header-actions">
          <button className="btn btn-outline-secondary btn-sm" onClick={cargar} disabled={cargando} title="Actualizar el tablero">
            <i className={`bi bi-arrow-clockwise ${cargando ? 'db-girando' : ''}`} />
          </button>
          {puedeIr('/comprobantes/cobranzas') && (
            <button className="btn btn-success btn-sm" onClick={() => navigate('/comprobantes/cobranzas')}
                    disabled={soloConsulta} title={motivo}>
              <i className="bi bi-cash-coin me-1" />Cobrar
            </button>
          )}
          {puedeIr('/reportes/movimiento-caja') && (
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/reportes/movimiento-caja')}>
              <i className="bi bi-journal-text me-1" />Ver caja
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="alert alert-warning py-2 small d-flex align-items-center gap-2">
          <i className="bi bi-exclamation-triangle" />{error}
          <button className="btn btn-link btn-sm p-0 ms-auto" onClick={cargar}>Reintentar</button>
        </div>
      )}

      {/* ── Indicadores ── */}
      <div className="db-kpi-row">
        {(cargando || caja) && (
          <div className="db-kpi db-kpi--green" role={puedeIr('/reportes/movimiento-caja') ? 'button' : undefined}
               onClick={() => puedeIr('/reportes/movimiento-caja') && navigate('/reportes/movimiento-caja')}>
            <div className="db-kpi-icon"><i className="bi bi-cash-stack" /></div>
            <div className="db-kpi-body">
              {cargando ? <div className="db-kpi-val">—</div> : <MontoKpi soles={caja.hoyIngresoSoles} dolares={caja.hoyIngresoDolares} />}
              <div className="db-kpi-lbl">Cobrado hoy{!cargando && caja ? ` · ${fmt0(caja.hoyRecibos)} recibo(s)` : ''}</div>
            </div>
          </div>
        )}
        {(cargando || caja) && (
          <div className="db-kpi db-kpi--blue">
            <div className="db-kpi-icon"><i className="bi bi-calendar-check" /></div>
            <div className="db-kpi-body">
              {cargando ? <div className="db-kpi-val">—</div> : <MontoKpi soles={caja.mesIngresoSoles} dolares={caja.mesIngresoDolares} />}
              <div className="db-kpi-lbl">Cobrado en {resumen?.nombreMes?.toLowerCase() || 'el mes'}</div>
            </div>
          </div>
        )}
        {(cargando || deudas) && (
          <div className={`db-kpi ${sinDeuda ? 'db-kpi--calmo' : 'db-kpi--red'}`} role={puedeIr('/reportes/deudores') ? 'button' : undefined}
               onClick={() => puedeIr('/reportes/deudores') && navigate('/reportes/deudores')}>
            <div className="db-kpi-icon"><i className="bi bi-exclamation-diamond" /></div>
            <div className="db-kpi-body">
              {cargando ? <div className="db-kpi-val">—</div> : <MontoKpi soles={deudas.soles} dolares={deudas.dolares} />}
              <div className="db-kpi-lbl">Deuda vencida{!cargando && deudas ? ` · ${fmt0(deudas.inquilinos)} inquilino(s)` : ''}</div>
            </div>
          </div>
        )}
        {(cargando || contratos) && (
          <div className={`db-kpi ${nadaPorVencer ? 'db-kpi--calmo' : 'db-kpi--orange'}`} role={puedeIr('/reportes/fechas-vencimiento') ? 'button' : undefined}
               onClick={() => puedeIr('/reportes/fechas-vencimiento') && navigate('/reportes/fechas-vencimiento')}>
            <div className="db-kpi-icon"><i className="bi bi-hourglass-split" /></div>
            <div className="db-kpi-body">
              <div className="db-kpi-val">{cargando ? '—' : fmt0(contratos.porVencer)}</div>
              <div className="db-kpi-lbl">
                Contratos por vencer (30 días)
                {!cargando && contratos?.vencidosSinRenovar > 0 && (
                  <span className="db-kpi-extra"> · {fmt0(contratos.vencidosSinRenovar)} vencido(s) sin renovar</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Ocupación ── */}
      {contratos && contratos.tiendas > 0 && (
        <div className="db-occ-wrap">
          <div className="db-occ-labels">
            <span>Ocupación de la galería</span>
            <span>{fmt0(contratos.ocupadas)} de {fmt0(contratos.tiendas)} tiendas con contrato vigente ({contratos.ocupacion}%)</span>
          </div>
          <div className="db-occ-bar">
            <div className="db-occ-fill" style={{ width: `${Math.min(Number(contratos.ocupacion) || 0, 100)}%` }} />
          </div>
          <div className="db-occ-legend">
            <span className="db-pill db-pill--green">Ocupadas: {fmt0(contratos.ocupadas)}</span>
            <span className="db-pill db-pill--gray">Libres o sin contrato: {fmt0(contratos.tiendas - contratos.ocupadas)}</span>
          </div>
        </div>
      )}

      <div className="db-main-grid">
        {/* ── Pendientes del mes ── */}
        {pendientes.length > 0 && (
          <div className="db-card">
            <div className="db-card-title d-flex align-items-center">
              <span><i className="bi bi-list-check me-2" />Pendientes de {resumen?.nombreMes?.toLowerCase()}</span>
              {porAtender > 0
                ? <span className="db-count db-count--pendiente ms-auto">{porAtender} por hacer</span>
                : <span className="db-count db-count--ok ms-auto">Todo al día</span>}
            </div>
            <div className="db-pend-list">
              {pendientes.map((p) => {
                const e = ESTADO_PENDIENTE[p.estado] ?? ESTADO_PENDIENTE.info;
                const clic = puedeIr(p.ruta);
                return (
                  <div key={p.clave} className={`db-pend ${e.clase}`} role={clic ? 'button' : undefined} tabIndex={clic ? 0 : undefined}
                       onClick={() => clic && navigate(p.ruta)}
                       onKeyDown={(ev) => { if (clic && ev.key === 'Enter') navigate(p.ruta); }}>
                    <i className={`bi ${e.icon} db-pend-icon`} title={e.texto} />
                    <div className="db-pend-body">
                      <div className="db-pend-titulo">{p.titulo}</div>
                      <div className="db-pend-detalle">{p.detalle}</div>
                    </div>
                    {clic && <i className="bi bi-chevron-right db-pend-ir" />}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Caja del mes ── */}
        {(cargando || caja) && (
          <div className="db-card">
            <div className="db-card-title"><i className="bi bi-safe me-2" />Caja de {resumen?.nombreMes?.toLowerCase() || 'este mes'}</div>
            {cargando ? (
              <div className="db-caja-center"><span className="spinner-border spinner-border-sm text-primary me-2" />Cargando...</div>
            ) : (
              <>
                <div className="db-caja-tabla">
                  <div />
                  <div className="db-caja-col">Soles</div>
                  <div className="db-caja-col">Dólares</div>
                  <div className="db-caja-fila">Ingresos</div>
                  <div className="db-caja-num text-success">{fmt2(caja.mesIngresoSoles)}</div>
                  <div className="db-caja-num text-success">{fmt2(caja.mesIngresoDolares)}</div>
                  <div className="db-caja-fila">Salidas</div>
                  <div className="db-caja-num text-danger">{fmt2(caja.mesSalidaSoles)}</div>
                  <div className="db-caja-num text-danger">{fmt2(caja.mesSalidaDolares)}</div>
                  <div className="db-caja-fila fw-bold">Saldo en caja</div>
                  <div className="db-caja-num fw-bold">{fmt2(caja.saldoSoles)}</div>
                  <div className="db-caja-num fw-bold">{fmt2(caja.saldoDolares)}</div>
                </div>
                {caja.ultimos?.length ? (
                  <div className="mt-3">
                    <div className="db-mini-titulo">Últimos movimientos</div>
                    {caja.ultimos.map((m) => {
                      const ingreso = m.tipo === 'INGRESO';
                      return (
                        <div key={`${m.recibo}-${m.fecha}-${m.monto}`} className="db-mov">
                          <i className={`bi ${ingreso ? 'bi-arrow-down-circle-fill text-success' : 'bi-arrow-up-circle-fill text-danger'}`} />
                          <span className="db-mov-desc" title={m.descripcion}>
                            {m.tienda ? <strong>{m.tienda} </strong> : null}{m.descripcion || m.recibo}
                          </span>
                          <span className={`db-mov-monto ${ingreso ? 'text-success' : 'text-danger'}`}>
                            {m.moneda === 'DOLARES' ? 'US$' : 'S/'} {fmt2(m.monto)}
                          </span>
                          <span className="db-mov-fecha">{fechaCorta(m.fecha)}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="db-vacio mt-3 mb-0">Todavía no hay cobros ni egresos este mes.</p>
                )}
              </>
            )}
          </div>
        )}

        {/* ── Deudores y vencimientos ── */}
        {(deudas || contratos) && (
          <div className="db-card">
            {deudas && (
              <>
                <div className="db-card-title"><i className="bi bi-person-exclamation me-2" />Mayores deudores</div>
                {deudas.mayores?.length ? deudas.mayores.map((d) => (
                  <div key={`${d.tienda}-${d.nombre}`} className="db-lista-fila">
                    <span className="db-tag">{d.tienda}</span>
                    <span className="db-lista-nombre" title={d.nombre}>{d.nombre || '—'}</span>
                    <span className="db-lista-monto text-danger"><Montos soles={d.soles} dolares={d.dolares} /></span>
                  </div>
                )) : <p className="db-vacio mb-0">Nadie tiene deuda vencida.</p>}
                {puedeIr('/reportes/deudores') && deudas.mayores?.length > 0 && (
                  <button className="btn btn-link btn-sm px-0" onClick={() => navigate('/reportes/deudores')}>
                    Ver los {fmt0(deudas.inquilinos)} deudores <i className="bi bi-arrow-right" />
                  </button>
                )}
              </>
            )}
            {contratos && (
              <>
                <div className={`db-card-title ${deudas ? 'mt-3' : ''}`}><i className="bi bi-calendar-event me-2" />Próximos vencimientos</div>
                {contratos.proximos?.length ? contratos.proximos.map((v) => (
                  <div key={`${v.tienda}-${v.fecha}`} className="db-lista-fila">
                    <span className="db-tag">{v.tienda}</span>
                    <span className="db-lista-nombre" title={v.nombre}>{v.nombre || '—'}</span>
                    <span className={`db-lista-monto ${v.dias <= 7 ? 'text-danger' : 'text-warning-emphasis'}`}>
                      {v.dias === 0 ? 'hoy' : `en ${v.dias} día(s)`} · {fechaCorta(v.fecha)}
                    </span>
                  </div>
                )) : <p className="db-vacio mb-0">Ningún contrato vence en los próximos 30 días.</p>}
              </>
            )}
          </div>
        )}
      </div>

      {/* ── Accesos directos ── */}
      {atajos.length > 0 && (
        <div className="db-card mt-3">
          <div className="db-card-title d-flex align-items-center">
            <span><i className="bi bi-grid-3x3-gap me-2" />Accesos directos</span>
            {todosLosModulos.length > 0 && (
              <button className="btn btn-outline-secondary btn-sm ms-auto" onClick={() => setVerTodos((v) => !v)}>
                {verTodos ? 'Ocultar módulos' : 'Todos los módulos'}
              </button>
            )}
          </div>
          <div className="db-shortcuts db-shortcuts--grid">
            {atajos.map((a) => (
              <button key={a.path} className="db-shortcut-btn" style={{ '--sc': a.color }} onClick={() => navigate(a.path)}
                      disabled={soloConsulta && a.cobro} title={a.cobro ? motivo : undefined}>
                <i className={`bi ${a.icon}`} style={{ color: a.color }} />
                <span>{a.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {verTodos && (
        <div className="db-card mt-3">
          <div className="db-all-grid">
            {todosLosModulos.map((mod) => {
              const hl = getSubmoduleHighlight(mod.path);
              return (
                <div key={mod.id} className={`db-mod-card${hl ? ` db-mod-card--${hl.tone}` : ''}`}
                     onClick={() => navigate(mod.path)} role="button" tabIndex={0}
                     onKeyDown={(e) => { if (e.key === 'Enter') navigate(mod.path); }}>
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

      {/* ── Ayuda ── */}
      <div className="db-ayuda mt-3">
        <i className="bi bi-journal-text" />
        <span>¿Dudas con algún paso? Revisa los tutoriales por módulo o el historial de cambios.</span>
        <button className="btn btn-sm btn-outline-info ms-auto" onClick={() => navigate('/tutoriales')}>
          <i className="bi bi-book me-1" />Tutoriales
        </button>
        <button className="btn btn-sm btn-outline-secondary" onClick={() => navigate('/changelog')}>
          <i className="bi bi-clock-history me-1" />Changelog
        </button>
      </div>
    </div>
  );
}

export default Home;
