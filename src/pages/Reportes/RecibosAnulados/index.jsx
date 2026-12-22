import React, { useState, useCallback, useMemo } from 'react';
import reportesService from '../../../api/services/reportesService';
import { exportXlsx } from '../../../utils/exportXlsx';
import '../../../styles/pages/NuevosModulos.css';
import { ButtonSpinner } from '../../../components/Spinner';
import { toLocalISODate, esDolares } from '../../../utils/formatters';
import { fechaCorta, fechaHora, horaCorta } from '../../../utils/anulaciones';
import BotonImprimirTabla from '../../../components/shared/BotonImprimirTabla';

/**
 * Recibos anulados en el periodo, por FECHA DE ANULACIÓN (como FoxPro anulados.scx): un recibo
 * del 30/08 anulado el 02/09 es una anulación de septiembre. Desde que se lleva el registro de la anulación, cada fila dice también
 * quién la hizo, a qué hora y por qué; los anulados de antes salen sin esos datos. Para cruzar lo anulado con lo cobrado
 * (porcentajes, por día, por cajero, y si se volvió a cobrar) está Reportes → Cobros y Anulaciones.
 */

const hoy = toLocalISODate();
const ahora = new Date();
const primerDiaMes = toLocalISODate(new Date(ahora.getFullYear(), ahora.getMonth(), 1));

const fmt  = (n) => (Number(n) || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const monto = (r) => (esDolares(r.moneda) ? Number(r.montoD) || 0 : Number(r.montoS) || 0);
const importe = (r) => `${esDolares(r.moneda) ? 'US$' : 'S/'} ${fmt(monto(r))}`;
const esEgreso = (r) => String(r.op).toUpperCase() === 'EC';
const tipo = (r) => (esEgreso(r) ? 'Egreso' : 'Cobro');
const sinTildes = (t) => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const TIPOS = [
  { id: '', texto: 'Cobros y egresos' },
  { id: 'cobro', texto: 'Solo cobros' },
  { id: 'egreso', texto: 'Solo egresos' },
];

export default function RecibosAnuladosView() {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [buscado, setBuscado] = useState(false);
  const [filters, setFilters] = useState({ fechaDesde: primerDiaMes, fechaHasta: hoy });
  const [tipoFiltro, setTipoFiltro] = useState('');
  const [texto, setTexto] = useState('');

  const buscar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportesService.recibosAnulados(filters);
      setItems(Array.isArray(data) ? data : []);
      setBuscado(true);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Los filtros de tipo y de texto trabajan sobre lo ya traído: no vuelven a llamar a la API.
  const visibles = useMemo(() => {
    const buscada = sinTildes(texto).trim();
    return items.filter((r) => {
      if (tipoFiltro === 'cobro' && esEgreso(r)) return false;
      if (tipoFiltro === 'egreso' && !esEgreso(r)) return false;
      if (!buscada) return true;
      return [r.recibo, r.tienda, r.afiliado, r.concepto, r.motivo, r.anuladoPor, r.usuario, r.periodo]
        .some((campo) => sinTildes(campo).includes(buscada));
    });
  }, [items, tipoFiltro, texto]);

  // P-09: cuadro mes a mes (por fecha de anulación) de lo que se ve.
  const porMes = useMemo(() => {
    const mapa = new Map();
    visibles.forEach((r) => {
      const clave = String(r.fechaAnulacion ?? '').slice(0, 7);
      if (!clave) return;
      const m = mapa.get(clave) || { clave, cobros: 0, egresos: 0, soles: 0, dolares: 0 };
      if (esEgreso(r)) m.egresos += 1; else m.cobros += 1;
      if (esDolares(r.moneda)) m.dolares += monto(r); else m.soles += monto(r);
      mapa.set(clave, m);
    });
    return [...mapa.values()].sort((a, b) => a.clave.localeCompare(b.clave));
  }, [visibles]);

  // Antes solo se sumaban soles: un recibo en dólares salía como «S/ 0.00».
  const totales = useMemo(() => ({
    soles:   visibles.filter((r) => !esDolares(r.moneda)).reduce((s, r) => s + monto(r), 0),
    dolares: visibles.filter((r) => esDolares(r.moneda)).reduce((s, r) => s + monto(r), 0),
    cobros:  visibles.filter((r) => !esEgreso(r)).length,
    egresos: visibles.filter(esEgreso).length,
    conMotivo: visibles.filter((r) => r.motivo).length,
  }), [visibles]);

  const handleExport = useCallback(() => {
    if (!visibles.length) return;
    exportXlsx([
      { label: 'Anulado el', value: (r) => fechaCorta(r.fechaAnulacion) },
      { label: 'Hora',       value: (r) => horaCorta(r.fechaHoraAnulacion) },
      { label: 'Anulado por', value: (r) => r.anuladoPor ?? '' },
      { label: 'Recibo',     value: (r) => r.recibo },
      { label: 'Fecha del recibo', value: (r) => fechaCorta(r.fecha) },
      { label: 'Tipo',       value: (r) => tipo(r) },
      { label: 'Tienda',     value: (r) => r.tienda },
      { label: 'Reg',        value: (r) => r.reg ?? '' },
      { label: 'Nombre',     value: (r) => r.afiliado },
      { label: 'Concepto',   value: (r) => r.concepto },
      { label: 'Meses que pagaba', value: (r) => r.periodo ?? '' },
      { label: 'Caja',       value: (r) => r.grupo },
      { label: 'Moneda',     value: (r) => (esDolares(r.moneda) ? 'US$' : 'S/') },
      { label: 'Monto',      value: (r) => monto(r) },
      { label: 'Cuotas reabiertas', value: (r) => r.cuotasReabiertas ?? '' },
      { label: 'Pagos anulados', value: (r) => r.pagosAnulados ?? '' },
      { label: 'Motivo',     value: (r) => r.motivo ?? '' },
      { label: 'Cobró / registró', value: (r) => r.usuario },
    ], visibles, `RECIBOS_ANULADOS_${filters.fechaDesde}_${filters.fechaHasta}.xlsx`, {
      title: `Recibos anulados del ${fechaCorta(filters.fechaDesde)} al ${fechaCorta(filters.fechaHasta)} (por fecha de anulación)`,
      textColumns: [3, 6, 10],
      integerColumns: [14, 15],
    });
  }, [visibles, filters]);

  return (
    <>
      {/* Filtros */}
      <div className="nm-filters mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-6 col-md-4 col-lg-3">
            <label className="form-label form-label-sm fw-semibold mb-1" htmlFor="ra-desde">Anulados desde</label>
            <input id="ra-desde" type="date" className="form-control form-control-sm"
              value={filters.fechaDesde}
              onChange={(e) => setFilters((f) => ({ ...f, fechaDesde: e.target.value }))} />
          </div>
          <div className="col-6 col-md-4 col-lg-3">
            <label className="form-label form-label-sm fw-semibold mb-1" htmlFor="ra-hasta">Hasta</label>
            <input id="ra-hasta" type="date" className="form-control form-control-sm"
              value={filters.fechaHasta}
              onChange={(e) => setFilters((f) => ({ ...f, fechaHasta: e.target.value }))} />
          </div>
          <div className="col-6 col-md-2 col-lg-2">
            <button type="button" className="btn btn-outline-secondary btn-sm w-100"
              title="Del 1 de enero a hoy: con el cuadro mes a mes"
              onClick={() => setFilters({ fechaDesde: `${new Date().getFullYear()}-01-01`, fechaHasta: hoy })}>
              Este año
            </button>
          </div>
          <div className="col-6 col-md-4 col-lg-3">
            <button className="btn btn-primary btn-sm w-100" onClick={buscar} disabled={loading}>
              {loading ? <><ButtonSpinner />Buscando...</> : <><i className="bi bi-search me-1" />Buscar anulados</>}
            </button>
          </div>
        </div>
        {buscado && items.length > 0 && (
          <div className="row g-2 align-items-end mt-1">
            <div className="col-12 col-md-4 col-lg-3">
              <label className="form-label form-label-sm fw-semibold mb-1" htmlFor="ra-tipo">Mostrar</label>
              <select id="ra-tipo" className="form-select form-select-sm" value={tipoFiltro} onChange={(e) => setTipoFiltro(e.target.value)}>
                {TIPOS.map((t) => <option key={t.id} value={t.id}>{t.texto}</option>)}
              </select>
            </div>
            <div className="col-12 col-md-8 col-lg-6">
              <label className="form-label form-label-sm fw-semibold mb-1" htmlFor="ra-texto">Buscar en lo traído</label>
              <input id="ra-texto" type="search" className="form-control form-control-sm"
                placeholder="Recibo, tienda, nombre, motivo, quién anuló…"
                value={texto} onChange={(e) => setTexto(e.target.value)} />
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="nm-alert-bar nm-alert-bar--danger mb-3" role="alert">
          <span className="nm-alert-bar__icon"><i className="bi bi-exclamation-circle-fill" /></span>
          <div><p className="nm-alert-bar__title mb-0">{error}</p></div>
        </div>
      )}

      {/* KPI */}
      {buscado && !loading && (
        <div className="nm-stats" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <div className="nm-stat nm-stat--danger">
            <div className="nm-stat-value">{visibles.length}</div>
            <div className="nm-stat-label">
              Recibos anulados
              {visibles.length > 0 && ` · ${totales.cobros} cobro(s), ${totales.egresos} egreso(s)`}
            </div>
          </div>
          <div className="nm-stat">
            <div className="nm-stat-value" style={{ fontSize: '1.05rem', color: '#dc3545' }}>S/ {fmt(totales.soles)}</div>
            <div className="nm-stat-label">Anulado en soles</div>
          </div>
          <div className="nm-stat">
            <div className="nm-stat-value" style={{ fontSize: '1.05rem', color: '#dc3545' }}>US$ {fmt(totales.dolares)}</div>
            <div className="nm-stat-label">Anulado en dólares</div>
          </div>
        </div>
      )}

      {/* P-09: cuadro mes a mes, cuando lo traído abarca más de un mes */}
      {buscado && porMes.length > 1 && (
        <div className="nm-table-card mb-3">
          <div className="nm-table-header">
            <h6 className="nm-table-title"><i className="bi bi-calendar-month me-2 text-primary" />Anulaciones por mes</h6>
          </div>
          <div className="nm-table-scroll">
            <table className="nm-table" style={{ fontVariantNumeric: 'tabular-nums' }}>
              <thead>
                <tr>
                  <th>Mes</th><th className="text-end">Cobros anulados</th><th className="text-end">Egresos anulados</th>
                  <th className="text-end">S/</th><th className="text-end">US$</th>
                </tr>
              </thead>
              <tbody>
                {porMes.map((m) => (
                  <tr key={m.clave}>
                    <td>{['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'][Number(m.clave.slice(5, 7)) - 1]} {m.clave.slice(0, 4)}</td>
                    <td className="text-end">{m.cobros}</td>
                    <td className="text-end">{m.egresos}</td>
                    <td className="text-end">{fmt(m.soles)}</td>
                    <td className="text-end">{m.dolares ? fmt(m.dolares) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tabla */}
      <div className="nm-table-card">
        <div className="nm-table-header">
          <h6 className="nm-table-title">
            <i className="bi bi-x-circle me-2" style={{ color: '#dc3545' }} />Recibos Anulados
          </h6>
          <div className="d-flex align-items-center gap-2">
            {buscado && (
              <span className="nm-table-count">
                {visibles.length === items.length ? `${items.length} registro(s)` : `${visibles.length} de ${items.length} registro(s)`}
              </span>
            )}
            {buscado && visibles.length > 0 && (
              <button className="btn btn-outline-success btn-sm" onClick={handleExport}>
                <i className="bi bi-file-earmark-excel me-1" />Excel
              </button>
            )}
            {buscado && visibles.length > 0 && (
              <BotonImprimirTabla
                titulo="Recibos Anulados"
                subtitulo={`Del ${fechaCorta(filters.fechaDesde)} al ${fechaCorta(filters.fechaHasta)} (por fecha de anulación)`}
                horizontal
                filas={visibles}
                columnas={[
                  { label: 'Anulado el', value: (r) => `${fechaCorta(r.fechaAnulacion)} ${horaCorta(r.fechaHoraAnulacion) || ''}`.trim() },
                  { label: 'Anulado por', value: (r) => r.anuladoPor ?? '' },
                  { label: 'Recibo', value: (r) => r.recibo },
                  { label: 'Fecha del recibo', value: (r) => fechaCorta(r.fecha) },
                  { label: 'Tipo', value: (r) => tipo(r) },
                  { label: 'Tienda', value: (r) => r.tienda },
                  { label: 'Nombre', value: (r) => r.afiliado },
                  { label: 'Concepto', value: (r) => r.concepto },
                  { label: 'Moneda', value: (r) => (esDolares(r.moneda) ? 'US$' : 'S/') },
                  { label: 'Monto', value: (r) => monto(r) },
                  { label: 'Motivo', value: (r) => r.motivo ?? '' },
                ]}
              />
            )}
          </div>
        </div>

        <div className="nm-table-scroll">
          <table className="nm-table" style={{ fontVariantNumeric: 'tabular-nums' }}>
            <thead>
              <tr>
                <th>Anulado el</th>
                <th>Anuló</th>
                <th>Recibo</th>
                <th>Fecha del recibo</th>
                <th>Tipo</th>
                <th>Tienda</th>
                <th>Reg</th>
                <th>Nombre</th>
                <th>Concepto</th>
                <th>Meses que pagaba</th>
                <th>Caja</th>
                <th className="text-end">Monto</th>
                <th>Por qué</th>
                <th>Cobró</th>
              </tr>
            </thead>
            <tbody>
              {!buscado ? (
                <tr><td colSpan={14}>
                  <div className="nm-empty">
                    <span className="nm-empty__icon"><i className="bi bi-funnel" /></span>
                    <p className="nm-empty__title">Elige el periodo y presiona Buscar</p>
                  </div>
                </td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={14}>
                  <div className="nm-empty">
                    <span className="nm-empty__icon"><i className="bi bi-check-circle" style={{ color: '#059669' }} /></span>
                    <p className="nm-empty__title">Sin recibos anulados</p>
                    <p className="nm-empty__sub">No se anuló ningún recibo en el período.</p>
                  </div>
                </td></tr>
              ) : visibles.length === 0 ? (
                <tr><td colSpan={14}>
                  <div className="nm-empty">
                    <span className="nm-empty__icon"><i className="bi bi-search" /></span>
                    <p className="nm-empty__title">Ningún recibo coincide con lo que buscas</p>
                  </div>
                </td></tr>
              ) : visibles.map((r, i) => (
                <tr key={`${r.recibo}-${i}`} style={{ background: '#fff5f5' }}>
                  <td className="text-nowrap">
                    <div className="fw-semibold">{fechaCorta(r.fechaAnulacion) || '—'}</div>
                    {horaCorta(r.fechaHoraAnulacion) && <div className="text-muted" style={{ fontSize: '.74rem' }}>{horaCorta(r.fechaHoraAnulacion)}</div>}
                  </td>
                  <td className="text-nowrap"><small>{r.anuladoPor || <span className="text-muted">sin registro</span>}</small></td>
                  <td>
                    <code style={{ color: '#dc3545', textDecoration: 'line-through', fontSize: '.78rem', whiteSpace: 'nowrap' }}>{r.recibo}</code>
                  </td>
                  <td className="text-nowrap" style={{ fontSize: '.82rem' }}>{fechaCorta(r.fecha)}</td>
                  <td><small>{tipo(r)}</small></td>
                  <td>{r.tienda && <span className="nm-badge nm-badge--tienda">{r.tienda}</span>}</td>
                  <td><small>{r.reg ?? ''}</small></td>
                  {/* Con 14 columnas el nombre se partía en tres renglones («ADAUTO / ELESCANO / DAVID»). */}
                  <td style={{ minWidth: 190 }}><small>{r.afiliado}</small></td>
                  <td><small style={{ color: '#6b7280' }}>{r.concepto}</small></td>
                  <td style={{ fontSize: '.78rem', minWidth: 140 }}>
                    {r.periodo || <span className="text-muted">—</span>}
                    {r.cuotasReabiertas > 0 && (
                      <div className="text-muted" style={{ fontSize: '.72rem' }}>{r.cuotasReabiertas} cuota(s) reabiertas</div>
                    )}
                  </td>
                  <td><small>{r.grupo}</small></td>
                  <td className="text-end fw-semibold text-nowrap" style={{ color: '#dc3545' }}>{importe(r)}</td>
                  <td style={{ fontSize: '.8rem', minWidth: 150 }}>
                    {r.motivo || <span className="text-muted">{r.anuladoPor ? 'Sin motivo' : 'Sin registro'}</span>}
                  </td>
                  <td><small style={{ color: '#9ca3af' }}>{r.usuario}</small></td>
                </tr>
              ))}
            </tbody>
            {buscado && visibles.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={11} className="text-end">TOTAL ANULADO:</td>
                  <td className="text-end text-nowrap" style={{ color: '#dc3545' }}>
                    S/ {fmt(totales.soles)}{totales.dolares > 0 && <div>US$ {fmt(totales.dolares)}</div>}
                  </td>
                  <td colSpan={2} className="text-muted small">{totales.conMotivo} de {visibles.length} con motivo</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Vista cards móvil */}
        <div className="nm-mobile-list">
          {!buscado ? (
            <div className="nm-empty">
              <span className="nm-empty__icon"><i className="bi bi-funnel" /></span>
              <p className="nm-empty__title">Elige el periodo y presiona Buscar</p>
            </div>
          ) : items.length === 0 ? (
            <div className="nm-empty">
              <span className="nm-empty__icon"><i className="bi bi-check-circle" style={{ color: '#059669' }} /></span>
              <p className="nm-empty__title">Sin anulaciones en el período</p>
            </div>
          ) : visibles.length === 0 ? (
            <div className="nm-empty">
              <span className="nm-empty__icon"><i className="bi bi-search" /></span>
              <p className="nm-empty__title">Ningún recibo coincide con lo que buscas</p>
            </div>
          ) : visibles.map((r, i) => (
            <div key={`${r.recibo}-${i}`} className="nm-mobile-card" style={{ borderLeft: '3px solid #dc3545' }}>
              <div className="nm-mobile-card__header">
                <span className="nm-mobile-card__title">
                  <code style={{ color: '#dc3545', textDecoration: 'line-through' }}>{r.recibo}</code>
                </span>
                <span className="nm-badge nm-badge--anulado">{tipo(r)}</span>
              </div>
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Anulado el</span>
                <span className="nm-mobile-card__val">{fechaHora(r.fechaHoraAnulacion) || fechaCorta(r.fechaAnulacion) || '—'}</span>
              </div>
              {r.anuladoPor && (
                <div className="nm-mobile-card__row">
                  <span className="nm-mobile-card__key">Anuló</span>
                  <span className="nm-mobile-card__val">{r.anuladoPor}</span>
                </div>
              )}
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Nombre</span>
                <span className="nm-mobile-card__val">{r.afiliado || '—'}</span>
              </div>
              {r.periodo && (
                <div className="nm-mobile-card__row">
                  <span className="nm-mobile-card__key">Meses</span>
                  <span className="nm-mobile-card__val">{r.periodo}</span>
                </div>
              )}
              <div className="nm-mobile-card__row">
                <span className="nm-mobile-card__key">Monto</span>
                <span className="nm-mobile-card__val" style={{ color: '#dc3545', fontWeight: 700 }}>{importe(r)}</span>
              </div>
              {r.motivo && (
                <div className="nm-mobile-card__row">
                  <span className="nm-mobile-card__key">Por qué</span>
                  <span className="nm-mobile-card__val">{r.motivo}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
