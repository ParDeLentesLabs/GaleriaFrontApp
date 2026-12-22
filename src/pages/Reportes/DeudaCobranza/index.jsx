import React, { useCallback, useMemo, useState } from 'react';
import reportesService from '../../../api/services/reportesService';
import { exportXlsxHojas } from '../../../utils/exportXlsx';
import { ButtonSpinner } from '../../../components/Spinner';
import { formatDate } from '../../../utils/formatters';

/**
 * P-06/P-07 (10/12/2026): «Deuda y Cobranza por Mes». Por mes de la cuota y concepto: lo generado, descontado, cobrado y
 * lo que queda, y lo que entró a caja en el mes por concepto. Con una tienda, cada cuota del año con sus recibos y la fecha
 * en que se canceló (como el rdeuda de FoxPro). Soles y dólares van siempre por separado.
 */
const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const fmt = (n) => (Number(n) || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const simbolo = (m) => (m === 'DOLARES' ? 'US$' : 'S/');

export default function DeudaCobranzaView() {
  const anioActual = new Date().getFullYear();
  const [anio, setAnio] = useState(anioActual);
  const [grupo, setGrupo] = useState('');
  const [tienda, setTienda] = useState('');
  const [datos, setDatos] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const buscar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setDatos(await reportesService.deudaCobranza({ anio, grupo, tienda: tienda.trim() }));
    } catch (e) {
      setError(e?.message ?? 'Error inesperado.');
      setDatos(null);
    } finally {
      setLoading(false);
    }
  }, [anio, grupo, tienda]);

  const meses = useMemo(() => datos?.meses ?? [], [datos]);
  const cuotas = useMemo(() => datos?.cuotas ?? [], [datos]);

  // Totales del año por concepto y moneda (la tabla de arriba).
  const totales = useMemo(() => {
    const mapa = new Map();
    meses.forEach((m) => {
      const k = `${m.grupo}|${m.concepto}|${m.moneda}`;
      const t = mapa.get(k) || { grupo: m.grupo, concepto: m.concepto, moneda: m.moneda, cuotas: 0, generado: 0, descontado: 0, cobrado: 0, saldo: 0, cobradoEnElMes: 0 };
      ['cuotas', 'generado', 'descontado', 'cobrado', 'saldo', 'cobradoEnElMes'].forEach((c) => { t[c] += Number(m[c]) || 0; });
      mapa.set(k, t);
    });
    return [...mapa.values()].sort((a, b) => a.grupo.localeCompare(b.grupo) || a.concepto.localeCompare(b.concepto) || a.moneda.localeCompare(b.moneda));
  }, [meses]);

  const exportar = () => {
    const titulo = `Deuda y cobranza ${anio}${tienda.trim() ? ` — tienda ${tienda.trim()}` : ''}${grupo ? ` — ${grupo.toLowerCase()}` : ''}`;
    exportXlsxHojas([
      {
        nombre: 'Por concepto', title: `${titulo} — total del año`, rows: totales,
        columns: [
          { label: 'Grupo', value: (t) => t.grupo }, { label: 'Concepto', value: (t) => t.concepto },
          { label: 'Moneda', value: (t) => simbolo(t.moneda) }, { label: 'Cuotas', value: (t) => t.cuotas },
          { label: 'Generado', value: (t) => t.generado }, { label: 'Descontado', value: (t) => t.descontado },
          { label: 'Cobrado', value: (t) => t.cobrado }, { label: 'Saldo', value: (t) => t.saldo },
          { label: 'Entró a caja en el año', value: (t) => t.cobradoEnElMes },
        ],
        integerColumns: [3],
      },
      {
        nombre: 'Por mes', title: `${titulo} — por mes`, rows: meses,
        columns: [
          { label: 'Mes', value: (m) => MESES[m.mes - 1] || m.mes }, { label: 'Grupo', value: (m) => m.grupo },
          { label: 'Concepto', value: (m) => m.concepto }, { label: 'Moneda', value: (m) => simbolo(m.moneda) },
          { label: 'Cuotas', value: (m) => m.cuotas }, { label: 'Generado', value: (m) => m.generado },
          { label: 'Descontado', value: (m) => m.descontado }, { label: 'Cobrado', value: (m) => m.cobrado },
          { label: 'Saldo', value: (m) => m.saldo }, { label: 'Entró a caja en el mes', value: (m) => m.cobradoEnElMes },
        ],
        integerColumns: [4],
      },
      {
        nombre: 'Cuota por cuota', title: `${titulo} — cuota por cuota`, rows: cuotas, textColumns: [0],
        columns: [
          { label: 'Tienda', value: (c) => c.tienda }, { label: 'Reg.', value: (c) => c.reg ?? '' },
          { label: 'Período', value: (c) => `${MESES[c.mes - 1] || c.mes} ${c.anno}` }, { label: 'Concepto', value: (c) => c.concepto },
          { label: 'Vence', value: (c) => (c.vence ? formatDate(c.vence) : '') }, { label: 'Moneda', value: (c) => simbolo(c.moneda) },
          { label: 'Importe', value: (c) => c.importe }, { label: 'Pagado', value: (c) => c.pagado },
          { label: 'Descuento', value: (c) => c.descontado }, { label: 'Saldo', value: (c) => c.saldo },
          { label: 'Recibos', value: (c) => c.recibos || '' },
          { label: 'Cancelada el', value: (c) => (c.fechaCancelacion ? formatDate(c.fechaCancelacion) : '') },
        ],
      },
    ], `DEUDA_COBRANZA_${anio}${tienda.trim() ? `_${tienda.trim()}` : ''}.xlsx`);
  };

  const anioOpts = Array.from({ length: 10 }, (_, i) => anioActual + 1 - i);
  const fila = (x, i, conMes) => (
    <tr key={i}>
      {conMes && <td>{MESES[x.mes - 1] || x.mes}</td>}
      <td>{x.concepto}{x.concepto !== x.grupo && <span className="text-muted small"> · {x.grupo.toLowerCase()}</span>}</td>
      <td className="text-center">{simbolo(x.moneda)}</td>
      <td className="text-end">{x.cuotas}</td>
      <td className="text-end">{fmt(x.generado)}</td>
      <td className="text-end">{x.descontado ? fmt(x.descontado) : '—'}</td>
      <td className="text-end text-success">{fmt(x.cobrado)}</td>
      <td className={`text-end ${x.saldo > 0.005 ? 'text-danger fw-semibold' : 'text-muted'}`}>{fmt(x.saldo)}</td>
      <td className="text-end">{fmt(x.cobradoEnElMes)}</td>
    </tr>
  );
  const encabezado = (conMes, cajaTexto) => (
    <thead className="table-light">
      <tr>
        {conMes && <th>Mes</th>}
        <th>Concepto</th><th className="text-center">Moneda</th><th className="text-end">Cuotas</th>
        <th className="text-end">Generado</th><th className="text-end">Descuento</th>
        <th className="text-end" title="Lo cobrado de las cuotas de ese mes, en cualquier fecha">Cobrado</th>
        <th className="text-end">Saldo</th>
        <th className="text-end" title="Lo que entró a caja por ese concepto (fecha del pago), sea de la cuota que sea">{cajaTexto}</th>
      </tr>
    </thead>
  );

  return (
    <>
      <div className="nm-filters mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-auto">
            <label htmlFor="deuda-cobranza-anio" className="form-label small mb-1">Año</label>
            <select id="deuda-cobranza-anio" className="form-select form-select-sm" value={anio} onChange={(e) => setAnio(Number(e.target.value))}>
              {anioOpts.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div className="col-auto">
            <label htmlFor="deuda-cobranza-grupo" className="form-label small mb-1">Concepto</label>
            <select id="deuda-cobranza-grupo" className="form-select form-select-sm" value={grupo} onChange={(e) => setGrupo(e.target.value)}>
              <option value="">Alquiler y mantenimiento</option>
              <option value="ALQUILER">Alquiler</option>
              <option value="MANTENIMIENTO">Mantenimiento (con energía, agua…)</option>
            </select>
          </div>
          <div className="col-auto">
            <label htmlFor="deuda-cobranza-tienda" className="form-label small mb-1">Tienda <span className="text-muted">(vacío: toda la galería)</span></label>
            <input id="deuda-cobranza-tienda" className="form-control form-control-sm" style={{ width: 130 }} value={tienda}
              onChange={(e) => setTienda(e.target.value)} placeholder="Ej.: 1101" onKeyDown={(e) => { if (e.key === 'Enter') buscar(); }} />
          </div>
          <div className="col-auto">
            <button className="btn btn-primary btn-sm" onClick={buscar} disabled={loading}>
              {loading ? <><ButtonSpinner />Cargando...</> : <><i className="bi bi-search me-1" />Consultar</>}
            </button>
          </div>
          {datos && meses.length > 0 && (
            <div className="col-auto">
              <button className="btn btn-outline-success btn-sm" onClick={exportar}>
                <i className="bi bi-file-earmark-excel me-1" />Excel
              </button>
            </div>
          )}
        </div>
      </div>

      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      {!datos && !loading && (
        <div className="text-center text-muted py-5">
          <i className="bi bi-calendar3 fs-1 d-block mb-2" />
          Elija el año (y si quiere una tienda) y presione Consultar: verá, mes a mes y por concepto, lo que se generó,
          lo que se cobró de eso y lo que queda.
        </div>
      )}

      {datos && meses.length === 0 && (
        <div className="text-center text-muted py-5"><i className="bi bi-inbox fs-1 d-block mb-2" />No hay cuotas ni cobros en {anio}.</div>
      )}

      {datos && meses.length > 0 && (
        <>
          <div className="card shadow-sm mb-3">
            <div className="card-header py-2 small fw-semibold">Total del año por concepto</div>
            <div className="table-responsive">
              <table className="table table-sm table-hover mb-0" style={{ fontSize: '0.82rem' }}>
                {encabezado(false, 'Entró a caja en el año')}
                <tbody>{totales.map((t, i) => fila(t, i, false))}</tbody>
              </table>
            </div>
          </div>

          <div className="card shadow-sm mb-3">
            <div className="card-header py-2 small fw-semibold">Mes a mes</div>
            <div className="table-responsive">
              <table className="table table-sm table-hover mb-0" style={{ fontSize: '0.82rem' }}>
                {encabezado(true, 'Entró a caja en el mes')}
                <tbody>{meses.map((m, i) => fila(m, i, true))}</tbody>
              </table>
            </div>
          </div>

          {cuotas.length > 0 && (
            <div className="card shadow-sm">
              <div className="card-header py-2 small fw-semibold">Cuota por cuota — tienda {datos.tienda}</div>
              <div className="table-responsive">
                <table className="table table-sm table-hover mb-0" style={{ fontSize: '0.8rem' }}>
                  <thead className="table-light">
                    <tr>
                      <th>Período</th><th>Reg.</th><th>Concepto</th><th>Vence</th><th className="text-end">Importe</th>
                      <th className="text-end">Pagado</th><th className="text-end">Saldo</th><th>Recibos</th><th>Cancelada el</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cuotas.map((c) => (
                      <tr key={c.cuotaId}>
                        <td>{MESES[c.mes - 1] || c.mes} {c.anno}</td>
                        <td>{c.reg ?? ''}</td>
                        <td>{c.concepto}</td>
                        <td>{c.vence ? formatDate(c.vence) : ''}</td>
                        <td className="text-end">{simbolo(c.moneda)} {fmt(c.importe)}</td>
                        <td className="text-end">{fmt(c.pagado)}</td>
                        <td className={`text-end ${c.saldo > 0.005 ? 'text-danger fw-semibold' : 'text-muted'}`}>{fmt(c.saldo)}</td>
                        <td className="small">{c.recibos || '—'}</td>
                        <td>{c.fechaCancelacion ? formatDate(c.fechaCancelacion) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
