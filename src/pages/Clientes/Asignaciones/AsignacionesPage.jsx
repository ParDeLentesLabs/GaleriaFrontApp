import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Breadcrumb from '../../../components/Breadcrumb';
import ModalAsignacion from './components/ModalAsignacion';
import ModalDescargaContrato from './components/ModalDescargaContrato';
import ModalGenerarDeudaContrato from './components/ModalGenerarDeudaContrato';
import ModalRenovarContrato from '../../../components/contratos/ModalRenovarContrato';
import ModalHistorialCliente from '../../../components/contratos/ModalHistorialCliente';
import { useAsignaciones } from './hooks/useAsignaciones';
import ModalAyuda from '../../../components/ModalAyuda';
import { AYUDA } from '../../../data/ayudaContent';
import { ButtonSpinner } from '../../../components/Spinner';
import useAuth from '../../../hooks/useAuth';
import { esAdministrador, esSoloConsulta, MOTIVO_SOLO_ADMINISTRACION, MOTIVO_SOLO_CONSULTA } from '../../../utils/roleUtils';
import ModalAnularContrato from '../../../components/contratos/ModalAnularContrato';

const SIT_OPTS = [
  { value: '',        label: 'Todas' },
  { value: 'ACTUAL',  label: 'Actuales' },
  // Contratos firmados que empiezan cuando termina el vigente de su tienda.
  { value: 'FUTURO',  label: 'A futuro' },
  { value: 'VENCIDO', label: 'Vencidas' },
  { value: 'LIBRE',   label: 'Libres' },
  // Fichas heredadas de FoxPro que no tienen situación: si no se listan, desaparecen del total.
  { value: 'SIN',     label: 'Sin situación' },
];

function sitBadge(sit) {
  const s = (sit ?? '').toUpperCase();
  if (s === 'ACTUAL')  return <span className="badge bg-success">ACTUAL</span>;
  if (s === 'FUTURO')  return <span className="badge bg-warning text-dark" title="Firmado: empieza cuando termina el contrato vigente de la tienda">A FUTURO</span>;
  if (s === 'VENCIDO') return <span className="badge bg-danger">VENCIDO</span>;
  if (s === 'LIBRE')   return <span className="badge bg-info text-dark">LIBRE</span>;
  return <span className="badge bg-secondary">{sit || '—'}</span>;
}

/** Lo que el modal «Ampliar o renovar» necesita de una fila de la lista. */
const contratoDeFila = (row) => ({
  id: row.id,
  tienda: row.puesto,
  reg: row.reg,
  nombre: row.nombre,
  situacion: row.situacion,
  fechaInicio: row.fechaInicio,
  fechaFin: row.fechaFin,
  meses: row.numeroMeses,
  pagoMensual: row.pagoMensual,
  moneda: row.moneda,
});

/** El contrato firmado (escaneado): se sube y se ve en «Documentos del contrato». */
function firmadoBadge(row, abrir) {
  if ((row.situacion ?? '').toUpperCase() === 'LIBRE') return <span className="text-muted small">—</span>;
  const n = row.contratoFirmados ?? 0;
  return n > 0 ? (
    <button type="button" className="btn btn-link p-0 border-0" onClick={abrir}
      title={`Tiene el contrato firmado (${n} archivo${n === 1 ? '' : 's'}): verlo`}>
      <span className="badge bg-success"><i className="bi bi-check2 me-1" />Firmado</span>
    </button>
  ) : (
    <button type="button" className="btn btn-link p-0 border-0" onClick={abrir} title="Todavía no se subió el contrato firmado: subirlo">
      <span className="badge text-bg-light border text-muted">Falta</span>
    </button>
  );
}

function fmtFecha(iso) {
  if (!iso) return '—';
  const [a, m, d] = String(iso).split('T')[0].split('-');
  return d ? `${d}/${m}/${a}` : iso;
}

function fmtNum(v, dec = 2) {
  if (v == null || v === '') return '—';
  return Number(v).toLocaleString('es-PE', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

export default function AsignacionesPage() {
  const h = useAsignaciones();
  const { user } = useAuth();
  // Consulta (Lector): ve, descarga e imprime los contratos; no los crea, edita, renueva ni borra.
  const soloConsulta = esSoloConsulta(user);
  // Anular un contrato lo hace la administración (la API también lo exige).
  const puedeAnular = esAdministrador(user);
  const motivo = soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined;
  const [showAyuda, setShowAyuda] = useState(false);
  const navigate = useNavigate();
  const [descargaTitulo, setDescargaTitulo] = useState(undefined);
  const [renovando, setRenovando] = useState(null);
  const [historialPadronId, setHistorialPadronId] = useState(null);
  const location = useLocation();

  const abrirDocumentos = (row) => {
    h.setDescargaPadronId(row.id);
    h.setDescargaNombre(row.nombre);
    setDescargaTitulo('Documentos del contrato');
    h.setShowDescarga(true);
  };

  const isTopLevel = location.pathname === '/contratos';
  const breadcrumb = isTopLevel
    ? [{ label: 'Contratos', path: '/contratos' }]
    : [{ label: 'Clientes', path: '/clientes' }, { label: 'Contratos', path: '/clientes/asignaciones' }];

  return (
    <div className="container-fluid px-3 pt-2">
      <Breadcrumb items={breadcrumb} />

      {/* ── Encabezado ── */}
      <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <h5 className="mb-0 fw-semibold">
          <i className="bi bi-file-earmark-text me-2 text-primary" />
          Contratos de Tienda
        </h5>
        <div className="d-flex gap-2 flex-wrap">
          <button className="btn btn-outline-info btn-sm" onClick={() => setShowAyuda(true)} title="Manual del módulo">
            <i className="bi bi-question-circle me-1" />Ayuda
          </button>
          {puedeAnular && (
            <button className="btn btn-outline-secondary btn-sm" onClick={() => navigate('/mantenimiento/plantilla-contrato')}
              title="El texto del contrato que se imprime (lo ven y lo cambian el administrador de la galería y el SuperAdmin)">
              <i className="bi bi-file-earmark-ruled me-1" />Plantilla del contrato
            </button>
          )}
          <button className="btn btn-outline-success btn-sm" onClick={h.exportarExcel} disabled={h.exportando || !h.total}
            title="Los contratos que se ven (todas las páginas, con los filtros), en Excel">
            {h.exportando ? <><ButtonSpinner />Armando…</> : <><i className="bi bi-file-earmark-excel me-1" />Excel</>}
          </button>
          <button className="btn btn-primary btn-sm" onClick={h.openNuevo} disabled={soloConsulta} title={motivo}>
            <i className="bi bi-plus-lg me-1" />Nuevo Contrato
          </button>
        </div>
      </div>

      {/* ── KPIs ── */}
      <div className="row g-2 mb-3">
        {[
          { label: 'Total',     val: h.kpi.total,    sub: 'todos los contratos', icon: 'bi-building', color: 'primary' },
          { label: 'Actuales',  val: h.kpi.actuales, sub: 'contratos vigentes',  icon: 'bi-check-circle', color: 'success' },
          ...(h.kpi.futuros > 0
            ? [{ label: 'A futuro', val: h.kpi.futuros, sub: 'empiezan al terminar el vigente', icon: 'bi-calendar-plus', color: 'warning' }]
            : []),
          { label: 'Vencidas',  val: h.kpi.vencidos, sub: 'contratos vencidos',  icon: 'bi-exclamation-circle', color: 'danger' },
          { label: 'Libres',    val: h.kpi.libres,   sub: 'tiendas sin contrato',icon: 'bi-door-open', color: 'info' },
          ...(h.kpi.sinSituacion > 0
            ? [{ label: 'Sin situación', val: h.kpi.sinSituacion, sub: 'fichas sin ACTUAL/VENCIDO', icon: 'bi-question-circle', color: 'secondary' }]
            : []),
        ].map(k => (
          <div className="col-6 col-md-3" key={k.label}>
            <div className={`card border-${k.color} shadow-sm h-100`}>
              <div className="card-body py-2 px-3 d-flex align-items-center gap-3">
                <i className={`bi ${k.icon} fs-4 text-${k.color}`} />
                <div>
                  <div className={`fw-bold fs-5 text-${k.color}`}>{k.val}</div>
                  <div className="text-muted small">{k.label}</div>
                  <div className="text-muted" style={{ fontSize: '0.7rem' }}>{k.sub}</div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Filtros ── */}
      <div className="card shadow-sm mb-3">
        <div className="card-body py-2 px-3">
          <div className="row g-2 align-items-end">
            <div className="col-md-4">
              <label htmlFor="asignaciones-buscar" className="form-label small mb-1">Buscar</label>
              <div className="input-group input-group-sm">
                <span className="input-group-text"><i className="bi bi-search" /></span>
                <input id="asignaciones-buscar"
                  type="text" className="form-control"
                  placeholder="Nombre, tienda, DNI, RUC..."
                  value={h.busqueda} onChange={h.handleBusquedaChange}
                />
              </div>
            </div>
            <div className="col-md-3">
              <label htmlFor="asignaciones-piso" className="form-label small mb-1">Piso</label>
              <select id="asignaciones-piso" className="form-select form-select-sm" value={h.filtroPiso} onChange={e => h.handleFiltroPiso(e.target.value)}>
                <option value="">Todos los pisos</option>
                {h.pisos.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label small mb-1">Situación</label>
              <div className="d-flex flex-wrap gap-1" role="group" aria-label="Situación">
                {SIT_OPTS.map(o => (
                  <button
                    key={o.value}
                    type="button"
                    className={`btn btn-sm ${h.filtroSit === o.value ? 'btn-primary' : 'btn-outline-secondary'}`}
                    aria-pressed={h.filtroSit === o.value}
                    onClick={() => h.handleFiltroSit(o.value)}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="col-md-2 text-end">
              <span className="text-muted small">
                {h.loading ? <><ButtonSpinner />Cargando...</> : `${h.total} registros`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tabla ── */}
      <div className="card shadow-sm">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover table-bordered table-sm mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: 90 }}>Tienda</th>
                  <th style={{ width: 110 }}>Piso</th>
                  <th>Nombre / Inquilino</th>
                  <th style={{ width: 80 }} className="text-end">Metraje</th>
                  <th style={{ width: 110 }} className="text-end">Pago Mensual</th>
                  <th style={{ width: 100 }}>F. Inicio</th>
                  <th style={{ width: 100 }}>F. Fin</th>
                  <th style={{ width: 90 }} className="text-center">Situación</th>
                  <th style={{ width: 80 }} className="text-center" title="El contrato firmado a mano y escaneado">Firmado</th>
                  <th style={{ width: 150 }} className="col-acciones text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {h.loading && h.items.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-4 text-muted">
                      <ButtonSpinner />Cargando...
                    </td>
                  </tr>
                ) : h.items.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-5 text-muted">
                      <i className="bi bi-inbox fs-3 d-block mb-2" />
                      No hay registros con los filtros aplicados.
                    </td>
                  </tr>
                ) : (
                  h.items.map(row => (
                    <tr key={row.id}>
                      <td className="fw-semibold text-primary">{row.puesto}</td>
                      <td className="text-muted small">{row.pisoTexto || '—'}</td>
                      <td>
                        <div className="fw-semibold small">{row.nombre}</div>
                        {row.inquilinoId && (
                          <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                            <i className="bi bi-person me-1" />Inquilino #{row.inquilinoId}
                          </div>
                        )}
                        {row.ruc && <div className="text-muted" style={{ fontSize: '0.72rem' }}>RUC: {row.ruc}</div>}
                        {row.dni && !row.ruc && <div className="text-muted" style={{ fontSize: '0.72rem' }}>DNI: {row.dni}</div>}
                      </td>
                      <td className="text-end small">{row.metraje ? `${fmtNum(row.metraje, 2)} m²` : '—'}</td>
                      <td className="text-end small">
                        {row.pagoMensual ? `${row.moneda === 'Dólares' ? 'US$' : 'S/'} ${fmtNum(row.pagoMensual)}` : '—'}
                      </td>
                      <td className="small">{fmtFecha(row.fechaInicio)}</td>
                      <td className="small">{fmtFecha(row.fechaFin)}</td>
                      <td className="text-center">{sitBadge(row.situacion)}</td>
                      <td className="text-center">{firmadoBadge(row, () => abrirDocumentos(row))}</td>
                      <td className="text-center">
                        <button
                          className="btn btn-sm btn-outline-secondary py-0 px-1 me-1"
                          title="Documentos del contrato: imprimirlo (Word / PDF) o subir el firmado"
                          onClick={() => abrirDocumentos(row)}
                        >
                          <i className="bi bi-file-earmark-arrow-down" />
                        </button>
                        <button
                          className="btn btn-sm btn-outline-primary py-0 px-1 me-1"
                          title={motivo || 'Editar contrato'}
                          disabled={soloConsulta}
                          onClick={() => h.openEdit(row)}
                        >
                          <i className="bi bi-pencil" />
                        </button>
                        {(row.situacion ?? '').toUpperCase() !== 'LIBRE' && (
                          <>
                            <button
                              className="btn btn-sm btn-outline-success py-0 px-1 me-1"
                              title={motivo || 'Ampliar o renovar: sumar meses con una adenda o registrar el contrato siguiente'}
                              disabled={soloConsulta}
                              onClick={() => setRenovando(contratoDeFila(row))}
                            >
                              <i className="bi bi-arrow-repeat" />
                            </button>
                            <button
                              className="btn btn-sm btn-outline-secondary py-0 px-1 me-1"
                              title="Historial del cliente: contratos, renovaciones, saldos y memorándums"
                              onClick={() => setHistorialPadronId(row.id)}
                            >
                              <i className="bi bi-clock-history" />
                            </button>
                          </>
                        )}
                        <button
                          className="btn btn-sm btn-outline-danger py-0 px-1"
                          title={motivo || (puedeAnular ? 'Anular contrato' : MOTIVO_SOLO_ADMINISTRACION)}
                          aria-label="Anular contrato"
                          disabled={soloConsulta || !puedeAnular}
                          onClick={() => h.openDel(row)}
                        >
                          <i className="bi bi-file-earmark-x" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Paginación */}
          {h.totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center px-3 py-2 border-top bg-light">
              <span className="small text-muted">Página {h.page} de {h.totalPages}</span>
              <nav>
                <ul className="pagination pagination-sm mb-0">
                  <li className={`page-item ${h.page === 1 ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => h.setPage(p => Math.max(1, p - 1))}>‹</button>
                  </li>
                  {Array.from({ length: Math.min(h.totalPages, 8) }, (_, i) => {
                    const num = h.totalPages <= 8 ? i + 1
                      : h.page <= 4 ? i + 1
                      : h.page >= h.totalPages - 3 ? h.totalPages - 7 + i
                      : h.page - 3 + i;
                    return (
                      <li key={num} className={`page-item ${h.page === num ? 'active' : ''}`}>
                        <button className="page-link" onClick={() => h.setPage(num)}>{num}</button>
                      </li>
                    );
                  })}
                  <li className={`page-item ${h.page === h.totalPages ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => h.setPage(p => Math.min(h.totalPages, p + 1))}>›</button>
                  </li>
                </ul>
              </nav>
            </div>
          )}
        </div>
      </div>

      {/* ── Modal editar/crear ── */}
      <ModalAsignacion
        show={h.showModal}
        onHide={() => h.setShowModal(false)}
        onSave={h.handleSave}
        form={h.form}
        onChange={h.handleFormChange}
        error={h.formErr}
        saving={h.saving}
        inquilinos={h.inquilinos}
        editRow={h.editRow}
        tiendaFilter={h.tiendaFilter}
        onTiendaFilterChange={e => h.setTiendaFilter(e.target.value)}
        filteredTiendas={h.filteredTiendas}
        onTiendaSelect={h.handleTiendaSelect}
        pisosOptions={h.pisosOptions}
        onPisoChange={h.handlePisoChange}
        onBuscarPadron={h.handleBuscarPadron}
        searchingPadron={h.searchingPadron}
        isInquilinoReadOnly={h.isInquilinoReadOnly}
        tiendaOcupada={h.tiendaOcupada}
        confirmaSiguiente={h.confirmaSiguiente}
        onConfirmaSiguiente={h.setConfirmaSiguiente}
        onAmpliar={h.editRow && !soloConsulta ? () => {
          // Sumar meses a mano no deja documento ni cuotas: se ofrece hacerlo con adenda o con un contrato nuevo.
          const fila = h.editRow;
          h.setShowModal(false);
          setRenovando(contratoDeFila(fila));
        } : undefined}
      />

      {/* ── Anular contrato: dice qué pasará, pide el motivo y lo registra ── */}
      <ModalAnularContrato
        show={h.showDel && Boolean(h.delTarget)}
        contrato={h.delTarget}
        onClose={() => h.setShowDel(false)}
        onAnulado={h.handleAnulado}
      />

      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['contratos'] ?? AYUDA['asignaciones']} />

      <ModalRenovarContrato
        show={renovando != null}
        contrato={renovando}
        onClose={() => setRenovando(null)}
        onRenovado={() => h.cargar()}
      />

      <ModalHistorialCliente
        show={historialPadronId != null}
        padronId={historialPadronId}
        onClose={() => setHistorialPadronId(null)}
      />

      {/* ── Deuda de alquiler del contrato recién creado ── */}
      {h.contratoNuevo && (
        <ModalGenerarDeudaContrato
          contrato={h.contratoNuevo}
          onTerminar={() => {
            h.setContratoNuevo(null);
            h.setShowDescarga(true);
          }}
        />
      )}

      {/* ── Modal descarga contrato (post-creación) ── */}
      {h.showDescarga && (
        <ModalDescargaContrato
          padronId={h.descargaPadronId}
          nombre={h.descargaNombre}
          titulo={descargaTitulo}
          onClose={() => { h.setShowDescarga(false); setDescargaTitulo(undefined); }}
          onCambio={() => h.cargar()}
        />
      )}
    </div>
  );
}
