import React, { useCallback, useMemo, useState } from 'react';
import reportesService from '../../../api/services/reportesService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { ButtonSpinner } from '../../../components/Spinner';
import { toLocalISODate } from '../../../utils/formatters';

/**
 * P-10 (10/12/2026): lo que faltaba en los acumulados y en Ventas / Ganancias.
 *  · «Rango de fechas» (AI-1, AE-2): ingresos o egresos de un rango libre (una quincena, varios meses, de un año a otro),
 *    mes por mes y por caja. Solo en los acumulados (`conRango`).
 *  · «Comparar con otro año»: el año elegido contra otro, mes a mes, con la diferencia. medida: ingresos, egresos o
 *    ganancia (ingresos − egresos). Soles y dólares siempre por separado.
 */
const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const fmt = (n) => (Number(n) || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const TEXTO = { ingresos: 'Ingresos', egresos: 'Egresos', ganancia: 'Ganancia' };

const porMes = (lista) => {
  const meses = Array.from({ length: 12 }, () => ({ soles: 0, dolares: 0 }));
  (lista ?? []).forEach((x) => {
    const m = meses[(Number(x.mes) || 1) - 1];
    if (!m) return;
    m.soles += Number(x.totalSoles) || 0;
    m.dolares += Number(x.totalDolares) || 0;
  });
  return meses;
};

async function cargarAnio(medida, anio) {
  if (medida === 'ingresos') return porMes(await reportesService.acumuladoIngresos(anio));
  if (medida === 'egresos') return porMes(await reportesService.acumuladoEgresos(anio));
  const [ing, egr] = await Promise.all([reportesService.acumuladoIngresos(anio), reportesService.acumuladoEgresos(anio)]);
  const i = porMes(ing); const e = porMes(egr);
  return i.map((m, k) => ({ soles: m.soles - e[k].soles, dolares: m.dolares - e[k].dolares }));
}

function Comparacion({ medida, anio }) {
  const [otro, setOtro] = useState(anio - 1);
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const anios = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i);

  const comparar = useCallback(async () => {
    setCargando(true); setError(null);
    try {
      const [a, b] = await Promise.all([cargarAnio(medida, anio), cargarAnio(medida, otro)]);
      setDatos({ a, b, anioA: anio, anioB: otro });
    } catch (e) {
      setError(e?.message ?? 'No se pudo comparar.');
    } finally { setCargando(false); }
  }, [medida, anio, otro]);

  const total = (lista, campo) => (lista ?? []).reduce((s, m) => s + m[campo], 0);
  const dif = (a, b) => {
    const d = a - b;
    const pct = b ? ` (${d >= 0 ? '+' : ''}${((d * 100) / Math.abs(b)).toFixed(1)} %)` : '';
    return <span className={d > 0.005 ? 'text-success' : d < -0.005 ? 'text-danger' : 'text-muted'}>{fmt(d)}{pct}</span>;
  };

  return (
    <>
      <div className="d-flex flex-wrap gap-2 align-items-end mb-2">
        <div>
          <label htmlFor="comparar-anio" className="form-label small mb-1">{TEXTO[medida]} de {anio} contra</label>
          <select id="comparar-anio" className="form-select form-select-sm" value={otro} onChange={(e) => setOtro(Number(e.target.value))}>
            {anios.filter((x) => x !== anio).map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
        </div>
        <button className="btn btn-primary btn-sm" onClick={comparar} disabled={cargando}>
          {cargando ? <><ButtonSpinner />Comparando…</> : <><i className="bi bi-arrow-left-right me-1" />Comparar</>}
        </button>
        {datos && (
          <button className="btn btn-outline-success btn-sm" onClick={() => exportXlsx([
            { label: 'Mes', value: (k) => MESES[k] },
            { label: `S/ ${datos.anioA}`, value: (k) => datos.a[k].soles },
            { label: `S/ ${datos.anioB}`, value: (k) => datos.b[k].soles },
            { label: 'Diferencia S/', value: (k) => datos.a[k].soles - datos.b[k].soles },
            { label: `US$ ${datos.anioA}`, value: (k) => datos.a[k].dolares },
            { label: `US$ ${datos.anioB}`, value: (k) => datos.b[k].dolares },
            { label: 'Diferencia US$', value: (k) => datos.a[k].dolares - datos.b[k].dolares },
          ], [...Array(12).keys()], `${TEXTO[medida].toUpperCase()}_${datos.anioA}_vs_${datos.anioB}.xlsx`, {
            title: `${TEXTO[medida]} ${datos.anioA} contra ${datos.anioB}`,
          })}>
            <i className="bi bi-file-earmark-excel me-1" />Excel
          </button>
        )}
      </div>
      {error && <div className="alert alert-danger py-2 small">{error}</div>}
      {datos && (
        <div className="table-responsive">
          <table className="table table-sm table-bordered mb-0" style={{ fontSize: '0.8rem', fontVariantNumeric: 'tabular-nums' }}>
            <thead className="table-light">
              <tr>
                <th>Mes</th>
                <th className="text-end">S/ {datos.anioA}</th><th className="text-end">S/ {datos.anioB}</th><th className="text-end">Diferencia S/</th>
                <th className="text-end">US$ {datos.anioA}</th><th className="text-end">US$ {datos.anioB}</th><th className="text-end">Diferencia US$</th>
              </tr>
            </thead>
            <tbody>
              {MESES.map((nombre, k) => (
                <tr key={nombre}>
                  <td>{nombre}</td>
                  <td className="text-end">{fmt(datos.a[k].soles)}</td><td className="text-end">{fmt(datos.b[k].soles)}</td>
                  <td className="text-end">{dif(datos.a[k].soles, datos.b[k].soles)}</td>
                  <td className="text-end">{fmt(datos.a[k].dolares)}</td><td className="text-end">{fmt(datos.b[k].dolares)}</td>
                  <td className="text-end">{dif(datos.a[k].dolares, datos.b[k].dolares)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="fw-semibold">
              <tr>
                <td>TOTAL</td>
                <td className="text-end">{fmt(total(datos.a, 'soles'))}</td><td className="text-end">{fmt(total(datos.b, 'soles'))}</td>
                <td className="text-end">{dif(total(datos.a, 'soles'), total(datos.b, 'soles'))}</td>
                <td className="text-end">{fmt(total(datos.a, 'dolares'))}</td><td className="text-end">{fmt(total(datos.b, 'dolares'))}</td>
                <td className="text-end">{dif(total(datos.a, 'dolares'), total(datos.b, 'dolares'))}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </>
  );
}

function Rango({ medida }) {
  const hoy = toLocalISODate(new Date());
  const [desde, setDesde] = useState(`${new Date().getFullYear()}-01-01`);
  const [hasta, setHasta] = useState(hoy);
  const [filas, setFilas] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  const consultar = useCallback(async () => {
    setCargando(true); setError(null);
    try {
      const rango = { desde, hasta };
      const lista = medida === 'egresos'
        ? await reportesService.acumuladoEgresos(new Date(desde).getFullYear(), rango)
        : await reportesService.acumuladoIngresos(new Date(desde).getFullYear(), rango);
      setFilas([...(lista ?? [])].sort((a, b) => a.anio - b.anio || a.mes - b.mes || String(a.grupo).localeCompare(String(b.grupo))));
    } catch (e) {
      setError(e?.message ?? 'No se pudo consultar el rango.');
    } finally { setCargando(false); }
  }, [medida, desde, hasta]);

  const totales = useMemo(() => (filas ?? []).reduce((t, f) => ({
    soles: t.soles + (Number(f.totalSoles) || 0), dolares: t.dolares + (Number(f.totalDolares) || 0), cantidad: t.cantidad + (Number(f.cantidad) || 0),
  }), { soles: 0, dolares: 0, cantidad: 0 }), [filas]);

  return (
    <>
      <div className="d-flex flex-wrap gap-2 align-items-end mb-2">
        <div>
          <label htmlFor="rango-desde" className="form-label small mb-1">Desde</label>
          <input id="rango-desde" type="date" className="form-control form-control-sm" value={desde} onChange={(e) => setDesde(e.target.value)} />
        </div>
        <div>
          <label htmlFor="rango-hasta" className="form-label small mb-1">Hasta</label>
          <input id="rango-hasta" type="date" className="form-control form-control-sm" value={hasta} onChange={(e) => setHasta(e.target.value)} />
        </div>
        <button className="btn btn-primary btn-sm" onClick={consultar} disabled={cargando || !desde || !hasta}>
          {cargando ? <><ButtonSpinner />Consultando…</> : <><i className="bi bi-search me-1" />Consultar rango</>}
        </button>
        {filas?.length > 0 && (
          <button className="btn btn-outline-success btn-sm" onClick={() => exportXlsx([
            { label: 'Año', value: (f) => f.anio }, { label: 'Mes', value: (f) => MESES[f.mes - 1] },
            { label: 'Caja', value: (f) => f.grupo || '' }, { label: 'Cantidad', value: (f) => f.cantidad },
            { label: 'S/', value: (f) => Number(f.totalSoles) || 0 }, { label: 'US$', value: (f) => Number(f.totalDolares) || 0 },
          ], filas, `${TEXTO[medida].toUpperCase()}_${desde}_${hasta}.xlsx`, { title: `${TEXTO[medida]} del ${desde} al ${hasta}`, integerColumns: [0, 3] })}>
            <i className="bi bi-file-earmark-excel me-1" />Excel
          </button>
        )}
      </div>
      {error && <div className="alert alert-danger py-2 small">{error}</div>}
      {filas && filas.length === 0 && <div className="text-muted small">No hay {TEXTO[medida].toLowerCase()} en ese rango.</div>}
      {filas?.length > 0 && (
        <div className="table-responsive">
          <table className="table table-sm table-bordered mb-0" style={{ fontSize: '0.8rem', fontVariantNumeric: 'tabular-nums' }}>
            <thead className="table-light">
              <tr><th>Mes</th><th>Caja</th><th className="text-end">Cantidad</th><th className="text-end">S/</th><th className="text-end">US$</th></tr>
            </thead>
            <tbody>
              {filas.map((f, i) => (
                <tr key={i}>
                  <td>{MESES[f.mes - 1]} {f.anio}</td><td>{f.grupo || '—'}</td><td className="text-end">{f.cantidad}</td>
                  <td className="text-end">{fmt(f.totalSoles)}</td><td className="text-end">{fmt(f.totalDolares)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="fw-semibold">
              <tr><td colSpan={2}>TOTAL</td><td className="text-end">{totales.cantidad}</td><td className="text-end">{fmt(totales.soles)}</td><td className="text-end">{fmt(totales.dolares)}</td></tr>
            </tfoot>
          </table>
        </div>
      )}
    </>
  );
}

export default function OtrasVistasAcumulado({ medida, anio, conRango = false }) {
  const [vista, setVista] = useState(null);
  const opciones = [
    ...(conRango ? [{ id: 'rango', texto: 'Rango de fechas', icono: 'bi-calendar-range' }] : []),
    { id: 'comparar', texto: 'Comparar con otro año', icono: 'bi-arrow-left-right' },
  ];
  return (
    <div className="card shadow-sm mt-3">
      <div className="card-header py-2 d-flex flex-wrap gap-2 align-items-center">
        <span className="small fw-semibold me-2">Otras vistas</span>
        {opciones.map((o) => (
          <button key={o.id} type="button" className={`btn btn-sm ${vista === o.id ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setVista(vista === o.id ? null : o.id)}>
            <i className={`bi ${o.icono} me-1`} />{o.texto}
          </button>
        ))}
      </div>
      {vista && (
        <div className="card-body">
          {vista === 'rango' && <Rango medida={medida} />}
          {vista === 'comparar' && <Comparacion medida={medida} anio={anio} />}
        </div>
      )}
    </div>
  );
}
