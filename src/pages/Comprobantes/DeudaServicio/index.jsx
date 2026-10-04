import React, { useState, useEffect, useCallback, useMemo, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import gastosMantenimientoService from '../../../api/services/gastosMantenimientoService';
import ModalGenerarDeudaServicio from './components/ModalGenerarDeudaServicio';
import ModalHistorialFactor from './components/ModalHistorialFactor';
import ModalImpresionGenerico from '../../../components/shared/ModalImpresionGenerico';
import Spinner, { ButtonSpinner } from '../../../components/Spinner';
import QuickReportLink from '../../../components/QuickReportLink';
import { formatDateTime, formatNumber } from '../../../utils/formatters';
import { AuthContext } from '../../../context/AuthContext';
import { esSoloConsulta, MOTIVO_SOLO_CONSULTA, resolveEffectiveRole } from '../../../utils/roleUtils';
import useMenusByRole from '../../../hooks/useMenusByRole';
import { SERVICIOS, LISTA_SERVICIOS } from './servicios';

const fmt2 = (n) => formatNumber(n, 2);
// La API manda la hora de Lima sin zona («2026-10-04T14:08:39»): se muestra tal cual, sin segundos.
const fechaHora = (valor) => (valor ? formatDateTime(valor).slice(0, 16) : '—');

// Una lectura en blanco es "no la tomé"; una lectura en 0 sería un medidor
// puesto a cero, y guardarla dejaría L.Actual = 0: el mes siguiente el consumo
// saldría igual a todo el medidor y se le cobraría esa barbaridad al inquilino.
// Por eso el 0 no se guarda, pero se avisa en vez de descartarlo en silencio.
const lecturaValida = (v) => v !== '' && v !== null && Number(v) > 0;

/**
 * Lectura de medidores y generación de la deuda del servicio.
 *
 * Energía y agua eran dos pantallas con el mismo código: cualquier arreglo había
 * que aplicarlo dos veces y en la práctica se aplicaba en una sola. Ahora es una
 * pantalla con el servicio como configuración; cada menú entra por su ruta y el
 * combo de arriba cambia de una a otra.
 */
export default function DeudaServicioView({ servicio = 'luz' }) {
  const cfg = SERVICIOS[servicio] ?? SERVICIOS.luz;
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const menus = useMenusByRole(resolveEffectiveRole(user), user?.menu || []);
  // Consulta (Lector): ve, calcula e imprime la lectura; no guarda lecturas ni genera la deuda.
  const soloConsulta = esSoloConsulta(user);
  const motivo = soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined;

  const [rows,              setRows]              = useState([]);
  // Con historial (agua), el factor llega del servidor: el último guardado. Antes arrancaba siempre en 1.00 y,
  // si nadie lo corregía a mano, las lecturas nuevas se cobraban a S/ 1.00 (B-51).
  const [factor,            setFactor]            = useState(cfg.getFactor ? '' : '1.00');
  const [factorInfo,        setFactorInfo]        = useState(null);
  const [showHistorial,     setShowHistorial]     = useState(false);
  const [loading,           setLoading]           = useState(true);
  const [loadingGuardar,    setLoadingGuardar]    = useState(false);
  const [loadingGenerar,    setLoadingGenerar]    = useState(false);
  const [showModalGenerar,  setShowModalGenerar]  = useState(false);
  const [showModalImprimir, setShowModalImprimir] = useState(false);
  const [toast,             setToast]             = useState(null);
  const [dirty,             setDirty]             = useState(false);
  const [loadError,         setLoadError]         = useState(null);

  const factorNum = Number(factor) || 0;
  const factorValido = factorNum > 0;
  const factorAnterior = factorInfo?.actual ? Number(factorInfo.actual.factor) : null;
  const factorCambio = factorValido && factorAnterior !== null && Math.abs(factorNum - factorAnterior) > 0.00001;

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 6000);
  };

  // Solo se ofrecen en el combo los servicios que el rol tiene habilitados; el
  // actual siempre está, porque para haber llegado aquí ya pasó el control.
  const disponibles = useMemo(() => {
    const comprobantes = menus.find((m) => m.id === 'comprobantes');
    const rutas = (comprobantes?.submenus ?? []).map((s) => s.path);
    return LISTA_SERVICIOS.filter((s) => s.id === cfg.id || rutas.includes(s.ruta));
  }, [menus, cfg.id]);

  const cargarPadron = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await cfg.getPadron();
      setRows(data.map((r) => ({
        ...r,
        anterior:          Number(r[cfg.campos.anterior] ?? 0),
        actual:            Number(r[cfg.campos.actual]   ?? 0),
        consumoGuardado:   Number(r[cfg.campos.consumo]  ?? 0),
        importeGuardado:   Number(r[cfg.campos.importe]  ?? 0),
        marcaServicio:     r[cfg.campos.marca] ?? '',
        lecturaManualEdit: '',
        marcado:           true,
      })));
      setDirty(false);
    } catch (e) {
      setLoadError(e?.response?.data?.message ?? e?.message ?? `Error al cargar el padrón de lecturas de ${cfg.nombreCorto}.`);
    } finally {
      setLoading(false);
    }
  }, [cfg]);

  useEffect(() => { cargarPadron(); }, [cargarPadron]);

  // El último factor guardado y su historial. Sin historial, el servidor lo deduce de las lecturas guardadas.
  const cargarFactor = useCallback(async () => {
    if (!cfg.getFactor) return;
    try {
      const data = await cfg.getFactor();
      setFactorInfo(data ?? null);
      if (data?.actual) setFactor(Number(data.actual.factor).toFixed(2));
    } catch {
      setFactorInfo(null);
      setToast({ type: 'warning', msg: 'No se pudo leer el último factor guardado: escríbalo antes de guardar las lecturas.' });
      setTimeout(() => setToast(null), 6000);
    }
  }, [cfg]);

  useEffect(() => { cargarFactor(); }, [cargarFactor]);

  // Consumo estimado = Lect.Manual − L.Actual (la conversión a L.Anterior la hace
  // el backend al guardar). El importe es ese consumo por el factor del mes.
  const filas = useMemo(() => rows.map((r) => {
    const pendiente = r.marcado && lecturaValida(r.lecturaManualEdit);
    const consumo   = pendiente ? Math.max(0, Number(r.lecturaManualEdit) - r.actual) : r.consumoGuardado;
    const importe   = pendiente ? consumo * factorNum : r.importeGuardado;
    return { ...r, pendiente, consumo, importe };
  }), [rows, factorNum]);

  const pendientes  = filas.filter((f) => f.pendiente);
  const enCero      = rows.filter((r) => r.marcado && r.lecturaManualEdit !== '' && !lecturaValida(r.lecturaManualEdit));
  const marcadas    = filas.filter((f) => f.marcado);
  const totalConsumo = marcadas.reduce((s, f) => s + Number(f.consumo ?? 0), 0);
  const totalImporte = marcadas.reduce((s, f) => s + Number(f.importe ?? 0), 0);

  const handleLecturaManualChange = (idx, value) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, lecturaManualEdit: value } : r)));
    setDirty(true);
  };

  const handleToggleMarca = (marcar) => {
    setRows((prev) => prev.map((r) => ({ ...r, marcado: marcar })));
  };

  const handleMarcarFila = (idx) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, marcado: !r.marcado } : r)));
  };

  const cambiarServicio = (id) => {
    const destino = SERVICIOS[id];
    if (!destino || destino.id === cfg.id) return;
    if (dirty && !window.confirm('Hay lecturas sin guardar. Si cambia de servicio se perderán. ¿Continuar?')) return;
    navigate(destino.ruta);
  };

  // Guarda las lecturas marcadas. El backend hace el shift L.Anterior←L.Actual y
  // recalcula el importe con el factor, así que el factor que se manda aquí es
  // el que va a terminar cobrándose.
  const guardarPendientes = async () => {
    const lineas = pendientes.map((r) => ({
      puesto:        r.puesto,
      lecturaActual: parseFloat(r.lecturaManualEdit) || 0,
    }));
    await cfg.guardarLecturas({ factor: factorNum, lineas });
    return lineas.length;
  };

  // Antes de guardar lecturas: el factor tiene que estar escrito (ya no se cambia en silencio por 1.00), y si
  // no es el último guardado se pide confirmarlo, porque es el que se va a cobrar y queda en el historial.
  const factorListoParaGuardar = () => {
    if (!factorValido) {
      showToast('warning', `Escriba el factor (S/ por ${cfg.unidad}) mayor a cero antes de guardar las lecturas.`);
      return false;
    }
    if (factorCambio) {
      return window.confirm(
        `El factor cambia de S/ ${fmt2(factorAnterior)} a S/ ${fmt2(factorNum)} por ${cfg.unidad}.\n\n`
        + `Las lecturas se guardarán con S/ ${fmt2(factorNum)} y el cambio quedará en el historial. ¿Continuar?`);
    }
    return true;
  };

  const textoFactor = (() => {
    if (!factorValido) return 'Escriba el factor antes de guardar las lecturas.';
    if (factorCambio) return `Distinto del último (S/ ${fmt2(factorAnterior)}): quedará en el historial al guardar.`;
    const actual = factorInfo?.actual;
    if (actual?.origen === 'HISTORIAL') {
      return `Último guardado: ${fechaHora(actual.fechaRegistro)}${actual.usuario ? ` · ${actual.usuario}` : ''}`;
    }
    if (actual?.origen === 'LECTURAS') return 'Deducido de las lecturas ya guardadas (aún sin historial).';
    return 'Sin factor guardado todavía.';
  })();

  const avisoCeros = enCero.length > 0
    ? ` ${enCero.length} lectura(s) en 0 no se guardaron: deje la celda vacía si no tomó la lectura.`
    : '';

  const handleGuardarLecturas = async () => {
    if (pendientes.length === 0) {
      showToast('warning', `Ingrese al menos una lectura manual mayor a 0 en una fila marcada.${avisoCeros}`);
      return;
    }
    if (!factorListoParaGuardar()) return;
    setLoadingGuardar(true);
    try {
      const n = await guardarPendientes();
      showToast('success', `${n} lectura(s) guardadas con factor S/ ${fmt2(factorNum)} por ${cfg.unidad}. L.Anterior actualizada.${avisoCeros}`);
      await Promise.all([cargarPadron(), cargarFactor()]);
    } catch (err) {
      showToast('danger', err?.response?.data?.message ?? err?.message ?? 'Error al guardar lecturas.');
    } finally {
      setLoadingGuardar(false);
    }
  };

  const handleGenerarDeuda = async ({ mes, anno, fechaEmision, fechaVencimiento }) => {
    // Si quedaron lecturas sin guardar, se guardan primero con el mismo factor: valen los mismos controles.
    if (pendientes.length > 0 && !factorListoParaGuardar()) return;
    setLoadingGenerar(true);
    try {
      if (pendientes.length > 0) {
        await guardarPendientes();
        await cargarFactor();
      }

      // Recargar para leer los importes ya calculados por el backend.
      const padronActualizado = await cfg.getPadron();
      const puestosMarcados = new Set(rows.filter((r) => r.marcado).map((r) => String(r.puesto).trim()));

      const lineasGenerar = padronActualizado
        .filter((r) => Number(r[cfg.campos.importe]) > 0 && puestosMarcados.has(String(r.puesto).trim()))
        .map((r) => ({ puesto: r.puesto, reg: r.reg, piso: r.pisoNombre, monto: Number(r[cfg.campos.importe]) }));

      if (lineasGenerar.length === 0) {
        showToast('warning', `No hay tiendas marcadas con consumo de ${cfg.nombreCorto}. Ingrese lecturas manuales primero.`);
        setLoadingGenerar(false);
        return;
      }

      const result = await gastosMantenimientoService.generar({
        cconcepto:     cfg.cconcepto,
        concepto:      cfg.concepto,
        mes,
        anno,
        fechaEmision,
        fechaVencimiento,
        lecturaHasta:  fechaEmision,
        // En cero el servidor numera los recibos con candado: el número leído antes en la
        // pantalla se repetía si otra generación se adelantaba.
        numeroInicial: 0,
        lineas:        lineasGenerar,
      });

      // El backend salta las tiendas que ya tienen ese concepto en el mes. Cuando
      // no inserta ninguna devuelve igual un 200 con "0 registro(s)": decirlo como
      // exito dejaba creyendo que la deuda quedo generada cuando no se cobro nada.
      const insertadas = Number(result?.insertadas ?? lineasGenerar.length);
      if (insertadas === 0) {
        showToast('warning',
          `No se generó ninguna deuda: las ${lineasGenerar.length} tienda(s) marcadas ya tienen ${cfg.nombre} registrada en ese mes.`);
        return;
      }

      showToast('success', `Deuda de ${cfg.nombreCorto} generada para ${insertadas} de ${lineasGenerar.length} tienda(s) marcadas.`);
      setShowModalGenerar(false);
      await cargarPadron();
    } catch (err) {
      showToast('danger', err?.response?.data?.message ?? err?.message ?? `Error al generar deuda de ${cfg.nombreCorto}.`);
    } finally {
      setLoadingGenerar(false);
    }
  };

  if (loading) return <div className="p-4"><Spinner /></div>;

  if (loadError && rows.length === 0) return (
    <div className="p-4">
      <div className="alert alert-danger d-flex align-items-center gap-3 mb-0">
        <i className="bi bi-exclamation-triangle-fill fs-5" />
        <span className="flex-grow-1">{loadError}</span>
        <button className="btn btn-sm btn-outline-danger" onClick={cargarPadron}>
          <i className="bi bi-arrow-clockwise me-1" />Reintentar
        </button>
      </div>
    </div>
  );

  return (
    <div className="container-fluid px-0">
      {toast && (
        <div className={`alert alert-${toast.type} alert-dismissible position-fixed top-0 end-0 m-3`}
             style={{ zIndex: 9999, minWidth: 320, maxWidth: 460 }}>
          {toast.msg}
          <button type="button" className="btn-close" onClick={() => setToast(null)} />
        </div>
      )}

      {/* Banner */}
      <div className="text-white text-center fw-bold py-2 mb-3"
           style={{ background: cfg.color, fontSize: '0.9rem', letterSpacing: '0.5px' }}>
        <i className={`bi ${cfg.icono} me-2`}></i>
        CÁLCULO DE CONSUMO DE {cfg.nombre.toUpperCase()} — INGRESE DATOS EN LA COLUMNA LECT. MANUAL
      </div>

      {/* Instrucciones */}
      <div className="alert alert-info py-2 mb-3 d-flex gap-4 flex-wrap" style={{ fontSize: '0.8rem' }}>
        <span><strong>1.</strong> Fije el <strong>factor</strong> (S/ por {cfg.unidad})</span>
        <span><strong>2.</strong> Ingrese datos en la columna <strong>Lect. Manual</strong></span>
        <span><strong>3.</strong> <strong>Guardar Lecturas</strong> (convierte L.Actual → L.Anterior)</span>
        <span><strong>4.</strong> <strong>Generar Deuda</strong></span>
      </div>

      {/* Toolbar */}
      <div className="card shadow-sm mb-3 border-0">
        <div className="card-body p-3">
          <div className="d-flex flex-wrap gap-3 align-items-end mb-3">
            {disponibles.length > 1 && (
              <div>
                <label className="form-label small text-secondary fw-semibold mb-1" htmlFor="selServicio">Servicio</label>
                <select id="selServicio" className="form-select form-select-sm fw-semibold"
                        style={{ width: 210, height: 38 }}
                        value={cfg.id} onChange={(e) => cambiarServicio(e.target.value)}>
                  {disponibles.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                </select>
              </div>
            )}
            <div>
              <label className="form-label small text-secondary fw-semibold mb-1" htmlFor="inpFactor">
                Factor (S/ por {cfg.unidad})
              </label>
              <div className="d-flex align-items-center gap-2">
                <input id="inpFactor" type="number" step="0.01" min="0"
                       className={`form-control form-control-sm text-end fw-semibold ${factorCambio ? 'border-warning' : ''}`}
                       style={{ width: 120, height: 38 }}
                       aria-describedby={cfg.getFactor ? 'ayudaFactor' : undefined}
                       value={factor} onChange={(e) => setFactor(e.target.value)} />
                {cfg.getFactor && (
                  <div className="small lh-sm" style={{ maxWidth: 320 }}>
                    <div id="ayudaFactor" className={factorCambio || !factorValido ? 'text-warning-emphasis fw-semibold' : 'text-muted'}>
                      {(factorCambio || !factorValido) && <i className="bi bi-exclamation-triangle-fill me-1" />}
                      {textoFactor}
                    </div>
                    {factorInfo?.historial?.length > 0 && (
                      <button type="button" className="btn btn-link btn-sm p-0 text-decoration-none"
                              style={{ fontSize: '0.78rem' }} onClick={() => setShowHistorial(true)}>
                        <i className="bi bi-clock-history me-1" />Ver historial ({factorInfo.historial.length})
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="ms-auto">
              <QuickReportLink
                to="/reportes/deudas-mantenimiento"
                label="Ver deudas generadas"
                icon="bi-journal-text"
              />
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2 align-items-center">
            <button className="btn btn-primary btn-sm d-flex align-items-center fw-medium"
                    onClick={() => setShowModalGenerar(true)} disabled={loadingGenerar || soloConsulta} title={motivo}>
              <i className="bi bi-gear-fill me-2 fs-6"></i>Generar Deuda
            </button>
            <button className="btn btn-success btn-sm d-flex align-items-center fw-medium"
                    onClick={handleGuardarLecturas} disabled={loadingGuardar || soloConsulta} title={motivo}>
              {loadingGuardar
                ? <ButtonSpinner />
                : <i className="bi bi-floppy me-2 fs-6"></i>}
              Guardar Lecturas
            </button>
            <button className="btn btn-outline-dark btn-sm d-flex align-items-center fw-medium"
                    onClick={cargarPadron}>
              <i className="bi bi-arrow-clockwise me-2 fs-6"></i>Actualizar
            </button>
            <button className="btn btn-outline-dark btn-sm d-flex align-items-center fw-medium"
                    onClick={() => handleToggleMarca(false)}>
              <i className="bi bi-square me-2 fs-6"></i>Desmarcar Todo
            </button>
            <button className="btn btn-outline-dark btn-sm d-flex align-items-center fw-medium"
                    onClick={() => handleToggleMarca(true)}>
              <i className="bi bi-check2-square me-2 fs-6"></i>Marcar Todo
            </button>
            <button className="btn btn-outline-secondary btn-sm d-flex align-items-center fw-medium"
                    onClick={() => setShowModalImprimir(true)}>
              <i className="bi bi-printer me-2 fs-6"></i>Imprimir Lectura
            </button>
          </div>

          {/* KPIs */}
          <div className="row g-2 mt-2">
            <div className="col-6 col-md-3">
              <div className="rounded border bg-light px-3 py-2 d-flex align-items-center gap-2">
                <i className="bi bi-people-fill text-primary fs-5"></i>
                <div>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>Tiendas</div>
                  <div className="fw-bold">{rows.length} / {marcadas.length} marcadas</div>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="rounded border bg-light px-3 py-2 d-flex align-items-center gap-2">
                <i className="bi bi-speedometer2 text-primary fs-5"></i>
                <div>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>Total Consumo</div>
                  <div className="fw-bold">{fmt2(totalConsumo)} {cfg.unidad}</div>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="rounded border bg-light px-3 py-2 d-flex align-items-center gap-2">
                <i className={`bi ${cfg.icono} fs-5`} style={{ color: cfg.acento }}></i>
                <div>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>Total a cobrar</div>
                  <div className="fw-bold" style={{ color: cfg.acento }}>S/ {fmt2(totalImporte)}</div>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className={`rounded border px-3 py-2 d-flex align-items-center gap-2 ${dirty ? 'bg-warning bg-opacity-25 border-warning' : 'bg-light'}`}>
                <i className={`bi fs-5 ${dirty ? 'bi-exclamation-triangle-fill text-warning' : 'bi-check-circle-fill text-success'}`}></i>
                <div>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>Estado</div>
                  <div className="fw-bold" style={{ fontSize: '0.82rem' }}>
                    {dirty ? `${pendientes.length} lectura(s) sin guardar` : 'Sincronizado'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="table-responsive bg-white rounded shadow-sm border"
           style={{ maxHeight: '55vh', overflowY: 'auto' }}>
        <table className="table table-bordered table-hover table-sm align-middle mb-0"
               style={{ fontSize: '0.83rem' }}>
          <thead className="text-center sticky-top" style={{ background: cfg.color, color: '#fff' }}>
            <tr>
              <th style={{ width: 46 }} title="Solo las tiendas marcadas se guardan y se incluyen en la deuda.">
                <i className="bi bi-check2-square" />
              </th>
              <th style={{ width: 70 }}>Tienda</th>
              <th style={{ width: 120 }}>Piso</th>
              <th>Socio</th>
              <th style={{ width: 90 }}>L. Anterior</th>
              <th style={{ width: 90 }}>L. Actual</th>
              <th style={{ width: 80 }}>Diferencia</th>
              <th style={{ width: 105 }} className="table-warning text-dark"
                  title={`Ingrese la lectura actual del medidor. El sistema calcula el consumo (Lect.Manual − Lect.Actual) y el importe (consumo × factor).`}>
                Lect. Manual <i className="bi bi-question-circle-fill" style={{ fontSize: '0.7rem' }} />
              </th>
              <th style={{ width: 80 }}>Consumo</th>
              <th style={{ width: 95 }}>Importe S/</th>
              <th style={{ width: 70 }}>Marca</th>
              <th style={{ width: 90 }}>Situación</th>
            </tr>
          </thead>
          <tbody>
            {filas.length === 0 ? (
              <tr><td colSpan={12} className="text-center text-secondary py-3">No hay registros en el padrón.</td></tr>
            ) : filas.map((row, idx) => {
              const diferencia = Math.max(0, row.actual - row.anterior);
              const enCeroFila = row.marcado && row.lecturaManualEdit !== '' && !lecturaValida(row.lecturaManualEdit);
              return (
                <tr key={idx} style={{ background: row.marcado ? '#fff' : '#f1f3f5', opacity: row.marcado ? 1 : 0.6 }}>
                  <td className="text-center">
                    <input type="checkbox" className="form-check-input" checked={row.marcado}
                           onChange={() => handleMarcarFila(idx)}
                           aria-label={`Incluir tienda ${row.puesto}`} />
                  </td>
                  <td className="text-center fw-medium">{row.puesto}</td>
                  <td>{row.pisoNombre}</td>
                  <td>{row.nombre}</td>
                  <td className="text-end text-muted">{fmt2(row.anterior)}</td>
                  <td className="text-end">{fmt2(row.actual)}</td>
                  <td className="text-end text-secondary">{fmt2(diferencia)}</td>
                  <td className="p-0" style={{ background: enCeroFila ? '#ffe3e3' : '#fffbe6' }}>
                    <input
                      type="number" step="0.01" min="0"
                      aria-label={`Lectura de la tienda ${row.puesto}`}
                      className="form-control form-control-sm text-end border-0 fw-semibold h-100"
                      style={{ fontSize: '0.83rem', background: 'transparent', width: '100%', color: cfg.acento }}
                      value={row.lecturaManualEdit}
                      placeholder="0.00"
                      title={enCeroFila ? 'Una lectura en 0 no se guarda. Deje la celda vacía si no tomó la lectura.' : ''}
                      onChange={(e) => handleLecturaManualChange(idx, e.target.value)}
                    />
                  </td>
                  <td className="text-end fw-medium">{fmt2(row.consumo)}</td>
                  <td className={`text-end fw-semibold ${row.pendiente ? '' : 'text-muted'}`}>{fmt2(row.importe)}</td>
                  <td className="text-center fw-bold" style={{ fontSize: '1rem', color: cfg.acento }}>
                    {row.marcaServicio || ''}
                  </td>
                  <td className="text-center">
                    <span className={`badge ${row.situacion === 'ACTUAL' ? 'bg-success' : 'bg-secondary'}`}
                          style={{ fontSize: '0.7rem' }}>
                      {row.situacion}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="table-light fw-bold text-end">
            <tr>
              <td colSpan={8} className="text-end fw-bold text-muted" style={{ fontSize: '0.8rem' }}>TOTALES (marcadas)</td>
              <td>{fmt2(totalConsumo)}</td>
              <td>{fmt2(totalImporte)}</td>
              <td colSpan={2}></td>
            </tr>
          </tfoot>
        </table>
      </div>

      <ModalGenerarDeudaServicio
        show={showModalGenerar}
        onClose={() => setShowModalGenerar(false)}
        onGenerate={handleGenerarDeuda}
        loading={loadingGenerar}
        servicio={cfg}
        factor={factor}
        onFactorChange={setFactor}
        pendientes={pendientes.length}
      />

      <ModalHistorialFactor
        show={showHistorial}
        onClose={() => setShowHistorial(false)}
        servicio={cfg}
        historial={factorInfo?.historial ?? []}
      />

      <ModalImpresionGenerico
        show={showModalImprimir}
        onClose={() => setShowModalImprimir(false)}
        modalTitle={`Vista Previa — Lectura de Medidores de ${cfg.nombre}`}
        docTitle={`LECTURA DE MEDIDORES — ${cfg.nombre.toUpperCase()}`}
      >
        <thead className="bg-light text-center align-middle" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
          <tr>
            <th rowSpan="2" style={{ width: '80px' }}>Tda.</th>
            <th rowSpan="2">Socio</th>
            <th colSpan="2">Lectura</th>
            <th rowSpan="2" style={{ width: '90px' }}>Diferencia</th>
            <th rowSpan="2" style={{ width: '90px' }}>Consumo</th>
            <th rowSpan="2" style={{ width: '90px' }}>Lect. Manual</th>
          </tr>
          <tr>
            <th style={{ width: '90px' }}>Anterior</th>
            <th style={{ width: '90px' }}>Actual</th>
          </tr>
        </thead>
        <tbody>
          {filas.length > 0 ? filas.map((r, i) => (
            <tr key={i}>
              <td className="text-center">{r.puesto}</td>
              <td>{r.nombre}</td>
              <td className="text-end">{fmt2(r.anterior)}</td>
              <td className="text-end">{fmt2(r.actual)}</td>
              <td className="text-end">{fmt2(Math.max(0, r.actual - r.anterior))}</td>
              <td className="text-end">{fmt2(r.consumo)}</td>
              <td className="text-end fw-semibold">{r.lecturaManualEdit || '—'}</td>
            </tr>
          )) : (
            <tr><td colSpan="7" className="text-center text-secondary py-3">No hay lecturas.</td></tr>
          )}
        </tbody>
        <tfoot>
          <tr className="fw-bold">
            <td colSpan="5" className="text-end">TOTALES</td>
            <td className="text-end">{fmt2(totalConsumo)}</td>
            <td></td>
          </tr>
        </tfoot>
      </ModalImpresionGenerico>
    </div>
  );
}
