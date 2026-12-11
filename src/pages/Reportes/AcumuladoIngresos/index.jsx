import React, { useState, useCallback, useMemo } from 'react';
import reportesService from '../../../api/services/reportesService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { ButtonSpinner } from '../../../components/Spinner';
import OtrasVistasAcumulado from '../components/OtrasVistasAcumulado';

const MESES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const fmt = (n) => (n || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function AcumuladoIngresosView() {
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

  // Pivot: { mes → { grupo → { soles, dolares } } }
  const { grupos, pivot, totalesMes, totalesGrupoS, totalesGrupoD, granTotalS, granTotalD, dolaresEnSoles } = useMemo(() => {
    const gruposSet = new Set(items.map(i => i.grupo || ''));
    const grupos = [...gruposSet].sort();
    const pivot = {};
    const totalesMes = {};
    const totalesGrupoS = {};
    const totalesGrupoD = {};

    for (let m = 1; m <= 12; m++) {
      pivot[m] = {};
      totalesMes[m] = { soles: 0, dolares: 0 };
    }
    for (const g of grupos) { totalesGrupoS[g] = 0; totalesGrupoD[g] = 0; }

    for (const row of items) {
      const mes = row.mes;
      const g = row.grupo || '';
      if (!pivot[mes]) continue;
      if (!pivot[mes][g]) pivot[mes][g] = { soles: 0, dolares: 0 };
      pivot[mes][g].soles   += row.totalSoles   || 0;
      pivot[mes][g].dolares += row.totalDolares || 0;
      totalesMes[mes].soles   += row.totalSoles   || 0;
      totalesMes[mes].dolares += row.totalDolares || 0;
      totalesGrupoS[g] = (totalesGrupoS[g] || 0) + (row.totalSoles   || 0);
      totalesGrupoD[g] = (totalesGrupoD[g] || 0) + (row.totalDolares || 0);
    }

    const granTotalS = Object.values(totalesGrupoS).reduce((a, b) => a + b, 0);
    const granTotalD = Object.values(totalesGrupoD).reduce((a, b) => a + b, 0);
    // Dólares de recibos en dólares pagados en soles: ya están en los S/ (regla de Movimiento de Caja).
    const dolaresEnSoles = items.reduce((a, row) => a + (row.dolaresEnSoles || 0), 0);

    return { grupos, pivot, totalesMes, totalesGrupoS, totalesGrupoD, granTotalS, granTotalD, dolaresEnSoles };
  }, [items]);

  const handleExport = useCallback(() => {
    if (!items.length) return;
    exportXlsx([
      { label: 'Mes',       value: r => MESES[r.mes - 1] },
      { label: 'N° Mes',   value: r => r.mes },
      { label: 'Grupo',     value: r => r.grupo },
      { label: 'Total S/',  value: r => (r.totalSoles || 0).toFixed(2) },
      { label: 'Total $',   value: r => (r.totalDolares || 0).toFixed(2) },
      { label: 'US$ cobrados en soles (ya en S/)', value: r => (r.dolaresEnSoles || 0).toFixed(2) },
    ], items, `ACUMULADO_INGRESOS_${anio}.csv`);
  }, [items, anio]);

  const anioOpts = Array.from({ length: 10 }, (_, i) => anioActual - i);

  return (
    <>
      {/* Filtros */}
      <div className="nm-filters mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-auto">
            <label htmlFor="acumulado-ingresos-ano" className="form-label small mb-1">Año</label>
            <select id="acumulado-ingresos-ano" className="form-select form-select-sm" value={anio} onChange={e => setAnio(Number(e.target.value))}>
              {anioOpts.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div className="col-auto">
            <button className="btn btn-primary btn-sm" onClick={buscar} disabled={loading}>
              {loading
                ? <><ButtonSpinner />Cargando...</>
                : <><i className="bi bi-search me-1" />Consultar</>}
            </button>
          </div>
          {buscado && items.length > 0 && (
            <div className="col-auto">
              <button className="btn btn-outline-success btn-sm" onClick={handleExport}>
                <i className="bi bi-file-earmark-excel me-1" />Excel
              </button>
            </div>
          )}
        </div>
      </div>

      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      {!buscado && !loading && (
        <div className="text-center text-muted py-5">
          <i className="bi bi-bar-chart-line fs-1 d-block mb-2" />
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
        <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-bordered table-sm table-hover mb-0" style={{ fontSize: '0.82rem' }}>
            <thead className="table-primary">
              <tr>
                <th style={{ width: 60 }}>Mes</th>
                {grupos.map(g => (
                  <th key={g} colSpan={2} className="text-center">{g || 'Sin caja'}</th>
                ))}
                <th colSpan={2} className="text-center table-dark">TOTAL MES</th>
              </tr>
              <tr>
                <th></th>
                {grupos.map(g => (
                  <React.Fragment key={g}>
                    <th className="text-end">S/</th>
                    <th className="text-end">US$</th>
                  </React.Fragment>
                ))}
                <th className="text-end table-dark">S/</th>
                <th className="text-end table-dark">US$</th>
              </tr>
            </thead>
            <tbody>
              {MESES.map((nombre, idx) => {
                const mes = idx + 1;
                const rowData = pivot[mes] || {};
                const hasDatos = Object.values(rowData).some(v => v.soles > 0 || v.dolares > 0);
                return (
                  <tr key={mes} className={hasDatos ? '' : 'text-muted'}>
                    <td className="fw-semibold">{nombre}</td>
                    {grupos.map(g => {
                      const cell = rowData[g] || { soles: 0, dolares: 0 };
                      return (
                        <React.Fragment key={g}>
                          <td className="text-end">{cell.soles > 0 ? fmt(cell.soles) : <span className="text-muted">—</span>}</td>
                          <td className="text-end">{cell.dolares > 0 ? fmt(cell.dolares) : <span className="text-muted">—</span>}</td>
                        </React.Fragment>
                      );
                    })}
                    <td className="text-end fw-semibold">{totalesMes[mes].soles > 0 ? fmt(totalesMes[mes].soles) : <span className="text-muted">—</span>}</td>
                    <td className="text-end fw-semibold">{totalesMes[mes].dolares > 0 ? fmt(totalesMes[mes].dolares) : <span className="text-muted">—</span>}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="table-dark fw-semibold">
              <tr>
                <td>TOTAL</td>
                {grupos.map(g => (
                  <React.Fragment key={g}>
                    <td className="text-end">{fmt(totalesGrupoS[g] || 0)}</td>
                    <td className="text-end">{fmt(totalesGrupoD[g] || 0)}</td>
                  </React.Fragment>
                ))}
                <td className="text-end">{fmt(granTotalS)}</td>
                <td className="text-end">{fmt(granTotalD)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
          <p className="small text-muted mb-0 px-3 py-2 border-top">
            <i className="bi bi-info-circle me-1" />
            Cada recibo cuenta en la moneda en que entró a la caja, igual que en Movimiento de Caja: un recibo en dólares
            pagado en soles suma sus soles.
            {dolaresEnSoles > 0 && <> En {anio} fueron US$ {fmt(dolaresEnSoles)} cobrados en soles.</>}
          </p>
        </div>
      )}

      {/* P-10: rango libre y comparación con otro año */}
      <OtrasVistasAcumulado medida="ingresos" anio={anio} conRango />
    </>
  );
}
