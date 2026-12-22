import React, { useState, useCallback, useMemo } from 'react';
import reportesService from '../../../api/services/reportesService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { ButtonSpinner } from '../../../components/Spinner';
import OtrasVistasAcumulado from '../components/OtrasVistasAcumulado';

const MESES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const fmt = (n) => (n || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function ReporteVentasView() {
  const anioActual = new Date().getFullYear();
  const [anio, setAnio]       = useState(anioActual);
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [buscado, setBuscado] = useState(false);

  const buscar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportesService.acumuladoIngresos(anio);
      setItems(Array.isArray(data) ? data : []);
      setBuscado(true);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, [anio]);

  // Pivot por mes, separando ALQUILER vs MANTENIMIENTO vs otros
  const { mesesData, totales, grandTotal } = useMemo(() => {
    const byMes = {};
    for (let m = 1; m <= 12; m++) byMes[m] = { alquiler: 0, mantenimiento: 0, otros: 0, dolares: 0 };

    for (const row of items) {
      const m   = row.mes;
      const g   = (row.grupo || '').toUpperCase();
      const s   = row.totalSoles   || 0;
      const d   = row.totalDolares || 0;
      if (!byMes[m]) continue;
      if (g === 'ALQUILER')       byMes[m].alquiler      += s;
      else if (g === 'MANTENIMIENTO') byMes[m].mantenimiento += s;
      else                        byMes[m].otros         += s;
      byMes[m].dolares += d;
    }

    const totales = { alquiler: 0, mantenimiento: 0, otros: 0, dolares: 0, total: 0 };
    for (const m of Object.values(byMes)) {
      totales.alquiler      += m.alquiler;
      totales.mantenimiento += m.mantenimiento;
      totales.otros         += m.otros;
      totales.dolares       += m.dolares;
    }
    totales.total = totales.alquiler + totales.mantenimiento + totales.otros;

    const grandTotal = totales.total;

    return { mesesData: byMes, totales, grandTotal };
  }, [items]);

  const anioOpts = Array.from({ length: 10 }, (_, i) => anioActual - i);

  const maxMes = useMemo(() => {
    return Math.max(...Object.values(mesesData).map(m => m.alquiler + m.mantenimiento + m.otros), 1);
  }, [mesesData]);

  const handleExport = useCallback(() => {
    if (!items.length) return;
    exportXlsx([
      { label: 'Mes N°',     value: r => r.mes },
      { label: 'Mes',        value: r => MESES[r.mes - 1] },
      { label: 'Grupo',      value: r => r.grupo },
      { label: 'Total S/',   value: r => (r.totalSoles   || 0).toFixed(2) },
      { label: 'Total $',    value: r => (r.totalDolares || 0).toFixed(2) },
    ], items, `VENTAS_${anio}.csv`);
  }, [items, anio]);

  return (
    <>
      {/* Filtros */}
      <div className="card shadow-sm mb-3">
        <div className="card-body py-2">
          <div className="d-flex flex-wrap align-items-end gap-3">
            <div>
              <label htmlFor="ventas-ano" className="form-label small mb-1 fw-semibold">Año</label>
              <select id="ventas-ano" className="form-select form-select-sm" style={{ width: 100 }}
                value={anio} onChange={e => setAnio(Number(e.target.value))}>
                {anioOpts.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <button className="btn btn-success btn-sm px-4" onClick={buscar} disabled={loading}>
              {loading
                ? <><ButtonSpinner />Cargando...</>
                : <><i className="bi bi-search me-1" />Consultar</>}
            </button>
            {buscado && items.length > 0 && (
              <button className="btn btn-outline-success btn-sm" onClick={handleExport}>
                <i className="bi bi-file-earmark-excel me-1" />Excel
              </button>
            )}
            {buscado && grandTotal > 0 && (
              <div className="ms-auto d-flex gap-3">
                <div className="text-center">
                  <div className="small text-muted">Total Cobrado (S/)</div>
                  <div className="fw-bold fs-5 text-success">{fmt(grandTotal)}</div>
                </div>
                {totales.dolares > 0 && (
                  <div className="text-center">
                    <div className="small text-muted">Total ($)</div>
                    <div className="fw-bold fs-5 text-primary">{fmt(totales.dolares)}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      {!buscado && !loading && (
        <div className="text-center text-muted py-5">
          <i className="bi bi-graph-up-arrow fs-1 d-block mb-2" />
          Seleccione el año y presione Consultar.
        </div>
      )}

      {buscado && items.length === 0 && (
        <div className="text-center text-muted py-5">
          <i className="bi bi-inbox fs-1 d-block mb-2" />
          No hay ingresos registrados para {anio}.
        </div>
      )}

      {buscado && items.length > 0 && (
        <div className="row g-3">
          {/* Tabla mensual */}
          <div className="col-lg-7">
            <div className="card shadow-sm">
              <div className="card-header py-2 px-3 d-flex align-items-center">
                <i className="bi bi-table me-2 text-success" />
                <span className="fw-semibold">Resumen mensual {anio}</span>
              </div>
              <div className="table-responsive">
                <table className="table table-sm table-hover table-bordered mb-0" style={{ fontSize: '0.82rem' }}>
                  <thead className="table-success">
                    <tr>
                      <th>Mes</th>
                      <th className="text-end">Alquiler S/</th>
                      <th className="text-end">Mant. S/</th>
                      {totales.otros > 0 && <th className="text-end">Otros S/</th>}
                      <th className="text-end fw-bold">Total S/</th>
                      {totales.dolares > 0 && <th className="text-end">Total $</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {MESES.map((nombre, idx) => {
                      const m   = idx + 1;
                      const row = mesesData[m];
                      const tot = row.alquiler + row.mantenimiento + row.otros;
                      return (
                        <tr key={m} className={tot > 0 ? '' : 'text-muted'}>
                          <td className="fw-semibold">{nombre}</td>
                          <td className="text-end">{row.alquiler > 0 ? fmt(row.alquiler) : '—'}</td>
                          <td className="text-end">{row.mantenimiento > 0 ? fmt(row.mantenimiento) : '—'}</td>
                          {totales.otros > 0 && <td className="text-end">{row.otros > 0 ? fmt(row.otros) : '—'}</td>}
                          <td className={`text-end fw-semibold ${tot > 0 ? 'text-success' : ''}`}>
                            {tot > 0 ? fmt(tot) : '—'}
                          </td>
                          {totales.dolares > 0 && <td className="text-end">{row.dolares > 0 ? fmt(row.dolares) : '—'}</td>}
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="table-dark fw-semibold">
                    <tr>
                      <td>TOTAL</td>
                      <td className="text-end">{fmt(totales.alquiler)}</td>
                      <td className="text-end">{fmt(totales.mantenimiento)}</td>
                      {totales.otros > 0 && <td className="text-end">{fmt(totales.otros)}</td>}
                      <td className="text-end">{fmt(grandTotal)}</td>
                      {totales.dolares > 0 && <td className="text-end">{fmt(totales.dolares)}</td>}
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>

          {/* Barras visuales */}
          <div className="col-lg-5">
            <div className="card shadow-sm">
              <div className="card-header py-2 px-3">
                <i className="bi bi-bar-chart me-2 text-success" />
                <span className="fw-semibold">Evolución mensual</span>
              </div>
              <div className="card-body px-3 py-2">
                {MESES.map((nombre, idx) => {
                  const m   = idx + 1;
                  const row = mesesData[m];
                  const tot = row.alquiler + row.mantenimiento + row.otros;
                  const pct = grandTotal > 0 ? (tot / maxMes) * 100 : 0;
                  return (
                    <div key={m} className="mb-1">
                      <div className="d-flex justify-content-between small mb-1">
                        <span className="text-muted" style={{ width: 30 }}>{nombre}</span>
                        <span className={`fw-semibold ${tot > 0 ? '' : 'text-muted'}`}>
                          {tot > 0 ? `S/ ${fmt(tot)}` : '—'}
                        </span>
                      </div>
                      <div className="progress" style={{ height: 10 }}>
                        <div
                          className="progress-bar bg-success"
                          style={{ width: `${pct.toFixed(1)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                <div className="mt-3 pt-2 border-top">
                  <div className="d-flex justify-content-between">
                    <span className="text-muted small">% Alquiler</span>
                    <span className="fw-semibold small">
                      {grandTotal > 0 ? `${((totales.alquiler / grandTotal) * 100).toFixed(1)}%` : '—'}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted small">% Mantenimiento</span>
                    <span className="fw-semibold small">
                      {grandTotal > 0 ? `${((totales.mantenimiento / grandTotal) * 100).toFixed(1)}%` : '—'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* P-10: comparación con otro año */}
      <OtrasVistasAcumulado medida="ingresos" anio={anio} />
    </>
  );
}
