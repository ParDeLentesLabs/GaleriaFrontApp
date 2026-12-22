import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Breadcrumb from '../../../../../components/Breadcrumb';
import { AuthContext } from '../../../../../context/AuthContext';
import {
  esAdministrador, esSoloConsulta, MOTIVO_SOLO_CONSULTA, puedeCargarTipoCambioDia, puedeCorregirTipoCambioDia,
} from '../../../../../utils/roleUtils';
import { toLocalISODate } from '../../../../../utils/formatters';
import { useCobranzas } from '../../../../Comprobantes/Cobranzas/hooks/useCobranzas';
import { useAnuladosContrato } from '../../../../Comprobantes/Cobranzas/hooks/useAnuladosContrato';
import ModalAyuda from '../../../../../components/ModalAyuda';
import { AYUDA } from '../../../../../data/ayudaContent';
import ModalReciboCobranza from '../../../../Comprobantes/Cobranzas/components/Modals/ModalReciboCobranza';
import ModalAnuladosContrato from '../../../../Comprobantes/Cobranzas/components/Modals/ModalAnuladosContrato';
import CobranzasDeudasList from '../../../../Comprobantes/Cobranzas/components/CobranzasDeudasList';
import { mantenimientoService, tipoCambioDiaService } from '../../../../../api/services';
import { saldoCuota } from '../../../../Comprobantes/Cobranzas/utils/cuotas';
import './Cobranza2.css';
import { ButtonSpinner } from '../../../../../components/Spinner';
import { dolaresASoles, solesADolares } from '../../../../../utils/tipoCambio';
import { useReimpresionRecibo } from '../../../../../components/recibos/useReimpresionRecibo';
import ReportesCobranza from './ReportesCobranza';

const parseNumber = (value) => {
  const raw = value === null || value === undefined ? '' : String(value).trim().replace(',', '.');
  const parsed = parseFloat(raw);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const fmt = (value) => {
  if (value === null || value === undefined || value === '') return '0.00';
  const n = parseFloat(value);
  return Number.isNaN(n) ? '0.00' : n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const fechaCorta = (iso) => {
  const [y, m, d] = String(iso || '').slice(0, 10).split('-');
  return y && m && d ? `${d}/${m}/${y}` : '';
};

function Cobranza2Page() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showAyuda, setShowAyuda] = useState(false);
  const [clearedOnPay, setClearedOnPay] = useState(null);
  // El tipo de cambio del día lo escribe la oficina en Mantenimiento → Tipo de Cambio: es el
  // único que se usa para cobrar en dólares, y el recibo guarda con cuál se convirtió.
  const [tcDia, setTcDia] = useState(null);
  const [tcDiaCargando, setTcDiaCargando] = useState(true);
  // Reimprimir (FoxPro: «Reimprimir» en Cobranzas): cualquier recibo por su número.
  const reimpresion = useReimpresionRecibo();
  const [numeroReimprimir, setNumeroReimprimir] = useState('');
  const tiendaData = location.state?.tiendaData;
  const hooks = useCobranzas(tiendaData);
  const authContext = useContext(AuthContext);
  // Como el nivel 1 de FoxPro: solo el administrador registra un cobro de otro día.
  const puedeElegirFecha = esAdministrador(authContext?.user);
  // Quien cobra puede cargar el tipo de cambio de hoy desde la cabecera; corregirlo, o ir a su
  // mantenimiento, es de quien tiene el módulo Tipo de Cambio. Los avisos solo mandan a donde se puede.
  const puedeCargarTc = puedeCargarTipoCambioDia(authContext?.user);
  const puedeCorregirTc = puedeCorregirTipoCambioDia(authContext?.user);
  // El rol de consulta ve la deuda y reimprime, pero no cobra: la API ya lo rechazaba con 403 (B-39 del CODIGO 123).
  const soloConsulta = esSoloConsulta(authContext?.user);
  // Item seleccionado (ver-padron o búsqueda inline): trae flags CANCELADO/PENDIENTE del padrón
  const [tiendaSel, setTiendaSel] = useState(tiendaData ?? null);

  // ── Búsqueda inline de tienda (cuando se entra sin tiendaData) ──────────
  const [padronLista, setPadronLista] = useState([]);
  const [padronCargando, setPadronCargando] = useState(false);
  const [busquedaQ, setBusquedaQ] = useState('');
  const busquedaRef = useRef(null);

  const {
    tienda, reg, inquilino, dni, piso, rows, obs, nota,
    chkAceptar, setChkAceptar, handleNuevo, handleGrabarAlquileres,
    handleGrabarMantenimiento, setObs, setNota, grabando, buscando,
    updateRow, fechaVencMant, setFechaVencMant, pagoMensual,
    toast, hideToast, reciboModal, setReciboModal,
    deudasPendientes, deudasSeleccionadas, cargandoDeudas,
    tieneCuotasAlq, tieneCuotasMant,
    handleToggleDeuda, handleToggleTodasDeudas,
    montosDeuda, handleMontoDeuda,
    deudasPendientesMant, deudasSeleccionadasMant, cargandoDeudasMant,
    handleToggleDeudaMant, handleToggleTodasDeudasMant,
    montosDeudaMant, handleMontoDeudaMant,
    fecha, fechaManual, cambiarFecha,
  } = hooks;

  const alquilerRow  = rows[0] || {};
  const mantRow      = rows[1] || {};
  // La cuenta corriente heredada no conoce las cuotas generadas por el sistema web: sin esto
  // la pantalla decía "Sin saldo" mientras la tienda tenía cuotas por cobrar.
  const saldoCuotasAlq  = deudasPendientes.reduce((sum, d) => sum + saldoCuota(d), 0);
  const saldoCuotasMant = deudasPendientesMant.reduce((sum, d) => sum + saldoCuota(d), 0);
  // Si el contrato tiene cuotas, ellas son la deuda: aunque esten todas pagadas el
  // saldo es cero. Antes se tomaba el mayor entre las cuotas y dbo.SituacionActual, el
  // saldo heredado de FoxPro que el flujo de cuotas ya no mantiene, y en una tienda
  // renovada varias veces mostraba la deuda de OTRO contrato como si fuera de este.
  // SituacionActual queda solo para contratos viejos que no tienen cuotas generadas.
  const deudaAlquiler   = tieneCuotasAlq  ? saldoCuotasAlq  : parseNumber(alquilerRow.saldo);
  const deudaMant       = tieneCuotasMant ? saldoCuotasMant : parseNumber(mantRow.saldo);
  const monedaLabel  = alquilerRow.moneda === 'SOLES' ? 'S/' : 'US$';
  const esDolares    = alquilerRow.moneda !== 'SOLES';
  // «Usar monto» tiene que ofrecer la misma deuda que muestra la tarjeta. Seguía leyendo
  // dbo.SituacionActual y en un contrato con cuotas proponía cobrar otra cifra: la tarjeta
  // decía S/ 457.65 y el atajo, S/ 177.65.
  const recAlquiler  = tieneCuotasAlq
    ? (saldoCuotasAlq > 0 ? saldoCuotasAlq : '')
    : (alquilerRow.saldo || pagoMensual || '');
  const recMant      = tieneCuotasMant
    ? (saldoCuotasMant > 0 ? saldoCuotasMant : '')
    : (mantRow.saldo || '');
  const hasSaldo     = Boolean(alquilerRow.saldo || mantRow.saldo);
  const hasPagoMensual = parseNumber(pagoMensual) > 0;
  const hasSelection = Boolean(tienda?.trim() || tiendaData);
  const sinDatos     = hasSelection && !buscando && !hasSaldo && !hasPagoMensual;

  // «Ver anulados»: los recibos anulados de ESTE contrato (tienda + Reg). El botón solo aparece si hay alguno.
  const { anulados } = useAnuladosContrato(hasSelection ? tienda : '', reg);
  const [showAnulados, setShowAnulados] = useState(false);

  // Flags del padrón — solo si el item seleccionado coincide con la tienda activa
  const selMatches = Boolean(tiendaSel)
    && String(tiendaSel.tienda ?? tiendaSel.puesto ?? '').trim() === String(tienda ?? '').trim();
  const flagAlq  = selMatches ? String(tiendaSel.alquileres ?? tiendaSel.cancelaAlquiler ?? '').toUpperCase() : '';
  const flagMant = selMatches ? String(tiendaSel.mantenimiento ?? tiendaSel.cancelaMantenimiento ?? '').toUpperCase() : '';

  // "Sin deuda": sin saldo ni cuotas pendientes, y con evidencia de que ya se cobró
  // (cta. cte. con total conocido, o flag CANCELADO en el padrón). Así no se
  // habilita "Grabar" para una tienda que ya terminó de pagar.
  const alqSinDeuda  = hasSelection && !buscando && !cargandoDeudas && deudasPendientes.length === 0
    && !alquilerRow.saldo && (Boolean(alquilerRow.total) || flagAlq === 'CANCELADO');
  const mantSinDeuda = hasSelection && !buscando && !cargandoDeudasMant && deudasPendientesMant.length === 0
    && !mantRow.saldo && (Boolean(mantRow.total) || flagMant === 'CANCELADO');

  useEffect(() => {
    if (!hasSelection || buscando) return;
    if (!alquilerRow.pagos || alquilerRow.pagos === '0.00') {
      if (alquilerRow.saldo)                 updateRow(0, 'pagos', String(alquilerRow.saldo));
      // Sugerir el pago mensual solo si aún no existe cta. cte. (contrato nuevo sin SA);
      // si la cta. cte. existe y está en cero, la tienda está al día y no se sugiere nada.
      else if (!alquilerRow.total && parseNumber(pagoMensual) > 0) updateRow(0, 'pagos', String(pagoMensual));
    }
    if (mantRow.saldo && (!mantRow.pagos || mantRow.pagos === '0.00')) {
      updateRow(1, 'pagos', String(mantRow.saldo));
    }
  }, [hasSelection, buscando, alquilerRow.saldo, alquilerRow.total, alquilerRow.pagos, mantRow.saldo, mantRow.pagos, pagoMensual, updateRow]);

  // Cargar padrón una vez cuando no hay tienda seleccionada
  useEffect(() => {
    if (hasSelection || padronLista.length > 0) return;
    setPadronCargando(true);
    Promise.all([
      mantenimientoService.getSituacionActual().catch(() => []),
      mantenimientoService.getPadron().catch(() => []),
    ]).then(([situacion, padron]) => {
      const sArr = Array.isArray(situacion) ? situacion : [];
      const pArr = Array.isArray(padron) ? padron : [];
      // Índice del padrón por puesto: enriquece los items de SituacionActual con la
      // moneda del contrato y los flags CANCELADO/PENDIENTE (SA no los tiene).
      // Tras una renovación una tienda tiene varios contratos: se indexa también por Reg
      // para que el recibo imprima el periodo del contrato que se está cobrando, y por
      // puesto se guarda el vigente (el de FechaFin más lejana), no uno cualquiera.
      const padronByReg = new Map(
        pArr.filter(p => p?.reg != null).map(p => [String(p.reg), p])
      );
      const padronByPuesto = new Map();
      for (const p of pArr) {
        const k = String(p?.puesto ?? '').trim().toLowerCase();
        if (!k) continue;
        const previo = padronByPuesto.get(k);
        if (!previo || new Date(p.fechaFin ?? 0) > new Date(previo.fechaFin ?? 0)) {
          padronByPuesto.set(k, p);
        }
      }
      const seen = new Set();
      const contratosVistos = new Set();
      const merged = [];
      for (const item of sArr) {
        const k = String(item?.tienda ?? item?.puesto ?? '').trim().toLowerCase();
        // Una fila por contrato (tienda + Reg): tras una renovación la tienda tiene el contrato
        // vigente y el anterior, que puede seguir debiendo.
        const kc = `${k}|${item?.reg ?? ''}`;
        if (!k || contratosVistos.has(kc)) continue;
        contratosVistos.add(kc);
        seen.add(k);
        const pf = (item?.reg != null && padronByReg.get(String(item.reg))) || padronByPuesto.get(k);
        merged.push(pf ? {
          ...item,
          // Nombre del cliente (inquilino) desde el padrón; SA puede traer el nombre del local
          nombre:               pf.nombre ?? item.nombre,
          inquilino:            pf.nombre ?? item.inquilino ?? item.nombre,
          moneda:               item.moneda ?? pf.moneda,
          dni:                  item.dni ?? pf.dni,
          ruc:                  item.ruc ?? pf.ruc,
          // El plazo y el pago mensual mandan sobre el recibo: se toman del mismo
          // contrato del que salió el Reg, no de otro contrato de la misma tienda.
          reg:                  item.reg ?? pf.reg,
          meses:                pf.numeroMeses ?? item.meses,
          pagoMensual:          pf.pagoMensual ?? item.pagoMensual,
          fechaInicio:          pf.fechaInicio ?? item.fechaInicio,
          fechaFin:             pf.fechaFin ?? item.fechaFin,
          cancelaAlquiler:      pf.cancelaAlquiler,
          cancelaMantenimiento: pf.cancelaMantenimiento,
        } : item);
      }
      for (const p of pArr) {
        const k = String(p?.puesto ?? '').trim().toLowerCase();
        if (!k || seen.has(k)) continue;
        merged.push({
          tienda: p.puesto, nombre: p.nombre, piso: p.pisoNombre ?? '', reg: p.reg ?? 0,
          situacion: 'ACTUAL', saldoDolares: null, totalDolares: null,
          // Datos del contrato: sin esto la moneda del pago quedaba en DÓLARES por defecto
          moneda: p.moneda, pagoMensual: p.pagoMensual, meses: p.numeroMeses,
          fechaInicio: p.fechaInicio, fechaFin: p.fechaFin,
          dni: p.dni, ruc: p.ruc, representanteLegal: p.representanteLegal,
          cancelaAlquiler: p.cancelaAlquiler, cancelaMantenimiento: p.cancelaMantenimiento,
        });
      }
      setPadronLista(merged);
    }).finally(() => setPadronCargando(false));
  }, [hasSelection]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let vivo = true;
    const leer = () => tipoCambioDiaService.obtenerVigente()
      .then((d) => { if (vivo) setTcDia(d); })
      .catch(() => { if (vivo) setTcDia(null); })
      .finally(() => { if (vivo) setTcDiaCargando(false); });
    leer();
    // Si se carga desde la cabecera sin salir de aquí, el cobro tiene que enterarse: el aviso
    // manda justo a hacer eso, y sin este oyente la pantalla seguía diciendo «no está cargado».
    window.addEventListener('galeia:tipo-cambio-dia', leer);
    return () => { vivo = false; window.removeEventListener('galeia:tipo-cambio-dia', leer); };
  }, []);

  // El cobro viaja con el valor del día; el servidor vuelve a comprobarlo antes de grabar.
  useEffect(() => {
    if (!tcDia || !esDolares) return;
    const actual = parseNumber(alquilerRow.tipoCambio);
    if (Math.abs(actual - Number(tcDia.valor)) > 0.00005) updateRow(0, 'tipoCambio', String(tcDia.valor));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tcDia, esDolares, alquilerRow.tipoCambio]);

  // Enfocar buscador al aparecer el panel
  useEffect(() => {
    if (!hasSelection && busquedaRef.current) {
      setTimeout(() => busquedaRef.current?.focus(), 100);
    }
  }, [hasSelection]);

  const padronFiltrado = useMemo(() => {
    const q = busquedaQ.trim().toLowerCase();
    if (!q) return padronLista;
    return padronLista.filter(item =>
      String(item.tienda ?? '').toLowerCase().includes(q) ||
      String(item.nombre ?? '').toLowerCase().includes(q) ||
      String(item.reg ?? '').toLowerCase().includes(q) ||
      String(item.piso ?? '').toLowerCase().includes(q)
    );
  }, [padronLista, busquedaQ]);

  const calcSoles   = () => { const p = parseNumber(alquilerRow.pagos), tc = parseNumber(alquilerRow.tipoCambio); if (tc > 0) updateRow(0, 'soles', String(dolaresASoles(p, tc))); };
  const calcDolares = () => { const s = parseNumber(alquilerRow.soles), tc = parseNumber(alquilerRow.tipoCambio); if (tc > 0) updateRow(0, 'pagos', String(solesADolares(s, tc))); };

  // Por qué está apagado el botón de grabar el alquiler, en palabras de mostrador.
  // El tipo de cambio va primero porque es el único que no se arregla en esta pantalla.
  // Sin tienda elegida no hace falta motivo: el formulario entero ni se muestra.
  const motivoSinGrabar = useMemo(() => {
    if (esDolares && !tcDiaCargando && !tcDia)
      return 'hoy no está cargado el tipo de cambio del día, y sin él no se puede convertir un cobro en dólares. '
        + (!puedeCargarTc
          ? 'Lo carga la administración: pídeselo y, cuando lo haya cargado, vuelve a abrir esta pantalla.'
          : puedeCorregirTc
            ? 'Cárgalo arriba, en el recuadro rojo «Sin cargar», o en Mantenimiento → Tipo de Cambio.'
            : 'Cárgalo arriba, en el recuadro rojo «Sin cargar».');
    if (alqSinDeuda && !chkAceptar)
      return 'la tienda no debe alquiler. Si vas a cobrar un adelanto, marca «Aceptar pago sin saldo», arriba junto a la fecha del recibo.';
    return null;
  }, [esDolares, tcDia, tcDiaCargando, puedeCargarTc, puedeCorregirTc, alqSinDeuda, chkAceptar]);

  const StepBadge = ({ n, color = 'primary' }) => (
    <span className={`badge bg-${color} rounded-pill me-2`} style={{ fontSize: '0.78rem', padding: '0.35em 0.7em' }}>
      Paso {n}
    </span>
  );

  const InfoField = ({ label, value, hint }) => (
    <div className="mb-3">
      <label className="form-label small fw-semibold text-secondary mb-1">{label}</label>
      <div className="c2-info-field d-flex align-items-center justify-content-between px-3 py-2 rounded-3">
        <span className="text-muted small d-none d-sm-inline"><i className="bi bi-lock-fill me-1 opacity-50" />Solo lectura</span>
        <span className="fw-bold fs-5 ms-auto">{value || <span className="text-muted fs-6">Sin saldo</span>}</span>
      </div>
      {hint && <div className="form-text">{hint}</div>}
    </div>
  );

  return (
    <div className="container-fluid cobranza2-page py-2 py-md-3">
      <Breadcrumb
        items={[
          { label: 'Mantenimiento', path: '/mantenimiento' },
          { label: 'Padrón', path: '/mantenimiento/padron-tiendas' },
          { label: 'Ver Padrón', path: '/mantenimiento/padron-tiendas/ver-padron' },
          { label: 'Cobranza', path: '/mantenimiento/padron-tiendas/ver-padron/cobranza' },
        ]}
      />

      {/* ── Banner de tienda ────────────────────────────────────────────────── */}
      <div className={`c2-tienda-banner mb-3 px-3 px-md-4 py-3 rounded-4 shadow-sm ${hasSelection ? 'c2-banner-ok' : 'c2-banner-warn'}`}>
        <div className="d-flex align-items-center gap-2 gap-md-3 mb-2">
          <i className={`bi flex-shrink-0 ${hasSelection ? 'bi-shop fs-4' : 'bi-exclamation-circle fs-4'}`} />
          {hasSelection ? (
            <div className="min-w-0">
              <div className="fw-bold" style={{ fontSize: '0.97rem', lineHeight: 1.3 }}>
                {tienda}{reg ? ` — Reg. ${reg}` : ''} &nbsp;·&nbsp; {inquilino || 'Sin inquilino'}
              </div>
              <div className="small opacity-75">
                {piso ? `Piso: ${piso}` : ''}{piso && dni ? '  ·  ' : ''}{dni ? `DNI: ${dni}` : ''}
              </div>
            </div>
          ) : (
            <div>
              <div className="fw-bold">Selecciona una tienda</div>
              <div className="small opacity-75">Busca por número de tienda, nombre o N° de registro en la tabla de abajo</div>
            </div>
          )}
        </div>
        <div className="d-flex gap-2 flex-wrap align-items-center">
          <div className="input-group input-group-sm" style={{ width: 250 }}>
            <input
              type="text"
              className="form-control"
              placeholder="Recibo (CO-00014 o 14)"
              aria-label="Número de recibo a reimprimir"
              value={numeroReimprimir}
              onChange={(e) => setNumeroReimprimir(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') reimpresion.reimprimir(numeroReimprimir); }}
            />
            <button
              className="btn btn-light fw-medium"
              type="button"
              disabled={reimpresion.buscando || !numeroReimprimir.trim()}
              onClick={() => reimpresion.reimprimir(numeroReimprimir)}
              title="Vuelve a imprimir el recibo tal como se emitió"
            >
              {reimpresion.buscando ? <ButtonSpinner /> : <i className="bi bi-printer me-1" />}Reimprimir
            </button>
          </div>
          <button className="btn btn-sm btn-outline-light fw-medium" onClick={() => navigate('/mantenimiento/padron-tiendas/ver-padron')}>
            <i className="bi bi-arrow-left-circle me-1" />Cambiar tienda
          </button>
          {hasSelection && anulados.length > 0 && (
            <button
              type="button"
              className="btn btn-sm btn-outline-light fw-medium"
              onClick={() => setShowAnulados(true)}
              title="Recibos de este contrato que se anularon (alquiler y mantenimiento)"
            >
              <i className="bi bi-slash-circle me-1" />Ver anulados
              <span className="badge text-bg-light text-dark ms-1">{anulados.length}</span>
            </button>
          )}
          <button className="btn btn-sm btn-outline-light" onClick={() => setShowAyuda(true)}>
            <i className="bi bi-question-circle me-1" /><span className="d-none d-sm-inline">Ayuda</span>
          </button>
          <button className="btn btn-sm btn-outline-light" onClick={() => { setTiendaSel(null); handleNuevo(); }}>
            <i className="bi bi-arrow-counterclockwise me-1" /><span className="d-none d-sm-inline">Reiniciar</span>
          </button>
        </div>
        {reimpresion.error && <div className="small mt-2 fw-semibold"><i className="bi bi-exclamation-triangle me-1" />{reimpresion.error}</div>}
      </div>

      {/* ── Guía de pasos ───────────────────────────────────────────────────── */}
      <div className="c2-steps-guide d-flex align-items-stretch gap-0 mb-3 rounded-4 overflow-hidden shadow-sm bg-white">
        <div className={`c2-step flex-fill px-3 py-2 ${hasSelection ? 'c2-step-done' : 'c2-step-active'}`}>
          <div className="c2-step-num">1</div>
          <div className="c2-step-title">Tienda</div>
          <div className="c2-step-desc d-none d-md-block">{hasSelection ? 'Cargada correctamente' : 'Busca y selecciona abajo'}</div>
        </div>
        <div className="c2-step-sep" />
        <div className={`c2-step flex-fill px-3 py-2 ${hasSelection && !buscando ? 'c2-step-active' : ''}`}>
          <div className="c2-step-num">2</div>
          <div className="c2-step-title">Verificar montos</div>
          <div className="c2-step-desc d-none d-md-block">Campos auto-cargados; ajusta si es necesario</div>
        </div>
        <div className="c2-step-sep" />
        <div className="c2-step flex-fill px-3 py-2">
          <div className="c2-step-num">3</div>
          <div className="c2-step-title">Grabar</div>
          <div className="c2-step-desc d-none d-md-block">Alquiler y/o mantenimiento por separado</div>
        </div>
      </div>

      {/* ── Alertas de estado ────────────────────────────────────────────────── */}
      {buscando && hasSelection && (
        <div className="alert alert-info d-flex align-items-center gap-2 mb-3 rounded-4 py-2">
          <span className="spinner-border spinner-border-sm flex-shrink-0" />
          <span><strong>Cargando datos de la tienda...</strong></span>
        </div>
      )}
      {!buscando && hasSelection && !hasSaldo && saldoCuotasAlq === 0 && hasPagoMensual && !alqSinDeuda && (
        <div className="alert alert-info d-flex align-items-center gap-2 mb-3 rounded-4 py-2">
          <i className="bi bi-info-circle-fill flex-shrink-0" />
          <span className="small">Sin saldo en cta. cte. Se usó el <strong>pago mensual ({monedaLabel} {fmt(pagoMensual)})</strong> como monto sugerido.</span>
        </div>
      )}
      {sinDatos && (
        <div className="alert alert-warning d-flex align-items-center gap-2 mb-3 rounded-4 py-2">
          <i className="bi bi-exclamation-triangle-fill flex-shrink-0" />
          <span className="small"><strong>Sin datos de pago.</strong> La tienda no tiene saldo ni pago mensual. Revisa el registro en el padrón.</span>
        </div>
      )}

      {/* ── Fecha del recibo y adelanto ──────────────────────────────────────── */}
      {hasSelection && (
        <div className={`c2-aceptar-banner d-flex flex-wrap align-items-center gap-3 px-3 px-md-4 py-2 rounded-4 mb-3 shadow-sm ${chkAceptar ? 'c2-aceptar-pending' : 'c2-opciones'}`}>
          <div className="d-flex align-items-center gap-2">
            <label htmlFor="c2FechaRecibo" className="small fw-semibold text-secondary mb-0">
              <i className="bi bi-calendar-event me-1" />Fecha del recibo
            </label>
            {puedeElegirFecha ? (
              <input
                id="c2FechaRecibo"
                type="date"
                className="form-control form-control-sm"
                style={{ width: 150 }}
                value={fechaManual ? fecha : toLocalISODate()}
                max={toLocalISODate()}
                onChange={(e) => cambiarFecha(e.target.value)}
                title="Como administrador puede registrar un cobro de otro día (nunca uno futuro)."
              />
            ) : (
              <span className="fw-semibold small" id="c2FechaRecibo">
                {fechaCorta(toLocalISODate())} <span className="text-muted fw-normal">(hoy)</span>
              </span>
            )}
            {fechaManual && <span className="badge text-bg-warning">Otro día</span>}
          </div>
          <div className="form-check mb-0 ms-md-auto">
            <input
              className="form-check-input"
              type="checkbox"
              id="chkAceptarSaldos"
              checked={chkAceptar}
              onChange={(e) => setChkAceptar(e.target.checked)}
            />
            <label
              htmlFor="chkAceptarSaldos"
              className="form-check-label small fw-semibold"
              style={{ cursor: 'pointer' }}
              title="Solo cuando la tienda no debe nada. Con saldo pendiente nunca se cobra más que el saldo."
            >
              Aceptar pago sin saldo <span className="fw-normal text-muted">(adelanto)</span>
            </label>
          </div>
        </div>
      )}

      {/* ── Panel búsqueda inline — visible cuando no hay tienda seleccionada ── */}
      {!hasSelection && (
        <div className="card border-0 shadow-sm rounded-4 mb-3">
          <div className="card-header c2-card-header-blue d-flex align-items-center gap-2 rounded-top-4 py-2">
            <i className="bi bi-search text-white flex-shrink-0" />
            <span className="fw-semibold text-white">Buscar tienda para cobrar</span>
            {padronCargando && <span className="spinner-border spinner-border-sm text-white ms-2" role="status" />}
            {!padronCargando && padronLista.length > 0 && (
              <span className="badge bg-white text-primary fw-semibold ms-auto" style={{ fontSize: '0.75rem' }}>
                {padronLista.length} tiendas
              </span>
            )}
          </div>
          <div className="card-body p-3">
            <div className="input-group input-group-sm mb-3">
              <span className="input-group-text bg-light">
                <i className="bi bi-search text-secondary" />
              </span>
              <input
                ref={busquedaRef}
                type="text"
                className="form-control"
                placeholder="Filtrar por número de tienda, nombre de inquilino, N° registro o nivel…"
                value={busquedaQ}
                onChange={e => setBusquedaQ(e.target.value)}
              />
              {busquedaQ && (
                <button className="btn btn-outline-secondary" type="button" onClick={() => setBusquedaQ('')}>
                  <i className="bi bi-x" />
                </button>
              )}
            </div>

            {padronCargando ? (
              <div className="text-center py-5 text-muted small">
                <ButtonSpinner />
                Cargando tiendas…
              </div>
            ) : padronLista.length === 0 ? (
              <div className="alert alert-warning text-center small mb-2">
                <i className="bi bi-exclamation-triangle me-2" />
                No se pudo obtener el padrón. Verifica tu conexión o vuelve más tarde.
              </div>
            ) : padronFiltrado.length === 0 ? (
              <div className="alert alert-light text-center small mb-2">
                No se encontraron tiendas para <strong>"{busquedaQ}"</strong>.
              </div>
            ) : (
              <div style={{ maxHeight: '45vh', overflowY: 'auto' }}>
                <table className="table table-hover table-sm table-bordered small mb-0">
                  <thead className="table-secondary sticky-top">
                    <tr>
                      <th style={{ width: '80px' }}>Tienda</th>
                      <th className="d-none d-sm-table-cell" style={{ width: '70px' }}>Reg</th>
                      <th>Nombre / Inquilino</th>
                      <th className="d-none d-sm-table-cell" style={{ width: '80px' }}>Nivel</th>
                      <th className="d-none d-md-table-cell text-center" style={{ width: '90px' }}>Situación</th>
                      <th className="d-none d-md-table-cell text-end" style={{ width: '120px' }} title="Saldo del alquiler en la moneda del contrato">Alquiler</th>
                      <th className="d-none d-md-table-cell text-end" style={{ width: '100px' }} title="Saldo de mantenimiento (soles)">Mant. S/</th>
                    </tr>
                  </thead>
                  <tbody>
                    {padronFiltrado.map((item, idx) => (
                      <tr
                        key={`${item.tienda ?? 'x'}-${item.reg ?? idx}-${idx}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => { setTiendaSel(item); hooks.handleSelectTiendaFromModal(item); }}
                        className="align-middle"
                        title="Clic para seleccionar esta tienda"
                      >
                        <td className="fw-bold text-primary">{item.tienda}</td>
                        <td className="d-none d-sm-table-cell">{item.reg || '—'}</td>
                        <td>{item.nombre || '—'}</td>
                        <td className="d-none d-sm-table-cell text-center">{item.piso ?? '—'}</td>
                        <td className="d-none d-md-table-cell text-center">
                          {item.situacion
                            ? <span className={`badge ${String(item.situacion).toUpperCase() === 'VENCIDO' ? 'bg-danger' : String(item.situacion).toUpperCase() === 'FUTURO' ? 'bg-warning text-dark' : 'bg-success'}`}>{String(item.situacion).toUpperCase() === 'FUTURO' ? 'A FUTURO' : item.situacion}</span>
                            : '—'}
                        </td>
                        <td className="d-none d-md-table-cell text-end">
                          {item.origen != null
                            ? (() => {
                                const saldo = Number(item.saldoSoles || 0) + Number(item.saldoDolares || 0);
                                const sim = String(item.moneda ?? '').toUpperCase().startsWith('D') ? 'US$' : 'S/';
                                return <span className={saldo > 0.005 ? 'text-danger fw-semibold' : 'text-success'}>{sim} {fmt(saldo)}</span>;
                              })()
                            : '—'}
                        </td>
                        <td className="d-none d-md-table-cell text-end">
                          {item.saldoMantenimiento != null
                            ? <span className={Number(item.saldoMantenimiento) > 0.005 ? 'text-danger fw-semibold' : 'text-success'}>{fmt(item.saldoMantenimiento)}</span>
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="d-flex justify-content-between align-items-center mt-2 pt-1">
              <span className="text-muted small">
                {padronCargando
                  ? 'Cargando…'
                  : `${padronFiltrado.length} tienda${padronFiltrado.length !== 1 ? 's' : ''}${busquedaQ ? ' filtradas' : ''}`}
              </span>
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => navigate('/mantenimiento/padron-tiendas/ver-padron')}
              >
                <i className="bi bi-arrow-left me-1" />Ir al Padrón
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Contenido principal (formularios) — visible cuando hay tienda ──── */}
      {hasSelection && <div className="row gx-3 gy-3">

        {/* Sidebar: datos de tienda — visible solo en lg+ */}
        <div className="d-none d-lg-block col-lg-3">
          <div className="card border-0 shadow-sm h-100 rounded-4">
            <div className="card-header bg-white border-bottom fw-semibold rounded-top-4 py-2">
              <i className="bi bi-building me-2 text-secondary" />Datos de la tienda
            </div>
            <div className="card-body p-3">
              {[
                { icon: 'bi-shop',            label: 'Tienda',     value: tienda },
                { icon: 'bi-hash',            label: 'Reg.',       value: reg },
                { icon: 'bi-person-fill',     label: 'Inquilino',  value: inquilino },
                { icon: 'bi-card-text',       label: 'DNI',        value: dni },
                { icon: 'bi-layers',          label: 'Piso',       value: piso },
                { icon: 'bi-currency-dollar', label: 'Pago mens.', value: pagoMensual ? `${monedaLabel} ${fmt(pagoMensual)}` : null },
              ].map(({ icon, label, value }) => (
                <div key={label} className="c2-dato d-flex align-items-center gap-2 mb-2 px-2 py-2 rounded-3">
                  <i className={`bi ${icon} text-secondary flex-shrink-0`} style={{ width: 16 }} />
                  <span className="text-secondary small">{label}</span>
                  <span className="ms-auto fw-semibold small text-end">{value || <span className="text-muted">—</span>}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Datos compactos — visible solo en mobile/tablet (< lg) */}
        {hasSelection && (
          <div className="d-lg-none col-12">
            <div className="c2-datos-strip d-flex flex-wrap align-items-center gap-2 px-3 py-2 rounded-3 bg-light border">
              <span className="small text-muted"><i className="bi bi-shop me-1 text-secondary" /><strong>{tienda}</strong>{reg ? ` (Reg.${reg})` : ''}</span>
              {inquilino && <span className="small text-muted">· {inquilino}</span>}
              {piso && <span className="badge bg-light text-secondary border"><i className="bi bi-layers me-1" />{piso}</span>}
              {pagoMensual && (
                <span className="badge bg-primary ms-auto">
                  <i className="bi bi-currency-dollar me-1" />{monedaLabel} {fmt(pagoMensual)} /mes
                </span>
              )}
            </div>
          </div>
        )}

        {/* Columna de formularios */}
        <div className="col-12 col-lg-9">
          <div className="row gx-3 gy-3">

            {/* ── Alquiler ────────────────────────────────────────────────── */}
            <div className="col-12 col-md-6">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-header c2-card-header-blue d-flex align-items-center gap-2 rounded-top-4 py-2 py-md-3">
                  <StepBadge n={2} color="light" />
                  <span className="fw-semibold text-white">Cobro de Alquiler</span>
                </div>
                <div className="card-body p-3">

                  <InfoField
                    label="Deuda pendiente de alquiler"
                    value={deudaAlquiler > 0 ? `${monedaLabel} ${fmt(deudaAlquiler)}` : null}
                    hint={tieneCuotasAlq
                      ? (deudasPendientes.length > 0
                          ? `Suma de ${deudasPendientes.length} cuota(s) pendiente(s).`
                          : 'Todas las cuotas de este contrato están pagadas.')
                      : 'Contrato sin cuotas: meses × pago mensual menos lo pagado, como FoxPro.'}
                  />

                  {alqSinDeuda && (
                    <div className="alert alert-success d-flex align-items-center gap-2 py-2 mb-3 rounded-3">
                      <i className="bi bi-check-circle-fill flex-shrink-0" />
                      <span className="small"><strong>Alquiler al día.</strong> No hay saldo ni cuotas pendientes. Para cobrar un adelanto marque «Aceptar pago sin saldo».</span>
                    </div>
                  )}

                  {/* Cuotas mensuales generadas — seleccionables para pago */}
                  <CobranzasDeudasList
                    deudas={deudasPendientes}
                    seleccionadas={deudasSeleccionadas}
                    onToggle={handleToggleDeuda}
                    onToggleAll={handleToggleTodasDeudas}
                    cargando={cargandoDeudas}
                    montos={montosDeuda}
                    onMontoChange={handleMontoDeuda}
                  />

                  {/* La moneda NO se elige: la define el contrato (el backend también la impone) */}
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary mb-1">Moneda del contrato</label>
                    <div className="c2-info-field d-flex align-items-center justify-content-between px-3 py-2 rounded-3">
                      <span className="text-muted small"><i className="bi bi-lock-fill me-1 opacity-50" />Definida en el contrato</span>
                      <span className="fw-bold" data-testid="moneda-contrato">{esDolares ? 'Dólares ($)' : 'Soles (S/)'}</span>
                    </div>
                    <div className="form-text">El cobro se registra en esta moneda.</div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="cobranza2-monto-que-paga-ahora" className="form-label small fw-semibold text-secondary mb-1">
                      Monto que paga ahora ({monedaLabel}) <span className="text-danger">*</span>
                    </label>
                    <input id="cobranza2-monto-que-paga-ahora"
                      type="number" min="0" step="0.01"
                      className="form-control form-control-lg text-end c2-input-main"
                      value={alquilerRow.pagos || ''}
                      onChange={(e) => updateRow(0, 'pagos', e.target.value)}
                      placeholder="0.00"
                    />
                    {recAlquiler && (
                      <div className="d-flex justify-content-between align-items-center mt-1">
                        <span className="form-text">
                          {tieneCuotasAlq || alquilerRow.saldo ? 'Saldo' : 'Pago mensual'}: {monedaLabel} {fmt(recAlquiler)}
                        </span>
                        <button type="button" className="btn btn-link btn-sm p-0 text-primary"
                          onClick={() => updateRow(0, 'pagos', String(recAlquiler))}>
                          Usar monto
                        </button>
                      </div>
                    )}
                  </div>

                  {/* TC — solo cuando es en dólares */}
                  {esDolares && (
                    <div className="c2-tc-section p-3 rounded-3 mb-3">
                      <div className="small fw-semibold text-secondary mb-2">
                        <i className="bi bi-arrow-left-right me-1" />Tipo de cambio del día
                      </div>
                      {tcDiaCargando ? (
                        <div className="alert alert-light border py-2 px-2 mb-2" style={{ fontSize: '0.77rem' }}>
                          <ButtonSpinner />Consultando el tipo de cambio del día…
                        </div>
                      ) : tcDia ? (
                        <div className="alert alert-success py-2 px-2 mb-2" style={{ fontSize: '0.79rem' }}>
                          <div className="d-flex justify-content-between align-items-center gap-2">
                            <span>
                              <i className="bi bi-check-circle me-1" />
                              <strong>S/ {Number(tcDia.valor).toFixed(4)}</strong> por dólar
                            </span>
                            <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                              N° {tcDia.tipoCambioDiaId} · {fechaCorta(tcDia.fecha)}
                            </span>
                          </div>
                          <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
                            El recibo guarda este número.{' '}
                            {puedeCorregirTc
                              ? 'Para cambiarlo: Mantenimiento → Tipo de Cambio.'
                              : 'Si no es el correcto, avisa a la administración.'}
                          </div>
                        </div>
                      ) : (
                        // Aquí solo el estado: dónde cargarlo lo dice el aviso pegado al botón de
                        // grabar, que es donde se mira cuando no deja. Repetido aquí se leía dos veces.
                        <div className="alert alert-warning py-2 px-2 mb-2" style={{ fontSize: '0.79rem' }}>
                          <i className="bi bi-exclamation-triangle me-1" />
                          <strong>Sin cargar hoy:</strong> no hay con qué convertir el cobro en dólares.
                        </div>
                      )}
                      <div className="row g-2">
                        <div className="col-12">
                          <label htmlFor="cobranza2-equivalente-en-s-solo-si-pag" className="form-label small text-secondary mb-1">
                            Equivalente en S/ <span className="text-muted fw-normal">— solo si paga en soles</span>
                          </label>
                          <div className="input-group input-group-sm">
                            <input id="cobranza2-equivalente-en-s-solo-si-pag"
                              type="number" className="form-control text-end"
                              value={alquilerRow.soles || ''}
                              onChange={(e) => updateRow(0, 'soles', e.target.value)}
                              placeholder="0.00"
                            />
                            <button className="btn btn-outline-info" type="button" onClick={calcSoles}
                              title="Calcula soles a partir del monto en $ y el tipo de cambio">
                              <i className="bi bi-calculator" /><span className="d-none d-sm-inline ms-1">US$ → S/</span>
                            </button>
                            <button className="btn btn-outline-warning" type="button" onClick={calcDolares}
                              title="Calcula dólares a partir del monto en S/ y el tipo de cambio">
                              <i className="bi bi-calculator" /><span className="d-none d-sm-inline ms-1">S/ → $</span>
                            </button>
                          </div>
                          <div className="form-text">
                            <strong>US$ → S/:</strong> US$ × TC.&nbsp;<strong>S/ → US$:</strong> S/ ÷ TC.
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Por qué no se puede grabar. Un botón apagado sin explicación deja al usuario
                      pulsando y sin saber qué le falta; el motivo va pegado al botón, no arriba. */}
                  {soloConsulta ? (
                    <div className="alert alert-secondary py-2 px-3 mb-2" style={{ fontSize: '0.82rem' }}>
                      <i className="bi bi-eye me-1" />{MOTIVO_SOLO_CONSULTA}
                    </div>
                  ) : motivoSinGrabar && (
                    <div className="alert alert-warning py-2 px-3 mb-2" style={{ fontSize: '0.82rem' }}>
                      <i className="bi bi-info-circle-fill me-1" />
                      <strong>No se puede grabar todavía:</strong> {motivoSinGrabar}
                    </div>
                  )}

                  <button className="btn btn-primary btn-lg w-100" type="button"
                    onClick={async () => {
                      const result = await handleGrabarAlquileres();
                      if (result?.cleared)
                        setClearedOnPay(`Pago de alquiler registrado. Tienda ${tienda}${reg ? ` — Reg. ${reg}` : ''} marcada como CANCELADA.`);
                    }}
                    disabled={soloConsulta || grabando || !hasSelection || (alqSinDeuda && !chkAceptar) || (esDolares && !tcDia)}
                    title={soloConsulta ? MOTIVO_SOLO_CONSULTA : motivoSinGrabar ? `No se puede grabar todavía: ${motivoSinGrabar}` : undefined}
                  >
                    {grabando
                      ? <><ButtonSpinner />Guardando...</>
                      : <><i className="bi bi-check2-circle me-2" />Grabar alquiler</>}
                  </button>
                </div>
              </div>
            </div>

            {/* ── Mantenimiento ───────────────────────────────────────────── */}
            <div className="col-12 col-md-6">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-header c2-card-header-green d-flex align-items-center gap-2 rounded-top-4 py-2 py-md-3">
                  <StepBadge n={3} color="light" />
                  <span className="fw-semibold text-white">Cobro de Mantenimiento</span>
                </div>
                <div className="card-body p-3">

                  <InfoField
                    label="Deuda pendiente de mantenimiento"
                    value={deudaMant > 0 ? `S/ ${fmt(deudaMant)}` : null}
                    hint={tieneCuotasMant
                      ? (deudasPendientesMant.length > 0
                          ? `Suma de ${deudasPendientesMant.length} cuota(s) pendiente(s).`
                          : 'Todas las cuotas de este contrato están pagadas.')
                      : 'Contrato sin cuotas generadas: calculado desde cuenta corriente.'}
                  />

                  {mantSinDeuda && (
                    <div className="alert alert-success d-flex align-items-center gap-2 py-2 mb-3 rounded-3">
                      <i className="bi bi-check-circle-fill flex-shrink-0" />
                      <span className="small"><strong>Mantenimiento al día.</strong> No hay saldo ni cuotas pendientes. Para cobrar un adelanto marque «Aceptar pago sin saldo».</span>
                    </div>
                  )}

                  {/* Cuotas de mantenimiento — seleccionables para pago parcial */}
                  <CobranzasDeudasList
                    deudas={deudasPendientesMant}
                    seleccionadas={deudasSeleccionadasMant}
                    onToggle={handleToggleDeudaMant}
                    onToggleAll={handleToggleTodasDeudasMant}
                    cargando={cargandoDeudasMant}
                    montos={montosDeudaMant}
                    onMontoChange={handleMontoDeudaMant}
                  />

                  {/* Sin cuotas y sin saldo el panel quedaba vacío: el cajero no sabía si la
                      tienda no debe nada o si el mantenimiento del mes no se llegó a generar.
                      El contrato que SÍ tiene cuotas, aunque estén todas pagadas, no entra aquí:
                      el aviso contradecía al de arriba en cuanto se terminaba de cobrar. */}
                  {hasSelection && !buscando && !cargandoDeudasMant && !tieneCuotasMant
                    && deudasPendientesMant.length === 0 && !mantSinDeuda && deudaMant <= 0 && (
                    <div className="alert alert-light border d-flex align-items-start gap-2 py-2 mb-3 rounded-3">
                      <i className="bi bi-info-circle text-secondary flex-shrink-0 mt-1" />
                      <span className="small text-secondary">
                        Esta tienda no tiene cuotas de mantenimiento generadas. Se generan en
                        <strong> Comprobantes → Gastos de Mantenimiento</strong>.
                      </span>
                    </div>
                  )}

                  <div className="mb-3">
                    <label htmlFor="cobranza2-monto-que-paga-ahora-s" className="form-label small fw-semibold text-secondary mb-1">
                      Monto que paga ahora (S/) <span className="text-danger">*</span>
                    </label>
                    <input id="cobranza2-monto-que-paga-ahora-s"
                      type="number" min="0" step="0.01"
                      className="form-control form-control-lg text-end c2-input-main c2-input-green"
                      value={mantRow.pagos || ''}
                      onChange={(e) => updateRow(1, 'pagos', e.target.value)}
                      placeholder="0.00"
                    />
                    {recMant && (
                      <div className="d-flex justify-content-between align-items-center mt-1">
                        <span className="form-text">Saldo: S/ {fmt(recMant)}</span>
                        <button type="button" className="btn btn-link btn-sm p-0 text-success"
                          onClick={() => updateRow(1, 'pagos', String(recMant))}>
                          Usar monto
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label htmlFor="cobranza2-fecha-de-vencimiento" className="form-label small fw-semibold text-secondary mb-1">Fecha de vencimiento</label>
                    <input id="cobranza2-fecha-de-vencimiento"
                      type="date" className="form-control"
                      value={fechaVencMant}
                      onChange={(e) => setFechaVencMant(e.target.value)}
                    />
                    <div className="form-text">Fecha límite de pago del mantenimiento.</div>
                  </div>

                  <button className="btn btn-success btn-lg w-100" type="button"
                    onClick={async () => {
                      const result = await handleGrabarMantenimiento();
                      if (result?.cleared)
                        setClearedOnPay(`Pago de mantenimiento registrado. Tienda ${tienda}${reg ? ` — Reg. ${reg}` : ''} marcada como CANCELADA.`);
                    }}
                    disabled={soloConsulta || grabando || !hasSelection || (mantSinDeuda && !chkAceptar)}
                    title={soloConsulta ? MOTIVO_SOLO_CONSULTA : mantSinDeuda && !chkAceptar ? 'La tienda no tiene deuda de mantenimiento pendiente' : undefined}
                  >
                    {grabando
                      ? <><ButtonSpinner />Guardando...</>
                      : <><i className="bi bi-check2-circle me-2" />Grabar mantenimiento</>}
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* ── Observaciones (colapsable) ──────────────────────────────────── */}
          <details className="mt-3">
            <summary className="c2-notes-summary d-flex align-items-center gap-2 px-3 py-2 rounded-4 bg-white shadow-sm border-0">
              <i className="bi bi-chat-left-text text-secondary" />
              <span className="fw-semibold small">Observaciones y notas <span className="text-muted fw-normal">(opcional)</span></span>
            </summary>
            <div className="c2-notes-body mt-2 p-3 bg-white rounded-4 shadow-sm">
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label htmlFor="cobranza2-observaciones" className="form-label small fw-semibold text-secondary">Observaciones</label>
                  <textarea id="cobranza2-observaciones" className="form-control form-control-sm" rows="3" value={obs}
                    onChange={(e) => setObs(e.target.value)} placeholder="Comentario sobre este pago..." />
                </div>
                <div className="col-12 col-md-6">
                  <label htmlFor="cobranza2-nota-interna" className="form-label small fw-semibold text-secondary">Nota del recibo <span className="fw-normal">(se guarda y se imprime)</span></label>
                  <textarea id="cobranza2-nota-interna" className="form-control form-control-sm" rows="3" value={nota}
                    onChange={(e) => setNota(e.target.value)} maxLength={300} placeholder="Nota que sale en el recibo..." />
                </div>
              </div>
            </div>
          </details>
        </div>
      </div>}

      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['cobranza2']} />

      {/* Antes de la reimpresión: si se reimprime un anulado desde aquí, el recibo se abre por encima de esta lista. */}
      <ModalAnuladosContrato
        show={showAnulados && anulados.length > 0}
        onClose={() => setShowAnulados(false)}
        anulados={anulados}
        tienda={tienda}
        reg={reg}
        inquilino={inquilino}
        onReimprimir={(recibo) => reimpresion.reimprimir(recibo)}
      />

      {reimpresion.modales}

      <ModalReciboCobranza
        show={reciboModal?.show}
        recibo={reciboModal?.data}
        onClose={() => {
          setReciboModal({ show: false, data: null });
          if (clearedOnPay) {
            navigate('/mantenimiento/padron-tiendas/ver-padron', {
              state: { successMessage: clearedOnPay },
            });
          }
        }}
      />

      {/* P-12: sobre, gráfico, ratios, saldos con R3 y consolidado (estaban en la pantalla de Cobranzas anterior) */}
      <ReportesCobranza hooks={hooks} />

      {toast.show && (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1100 }}>
          <div
            className={`toast show align-items-center text-white border-0 rounded-3 shadow-lg ${toast.type === 'success' ? 'bg-success' : 'bg-danger'}`}
            style={{ minWidth: '280px', maxWidth: '90vw' }}
          >
            <div className="d-flex">
              <div className="toast-body fw-semibold d-flex align-items-center gap-2">
                <i className={`bi fs-5 flex-shrink-0 ${toast.type === 'success' ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}`} />
                <span>
                  {toast.message}
                  {toast.recibo && (
                    <span className="ms-2 badge bg-white text-success fw-bold">Recibo: {toast.recibo}</span>
                  )}
                </span>
              </div>
              <button type="button" className="btn-close btn-close-white me-2 m-auto" onClick={hideToast} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cobranza2Page;
