import React, { useState, useEffect, useCallback, useMemo } from 'react';
import reportesService from '../../../api/services/reportesService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { formatDate } from '../../../utils/formatters';
import '../../../styles/pages/NuevosModulos.css';

const diasClass = (dias) => {
  if (dias === null || dias === undefined) return 'inactivo';
  if (dias < 0)   return 'vencido';
  if (dias === 0) return 'hoy';
  if (dias <= 30) return 'proximo';
  if (dias <= 90) return 'vigente';
  return 'vigente';
};

// Con «días» escrito igual en todas las filas (antes «31D», «30D RESTANTES» y «36D» a la vez).
const nDias = (n) => `${n} ${n === 1 ? 'día' : 'días'}`;
const diasLabel = (dias) => {
  if (dias === null || dias === undefined) return 'Sin fecha';
  if (dias < 0)   return `Vencido hace ${nDias(Math.abs(dias))}`;
  if (dias === 0) return 'Vence hoy';
  return `Faltan ${nDias(dias)}`;
};

// dd/mm/aaaa como en el resto de reportes (toLocaleDateString daba «4/9/2026»).
const fmtF = (d) => (d ? formatDate(String(d).slice(0, 10)) : '—');
const fmtM = (v) => (Number(v) || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Horizontes de FoxPro (fecha_ven) más los que ya usaba la web. */
const HORIZONTES = [7, 14, 21, 28, 35, 42, 49, 60, 90];

export default function FechasVencimientoView() {
  const [items, setItems]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [soloVigentes, setSoloVigentes] = useState(false);
  // Las dos vistas del «Fechas de Vencimientos» de FoxPro: contratos y cuotas de alquiler.
  const [vista, setVista] = useState('contratos');
  const [dias, setDias] = useState(60);
  const [cuotas, setCuotas] = useState([]);
  const [incluirPagados, setIncluirPagados] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (vista === 'contratos') {
        const data = await reportesService.fechasVencimiento({ diasAnticipacion: dias, soloProximos: true });
        setItems(Array.isArray(data) ? data : []);
      } else {
        const data = await reportesService.vencimientosAlquiler({ dias, incluirPagados });
        setCuotas(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error al cargar los vencimientos.');
    } finally {
      setLoading(false);
    }
  }, [vista, dias, incluirPagados]);

  useEffect(() => { cargar(); }, [cargar]);

  const filtrados = useMemo(() => items
    .filter(r => {
      if (soloVigentes && r.diasRestantes < 0) return false;
      const q = busqueda.toLowerCase();
      return !q || r.tienda?.toLowerCase().includes(q) || r.nombre?.toLowerCase().includes(q);
    })
    .sort((a, b) => (a.diasRestantes ?? 9999) - (b.diasRestantes ?? 9999)),
  [items, busqueda, soloVigentes]);

  const cuotasFiltradas = useMemo(() => cuotas
    .filter(r => {
      const q = busqueda.toLowerCase();
      return !q || r.tienda?.toLowerCase().includes(q) || r.nombre?.toLowerCase().includes(q);
    }), [cuotas, busqueda]);

  const totalCuotas = useMemo(() => cuotasFiltradas.reduce(
    (acc, r) => ({ soles: acc.soles + (Number(r.soles) || 0), dolares: acc.dolares + (Number(r.dolares) || 0) }),
    { soles: 0, dolares: 0 }), [cuotasFiltradas]);

  const vencidos   = useMemo(() => items.filter(r => r.diasRestantes < 0).length, [items]);
  const proximos30 = useMemo(() => items.filter(r => r.diasRestantes >= 0 && r.diasRestantes <= 30).length, [items]);

  const handleExport = useCallback(() => {
    if (vista === 'alquileres') {
      if (!cuotasFiltradas.length) return;
      exportXlsx([
        { label: 'Tienda',         value: r => r.tienda },
        { label: 'Periodo',        value: r => r.periodo },
        { label: 'Nombre',         value: r => r.nombre },
        { label: 'F. Vencimiento', value: r => fmtF(r.fechaVencimiento) },
        { label: 'Soles',          value: r => r.soles || '' },
        { label: 'Dolares',        value: r => r.dolares || '' },
        { label: 'Reg',            value: r => r.reg ?? '' },
        { label: 'Estado',         value: r => (r.pagado ? 'PAGADO' : 'PENDIENTE') },
      ], cuotasFiltradas, 'VENCIMIENTOS_ALQUILER.csv', { textColumns: [0] });
      return;
    }
    if (!filtrados.length) return;
    exportXlsx([
      { label: 'Tienda',         value: r => r.tienda },
      { label: 'Reg',            value: r => r.reg ?? '' },
      { label: 'Piso',           value: r => r.piso },
      { label: 'Nombre',         value: r => r.nombre },
      { label: 'F. Inicio',      value: r => fmtF(r.fechaInicio) },
      { label: 'F. Vencimiento', value: r => fmtF(r.fechaVencimiento) },
      { label: 'Meses',          value: r => r.meses ?? '' },
      { label: 'Días Restantes', value: r => r.diasRestantes ?? '' },
      { label: 'Estado',         value: r => diasLabel(r.diasRestantes) },
    ], filtrados, 'FECHAS_VENCIMIENTO.csv', { textColumns: [0] });
  }, [vista, filtrados, cuotasFiltradas]);

  return (
    <>
      {/* Alertas urgentes */}
      {!loading && (vencidos > 0 || proximos30 > 0) && (
        <div className="mb-3">
          {vencidos > 0 && (
            <div className="nm-alert-bar nm-alert-bar--danger mb-2">
              <span className="nm-alert-bar__icon"><i className="bi bi-exclamation-circle-fill" /></span>
              <div>
                <p className="nm-alert-bar__title">{vencidos} contrato(s) vencido(s)</p>
                <p className="nm-alert-bar__sub">Requieren atención inmediata.</p>
              </div>
            </div>
          )}
          {proximos30 > 0 && (
            <div className="nm-alert-bar nm-alert-bar--warning mb-2">
              <span className="nm-alert-bar__icon"><i className="bi bi-clock-fill" /></span>
              <div>
                <p className="nm-alert-bar__title">{proximos30} contrato(s) vencen en 30 días</p>
                <p className="nm-alert-bar__sub">Pendientes de renovación.</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filtros */}
      <div className="nm-filters mb-3">
        <div className="row g-2 align-items-center">
          <div className="col-12 col-sm-6 col-lg-5">
            <div className="input-group input-group-sm">
              <span className="input-group-text"><i className="bi bi-search" /></span>
              <input type="text" className="form-control"
                placeholder="Buscar por tienda o nombre..."
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)} />
              {busqueda && (
                <button className="btn btn-outline-secondary" onClick={() => setBusqueda('')}>
                  <i className="bi bi-x" />
                </button>
              )}
            </div>
          </div>
          <div className="col-auto">
            <div className="btn-group btn-group-sm" role="group" aria-label="Vista">
              <button type="button" className={`btn btn-outline-primary${vista === 'contratos' ? ' active' : ''}`}
                onClick={() => setVista('contratos')}>Contratos</button>
              <button type="button" className={`btn btn-outline-primary${vista === 'alquileres' ? ' active' : ''}`}
                onClick={() => setVista('alquileres')}>Alquileres</button>
            </div>
          </div>
          <div className="col-auto">
            <label className="small text-muted me-1" htmlFor="fv-dias">Próximos</label>
            <select id="fv-dias" className="form-select form-select-sm d-inline-block" style={{ width: 96 }}
              value={dias} onChange={e => setDias(Number(e.target.value))}>
              {HORIZONTES.map(d => <option key={d} value={d}>{d} días</option>)}
            </select>
          </div>
          {vista === 'contratos' ? (
            <div className="col-auto">
              <div className="form-check form-switch mb-0">
                <input className="form-check-input" type="checkbox" id="soloVigentes"
                  checked={soloVigentes} onChange={e => setSoloVigentes(e.target.checked)} />
                <label className="form-check-label small" htmlFor="soloVigentes">Solo vigentes</label>
              </div>
            </div>
          ) : (
            <div className="col-auto">
              <div className="form-check form-switch mb-0">
                <input className="form-check-input" type="checkbox" id="fv-pagados"
                  checked={incluirPagados} onChange={e => setIncluirPagados(e.target.checked)} />
                <label className="form-check-label small" htmlFor="fv-pagados">Incluir pagadas</label>
              </div>
            </div>
          )}
          <div className="col-auto ms-auto">
            <button className="btn btn-outline-secondary btn-sm" onClick={cargar} disabled={loading}>
              <i className="bi bi-arrow-clockwise me-1" />Actualizar
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="nm-alert-bar nm-alert-bar--danger mb-3">
          <span className="nm-alert-bar__icon"><i className="bi bi-exclamation-circle-fill" /></span>
          <div><p className="nm-alert-bar__title mb-0">{error}</p></div>
        </div>
      )}

      {/* Tabla */}
      <div className="nm-table-card">
        <div className="nm-table-header">
          <h6 className="nm-table-title"><i className="bi bi-calendar-event me-2 text-primary" />
            {vista === 'contratos' ? 'Vencimientos de Contratos' : 'Vencimientos mensuales de alquiler'}
          </h6>
          <div className="d-flex align-items-center gap-2">
            {!loading && vista === 'contratos' && <span className="nm-table-count">{filtrados.length} de {items.length}</span>}
            {!loading && vista === 'alquileres' && (
              <span className="nm-table-count">
                {cuotasFiltradas.length} cuota(s) · S/ {fmtM(totalCuotas.soles)} · US$ {fmtM(totalCuotas.dolares)}
              </span>
            )}
            {!loading && (vista === 'contratos' ? filtrados.length > 0 : cuotasFiltradas.length > 0) && (
              <button className="btn btn-outline-success btn-sm" onClick={handleExport}>
                <i className="bi bi-file-earmark-excel me-1" />Excel
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '1rem' }}>
            {[1,2,3,4,5].map(n => <div key={n} className="nm-skeleton nm-skeleton-row" style={{ margin: '.6rem .85rem' }} />)}
          </div>
        ) : (
          <>
            {/* Tabla ≥576px */}
            <div className="nm-table-scroll">
              {vista === 'alquileres' ? (
                <table className="nm-table">
                  <thead>
                    <tr>
                      <th>Tienda</th>
                      <th>Periodo</th>
                      <th>Nombre / Inquilino</th>
                      <th>F. Vencimiento</th>
                      <th className="text-end">Soles</th>
                      <th className="text-end">Dólares</th>
                      <th className="text-center">Reg</th>
                      <th className="text-center">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cuotasFiltradas.length === 0 ? (
                      <tr><td colSpan={8}>
                        <div className="nm-empty">
                          <span className="nm-empty__icon"><i className="bi bi-calendar-check" /></span>
                          <p className="nm-empty__title">Sin cuotas por vencer</p>
                          <p className="nm-empty__sub">No hay alquileres que venzan en los próximos {dias} días.</p>
                        </div>
                      </td></tr>
                    ) : cuotasFiltradas.map((r, i) => (
                      <tr key={i}>
                        <td><span className="nm-badge nm-badge--tienda">{r.tienda}</span></td>
                        <td className="text-nowrap">{r.periodo}</td>
                        <td>{r.nombre}</td>
                        <td className="text-nowrap fw-semibold" style={{ fontSize: '.84rem' }}>{fmtF(r.fechaVencimiento)}</td>
                        <td className="text-end">{r.soles ? fmtM(r.soles) : ''}</td>
                        <td className="text-end">{r.dolares ? fmtM(r.dolares) : ''}</td>
                        <td className="text-center"><small className="text-muted">{r.reg ?? ''}</small></td>
                        <td className="text-center">
                          <span className={`nm-badge nm-badge--${r.pagado ? 'vigente' : diasClass(r.diasRestantes)}`}>
                            {r.pagado ? 'Pagada' : diasLabel(r.diasRestantes)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  {cuotasFiltradas.length > 0 && (
                    <tfoot>
                      <tr>
                        <td colSpan={4} className="text-end fw-bold">TOTAL :</td>
                        <td className="text-end fw-bold">{fmtM(totalCuotas.soles)}</td>
                        <td className="text-end fw-bold">{fmtM(totalCuotas.dolares)}</td>
                        <td colSpan={2}></td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              ) : (
              <table className="nm-table">
                <thead>
                  <tr>
                    <th>Tienda</th>
                    <th className="text-center">Reg</th>
                    <th>Piso</th>
                    <th>Nombre / Inquilino</th>
                    <th>F. Inicio</th>
                    <th>F. Vencimiento</th>
                    <th className="text-center">Meses</th>
                    <th className="text-center">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.length === 0 ? (
                    <tr><td colSpan={8}>
                      <div className="nm-empty">
                        <span className="nm-empty__icon"><i className="bi bi-calendar-check" /></span>
                        <p className="nm-empty__title">Sin resultados</p>
                        <p className="nm-empty__sub">No hay contratos que coincidan con los filtros.</p>
                      </div>
                    </td></tr>
                  ) : filtrados.map((r, i) => (
                    <tr key={i} style={{
                      background: r.diasRestantes < 0 ? '#fff5f5'
                        : r.diasRestantes <= 30 ? '#fffbeb' : undefined
                    }}>
                      <td><span className="nm-badge nm-badge--tienda">{r.tienda}</span></td>
                      <td className="text-center"><small className="text-muted">{r.reg ?? ''}</small></td>
                      <td><small style={{ color: '#6b7280' }}>{r.piso}</small></td>
                      <td>{r.nombre}</td>
                      <td className="text-nowrap" style={{ fontSize: '.84rem' }}>{fmtF(r.fechaInicio)}</td>
                      <td className="text-nowrap fw-semibold" style={{ fontSize: '.84rem' }}>{fmtF(r.fechaVencimiento)}</td>
                      <td className="text-center">{r.meses ?? ''}</td>
                      <td className="text-center">
                        <span className={`nm-badge nm-badge--${diasClass(r.diasRestantes)}`}>
                          {diasLabel(r.diasRestantes)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              )}
            </div>

            {/* Cards móvil <576px */}
            <div className="nm-mobile-list" hidden={vista === 'alquileres'}>
              {filtrados.length === 0 ? (
                <div className="nm-empty">
                  <span className="nm-empty__icon"><i className="bi bi-calendar-check" /></span>
                  <p className="nm-empty__title">Sin resultados</p>
                </div>
              ) : filtrados.map((r, i) => {
                const dc = diasClass(r.diasRestantes);
                const borderColor = dc === 'vencido' ? '#dc3545'
                  : dc === 'hoy' ? '#9d174d'
                  : dc === 'proximo' ? '#d97706'
                  : '#059669';
                return (
                  <div key={i} className="nm-mobile-card" style={{ borderLeft: `3px solid ${borderColor}` }}>
                    <div className="nm-mobile-card__header">
                      <span className="nm-mobile-card__title">{r.nombre}</span>
                      <span className={`nm-badge nm-badge--${dc}`}>{diasLabel(r.diasRestantes)}</span>
                    </div>
                    <div className="nm-mobile-card__row">
                      <span className="nm-mobile-card__key">Tienda</span>
                      <span className="nm-mobile-card__val">
                        <span className="nm-badge nm-badge--tienda">{r.tienda}</span>
                      </span>
                    </div>
                    {r.piso && (
                      <div className="nm-mobile-card__row">
                        <span className="nm-mobile-card__key">Piso</span>
                        <span className="nm-mobile-card__val">{r.piso}</span>
                      </div>
                    )}
                    <div className="nm-mobile-card__row">
                      <span className="nm-mobile-card__key">Vencimiento</span>
                      <span className="nm-mobile-card__val" style={{ fontWeight: 700 }}>
                        {fmtF(r.fechaVencimiento)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </>
  );
}
