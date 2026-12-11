import React, { useState, useCallback, useMemo, useEffect } from 'react';
import cobranzasService from '../../../api/services/cobranzasService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { SectionSpinner, ButtonSpinner } from '../../../components/Spinner';
import { toLocalISODate } from '../../../utils/formatters';
import BotonImprimirTabla from '../../../components/shared/BotonImprimirTabla';

const PAGE_SIZE = 50;

function fmt2(n) {
  return Number(n ?? 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const hoyTexto = () => toLocalISODate().split('-').reverse().join('/');

const GRUPOS = [
  { value: '',              label: 'Todos' },
  { value: 'ALQUILER',      label: 'Alquiler' },
  { value: 'MANTENIMIENTO', label: 'Mantenimiento' },
];

function Paginacion({ pagina, totalPaginas, totalRows, pageSize, setPagina }) {
  if (totalPaginas <= 1) return null;
  const desde = (pagina - 1) * pageSize + 1;
  const hasta = Math.min(pagina * pageSize, totalRows);

  const genPaginas = () => {
    if (totalPaginas <= 7) return Array.from({ length: totalPaginas }, (_, i) => i + 1);
    if (pagina <= 4)            return [1, 2, 3, 4, 5, '...', totalPaginas];
    if (pagina >= totalPaginas - 3) return [1, '...', totalPaginas - 4, totalPaginas - 3, totalPaginas - 2, totalPaginas - 1, totalPaginas];
    return [1, '...', pagina - 1, pagina, pagina + 1, '...', totalPaginas];
  };

  return (
    <div className="d-flex justify-content-between align-items-center mt-2 flex-wrap gap-2">
      <span className="text-muted small">Mostrando {desde}–{hasta} de <strong>{totalRows}</strong> deudores</span>
      <nav>
        <ul className="pagination pagination-sm mb-0">
          <li className={`page-item ${pagina === 1 ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => setPagina(pagina - 1)}>‹</button>
          </li>
          {genPaginas().map((p, i) =>
            p === '...'
              ? <li key={`e${i}`} className="page-item disabled"><span className="page-link">…</span></li>
              : <li key={p} className={`page-item ${p === pagina ? 'active' : ''}`}>
                  <button className="page-link" onClick={() => setPagina(p)}>{p}</button>
                </li>
          )}
          <li className={`page-item ${pagina === totalPaginas ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => setPagina(pagina + 1)}>›</button>
          </li>
        </ul>
      </nav>
    </div>
  );
}

export default function ReporteDeudoresView() {
  const [grupo,      setGrupo]      = useState('ALQUILER');
  const [deudores,   setDeudores]   = useState([]);
  const [cargando,   setCargando]   = useState(false);
  const [consultado, setConsultado] = useState(false);
  const [error,      setError]      = useState('');
  const [filtro,     setFiltro]     = useState('');
  const [pagina,     setPagina]     = useState(1);
  // Como FoxPro (DEUDORES: F_FINAL < DATE()), solo lo vencido. Marcado, suma también lo generado
  // que aún no vence (cuotas del mes en curso o de meses siguientes).
  const [porVencer,  setPorVencer]  = useState(false);

  const consultar = useCallback(async (g, incluirPorVencer) => {
    setError('');
    setCargando(true);
    setConsultado(false);
    setFiltro('');
    setPagina(1);
    try {
      const data = await cobranzasService.getDeudores(g, incluirPorVencer);
      setDeudores(data);
      setConsultado(true);
    } catch (e) {
      setError(e?.response?.data?.message ?? 'Error al consultar deudores.');
    } finally {
      setCargando(false);
    }
  }, []);

  // Auto-carga al cambiar el grupo o la casilla
  useEffect(() => { consultar(grupo, porVencer); }, [grupo, porVencer, consultar]);

  const deudoresFiltrados = useMemo(() => {
    const q = filtro.trim().toLowerCase();
    return q
      ? deudores.filter(d =>
          d.puesto?.toLowerCase().includes(q) ||
          d.nombre?.toLowerCase().includes(q) ||
          d.piso?.toLowerCase().includes(q)
        )
      : deudores;
  }, [deudores, filtro]);

  // Resetear página al cambiar filtro
  useEffect(() => { setPagina(1); }, [filtro]);

  const totalPaginas = useMemo(
    () => Math.max(1, Math.ceil(deudoresFiltrados.length / PAGE_SIZE)),
    [deudoresFiltrados]
  );

  const pagina_ = Math.min(pagina, totalPaginas);

  const filasPagina = useMemo(() => {
    const desde = (pagina_ - 1) * PAGE_SIZE;
    return deudoresFiltrados.slice(desde, desde + PAGE_SIZE);
  }, [deudoresFiltrados, pagina_]);

  const totalSoles   = deudoresFiltrados.reduce((s, d) => s + (d.soles   ?? 0), 0);
  const totalDolares = deudoresFiltrados.reduce((s, d) => s + (d.dolares ?? 0), 0);

  const handleExport = useCallback(() => {
    if (!deudoresFiltrados.length) return;
    const grupoLabel = GRUPOS.find(g => g.value === grupo)?.label ?? grupo;
    exportXlsx([
      { label: 'Tienda',    value: d => d.puesto },
      { label: 'Piso',      value: d => d.piso ?? '' },
      { label: 'Inquilino', value: d => d.nombre ?? '' },
      { label: 'Deuda S/',  value: d => (d.soles   ?? 0).toFixed(2) },
      { label: 'Deuda $',   value: d => (d.dolares ?? 0).toFixed(2) },
    ], deudoresFiltrados, `DEUDORES_${grupoLabel.toUpperCase()}${porVencer ? '_CON_POR_VENCER' : ''}.csv`, { textColumns: [0] });
  }, [deudoresFiltrados, grupo, porVencer]);

  const grupoLabel = GRUPOS.find(g => g.value === grupo)?.label ?? grupo;

  return (
    <div className="card shadow-sm">
      <div className="card-body p-4">

        {/* Título */}
        <div className="d-flex align-items-center mb-3">
          <i className="bi bi-exclamation-circle-fill text-danger me-2 fs-5" />
          <h6 className="fw-bold mb-0">Reporte de Deudores</h6>
        </div>

        {/* Filtros */}
        <div className="bg-light rounded p-3 mb-3 border">
          <div className="row g-3 align-items-center">
            <div className="col-auto">
              <label className="form-label fw-semibold mb-1" style={{ fontSize: '0.82rem' }}>Grupo</label>
              <div className="btn-group btn-group-sm d-flex">
                {GRUPOS.map(g => (
                  <button
                    key={g.value}
                    type="button"
                    disabled={cargando}
                    className={`btn ${grupo === g.value ? 'btn-primary' : 'btn-outline-secondary'}`}
                    onClick={() => setGrupo(g.value)}
                  >
                    {cargando && grupo === g.value
                      ? <ButtonSpinner />
                      : null}
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-auto">
              <label className="form-label fw-semibold mb-1 d-block" style={{ fontSize: '0.82rem' }}>Deuda</label>
              <div className="form-check form-switch mb-0" style={{ fontSize: '0.82rem' }}>
                <input className="form-check-input" type="checkbox" id="deudores-por-vencer"
                  checked={porVencer} disabled={cargando}
                  onChange={e => setPorVencer(e.target.checked)} />
                <label className="form-check-label" htmlFor="deudores-por-vencer">
                  Incluir lo que aún no vence
                </label>
              </div>
            </div>

            <div className="col-auto">
              <label htmlFor="deudores-buscar" className="form-label fw-semibold mb-1" style={{ fontSize: '0.82rem' }}>Buscar</label>
              <div className="input-group input-group-sm" style={{ minWidth: 220 }}>
                <span className="input-group-text bg-white"><i className="bi bi-search text-secondary" /></span>
                <input id="deudores-buscar"
                  type="text"
                  className="form-control"
                  placeholder="Tienda, nombre, piso…"
                  value={filtro}
                  onChange={e => setFiltro(e.target.value)}
                  style={{ fontSize: '0.82rem' }}
                  disabled={!consultado}
                />
                {filtro && (
                  <button className="btn btn-outline-secondary" type="button" onClick={() => setFiltro('')}>
                    <i className="bi bi-x" />
                  </button>
                )}
              </div>
            </div>

            {consultado && (
              <div className="col d-flex gap-3 justify-content-end align-items-end flex-wrap">
                <span className="badge bg-danger px-3 py-2" style={{ fontSize: '0.82rem' }}>
                  {deudoresFiltrados.length}{filtro ? ` de ${deudores.length}` : ''} con deuda
                </span>
                {totalSoles   > 0 && <span className="text-danger fw-semibold small">S/ {fmt2(totalSoles)}</span>}
                {totalDolares > 0 && <span className="text-warning-emphasis fw-semibold small">US$ {fmt2(totalDolares)}</span>}
                <button className="btn btn-outline-secondary btn-sm" onClick={() => consultar(grupo, porVencer)} disabled={cargando} title="Actualizar">
                  <i className="bi bi-arrow-clockwise" />
                </button>
                {deudoresFiltrados.length > 0 && (
                  <button className="btn btn-outline-success btn-sm" onClick={handleExport}>
                    <i className="bi bi-file-earmark-excel me-1" />Excel
                  </button>
                )}
                {deudoresFiltrados.length > 0 && (
                  <BotonImprimirTabla
                    titulo="Deudores"
                    subtitulo={`${grupoLabel}${porVencer ? ' — con lo que está por vencer' : ' — solo lo vencido'}${filtro ? ` — filtro: ${filtro}` : ''}`}
                    filas={deudoresFiltrados}
                    columnas={[
                      { label: 'Tienda', value: (d) => d.puesto },
                      { label: 'Piso', value: (d) => d.piso ?? '' },
                      { label: 'Inquilino', value: (d) => d.nombre ?? '' },
                      { label: 'Deuda S/', value: (d) => Number(d.soles) || 0 },
                      { label: 'Deuda US$', value: (d) => Number(d.dolares) || 0 },
                    ]}
                    total={['TOTAL', '', `${deudoresFiltrados.length} con deuda`, totalSoles, totalDolares]}
                  />
                )}
              </div>
            )}
          </div>
        </div>

        <p className="text-muted small mb-2">
          {porVencer
            ? 'Toda la deuda generada, venza o no.'
            : `Solo la deuda vencida al ${hoyTexto()}: cada cuota cuenta desde que pasa su fecha de vencimiento, alquiler y mantenimiento por igual (la misma regla de la Situación Actual).`}
        </p>

        {error && (
          <div className="alert alert-danger py-2 px-3 mb-3 small">
            <i className="bi bi-exclamation-circle me-2" />{error}
          </div>
        )}

        {cargando && !consultado && (
          <SectionSpinner message={`Cargando deudores de ${grupoLabel}…`} />
        )}

        {consultado && (
          deudores.length === 0 ? (
            <div className="text-center text-muted py-5">
              <i className="bi bi-check-circle display-4 text-success d-block mb-3" />
              <h5>Sin deudores</h5>
              <p className="small">No hay tiendas con saldo {porVencer ? 'pendiente' : 'vencido'} para "{grupoLabel}".</p>
            </div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table table-sm table-hover table-bordered mb-0" style={{ fontSize: '0.82rem' }}>
                  <thead className="table-danger">
                    <tr>
                      <th style={{ width: 40 }}>#</th>
                      <th style={{ width: 80 }}>Tienda</th>
                      <th style={{ width: 120 }}>Piso</th>
                      <th>Inquilino / Nombre</th>
                      <th className="text-end" style={{ width: 110 }}>Deuda S/.</th>
                      <th className="text-end" style={{ width: 110 }}>Deuda $</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filasPagina.length === 0 ? (
                      <tr><td colSpan={6} className="text-center py-3 text-muted">Sin resultados para el filtro.</td></tr>
                    ) : filasPagina.map((d, i) => (
                      <tr key={d.puesto + i}>
                        <td className="text-muted">{(pagina_ - 1) * PAGE_SIZE + i + 1}</td>
                        <td className="fw-semibold">{d.puesto}</td>
                        <td>{d.piso ?? '—'}</td>
                        <td>{d.nombre ?? '—'}</td>
                        <td className="text-end text-danger fw-semibold">
                          {d.soles > 0 ? fmt2(d.soles) : '—'}
                        </td>
                        <td className="text-end text-warning-emphasis fw-semibold">
                          {d.dolares > 0 ? fmt2(d.dolares) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="table-secondary fw-bold">
                    <tr>
                      <td colSpan={4} className="text-end small">TOTALES ({deudoresFiltrados.length} tiendas):</td>
                      <td className="text-end text-danger">{totalSoles   > 0 ? fmt2(totalSoles)   : '—'}</td>
                      <td className="text-end text-warning-emphasis">{totalDolares > 0 ? fmt2(totalDolares) : '—'}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <Paginacion
                pagina={pagina_}
                totalPaginas={totalPaginas}
                totalRows={deudoresFiltrados.length}
                pageSize={PAGE_SIZE}
                setPagina={setPagina}
              />
            </>
          )
        )}
      </div>
    </div>
  );
}
