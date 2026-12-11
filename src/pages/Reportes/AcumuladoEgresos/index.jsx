import React, { useState, useCallback, useMemo } from 'react';
import reportesService from '../../../api/services/reportesService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { ButtonSpinner } from '../../../components/Spinner';
import OtrasVistasAcumulado from '../components/OtrasVistasAcumulado';

const MESES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const fmt = (n) => (n || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function AcumuladoEgresosView() {
  const anioActual = new Date().getFullYear();
  const [anio, setAnio]       = useState(anioActual);
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [buscado, setBuscado] = useState(false);
  // Subtotales por concepto: es el contenido del «Acumulado de Egresos» de FoxPro.
  const [conceptos, setConceptos] = useState([]);

  const buscar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [data, porConcepto] = await Promise.all([
        reportesService.acumuladoEgresos(anio),
        reportesService.acumuladoEgresosConceptos(anio),
      ]);
      setItems(Array.isArray(data) ? data : []);
      setConceptos(Array.isArray(porConcepto) ? porConcepto : []);
      setBuscado(true);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, [anio]);

  // Pivot: { mes → { grupo → { soles, dolares } } }
  const { grupos, pivot, totalesMes, totalesGrupoS, totalesGrupoD, granTotalS, granTotalD } = useMemo(() => {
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

    return { grupos, pivot, totalesMes, totalesGrupoS, totalesGrupoD, granTotalS, granTotalD };
  }, [items]);

  const handleExport = useCallback(() => {
    if (!items.length) return;
    exportXlsx([
      { label: 'Mes',       value: r => MESES[r.mes - 1] },
      { label: 'N° Mes',   value: r => r.mes },
      { label: 'Grupo',     value: r => r.grupo },
      { label: 'Total S/',  value: r => (r.totalSoles || 0).toFixed(2) },
      { label: 'Total $',   value: r => (r.totalDolares || 0).toFixed(2) },
    ], items, `ACUMULADO_EGRESOS_${anio}.csv`);
  }, [items, anio]);

  const handleExportConceptos = useCallback(() => {
    if (!conceptos.length) return;
    exportXlsx([
      { label: 'Concepto',  value: r => r.concepto },
      { label: 'Caja',      value: r => r.grupo },
      { label: 'Salidas',   value: r => r.cantidad },
      { label: 'Total S/',  value: r => (r.totalSoles || 0).toFixed(2) },
      { label: 'Total $',   value: r => (r.totalDolares || 0).toFixed(2) },
    ], conceptos, `ACUMULADO_EGRESOS_CONCEPTOS_${anio}.csv`);
  }, [conceptos, anio]);

  const totalConceptos = useMemo(() => conceptos.reduce(
    (acc, r) => ({
      soles: acc.soles + (r.totalSoles || 0),
      dolares: acc.dolares + (r.totalDolares || 0),
      cantidad: acc.cantidad + (r.cantidad || 0),
    }), { soles: 0, dolares: 0, cantidad: 0 }), [conceptos]);

  const anioOpts = Array.from({ length: 10 }, (_, i) => anioActual - i);

  return (
    <>
      {/* Filtros */}
      <div className="nm-filters mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-auto">
            <label htmlFor="acumulado-egresos-ano" className="form-label small mb-1">Año</label>
            <select id="acumulado-egresos-ano" className="form-select form-select-sm" value={anio} onChange={e => setAnio(Number(e.target.value))}>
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
          No hay egresos registrados para {anio}.
        </div>
      )}

      {buscado && items.length > 0 && (
        <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-bordered table-sm table-hover mb-0" style={{ fontSize: '0.82rem' }}>
            <thead className="table-danger">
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
        </div>
      )}

      {buscado && conceptos.length > 0 && (
        <div className="mt-4">
          <div className="d-flex align-items-center justify-content-between mb-2">
            <h6 className="mb-0 fw-bold text-secondary">
              <i className="bi bi-tags me-2" />Por concepto de egreso — {anio}
            </h6>
            <button className="btn btn-outline-success btn-sm" onClick={handleExportConceptos}>
              <i className="bi bi-file-earmark-excel me-1" />Excel
            </button>
          </div>
          <div className="table-responsive card shadow-sm">
            <table className="table table-bordered table-sm table-hover mb-0" style={{ fontSize: '0.82rem' }}>
              <thead className="table-light">
                <tr>
                  <th>Concepto</th>
                  <th>Caja</th>
                  <th className="text-center">Salidas</th>
                  <th className="text-end">Total S/</th>
                  <th className="text-end">Total US$</th>
                </tr>
              </thead>
              <tbody>
                {conceptos.map((r, i) => (
                  <tr key={`${r.concepto}-${r.grupo}-${i}`}>
                    <td>{r.concepto}</td>
                    <td><span className="badge bg-light text-dark border">{r.grupo || '—'}</span></td>
                    <td className="text-center">{r.cantidad}</td>
                    <td className="text-end">{r.totalSoles > 0 ? fmt(r.totalSoles) : <span className="text-muted">—</span>}</td>
                    <td className="text-end">{r.totalDolares > 0 ? fmt(r.totalDolares) : <span className="text-muted">—</span>}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="table-dark fw-semibold">
                <tr>
                  <td colSpan={2}>TOTAL</td>
                  <td className="text-center">{totalConceptos.cantidad}</td>
                  <td className="text-end">{fmt(totalConceptos.soles)}</td>
                  <td className="text-end">{fmt(totalConceptos.dolares)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* P-10: rango libre y comparación con otro año */}
      <OtrasVistasAcumulado medida="egresos" anio={anio} conRango />
    </>
  );
}
