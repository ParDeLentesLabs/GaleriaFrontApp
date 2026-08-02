import React, { useState, useCallback, useMemo } from 'react';
import gastosMantenimientoService from '../../../api/services/gastosMantenimientoService';
import mantenimientoService from '../../../api/services/mantenimientoService';
import { CardHeader, formatNumber } from '../shared';
import { exportXlsx } from '../../../utils/exportXlsx';
import { ButtonSpinner } from '../../../components/Spinner';

function RecibosMantenimientoView({ onBack }) {
  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [buscado, setBuscado] = useState(false);
  const [soloConDeuda, setSoloConDeuda]   = useState(false);
  const [ocultarCancelados, setOcultarCancelados] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [luz, situacion] = await Promise.all([
        gastosMantenimientoService.getPadronLuz(),
        mantenimientoService.getSituacionActual(),
      ]);

      // Índice situacion por tienda (lowercase trimmed)
      const sitMap = {};
      for (const s of (situacion || [])) {
        const key = (s.tienda || '').trim().toLowerCase();
        if (!sitMap[key]) sitMap[key] = s;
      }

      const combined = (luz || []).map(l => {
        const key = (l.puesto || '').trim().toLowerCase();
        const sit = sitMap[key] || {};
        const totalMes   = l.luz || 0;
        const totalDeuda = sit.totalSoles || 0;
        const cobrado    = sit.aCuenta    || 0;
        const porCobrar  = sit.saldoSoles || 0;
        const saldoAnterior = Math.max(0, totalDeuda - totalMes);
        return {
          tienda:        l.puesto,
          nombre:        l.nombre,
          lAnterior:     l.lecturaAnterior,
          lActual:       l.lecturaActual,
          consumo:       l.consumo,
          moneda:        l.marcaLuz || 'S/',
          totalMes,
          saldoAnterior,
          totalDeuda,
          cobrado,
          saldoReal:     porCobrar,
          porCobrar,
          situacion:     l.situacion,
        };
      });

      setRows(combined);
      setBuscado(true);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error al cargar datos.');
    } finally {
      setLoading(false);
    }
  }, []);

  const filas = useMemo(() => {
    let f = rows;
    if (soloConDeuda)      f = f.filter(r => r.porCobrar > 0);
    if (ocultarCancelados) f = f.filter(r => r.porCobrar > 0 || r.totalMes > 0);
    const q = busqueda.trim().toLowerCase();
    if (q) f = f.filter(r =>
      r.tienda?.toLowerCase().includes(q) ||
      r.nombre?.toLowerCase().includes(q)
    );
    return f;
  }, [rows, soloConDeuda, ocultarCancelados, busqueda]);

  return (
    <div className="card shadow-sm">
      <div className="card-body p-0">
        <div className="p-3 border-bottom">
          <CardHeader title="Cuadro de Vencimiento" description="Recibos de Mantenimiento — lecturas de medidor y saldos" />
          <div className="row g-2 align-items-center">
            <div className="col-md-auto d-flex gap-2">
              <button className="btn btn-primary btn-sm" onClick={cargar} disabled={loading}>
                {loading
                  ? <><ButtonSpinner />Cargando...</>
                  : <><i className="bi bi-eye me-1" />Mostrar</>}
              </button>
              {buscado && filas.length > 0 && (
                <button
                  className="btn btn-outline-success btn-sm"
                  onClick={() => exportXlsx([
                    { label: 'Tienda',      value: r => r.tienda },
                    { label: 'Nombre',      value: r => r.nombre },
                    { label: 'L. Anterior', value: r => r.lAnterior },
                    { label: 'L. Actual',   value: r => r.lActual },
                    { label: 'Consumo',     value: r => r.consumo },
                    { label: 'S/',          value: r => r.moneda },
                    { label: 'Total Mes',   value: r => r.totalMes },
                    { label: 'Saldo Ant.',  value: r => r.saldoAnterior },
                    { label: 'Total Deuda', value: r => r.totalDeuda },
                    { label: 'Cobrado',     value: r => r.cobrado },
                    { label: 'S.A. Real',   value: r => r.saldoReal },
                    { label: 'Por Cobrar',  value: r => r.porCobrar },
                  ], filas, 'Cuadro_Vencimiento_Mantenimiento.xlsx', { title: 'Cuadro de Vencimiento — Mantenimiento', totalsLastRow: false })}
                  title="Exportar a Excel"
                >
                  <i className="bi bi-file-earmark-excel me-1" />Excel
                </button>
              )}
            </div>
            {buscado && (
              <div className="col-md-4">
                <div className="input-group input-group-sm">
                  <span className="input-group-text bg-white"><i className="bi bi-search text-secondary" /></span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Tienda o nombre…"
                    value={busqueda}
                    onChange={e => setBusqueda(e.target.value)}
                  />
                  {busqueda && (
                    <button className="btn btn-outline-secondary" type="button" onClick={() => setBusqueda('')}>
                      <i className="bi bi-x" />
                    </button>
                  )}
                </div>
              </div>
            )}
            {buscado && (
              <div className="col-md-auto ms-auto text-muted small">
                {filas.length}{busqueda ? ` de ${rows.length}` : ''} tienda(s)
              </div>
            )}
          </div>
          {error && <div className="alert alert-danger py-1 mt-2 small">{error}</div>}
        </div>

        {!buscado && !loading && (
          <div className="text-center text-muted py-5">
            <i className="bi bi-table fs-2 d-block mb-3 text-secondary" />
            <p className="mb-1">Presione <strong>Mostrar</strong> para cargar el cuadro de vencimiento.</p>
            <p className="small" style={{ maxWidth: 480, margin: '0 auto' }}>
              Este reporte combina las <strong>lecturas de medidor</strong> (consumo de luz)
              con los <strong>saldos de cuenta corriente</strong> de cada tienda,
              para ver de un vistazo cuánto debe cobrar a cada inquilino por mantenimiento.
            </p>
          </div>
        )}

        {buscado && (
          <div className="table-responsive">
            <table className="table table-bordered table-sm mb-0 comprobantes-submodule-grid">
              <thead className="table-light">
                <tr>
                  <th>Tienda</th>
                  <th>Nombre</th>
                  <th className="text-end">L. Anterior</th>
                  <th className="text-end">L. Actual</th>
                  <th className="text-end">Consumo</th>
                  <th>S/</th>
                  <th className="text-end">Total Mes</th>
                  <th className="text-end">Saldo Ant.</th>
                  <th className="text-end">Total Deuda</th>
                  <th className="text-end">Cobrado</th>
                  <th className="text-end">S.A. Real</th>
                  <th className="text-end">Por Cobrar</th>
                </tr>
              </thead>
              <tbody>
                {filas.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="text-center text-muted py-4">
                      <i className="bi bi-inbox me-2" />
                      {busqueda ? `Sin resultados para "${busqueda}"` : 'No hay registros con los filtros actuales.'}
                    </td>
                  </tr>
                ) : filas.map((row, i) => (
                  <tr key={`${row.tienda}-${i}`} className={row.porCobrar > 0 ? '' : 'text-muted'}>
                    <td className="fw-semibold text-primary">{row.tienda}</td>
                    <td>{row.nombre}</td>
                    <td className="text-end">{row.lAnterior}</td>
                    <td className="text-end">{row.lActual}</td>
                    <td className="text-end">{row.consumo}</td>
                    <td>{row.moneda}</td>
                    <td className="text-end">{formatNumber(row.totalMes)}</td>
                    <td className="text-end">{formatNumber(row.saldoAnterior)}</td>
                    <td className="text-end">{formatNumber(row.totalDeuda)}</td>
                    <td className="text-end">{formatNumber(row.cobrado)}</td>
                    <td className="text-end">{formatNumber(row.saldoReal)}</td>
                    <td className={`text-end fw-semibold ${row.porCobrar > 0 ? 'text-danger' : ''}`}>
                      {formatNumber(row.porCobrar)}
                    </td>
                  </tr>
                ))}
              </tbody>
              {filas.length > 0 && (
                <tfoot className="table-secondary fw-semibold">
                  <tr>
                    <td colSpan={6}>TOTAL ({filas.length} tiendas)</td>
                    <td className="text-end">{formatNumber(filas.reduce((s, r) => s + r.totalMes, 0))}</td>
                    <td className="text-end">{formatNumber(filas.reduce((s, r) => s + r.saldoAnterior, 0))}</td>
                    <td className="text-end">{formatNumber(filas.reduce((s, r) => s + r.totalDeuda, 0))}</td>
                    <td className="text-end">{formatNumber(filas.reduce((s, r) => s + r.cobrado, 0))}</td>
                    <td className="text-end">{formatNumber(filas.reduce((s, r) => s + r.saldoReal, 0))}</td>
                    <td className="text-end text-danger">{formatNumber(filas.reduce((s, r) => s + r.porCobrar, 0))}</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}

        <div className="p-3 border-top d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex flex-wrap gap-3">
            <div className="form-check">
              <input className="form-check-input" type="checkbox" id="soloCancelados"
                checked={soloConDeuda} onChange={e => setSoloConDeuda(e.target.checked)} />
              <label className="form-check-label" htmlFor="soloCancelados">Solo con deuda pendiente</label>
            </div>
            <div className="form-check">
              <input className="form-check-input" type="checkbox" id="noMostrarCancelados"
                checked={ocultarCancelados} onChange={e => setOcultarCancelados(e.target.checked)} />
              <label className="form-check-label" htmlFor="noMostrarCancelados">Ocultar sin actividad</label>
            </div>
          </div>
          {onBack && <button className="btn btn-outline-dark btn-sm" onClick={onBack}>Salir</button>}
        </div>
      </div>
    </div>
  );
}

export default RecibosMantenimientoView;
