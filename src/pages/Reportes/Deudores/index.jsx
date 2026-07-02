import React, { useState, useCallback } from 'react';
import cobranzasService from '../../../api/services/cobranzasService';
import { exportCsv } from '../../../utils/exportCsv';

function fmt2(n) {
  return Number(n ?? 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const GRUPOS = [
  { value: 'ALQUILER',      label: 'Alquiler' },
  { value: 'MANTENIMIENTO', label: 'Mantenimiento' },
  { value: '',              label: 'Todos' },
];

export default function ReporteDeudoresView() {
  const [grupo,      setGrupo]      = useState('ALQUILER');
  const [deudores,   setDeudores]   = useState([]);
  const [cargando,   setCargando]   = useState(false);
  const [consultado, setConsultado] = useState(false);
  const [error,      setError]      = useState('');

  async function handleConsultar() {
    setError('');
    setCargando(true);
    setConsultado(false);
    try {
      const data = await cobranzasService.getDeudores(grupo);
      setDeudores(data);
      setConsultado(true);
    } catch (e) {
      setError(e?.response?.data?.message ?? 'Error al consultar deudores.');
    } finally {
      setCargando(false);
    }
  }

  const totalSoles   = deudores.reduce((s, d) => s + (d.soles   ?? 0), 0);
  const totalDolares = deudores.reduce((s, d) => s + (d.dolares ?? 0), 0);

  const handleExport = useCallback(() => {
    if (!deudores.length) return;
    const grupoLabel = GRUPOS.find(g => g.value === grupo)?.label ?? grupo;
    exportCsv([
      { label: 'Tienda',    value: d => d.puesto },
      { label: 'Piso',      value: d => d.piso ?? '' },
      { label: 'Inquilino', value: d => d.nombre ?? '' },
      { label: 'Deuda S/',  value: d => (d.soles   ?? 0).toFixed(2) },
      { label: 'Deuda $',   value: d => (d.dolares ?? 0).toFixed(2) },
    ], deudores, `DEUDORES_${grupoLabel.toUpperCase()}.csv`);
  }, [deudores, grupo]);

  return (
    <div className="card shadow-sm">
      <div className="card-body p-4">
        {/* Filtros */}
        <div className="bg-light rounded p-3 mb-3 border">
          <div className="row g-3 align-items-end">
            <div className="col-md-3">
              <label className="form-label fw-semibold" style={{ fontSize: '0.82rem' }}>Grupo</label>
              <select className="form-select form-select-sm"
                value={grupo} onChange={e => { setGrupo(e.target.value); setConsultado(false); }}>
                {GRUPOS.map(g => (
                  <option key={g.value} value={g.value}>{g.label}</option>
                ))}
              </select>
            </div>
            <div className="col-auto">
              <button className="btn btn-primary btn-sm"
                style={{ whiteSpace: 'nowrap' }}
                onClick={handleConsultar} disabled={cargando}>
                {cargando
                  ? <><span className="spinner-border spinner-border-sm me-1" />Consultando…</>
                  : <><i className="bi bi-search me-1" />Consultar</>
                }
              </button>
            </div>
            {consultado && (
              <div className="col-md-7 d-flex gap-4 justify-content-end align-items-center flex-wrap">
                <span className="badge bg-danger px-3 py-2">
                  {deudores.length} tienda{deudores.length !== 1 ? 's' : ''} con deuda
                </span>
                {totalSoles   > 0 && <span className="text-danger fw-semibold small">S/ {fmt2(totalSoles)}</span>}
                {totalDolares > 0 && <span className="text-warning fw-semibold small">$ {fmt2(totalDolares)}</span>}
                {deudores.length > 0 && (
                  <button className="btn btn-outline-success btn-sm" onClick={handleExport}>
                    <i className="bi bi-file-earmark-excel me-1" />Excel
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="alert alert-danger py-2 px-3 mb-3 small">
            <i className="bi bi-exclamation-circle me-2" />{error}
          </div>
        )}

        {consultado && (
          deudores.length === 0 ? (
            <div className="text-center text-muted py-5">
              <i className="bi bi-check-circle display-4 text-success d-block mb-3" />
              <h5>Sin deudores</h5>
              <p className="small">No hay tiendas con saldo pendiente para "{GRUPOS.find(g => g.value === grupo)?.label}".</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-sm table-hover table-bordered mb-0" style={{ fontSize: '0.82rem' }}>
                <thead className="table-danger">
                  <tr>
                    <th>#</th>
                    <th>Tienda</th>
                    <th>Piso</th>
                    <th>Inquilino / Nombre</th>
                    <th className="text-end">Deuda S/.</th>
                    <th className="text-end">Deuda $</th>
                  </tr>
                </thead>
                <tbody>
                  {deudores.map((d, i) => (
                    <tr key={d.puesto + i}>
                      <td className="text-muted">{i + 1}</td>
                      <td className="fw-semibold">{d.puesto}</td>
                      <td>{d.piso ?? '—'}</td>
                      <td>{d.nombre ?? '—'}</td>
                      <td className="text-end text-danger fw-semibold">
                        {d.soles > 0 ? fmt2(d.soles) : '—'}
                      </td>
                      <td className="text-end text-warning fw-semibold">
                        {d.dolares > 0 ? fmt2(d.dolares) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="table-secondary fw-bold">
                  <tr>
                    <td colSpan={4} className="text-end">TOTALES:</td>
                    <td className="text-end text-danger">{totalSoles   > 0 ? fmt2(totalSoles)   : '—'}</td>
                    <td className="text-end text-warning">{totalDolares > 0 ? fmt2(totalDolares) : '—'}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )
        )}

        {!consultado && !cargando && (
          <div className="text-center text-muted py-5">
            <i className="bi bi-people display-4 d-block mb-3 text-secondary" />
            <p>Seleccione el grupo y haga clic en <strong>Consultar</strong> para ver los deudores.</p>
          </div>
        )}
      </div>
    </div>
  );
}
