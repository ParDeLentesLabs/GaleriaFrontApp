import React, { useState, useCallback, useMemo } from 'react';
import reportesService from '../../../api/services/reportesService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { ButtonSpinner } from '../../../components/Spinner';
import OtrasVistasAcumulado from '../components/OtrasVistasAcumulado';

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Setiembre','Octubre','Noviembre','Diciembre'];
const MESES_CORTO = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const fmt = (n) => (n || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function ReporteGananciasView() {
  const anioActual = new Date().getFullYear();
  const [anio, setAnio]         = useState(anioActual);
  const [ingresos, setIngresos] = useState([]);
  const [egresos, setEgresos]   = useState([]);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const [buscado, setBuscado]   = useState(false);

  const buscar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ing, egr] = await Promise.all([
        reportesService.acumuladoIngresos(anio),
        reportesService.acumuladoEgresos(anio),
      ]);
      setIngresos(Array.isArray(ing) ? ing : []);
      setEgresos(Array.isArray(egr) ? egr : []);
      setBuscado(true);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, [anio]);

  // Aggregate per month (soles and dollars separately)
  const mesesData = useMemo(() => {
    const byMes = {};
    for (let m = 1; m <= 12; m++) byMes[m] = { ingSoles: 0, egrSoles: 0, ingDolares: 0, egrDolares: 0 };

    for (const row of ingresos) {
      if (byMes[row.mes]) {
        byMes[row.mes].ingSoles   += (row.totalSoles   || 0);
        byMes[row.mes].ingDolares += (row.totalDolares || 0);
      }
    }
    for (const row of egresos) {
      if (byMes[row.mes]) {
        byMes[row.mes].egrSoles   += (row.totalSoles   || 0);
        byMes[row.mes].egrDolares += (row.totalDolares || 0);
      }
    }

    return byMes;
  }, [ingresos, egresos]);

  const totales = useMemo(() => {
    let ing = 0, egr = 0, ingD = 0, egrD = 0;
    for (const m of Object.values(mesesData)) {
      ing  += m.ingSoles;
      egr  += m.egrSoles;
      ingD += m.ingDolares;
      egrD += m.egrDolares;
    }
    return { ing, egr, gan: ing - egr, ingD, egrD, ganD: ingD - egrD };
  }, [mesesData]);

  const anioOpts = Array.from({ length: 10 }, (_, i) => anioActual - i);

  const hayDolares = useMemo(() => totales.ingD > 0 || totales.egrD > 0, [totales]);

  const maxAbs = useMemo(() => {
    return Math.max(...Object.values(mesesData).flatMap(m => [m.ingSoles, m.egrSoles]), 1);
  }, [mesesData]);

  const gananciaColor = totales.gan >= 0 ? 'text-success' : 'text-danger';
  const gananciaBadge = totales.gan >= 0 ? 'bg-success' : 'bg-danger';

  const handleExport = useCallback(() => {
    if (!buscado) return;
    const rows = Object.entries(mesesData).map(([mes, m]) => ({
      mes: Number(mes),
      mesNombre: MESES[Number(mes) - 1],
      ingresos: m.ingSoles,
      egresos: m.egrSoles,
      ganancia: m.ingSoles - m.egrSoles,
      ingresosD: m.ingDolares,
      egresosD: m.egrDolares,
      gananciaD: m.ingDolares - m.egrDolares,
    }));
    exportXlsx([
      { label: 'Mes N°',       value: r => r.mes },
      { label: 'Mes',          value: r => r.mesNombre },
      { label: 'Ingresos S/',  value: r => r.ingresos.toFixed(2) },
      { label: 'Egresos S/',   value: r => r.egresos.toFixed(2) },
      { label: 'Ganancia S/',  value: r => r.ganancia.toFixed(2) },
      { label: 'Ingresos $',   value: r => r.ingresosD.toFixed(2) },
      { label: 'Egresos $',    value: r => r.egresosD.toFixed(2) },
      { label: 'Ganancia $',   value: r => r.gananciaD.toFixed(2) },
    ], rows, `GANANCIAS_${anio}.xlsx`);
  }, [buscado, mesesData, anio]);

  return (
    <>
      {/* Filtros */}
      <div className="card shadow-sm mb-3">
        <div className="card-body py-2">
          <div className="d-flex flex-wrap align-items-end gap-3">
            <div>
              <label htmlFor="ganancias-ano" className="form-label small mb-1 fw-semibold">Año</label>
              <select id="ganancias-ano" className="form-select form-select-sm" style={{ width: 100 }}
                value={anio} onChange={e => setAnio(Number(e.target.value))}>
                {anioOpts.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <button className="btn btn-primary btn-sm px-4" onClick={buscar} disabled={loading}>
              {loading
                ? <><ButtonSpinner />Calculando...</>
                : <><i className="bi bi-calculator me-1" />Calcular</>}
            </button>
            {buscado && (
              <button className="btn btn-outline-success btn-sm" onClick={handleExport}>
                <i className="bi bi-file-earmark-excel me-1" />Excel
              </button>
            )}

            {buscado && (
              <div className="ms-auto d-flex gap-3 flex-wrap">
                <div className="text-center px-2">
                  <div className="small text-muted">Ingresos S/</div>
                  <div className="fw-bold text-success">{fmt(totales.ing)}</div>
                  {hayDolares && <div className="small text-success">US$ {fmt(totales.ingD)}</div>}
                </div>
                <div className="text-center px-2">
                  <div className="small text-muted">Egresos S/</div>
                  <div className="fw-bold text-danger">{fmt(totales.egr)}</div>
                  {hayDolares && <div className="small text-danger">US$ {fmt(totales.egrD)}</div>}
                </div>
                <div className="text-center px-3 rounded" style={{ background: totales.gan >= 0 ? '#d1e7dd' : '#f8d7da' }}>
                  <div className="small text-muted">Ganancia Neta</div>
                  <div className={`fw-bold fs-5 ${gananciaColor}`}>S/ {fmt(totales.gan)}</div>
                  {hayDolares && totales.ganD !== 0 && (
                    <div className={`small ${totales.ganD >= 0 ? 'text-success' : 'text-danger'}`}>US$ {fmt(totales.ganD)}</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      {!buscado && !loading && (
        <div className="text-center text-muted py-5">
          <i className="bi bi-cash-coin fs-1 d-block mb-2" />
          Seleccione el año y presione Calcular.
        </div>
      )}

      {buscado && (
        <div className="row g-3">
          {/* Tabla mensual */}
          <div className="col-lg-7">
            <div className="card shadow-sm">
              <div className="card-header py-2 px-3">
                <i className="bi bi-table me-2" />
                <span className="fw-semibold">Estado de Resultados {anio}</span>
              </div>
              <div className="table-responsive">
                <table className="table table-sm table-hover table-bordered mb-0" style={{ fontSize: '0.82rem' }}>
                  {/* Encabezado blanco sobre oscuro: el verde y el rojo sobre negro no se leían (contraste 3,4:1). */}
                  <thead className="table-dark">
                    <tr>
                      <th>Mes</th>
                      <th className="text-end">Ing. S/</th>
                      <th className="text-end">Egr. S/</th>
                      {hayDolares && <th className="text-end">Ing. US$</th>}
                      {hayDolares && <th className="text-end">Egr. US$</th>}
                      <th className="text-end">Res. S/</th>
                      {hayDolares && <th className="text-end">Res. US$</th>}
                      <th className="text-center" style={{ width: 60 }}>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MESES.map((nombre, idx) => {
                      const m   = idx + 1;
                      const row = mesesData[m];
                      const gan = row.ingSoles - row.egrSoles;
                      const ganD = row.ingDolares - row.egrDolares;
                      const activo = row.ingSoles > 0 || row.egrSoles > 0;
                      const activoD = row.ingDolares > 0 || row.egrDolares > 0;
                      return (
                        <tr key={m} className={activo ? '' : 'text-muted'}>
                          <td className="fw-semibold">{MESES_CORTO[idx]}</td>
                          <td className="text-end text-success">{row.ingSoles > 0 ? fmt(row.ingSoles) : '—'}</td>
                          <td className="text-end text-danger">{row.egrSoles > 0 ? fmt(row.egrSoles) : '—'}</td>
                          {hayDolares && <td className="text-end text-success">{row.ingDolares > 0 ? fmt(row.ingDolares) : '—'}</td>}
                          {hayDolares && <td className="text-end text-danger">{row.egrDolares > 0 ? fmt(row.egrDolares) : '—'}</td>}
                          <td className={`text-end fw-semibold ${!activo ? '' : gan >= 0 ? 'text-success' : 'text-danger'}`}>
                            {activo ? fmt(gan) : '—'}
                          </td>
                          {hayDolares && (
                            <td className={`text-end fw-semibold ${!activoD ? '' : ganD >= 0 ? 'text-success' : 'text-danger'}`}>
                              {activoD ? fmt(ganD) : '—'}
                            </td>
                          )}
                          <td className="text-center">
                            {activo && (
                              <span className={`badge ${gan >= 0 ? 'bg-success' : 'bg-danger'}`} style={{ fontSize: '0.65rem' }}>
                                {gan >= 0 ? 'UTILIDAD' : 'PÉRDIDA'}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  {/* Un total por columna, debajo de su columna (antes tres filas con todo junto a la derecha). */}
                  <tfoot>
                    <tr className="table-light" style={{ fontWeight: 700 }}>
                      <td>TOTAL</td>
                      <td className="text-end text-success">{fmt(totales.ing)}</td>
                      <td className="text-end text-danger">{fmt(totales.egr)}</td>
                      {hayDolares && <td className="text-end text-success">{fmt(totales.ingD)}</td>}
                      {hayDolares && <td className="text-end text-danger">{fmt(totales.egrD)}</td>}
                      <td className={`text-end ${gananciaColor}`}>{fmt(totales.gan)}</td>
                      {hayDolares && <td className={`text-end ${totales.ganD >= 0 ? 'text-success' : 'text-danger'}`}>{fmt(totales.ganD)}</td>}
                      <td className="text-center">
                        <span className={`badge ${gananciaBadge}`} style={{ fontSize: '0.65rem' }}>
                          {totales.gan >= 0 ? 'UTILIDAD' : 'PÉRDIDA'}
                        </span>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>

          {/* Barras comparativas */}
          <div className="col-lg-5">
            <div className="card shadow-sm">
              <div className="card-header py-2 px-3">
                <i className="bi bi-bar-chart-steps me-2" />
                <span className="fw-semibold">Comparación mensual</span>
              </div>
              <div className="card-body px-3 py-2">
                <div className="d-flex gap-3 mb-3 small">
                  <span><span className="badge bg-success me-1">■</span> Ingresos</span>
                  <span><span className="badge bg-danger me-1">■</span> Egresos</span>
                </div>
                {MESES_CORTO.map((nombre, idx) => {
                  const m   = idx + 1;
                  const row = mesesData[m];
                  const pctIng = (row.ingSoles / maxAbs) * 100;
                  const pctEgr = (row.egrSoles / maxAbs) * 100;
                  return (
                    <div key={m} className="mb-2">
                      <div className="small text-muted mb-1">{nombre}</div>
                      <div className="progress mb-1" style={{ height: 8 }}>
                        <div className="progress-bar bg-success" style={{ width: `${pctIng.toFixed(1)}%` }} />
                      </div>
                      <div className="progress" style={{ height: 8 }}>
                        <div className="progress-bar bg-danger" style={{ width: `${pctEgr.toFixed(1)}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* KPI resumen */}
            <div className="card shadow-sm mt-3">
              <div className="card-body">
                <div className="row g-2 text-center">
                  <div className="col-12">
                    <div className="small text-muted">Margen de Ganancia</div>
                    <div className={`fw-bold fs-4 ${gananciaColor}`}>
                      {totales.ing > 0
                        ? `${((totales.gan / totales.ing) * 100).toFixed(1)}%`
                        : '—'}
                    </div>
                  </div>
                  <div className="col-6 border-end">
                    <div className="small text-muted">Meses con Utilidad</div>
                    <div className="fw-bold text-success">
                      {Object.values(mesesData).filter(m => m.ingSoles > 0 && m.ingSoles > m.egrSoles).length}
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="small text-muted">Meses con Pérdida</div>
                    <div className="fw-bold text-danger">
                      {Object.values(mesesData).filter(m => m.ingSoles > 0 && m.ingSoles < m.egrSoles).length}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* P-10: comparación con otro año */}
      <OtrasVistasAcumulado medida="ganancia" anio={anio} />
    </>
  );
}
