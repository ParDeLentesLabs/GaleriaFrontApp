import React, { useCallback, useMemo, useState } from 'react';
import reportesService from '../../../api/services/reportesService';
import { exportXlsxHojas } from '../../../utils/exportXlsx';
import { ButtonSpinner } from '../../../components/Spinner';
import { esDolares, formatNumber, toLocalISODate } from '../../../utils/formatters';
import { estadoDeCobro, fechaCorta, fechaHora, horaCorta } from '../../../utils/anulaciones';
import '../../../styles/pages/NuevosModulos.css';

/**
 * Cobros y Anulaciones: de lo que se cobró en un período, cuánto se anuló, por día, por concepto y por cajero, y qué pasó con la
 * deuda de cada recibo anulado (si se volvió a cobrar). El período es el de la FECHA DEL RECIBO; las anulaciones hechas en el
 * período de cobros anteriores se avisan aparte y están en «Recibos Anulados», que cuenta por fecha de anulación.
 * Los importes son lo que cada recibo mete (o habría metido) a la caja, con la misma regla que el Movimiento de Caja.
 */

const DIAS_MAXIMOS = 400;
const MS_DIA = 24 * 60 * 60 * 1000;

const iso = (fecha) => toLocalISODate(fecha);
const hoy = () => iso(new Date());
const primerDiaMes = (d = new Date()) => iso(new Date(d.getFullYear(), d.getMonth(), 1));
const ultimoDiaMes = (d = new Date()) => iso(new Date(d.getFullYear(), d.getMonth() + 1, 0));

const PERIODOS = [
  { id: 'hoy', texto: 'Hoy', fechas: () => ({ fechaDesde: hoy(), fechaHasta: hoy() }) },
  { id: 'mes', texto: 'Este mes', fechas: () => ({ fechaDesde: primerDiaMes(), fechaHasta: hoy() }) },
  {
    id: 'anterior',
    texto: 'Mes anterior',
    fechas: () => {
      const ahora = new Date();
      const anterior = new Date(ahora.getFullYear(), ahora.getMonth() - 1, 1);
      return { fechaDesde: primerDiaMes(anterior), fechaHasta: ultimoDiaMes(anterior) };
    },
  },
  // P-09: el año en curso, para el cuadro mes a mes.
  { id: 'anio', texto: 'Este año', fechas: () => ({ fechaDesde: iso(new Date(new Date().getFullYear(), 0, 1)), fechaHasta: hoy() }) },
];

const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const sumarImporte = (a, b) => ({
  cantidad: cant(a) + cant(b), soles: soles(a) + soles(b), dolares: dolares(a) + dolares(b),
});

/** P-09: las filas por día juntadas por mes (mismas cifras; el % se recalcula con las cantidades del mes). */
function porMes(porDia) {
  const mapa = new Map();
  (porDia ?? []).forEach((d) => {
    const clave = String(d.fecha ?? '').slice(0, 7);
    if (!clave) return;
    const previo = mapa.get(clave) || { clave, emitidos: null, vigentes: null, anulados: null, anulacionesDelDia: 0 };
    previo.emitidos = sumarImporte(previo.emitidos, d.emitidos);
    previo.vigentes = sumarImporte(previo.vigentes, d.vigentes);
    previo.anulados = sumarImporte(previo.anulados, d.anulados);
    previo.anulacionesDelDia += Number(d.anulacionesDelDia) || 0;
    mapa.set(clave, previo);
  });
  return [...mapa.values()].sort((a, b) => a.clave.localeCompare(b.clave)).map((m) => ({
    ...m,
    etiqueta: `${MESES_CORTOS[Number(m.clave.slice(5, 7)) - 1]} ${m.clave.slice(0, 4)}`,
    porcentajeAnulado: cant(m.emitidos) ? (cant(m.anulados) * 100) / cant(m.emitidos) : 0,
  }));
}

const VISTAS = [
  { id: 'anulados', texto: 'Cobros anulados', icono: 'bi-x-circle' },
  { id: 'dia', texto: 'Por día', icono: 'bi-calendar3' },
  { id: 'mes', texto: 'Por mes', icono: 'bi-calendar-month' },
  { id: 'concepto', texto: 'Por concepto', icono: 'bi-tags' },
  { id: 'cajero', texto: 'Por cajero', icono: 'bi-person-badge' },
];

const fmt = (n) => formatNumber(Number(n) || 0, 2);
const pct = (n) => `${(Number(n) || 0).toLocaleString('es-PE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
const cant = (importe) => Number(importe?.cantidad) || 0;
const soles = (importe) => Number(importe?.soles) || 0;
const dolares = (importe) => Number(importe?.dolares) || 0;
const importeRecibo = (a) => `${esDolares(a.moneda) ? 'US$' : 'S/'} ${fmt(a.monto)}`;
const nombreConcepto = (grupo) => {
  const g = String(grupo ?? '').trim().toUpperCase();
  if (!g) return 'Cobro';
  return g.charAt(0) + g.slice(1).toLowerCase();
};

/** Soles y, si los hubo, dólares de un conjunto de recibos, en dos renglones. */
function Montos({ importe, className = '' }) {
  return (
    <span className={className}>
      S/ {fmt(soles(importe))}
      {dolares(importe) > 0 && <span className="d-block">US$ {fmt(dolares(importe))}</span>}
    </span>
  );
}

function Insignia({ estado }) {
  const e = estadoDeCobro(estado);
  return (
    <span className={`badge text-bg-${e.clase}`} title={e.ayuda} style={{ fontWeight: 600 }}>
      {e.texto}
    </span>
  );
}

function Estado({ a }) {
  return (
    <div>
      <Insignia estado={a.estadoCobro} />
      {a.cuotas > 0 && (
        <div className="text-muted" style={{ fontSize: '.74rem' }}>
          {a.cuotasCobradasDeNuevo} de {a.cuotas} cuota(s) cobradas
        </div>
      )}
      {a.cobradoDeNuevoCon && (
        <div style={{ fontSize: '.74rem' }}>
          con <code>{a.cobradoDeNuevoCon}</code>
        </div>
      )}
    </div>
  );
}

/** La tabla de «Por día», «Por concepto» y «Por cajero»: misma forma, cambia la primera columna y la última. */
function TablaResumen({ filas, titulo, etiquetaClave, conAnulaciones }) {
  const etiqueta = (f) => (conAnulaciones ? fechaCorta(f.fecha) : f.etiqueta);
  return (
    <div className="nm-table-scroll nm-table-scroll--movil" style={{ maxHeight: 'none' }}>
      <table className="nm-table" style={{ fontVariantNumeric: 'tabular-nums' }} aria-label={titulo}>
        <thead>
          <tr>
            <th>{etiquetaClave}</th>
            <th className="text-end">Recibos cobrados</th>
            <th className="text-end">Importe cobrado</th>
            <th className="text-end">Importe vigente</th>
            <th className="text-end">Recibos anulados</th>
            <th className="text-end">Importe anulado</th>
            <th className="text-end" title="Recibos anulados sobre recibos cobrados">% anulado</th>
            {conAnulaciones && <th className="text-end" title="Anulaciones hechas ese día, de cobros de cualquier fecha">Anulaciones hechas</th>}
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <tr key={f.etiqueta}>
              <td className="fw-semibold text-nowrap">{etiqueta(f)}</td>
              <td className="text-end">{cant(f.emitidos)}</td>
              <td className="text-end text-nowrap"><Montos importe={f.emitidos} /></td>
              <td className="text-end text-nowrap" style={{ color: '#198754' }}><Montos importe={f.vigentes} /></td>
              <td className="text-end">{cant(f.anulados)}</td>
              <td className="text-end text-nowrap" style={{ color: cant(f.anulados) ? '#dc3545' : undefined }}>
                <Montos importe={f.anulados} />
              </td>
              <td className="text-end fw-semibold" style={{ color: cant(f.anulados) ? '#dc3545' : '#6b7280' }}>{pct(f.porcentajeAnulado)}</td>
              {conAnulaciones && <td className="text-end">{f.anulacionesDelDia || ''}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FilaAnulado({ a }) {
  return (
    <tr style={{ background: a.estadoCobro === 'SIN_COBRAR' ? '#fff5f5' : undefined }}>
      <td className="text-nowrap">
        <div className="fw-semibold">{fechaCorta(a.fechaAnulacion) || '—'}</div>
        <div className="text-muted" style={{ fontSize: '.74rem' }}>
          {[horaCorta(a.anuladoEl), a.anuladoPor].filter(Boolean).join(' · ') || 'sin registro'}
        </div>
      </td>
      <td className="text-nowrap">
        <code style={{ color: '#dc3545', textDecoration: 'line-through', fontSize: '.78rem' }}>{a.recibo}</code>
        <div className="text-muted" style={{ fontSize: '.74rem' }}>del {fechaCorta(a.fecha)}</div>
      </td>
      <td>
        {a.tienda && <span className="nm-badge nm-badge--tienda">{a.tienda}</span>}
        <div style={{ fontSize: '.8rem' }}>{a.afiliado}</div>
      </td>
      <td><small>{nombreConcepto(a.grupo)}</small></td>
      <td style={{ fontSize: '.78rem', minWidth: 150 }}>{a.periodo || <span className="text-muted">—</span>}</td>
      <td className="text-end fw-semibold text-nowrap" style={{ color: '#dc3545' }}>{importeRecibo(a)}</td>
      <td style={{ fontSize: '.8rem', minWidth: 160 }}>
        {a.motivo || <span className="text-muted">Sin motivo registrado</span>}
      </td>
      <td style={{ minWidth: 150 }}><Estado a={a} /></td>
      <td><small style={{ color: '#6b7280' }}>{a.cajero}</small></td>
    </tr>
  );
}

function TarjetaAnulado({ a }) {
  return (
    <div className="nm-mobile-card" style={{ borderLeft: '3px solid #dc3545' }}>
      <div className="nm-mobile-card__header">
        <span className="nm-mobile-card__title">
          <code style={{ color: '#dc3545', textDecoration: 'line-through' }}>{a.recibo}</code>
        </span>
        <Insignia estado={a.estadoCobro} />
      </div>
      <div className="nm-mobile-card__row"><span className="nm-mobile-card__key">Tienda</span><span className="nm-mobile-card__val">{a.tienda} · {a.afiliado}</span></div>
      <div className="nm-mobile-card__row"><span className="nm-mobile-card__key">Importe</span><span className="nm-mobile-card__val" style={{ color: '#dc3545', fontWeight: 700 }}>{importeRecibo(a)}</span></div>
      <div className="nm-mobile-card__row"><span className="nm-mobile-card__key">Meses</span><span className="nm-mobile-card__val">{a.periodo || '—'}</span></div>
      <div className="nm-mobile-card__row"><span className="nm-mobile-card__key">Anulado</span><span className="nm-mobile-card__val">{fechaHora(a.anuladoEl) || fechaCorta(a.fechaAnulacion)}{a.anuladoPor ? ` · ${a.anuladoPor}` : ''}</span></div>
      <div className="nm-mobile-card__row"><span className="nm-mobile-card__key">Por qué</span><span className="nm-mobile-card__val">{a.motivo || 'Sin motivo registrado'}</span></div>
      {a.cobradoDeNuevoCon && (
        <div className="nm-mobile-card__row"><span className="nm-mobile-card__key">Cobrado con</span><span className="nm-mobile-card__val">{a.cobradoDeNuevoCon}</span></div>
      )}
    </div>
  );
}

export default function CobrosAnulacionesView() {
  const [filtros, setFiltros] = useState({ ...PERIODOS[1].fechas(), grupo: '', tienda: '', usuario: '' });
  const [datos, setDatos] = useState(null);
  const [cajeros, setCajeros] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [vista, setVista] = useState('anulados');
  const [soloPendientes, setSoloPendientes] = useState(false);

  const cambiar = (campo) => (e) => setFiltros((f) => ({ ...f, [campo]: e.target.value }));

  const buscar = useCallback(async (filtrosBuscados = filtros) => {
    const { fechaDesde, fechaHasta } = filtrosBuscados;
    if (!fechaDesde || !fechaHasta) {
      setError('Elige las dos fechas del período.');
      return;
    }
    const dias = (new Date(`${fechaHasta}T00:00:00`) - new Date(`${fechaDesde}T00:00:00`)) / MS_DIA;
    if (dias < 0) {
      setError('La fecha inicial no puede ser posterior a la final.');
      return;
    }
    if (dias > DIAS_MAXIMOS) {
      setError(`Pide un período de hasta ${DIAS_MAXIMOS} días: con más, el reporte tarda y no se lee.`);
      return;
    }

    setCargando(true);
    setError(null);
    try {
      const respuesta = await reportesService.cobrosAnulaciones({
        fechaDesde,
        fechaHasta,
        grupo: filtrosBuscados.grupo,
        tienda: filtrosBuscados.tienda.trim(),
        usuario: filtrosBuscados.usuario,
      });
      setDatos(respuesta);
      // La lista de cajeros se arma con la búsqueda sin filtrar por cajero, para no perder a los demás al elegir uno.
      if (!filtrosBuscados.usuario) setCajeros((respuesta?.porCajero ?? []).map((c) => c.etiqueta));
    } catch (e) {
      setError(e?.message ?? 'Error inesperado.');
    } finally {
      setCargando(false);
    }
  }, [filtros]);

  const elegirPeriodo = (periodo) => {
    const nuevos = { ...filtros, ...periodo.fechas() };
    setFiltros(nuevos);
    buscar(nuevos);
  };

  const anulados = useMemo(() => datos?.recibosAnulados ?? [], [datos]);
  const visibles = useMemo(
    () => (soloPendientes ? anulados.filter((a) => a.estadoCobro === 'SIN_COBRAR' || a.estadoCobro === 'EN_PARTE') : anulados),
    [anulados, soloPendientes],
  );

  const exportar = useCallback(() => {
    if (!datos) return;
    const periodo = `${fechaCorta(datos.desde)} al ${fechaCorta(datos.hasta)}`;
    const cifras = [
      { cifra: 'Cobrado (recibos emitidos)', ...datos.emitidos },
      { cifra: 'Vigente (lo que quedó en la caja)', ...datos.vigentes },
      { cifra: 'Anulado', ...datos.anulados },
      { cifra: 'Por recobrar: anulados cuya deuda no se cobró completa (sin cobrar o en parte); importe del recibo anulado', ...datos.sinVolverACobrar },
    ];
    const resumenColumnas = (primera, valorClave) => [
      { label: primera, value: valorClave },
      { label: 'Recibos', value: (f) => cant(f.emitidos) },
      { label: 'Cobrado S/', value: (f) => soles(f.emitidos) },
      { label: 'Cobrado US$', value: (f) => dolares(f.emitidos) },
      { label: 'Vigente S/', value: (f) => soles(f.vigentes) },
      { label: 'Vigente US$', value: (f) => dolares(f.vigentes) },
      { label: 'Anulados', value: (f) => cant(f.anulados) },
      { label: 'Anulado S/', value: (f) => soles(f.anulados) },
      { label: 'Anulado US$', value: (f) => dolares(f.anulados) },
      { label: '% anulado', value: (f) => Number(f.porcentajeAnulado) || 0 },
    ];
    exportXlsxHojas([
      {
        nombre: 'Resumen',
        title: `Cobros y anulaciones del ${periodo} (por fecha del recibo)`,
        columns: [
          { label: 'Cifra', value: (f) => f.cifra },
          { label: 'Recibos', value: (f) => f.cantidad },
          { label: 'Soles', value: (f) => f.soles },
          { label: 'Dólares', value: (f) => f.dolares },
        ],
        rows: cifras,
        integerColumns: [1],
      },
      {
        nombre: 'Por día',
        title: `Por día — ${periodo}`,
        columns: [...resumenColumnas('Día', (f) => fechaCorta(f.fecha)), { label: 'Anulaciones hechas ese día', value: (f) => f.anulacionesDelDia }],
        rows: datos.porDia,
        integerColumns: [1, 6, 10],
        textColumns: [0],
      },
      {
        nombre: 'Por mes',
        title: `Por mes — ${periodo}`,
        columns: [...resumenColumnas('Mes', (f) => f.etiqueta), { label: 'Anulaciones hechas en el mes', value: (f) => f.anulacionesDelDia }],
        rows: porMes(datos.porDia),
        integerColumns: [1, 6, 10],
        textColumns: [0],
      },
      {
        nombre: 'Por concepto',
        title: `Por concepto — ${periodo}`,
        columns: resumenColumnas('Concepto', (f) => f.etiqueta),
        rows: datos.porConcepto,
        integerColumns: [1, 6],
      },
      {
        nombre: 'Por cajero',
        title: `Por cajero — ${periodo}`,
        columns: resumenColumnas('Cajero', (f) => f.etiqueta),
        rows: datos.porCajero,
        integerColumns: [1, 6],
        textColumns: [0],
      },
      {
        nombre: 'Cobros anulados',
        title: `Cobros anulados — ${periodo}`,
        columns: [
          { label: 'Anulado el', value: (a) => fechaCorta(a.fechaAnulacion) },
          { label: 'Hora', value: (a) => horaCorta(a.anuladoEl) },
          { label: 'Anulado por', value: (a) => a.anuladoPor ?? '' },
          { label: 'Recibo', value: (a) => a.recibo },
          { label: 'Fecha del recibo', value: (a) => fechaCorta(a.fecha) },
          { label: 'Tienda', value: (a) => a.tienda },
          { label: 'Reg', value: (a) => a.reg ?? '' },
          { label: 'Nombre', value: (a) => a.afiliado ?? '' },
          { label: 'Concepto', value: (a) => nombreConcepto(a.grupo) },
          { label: 'Meses que pagaba', value: (a) => a.periodo ?? '' },
          { label: 'Moneda', value: (a) => (esDolares(a.moneda) ? 'US$' : 'S/') },
          { label: 'Importe', value: (a) => Number(a.monto) || 0 },
          { label: 'Cajero', value: (a) => a.cajero },
          { label: 'Motivo', value: (a) => a.motivo ?? '' },
          { label: 'Qué pasó con la deuda', value: (a) => estadoDeCobro(a.estadoCobro).texto },
          { label: 'Cuotas', value: (a) => a.cuotas },
          { label: 'Cuotas cobradas de nuevo', value: (a) => a.cuotasCobradasDeNuevo },
          { label: 'Cobrado de nuevo con', value: (a) => a.cobradoDeNuevoCon ?? '' },
        ],
        rows: datos.recibosAnulados,
        integerColumns: [15, 16],
        textColumns: [3, 5, 9, 17],
      },
    ], `COBROS_Y_ANULACIONES_${filtros.fechaDesde}_${filtros.fechaHasta}.xlsx`);
  }, [datos, filtros.fechaDesde, filtros.fechaHasta]);

  const sinCobros = datos && cant(datos.emitidos) === 0;

  return (
    <>
      {/* Filtros */}
      <div className="nm-filters mb-3">
        <div className="d-flex flex-wrap gap-2 mb-2">
          {PERIODOS.map((p) => (
            <button key={p.id} type="button" className="btn btn-outline-secondary btn-sm" disabled={cargando} onClick={() => elegirPeriodo(p)}>
              {p.texto}
            </button>
          ))}
        </div>
        <div className="row g-2 align-items-end">
          <div className="col-6 col-md-3 col-lg-2">
            <label className="form-label form-label-sm fw-semibold mb-1" htmlFor="ca-desde">Cobros desde</label>
            <input id="ca-desde" type="date" className="form-control form-control-sm" value={filtros.fechaDesde} onChange={cambiar('fechaDesde')} />
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <label className="form-label form-label-sm fw-semibold mb-1" htmlFor="ca-hasta">Hasta</label>
            <input id="ca-hasta" type="date" className="form-control form-control-sm" value={filtros.fechaHasta} onChange={cambiar('fechaHasta')} />
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <label className="form-label form-label-sm fw-semibold mb-1" htmlFor="ca-grupo">Concepto</label>
            <select id="ca-grupo" className="form-select form-select-sm" value={filtros.grupo} onChange={cambiar('grupo')}>
              <option value="">Todos</option>
              <option value="ALQUILER">Alquiler</option>
              <option value="MANTENIMIENTO">Mantenimiento</option>
            </select>
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <label className="form-label form-label-sm fw-semibold mb-1" htmlFor="ca-tienda">Número de tienda</label>
            <input id="ca-tienda" type="text" className="form-control form-control-sm" placeholder="Todas" value={filtros.tienda}
              onChange={cambiar('tienda')} onKeyDown={(e) => { if (e.key === 'Enter') buscar(); }} />
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <label className="form-label form-label-sm fw-semibold mb-1" htmlFor="ca-usuario">Cajero</label>
            <select id="ca-usuario" className="form-select form-select-sm" value={filtros.usuario} onChange={cambiar('usuario')}>
              <option value="">Todos</option>
              {filtros.usuario && !cajeros.includes(filtros.usuario) && <option value={filtros.usuario}>{filtros.usuario}</option>}
              {cajeros.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <button type="button" className="btn btn-primary btn-sm w-100" onClick={() => buscar()} disabled={cargando}>
              {cargando ? <><ButtonSpinner />Buscando...</> : <><i className="bi bi-search me-1" />Buscar</>}
            </button>
          </div>
        </div>
        {!datos && !cargando && (
          <p className="text-muted small mb-0 mt-2">
            Cuenta los recibos por su <strong>fecha</strong>: de todo lo cobrado en el período, cuánto se anuló y si se volvió a cobrar.
          </p>
        )}
      </div>

      {error && (
        <div className="nm-alert-bar nm-alert-bar--danger mb-3" role="alert">
          <span className="nm-alert-bar__icon"><i className="bi bi-exclamation-circle-fill" /></span>
          <div><p className="nm-alert-bar__title mb-0">{error}</p></div>
        </div>
      )}

      {datos && !cargando && (
        <>
          {/* KPI */}
          <div className="nm-stats">
            <div className="nm-stat nm-stat--primary">
              <div className="nm-stat-value" style={{ fontSize: '1.15rem' }}><Montos importe={datos.emitidos} /></div>
              <div className="nm-stat-label">Cobrado · {cant(datos.emitidos)} recibo(s)</div>
            </div>
            <div className="nm-stat nm-stat--success">
              <div className="nm-stat-value" style={{ fontSize: '1.15rem' }}><Montos importe={datos.vigentes} /></div>
              <div className="nm-stat-label">Vigente · {cant(datos.vigentes)}</div>
            </div>
            <div className="nm-stat nm-stat--danger">
              <div className="nm-stat-value" style={{ fontSize: '1.15rem' }}><Montos importe={datos.anulados} /></div>
              <div className="nm-stat-label">Anulado · {cant(datos.anulados)} ({pct(datos.porcentajeAnulado)})</div>
            </div>
            <div
              className="nm-stat nm-stat--warning"
              title="Recibos anulados cuya deuda no se volvió a cobrar completa (sin cobrar o cobrada en parte). El importe es el del recibo anulado, no lo que falta."
            >
              <div className="nm-stat-value" style={{ fontSize: '1.15rem' }}><Montos importe={datos.sinVolverACobrar} /></div>
              <div className="nm-stat-label">Por recobrar · {cant(datos.sinVolverACobrar)}</div>
            </div>
          </div>

          {datos.anulacionesDeCobrosAnteriores > 0 ? (
            <div className="nm-alert-bar nm-alert-bar--info mb-3">
              <span className="nm-alert-bar__icon"><i className="bi bi-info-circle-fill" /></span>
              <div>
                <p className="nm-alert-bar__title mb-0">
                  En el período se hicieron {datos.anulacionesHechasEnElPeriodo} anulación(es); {datos.anulacionesDeCobrosAnteriores} eran de cobros
                  de fechas anteriores.
                </p>
                <p className="mb-0 small">
                  Aquí se cuenta por la fecha del recibo, así que esas no figuran en las cifras de arriba. Están en Reportes → Recibos Anulados, que
                  cuenta por fecha de anulación.
                </p>
              </div>
            </div>
          ) : (
            datos.anulacionesHechasEnElPeriodo > 0 && (
              <p className="small text-muted mb-3">Anulaciones hechas en el período: {datos.anulacionesHechasEnElPeriodo}.</p>
            )
          )}

          <div className="nm-table-card">
            <div className="nm-table-header">
              <ul className="nav nav-pills gap-1 flex-wrap" role="tablist" aria-label="Vistas del reporte">
                {VISTAS.map((v) => (
                  <li key={v.id} className="nav-item" role="presentation">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={vista === v.id}
                      className={`nav-link py-1 px-2 ${vista === v.id ? 'active' : ''}`}
                      onClick={() => setVista(v.id)}
                    >
                      <i className={`bi ${v.icono} me-1`} />{v.texto}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="d-flex align-items-center gap-2">
                <span className="nm-table-count">
                  {fechaCorta(datos.desde)} al {fechaCorta(datos.hasta)}
                </span>
                {(cant(datos.emitidos) > 0 || anulados.length > 0) && (
                  <button type="button" className="btn btn-outline-success btn-sm" onClick={exportar}>
                    <i className="bi bi-file-earmark-excel me-1" />Excel
                  </button>
                )}
              </div>
            </div>

            {sinCobros && vista !== 'dia' && (
              <div className="nm-empty">
                <span className="nm-empty__icon"><i className="bi bi-inbox" /></span>
                <p className="nm-empty__title">No hay cobros en el período</p>
                <p className="nm-empty__sub">Prueba con otras fechas o quita algún filtro.</p>
              </div>
            )}

            {vista === 'anulados' && !sinCobros && (
              <>
                <div className="px-3 py-2 d-flex flex-wrap align-items-center gap-3 border-bottom">
                  <div className="form-check mb-0">
                    <input id="ca-solo-pendientes" type="checkbox" className="form-check-input" checked={soloPendientes}
                      onChange={(e) => setSoloPendientes(e.target.checked)} />
                    <label className="form-check-label small" htmlFor="ca-solo-pendientes">
                      Solo los que siguen sin cobrarse (sin cobrar o en parte)
                    </label>
                  </div>
                  <span className="small text-muted">{visibles.length} de {anulados.length} recibo(s) anulado(s)</span>
                </div>
                {visibles.length === 0 ? (
                  <div className="nm-empty">
                    <span className="nm-empty__icon"><i className="bi bi-check-circle" style={{ color: '#059669' }} /></span>
                    <p className="nm-empty__title">{anulados.length === 0 ? 'No se anuló ningún cobro de este período' : 'Todos los anulados se volvieron a cobrar'}</p>
                  </div>
                ) : (
                  <>
                    <div className="nm-table-scroll">
                      <table className="nm-table" style={{ fontVariantNumeric: 'tabular-nums' }}>
                        <thead>
                          <tr>
                            <th>Anulado</th>
                            <th>Recibo</th>
                            <th>Tienda y nombre</th>
                            <th>Concepto</th>
                            <th>Meses que pagaba</th>
                            <th className="text-end">Importe</th>
                            <th>Por qué</th>
                            <th>Qué pasó con la deuda</th>
                            <th>Cobró</th>
                          </tr>
                        </thead>
                        <tbody>
                          {visibles.map((a) => <FilaAnulado key={a.movimientoId} a={a} />)}
                        </tbody>
                      </table>
                    </div>
                    <div className="nm-mobile-list">
                      {visibles.map((a) => <TarjetaAnulado key={a.movimientoId} a={a} />)}
                    </div>
                  </>
                )}
              </>
            )}

            {vista === 'dia' && (
              datos.porDia.length === 0
                ? (
                  <div className="nm-empty">
                    <span className="nm-empty__icon"><i className="bi bi-inbox" /></span>
                    <p className="nm-empty__title">No hay cobros ni anulaciones en el período</p>
                  </div>
                )
                : <TablaResumen filas={datos.porDia} titulo="Cobros y anulaciones por día" etiquetaClave="Día" conAnulaciones />
            )}
            {vista === 'mes' && (
              datos.porDia.length === 0
                ? (
                  <div className="nm-empty">
                    <span className="nm-empty__icon"><i className="bi bi-inbox" /></span>
                    <p className="nm-empty__title">No hay cobros ni anulaciones en el período</p>
                  </div>
                )
                : <TablaResumen filas={porMes(datos.porDia)} titulo="Cobros y anulaciones por mes" etiquetaClave="Mes" />
            )}
            {vista === 'concepto' && !sinCobros && (
              <TablaResumen filas={datos.porConcepto} titulo="Cobros y anulaciones por concepto" etiquetaClave="Concepto" />
            )}
            {vista === 'cajero' && !sinCobros && (
              <TablaResumen filas={datos.porCajero} titulo="Cobros y anulaciones por cajero" etiquetaClave="Cajero" />
            )}
          </div>
        </>
      )}
    </>
  );
}
