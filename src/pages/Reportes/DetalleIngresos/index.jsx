import React, { useState, useContext, useCallback, useMemo } from 'react';
import { AuthContext } from '../../../context/AuthContext';
import { cobranzasService } from '../../../api/services';
import { resolveEffectiveRole } from '../../../utils/roleUtils';
import { exportXlsx } from '../../../utils/exportXlsx';
import { ButtonSpinner } from '../../../components/Spinner';
import { toLocalISODate } from '../../../utils/formatters';
import BotonImprimirTabla from '../../../components/shared/BotonImprimirTabla';

/* ── helpers ────────────────────────────────────────────────────────────────── */
const todayISO = () => toLocalISODate();

const daysAgoISO = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return toLocalISODate(d);
};

const fmtDate = (val) => {
  if (!val) return '';
  return new Date(val).toLocaleDateString('es-PE', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
};

const fmtMoney = (val) =>
  val != null ? Number(val).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '';

/** znivel="1" → SuperAdmin o AdminGaleria */
const isNivel1 = (role) =>
  role === 'SuperAdmin' || role === 'AdminGaleria';


/* ══════════════════════════════════════════════════════════════════════════════
   COMPONENTE PRINCIPAL
   ══════════════════════════════════════════════════════════════════════════════ */
export default function DetalleIngresos({ onBack }) {
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const role = resolveEffectiveRole(user);
  const nivel1 = isNivel1(role);

  /* ── estado del formulario ────────────────────────────────────────── */
  const [habilitarFechas, setHabilitarFechas] = useState(false);
  const [fechaDesde, setFechaDesde]           = useState(daysAgoISO(365));
  const [fechaHasta, setFechaHasta]           = useState(todayISO());
  const [tipoMov, setTipoMov]                 = useState(1); // 1=Ambos 2=Alquiler 3=Mant.
  const [check1, setCheck1]                   = useState(false); // ordenado por fecha
  const [check2, setCheck2]                   = useState(false); // mostrar nº registro
  const [check3, setCheck3]                   = useState(false); // mostrar usuario
  const [check4, setCheck4]                   = useState(false); // últimos 15 días
  const [check5, setCheck5]                   = useState(false); // mi usuario sin X
  const [check6, setCheck6]                   = useState(false); // todos sin X

  /* ── estado de resultados ─────────────────────────────────────────── */
  const [rows, setRows]               = useState([]);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [dateError, setDateError]     = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  /* ── tabla: filtro + paginación ───────────────────────────────────── */
  const [tableFilter, setTableFilter] = useState('');
  const [pageSize, setPageSize]       = useState(25);
  const [currentPage, setCurrentPage] = useState(1);

  /* ── fechas habilitadas ───────────────────────────────────────────── */
  const datesEnabled = nivel1 || habilitarFechas;

  /* ── validar rango (nivel != 1: max 30 días atrás) ───────────────── */
  const validateDate = (val, field) => {
    if (nivel1) return true;
    const d   = new Date(val);
    const now = new Date();
    const min = new Date(now);
    min.setDate(min.getDate() - 30);
    if (d < min || d > now) {
      setDateError(`Fecha ${field} fuera de rango (máx. 30 días atrás).`);
      return false;
    }
    setDateError('');
    return true;
  };

  const handleFechaDesde = (val) => {
    setFechaDesde(val);
    validateDate(val, '"Desde"');
  };

  const handleFechaHasta = (val) => {
    setFechaHasta(val);
    validateDate(val, '"Hasta"');
  };

  /* ── lógica de consulta (botón Aceptar) ──────────────────────────── */
  const handleAceptar = useCallback(async () => {
    setError('');
    setHasSearched(true);

    // Calcular fechas efectivas
    let desde = fechaDesde;
    let hasta = fechaHasta;
    if (!nivel1 && check4) {
      const d = new Date();
      d.setDate(d.getDate() - 15);
      desde = toLocalISODate(d);
      hasta = todayISO();
    }

    // Validar
    if (datesEnabled && !nivel1) {
      if (!validateDate(desde, '"Desde"')) return;
      if (!validateDate(hasta, '"Hasta"')) return;
    }

    const grupo =
      tipoMov === 2 ? 'ALQUILER' : tipoMov === 3 ? 'MANTENIMIENTO' : undefined;

    setLoading(true);
    try {
      const params = { fechaDesde: desde, fechaHasta: hasta };
      if (grupo) params.grupo = grupo;
      // «Sin X» (FoxPro hora_con vacío) = recibos que el supervisor aún no revisó en Control
      // de Cobranza. Antes se filtraba Estado = false, que son los ANULADOS.
      if (check5 || check6) params.control = 'sinmarcar';

      let data = (await cobranzasService.getHistorial(params)) || [];

      // «Mi usuario sin X»: solo los recibos que registró quien consulta.
      if (!nivel1 && check5) {
        const mios = [user?.nombreUsuario, user?.username, user?.email]
          .filter(Boolean).map((u) => String(u).trim().toLowerCase());
        data = data.filter((r) => mios.includes(String(r.usuario ?? '').trim().toLowerCase()));
      }

      // Ordenamiento. A igual fecha manda el orden en que se registraron (MovimientoId): la API los
      // trae del último al primero y, sin este desempate, en un mismo día salían CO-00022, CO-00021, CO-00020…
      const porRegistro = (a, b) => (a.movimientoId ?? 0) - (b.movimientoId ?? 0);
      if (check1) {
        // Ordenado por Fecha
        data = [...data].sort((a, b) => (new Date(a.fecha) - new Date(b.fecha)) || porRegistro(a, b));
      } else {
        // Por Código, Fecha, Grupo (default FoxPro)
        data = [...data].sort((a, b) => {
          const c = (a.tienda || '').localeCompare(b.tienda || '');
          if (c !== 0) return c;
          const d = new Date(a.fecha) - new Date(b.fecha);
          if (d !== 0) return d;
          return (a.grupo || '').localeCompare(b.grupo || '') || porRegistro(a, b);
        });
      }

      setRows(data);
    } catch (err) {
      setError(err?.response?.data?.message ?? err?.message ?? 'Error al obtener los datos.');
    } finally {
      setLoading(false);
    }
  }, [
    fechaDesde, fechaHasta, nivel1, check1, check2, check3,
    check4, check5, check6, tipoMov, datesEnabled, user,
  ]);

  /* ── columnas dinámicas ───────────────────────────────────────────── */
  const columns = useMemo(() => {
    const cols = [
      { key: 'tienda',    label: 'Puesto',       value: (r) => r.tienda },
      { key: 'fecha',     label: 'Fecha',         value: (r) => fmtDate(r.fecha) },
      { key: 'recibo',    label: 'Recibo',        value: (r) => r.recibo },
    ];
    if (check2) {
      // Nº de registro del contrato (FoxPro «reg»), no el id interno del movimiento.
      cols.push({ key: 'reg', label: 'Nº Reg', value: (r) => r.reg ?? '' });
    }
    cols.push(
      { key: 'inquilino', label: 'Socio / Inquilino', value: (r) => r.inquilino },
      { key: 'concepto',  label: 'Concepto',           value: (r) => r.concepto },
    );
    if (check3) {
      cols.push({ key: 'usuario', label: 'Usuario', value: (r) => r.usuario });
      // DI-4: la X del Control de Cobranza junto al usuario (FoxPro d_ingreso: FECHA_MAR cuando está revisado).
      cols.push({ key: 'control', label: 'Control', value: (r) => (r.fechaCon ? `X ${fmtDate(r.fechaCon)}` : '') });
    }
    cols.push(
      { key: 'grupo',   label: 'Grupo',  value: (r) => r.grupo },
      { key: 'piso',    label: 'Piso',   value: (r) => r.piso },
      { key: 'moneda',  label: 'Moneda', value: (r) => r.moneda },
      { key: 'monto',   label: 'Monto',  value: (r) => fmtMoney(r.monto) },
      // Recibo en dólares que el inquilino pagó en soles (FoxPro: T.C. y soles dolarizados).
      { key: 'tc',      label: 'T.C.',        value: (r) => (Number(r.soles) > 0 && r.tipoCambio ? Number(r.tipoCambio).toFixed(3) : '') },
      { key: 'soles',   label: 'Pagó en S/',  value: (r) => (Number(r.soles) > 0 ? fmtMoney(r.soles) : '') },
    );
    // DI-4: la marca Neg (cobro aceptado sin saldo, adelanto), solo si algún recibo la tiene.
    if (rows.some((r) => String(r.neg ?? '').trim())) {
      cols.push({ key: 'neg', label: 'Neg', value: (r) => String(r.neg ?? '').trim() });
    }
    return cols;
  }, [check2, check3, rows]);

  /* ── filtrado en tabla + paginación ──────────────────────────────── */
  const filteredRows = useMemo(() => {
    if (!tableFilter.trim()) return rows;
    const q = tableFilter.trim().toLowerCase();
    return rows.filter((r) =>
      [r.tienda, r.inquilino, r.concepto, r.grupo, r.piso, r.usuario, r.recibo]
        .some((v) => v && String(v).toLowerCase().includes(q))
    );
  }, [rows, tableFilter]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredRows.length / pageSize)),
    [filteredRows.length, pageSize]
  );

  const pagedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, currentPage, pageSize]);

  /* ── totales (sobre filas filtradas) ─────────────────────────────── */
  // Como el resumen de FoxPro: los dólares que se pagaron en soles no entran como dólares
  // en efectivo sino como «soles dolarizados». Los importes de caja de cada recibo vienen de la
  // API con la regla única de ingresos (la de Movimiento de Caja): aquí solo se suman.
  const sumar = (campo, filtro = () => true) =>
    filteredRows.filter(filtro).reduce((acc, r) => acc + (Number(r[campo]) || 0), 0);
  const pagadoEnSoles    = (r) => Number(r.dolaresEnSoles) > 0;
  const solesEfectivo    = sumar('ingresoSoles');
  const dolaresEfectivo  = sumar('ingresoDolares');
  const solesDolarizados = sumar('ingresoSoles', pagadoEnSoles);
  const totSoles         = solesEfectivo - solesDolarizados;
  const totDolares       = dolaresEfectivo + sumar('dolaresEnSoles');

  /* reset página al cambiar filtro o datos ─────────────────────────── */
  /* DI-5: subtotales por tienda o por cajero (FoxPro d_ingreso / d_ingreso_x) */
  const [subtotalPor, setSubtotalPor] = useState('');
  const subtotales = useMemo(() => {
    if (!subtotalPor) return [];
    const mapa = new Map();
    filteredRows.forEach((r) => {
      const k = String((subtotalPor === 'tienda' ? r.tienda : r.usuario) ?? '').trim() || '(sin dato)';
      const s = mapa.get(k) || { clave: k, recibos: 0, soles: 0, dolares: 0 };
      s.recibos += 1;
      s.soles += Number(r.ingresoSoles) || 0;
      s.dolares += Number(r.ingresoDolares) || 0;
      mapa.set(k, s);
    });
    return [...mapa.values()].sort((a, b) => a.clave.localeCompare(b.clave, 'es', { numeric: true }));
  }, [filteredRows, subtotalPor]);

  const handleTableFilter = (val) => { setTableFilter(val); setCurrentPage(1); };
  const handlePageSize    = (val) => { setPageSize(Number(val)); setCurrentPage(1); };

  /* ── imprimir (P-08): las mismas columnas y filas que el Excel ─────── */
  const lineasImpresion = [
    `${filteredRows.length} recibo(s)${tableFilter ? ` · filtro: ${tableFilter}` : ''}`,
    `Total S/ ${totSoles.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      + ` · US$ ${totDolares.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      + (solesDolarizados > 0 ? ` · soles dolarizados S/ ${solesDolarizados.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : ''),
  ];

  /* ── exportar Excel (CSV) — exporta filas filtradas ──────────────── */
  const handleExcel = () => {
    if (!filteredRows.length) return;
    // Puesto, recibo y registro van como texto: en Excel «003» no es el número 3.
    const textColumns = columns.map((c, i) => (['tienda', 'recibo', 'reg'].includes(c.key) ? i : -1)).filter((i) => i >= 0);
    exportXlsx(columns, filteredRows, 'DETALLE_INGRESO_SISTEMA.xlsx', { textColumns });
  };

  /* ── render ───────────────────────────────────────────────────────── */
  return (
    <div>
      {/* Panel de filtros — estilo FoxPro */}
      <div className="d-flex justify-content-center mb-3">
      <div
        className="card shadow-sm"
        style={{ width: '100%', maxWidth: 480, fontFamily: 'inherit' }}
      >
        <div
          className="card-header py-2 px-3 d-flex align-items-center"
          style={{ background: '#004d7a', color: '#fff', fontWeight: 600 }}
        >
          <i className="bi bi-funnel me-2" />
          Detalle de Ingresos
        </div>

        <div className="card-body px-3 py-3">

          {/* ── Habilitar Fechas ── */}
          <div className="form-check mb-2">
            <input
              type="checkbox"
              className="form-check-input"
              id="chkHabilitar"
              checked={nivel1 ? true : habilitarFechas}
              disabled={nivel1}
              onChange={(e) => setHabilitarFechas(e.target.checked)}
            />
            <label
              className="form-check-label fw-semibold"
              htmlFor="chkHabilitar"
              style={{ color: '#c00', cursor: nivel1 ? 'default' : 'pointer' }}
            >
              Habilitar Fechas
            </label>
          </div>

          {/* ── Rango de fechas ── */}
          <div
            className="rounded p-2 mb-3 d-flex flex-wrap align-items-center gap-2"
            style={{ background: '#e8e8e8', border: '1px solid #bbb' }}
          >
            <label className="mb-0 small fw-semibold" style={{ width: 24 }} htmlFor="detalle-ingresos-desde">De:</label>
            <input
              type="date"
              id="detalle-ingresos-desde"
              className="form-control form-control-sm"
              style={{ width: 145 }}
              value={fechaDesde}
              disabled={!datesEnabled}
              onChange={(e) => handleFechaDesde(e.target.value)}
            />
            <label className="mb-0 small fw-semibold" style={{ width: 18 }} htmlFor="detalle-ingresos-hasta">A:</label>
            <input
              type="date"
              id="detalle-ingresos-hasta"
              className="form-control form-control-sm"
              style={{ width: 145 }}
              value={fechaHasta}
              disabled={!datesEnabled}
              onChange={(e) => handleFechaHasta(e.target.value)}
            />
          </div>
          {dateError && (
            <div className="alert alert-warning py-1 px-2 small mb-2">{dateError}</div>
          )}

          {/* ── RadioGroup Tipo Movimiento ── */}
          <div className="d-flex flex-wrap gap-3 mb-3">
            {[
              { val: 1, label: 'Ambos' },
              { val: 2, label: 'Alquileres' },
              { val: 3, label: 'Mantenimiento' },
            ].map((opt) => (
              <div className="form-check" key={opt.val}>
                <input
                  type="radio"
                  className="form-check-input"
                  id={`tipoMov${opt.val}`}
                  name="tipoMov"
                  checked={tipoMov === opt.val}
                  onChange={() => setTipoMov(opt.val)}
                />
                <label
                  className="form-check-label"
                  htmlFor={`tipoMov${opt.val}`}
                  style={{ cursor: 'pointer' }}
                >
                  {opt.label}
                </label>
              </div>
            ))}
          </div>

          {/* ── Checks estándar ── */}
          {[
            { id: 'chk1', state: check1, setter: setCheck1, label: 'Ordenado por Fecha' },
            { id: 'chk2', state: check2, setter: setCheck2, label: 'Mostrar Nº de Registro' },
            { id: 'chk3', state: check3, setter: setCheck3, label: 'Mostrar Usuario' },
          ].map(({ id, state, setter, label }) => (
            <div className="form-check mb-1" key={id}>
              <input
                type="checkbox"
                className="form-check-input"
                id={id}
                checked={state}
                onChange={(e) => setter(e.target.checked)}
              />
              <label
                className="form-check-label fw-semibold"
                htmlFor={id}
                style={{ color: '#00008b', cursor: 'pointer' }}
              >
                {label}
              </label>
            </div>
          ))}

          <hr className="my-2" />

          {/* ── Checks de nivel (visibles solo si nivel != 1) ── */}
          {!nivel1 && (
            <>
              <div className="form-check mb-1">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="chk4"
                  checked={check4}
                  onChange={(e) => setCheck4(e.target.checked)}
                />
                <label className="form-check-label small" htmlFor="chk4" style={{ cursor: 'pointer' }}>
                  MOVIMIENTO DE LOS ÚLTIMOS 15 DÍAS
                </label>
              </div>
              <div className="form-check mb-1">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="chk5"
                  checked={check5}
                  onChange={(e) => setCheck5(e.target.checked)}
                />
                <label className="form-check-label small" htmlFor="chk5" style={{ cursor: 'pointer' }}>
                  MOSTRAR MI USUARIO SIN &ldquo;X&rdquo;
                </label>
              </div>
            </>
          )}

          {/* check6 siempre visible */}
          <div className="form-check mb-2">
            <input
              type="checkbox"
              className="form-check-input"
              id="chk6"
              checked={check6}
              onChange={(e) => setCheck6(e.target.checked)}
            />
            <label className="form-check-label small" htmlFor="chk6" style={{ cursor: 'pointer' }}>
              MOSTRAR TODOS LOS USUARIOS SIN &ldquo;X&rdquo;
            </label>
          </div>

          {/* ── Botones ── */}
          <div
            className="d-flex gap-2 pt-2 mt-1"
            style={{ borderTop: '2px solid #006064' }}
          >
            <button
              className="btn btn-success btn-sm flex-fill d-flex flex-column align-items-center"
              onClick={handleAceptar}
              disabled={loading}
              style={{ minWidth: 80 }}
            >
              {loading
                ? <ButtonSpinner />
                : <i className="bi bi-check2-square fs-5 mb-1" />
              }
              <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Aceptar</span>
            </button>

            <button
              className="btn btn-success btn-sm flex-fill d-flex flex-column align-items-center"
              onClick={handleExcel}
              disabled={!rows.length || loading}
              style={{ minWidth: 80 }}
            >
              <i className="bi bi-file-earmark-spreadsheet fs-5 mb-1" />
              <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Excel</span>
            </button>

            <BotonImprimirTabla
              titulo="Detalle de Ingresos"
              subtitulo={nivel1 || habilitarFechas ? `Del ${fechaDesde} al ${fechaHasta}` : ''}
              lineas={lineasImpresion}
              horizontal
              filas={filteredRows}
              columnas={columns}
              etiqueta="Imprimir"
              className="btn btn-outline-primary btn-sm flex-fill"
            />

            {onBack && (
              <button
                className="btn btn-secondary btn-sm flex-fill d-flex flex-column align-items-center"
                onClick={onBack}
                style={{ minWidth: 80 }}
              >
                <i className="bi bi-box-arrow-right fs-5 mb-1" />
                <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Salir</span>
              </button>
            )}
          </div>
        </div>
      </div>
      </div>

      {/* ── Resultados ── */}
      {error && (
        <div className="alert alert-danger py-2">{error}</div>
      )}

      {hasSearched && !loading && (
        <div className="card shadow-sm">

          {/* ── toolbar: buscador + page size + contador ── */}
          <div className="card-header py-2 px-3 d-flex flex-wrap align-items-center gap-2">
            <span className="fw-semibold me-auto">
              <i className="bi bi-table me-2" />
              {rows.length > 0
                ? <>
                    {filteredRows.length !== rows.length
                      ? <>{filteredRows.length} de {rows.length} registro(s)</>
                      : <>{rows.length} registro(s)</>}
                  </>
                : 'Sin resultados'}
            </span>

            {rows.length > 0 && (
              <>
                {/* Buscador rápido */}
                <div className="input-group input-group-sm" style={{ width: 220 }}>
                  <span className="input-group-text"><i className="bi bi-search" /></span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Buscar en tabla…"
                    value={tableFilter}
                    onChange={(e) => handleTableFilter(e.target.value)}
                  />
                  {tableFilter && (
                    <button className="btn btn-outline-secondary" onClick={() => handleTableFilter('')}>
                      <i className="bi bi-x" />
                    </button>
                  )}
                </div>

                {/* Page size */}
                <select
                  className="form-select form-select-sm"
                  style={{ width: 80 }}
                  value={pageSize}
                  onChange={(e) => handlePageSize(e.target.value)}
                >
                  {[10, 25, 50, 100].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </>
            )}
          </div>

          {rows.length > 0 ? (
            <>
              <div className="table-responsive">
                <table className="table table-sm table-hover table-bordered mb-0" style={{ fontSize: '0.82rem' }}>
                  <thead className="table-dark">
                    <tr>
                      <th className="text-nowrap text-center" style={{ width: 40 }}>#</th>
                      {columns.map((c) => (
                        <th key={c.key} className={`text-nowrap${['monto', 'tc', 'soles'].includes(c.key) ? ' text-end' : ''}`}>{c.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pagedRows.length > 0 ? pagedRows.map((r, i) => (
                      <tr key={r.movimientoId ?? i}>
                        <td className="text-center text-muted" style={{ width: 40 }}>
                          {(currentPage - 1) * pageSize + i + 1}
                        </td>
                        {columns.map((c) => (
                          <td
                            key={c.key}
                            className={
                              ['monto', 'tc', 'soles'].includes(c.key) ? 'text-end font-monospace' :
                              c.key === 'fecha'  ? 'text-nowrap' : ''
                            }
                          >
                            {c.value(r) ?? '—'}
                          </td>
                        ))}
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={columns.length + 1} className="text-center text-muted py-3">
                          No hay registros que coincidan con la búsqueda.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* ── paginación ── */}
              <div className="card-footer py-2 px-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
                <span className="small text-muted">
                  Página {currentPage} de {totalPages}
                  {' · '}mostrando {Math.min(pageSize, filteredRows.length - (currentPage - 1) * pageSize)} de {filteredRows.length}
                </span>
                <nav>
                  <ul className="pagination pagination-sm mb-0">
                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setCurrentPage(1)}>«</button>
                    </li>
                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setCurrentPage((p) => p - 1)}>‹</button>
                    </li>
                    {Array.from({ length: Math.min(5, totalPages) }, (_, idx) => {
                      const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
                      const page  = start + idx;
                      return page <= totalPages ? (
                        <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                          <button className="page-link" onClick={() => setCurrentPage(page)}>{page}</button>
                        </li>
                      ) : null;
                    })}
                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setCurrentPage((p) => p + 1)}>›</button>
                    </li>
                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setCurrentPage(totalPages)}>»</button>
                    </li>
                  </ul>
                </nav>
              </div>

              {/* ── DI-5: subtotales ── */}
              <div className="px-3 py-2 border-top d-flex flex-wrap align-items-center gap-2 small">
                <label htmlFor="di-subtotal" className="fw-semibold mb-0">Subtotales:</label>
                <select id="di-subtotal" className="form-select form-select-sm" style={{ width: 'auto' }} value={subtotalPor}
                  onChange={(e) => setSubtotalPor(e.target.value)}>
                  <option value="">Ninguno</option>
                  <option value="tienda">Por tienda</option>
                  <option value="usuario">Por cajero</option>
                </select>
              </div>
              {subtotales.length > 0 && (
                <div className="table-responsive px-3 pb-2">
                  <table className="table table-sm table-bordered mb-0" style={{ fontSize: '0.8rem', maxWidth: 560 }}>
                    <thead className="table-light">
                      <tr><th>{subtotalPor === 'tienda' ? 'Tienda' : 'Cajero'}</th><th className="text-end">Recibos</th><th className="text-end">S/</th><th className="text-end">US$</th></tr>
                    </thead>
                    <tbody>
                      {subtotales.map((s) => (
                        <tr key={s.clave}>
                          <td>{s.clave}</td><td className="text-end">{s.recibos}</td>
                          <td className="text-end">{fmtMoney(s.soles)}</td><td className="text-end">{fmtMoney(s.dolares)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* ── totales ── */}
              <div className="card-footer py-2 px-3 d-flex flex-wrap gap-3 justify-content-end" style={{ background: '#f8f9fa', borderTop: '2px solid #dee2e6' }}>
                <div className="d-flex align-items-center gap-2">
                  <span className="badge" style={{ background: '#1a6640' }}>$</span>
                  <span className="fw-bold font-monospace">{fmtMoney(totDolares)}</span>
                  <span className="text-muted small">Total dólares</span>
                </div>
                <div className="d-flex align-items-center gap-2" title="Dólares recibidos en efectivo: sin los que se pagaron en soles">
                  <span className="fw-bold font-monospace">{fmtMoney(dolaresEfectivo)}</span>
                  <span className="text-muted small">Dólares en efectivo</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <span className="badge bg-secondary">S/</span>
                  <span className="fw-bold font-monospace">{fmtMoney(totSoles)}</span>
                  <span className="text-muted small">Total soles</span>
                </div>
                <div className="d-flex align-items-center gap-2" title="Soles recibidos por recibos en dólares">
                  <span className="fw-bold font-monospace">{fmtMoney(solesDolarizados)}</span>
                  <span className="text-muted small">Soles dolarizados</span>
                </div>
                <div className="d-flex align-items-center gap-2" title="Total soles + soles dolarizados">
                  <span className="fw-bold font-monospace">{fmtMoney(solesEfectivo)}</span>
                  <span className="text-muted small">Soles en efectivo</span>
                </div>
              </div>
            </>
          ) : (
            <div className="card-body text-center text-muted py-4">
              <i className="bi bi-inbox display-6 d-block mb-2" />
              No se encontraron movimientos para el período seleccionado.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
