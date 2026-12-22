import { useState, useCallback, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';
import { mantenimientoService } from '../../../../api/services';
import cobranzasService from '../../../../api/services/cobranzasService';
import { logError } from '../../../../utils/errorLog';
import { saldoCuota, montoACobrar } from '../utils/cuotas';
import { toLocalISODate } from '../../../../utils/formatters';
import { conMotivoSiCajaCerrada } from '../../../../utils/cajaCerrada';

/** Clave única de un pedido de cobro (M-01). */
const nuevaClavePedido = () => (globalThis.crypto?.randomUUID
  ? globalThis.crypto.randomUUID()
  : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`);

const TODAY = new Date().toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
// Se calcula en cada uso: una constante del módulo se quedaba con el día en que se abrió la app.
const todayISO = () => toLocalISODate();

const parseNumber = (val) => {
  const raw = val === null || val === undefined ? '' : String(val).trim().replace(',', '.');
  const parsed = parseFloat(raw);
  return Number.isNaN(parsed) ? 0 : parsed;
};

/**
 * Cobro mayor que la deuda (FoxPro: «El monto ingresado es mayor al SALDO»). Con saldo
 * pendiente nunca se cobra de más; con el saldo en cero solo pasa un adelanto marcado a
 * propósito. El servidor aplica la misma regla.
 */
const errorExceso = (pagos, deuda, aceptarSinSaldo, simbolo) => {
  if (!(pagos - deuda > 0.005)) return null;
  if (deuda > 0.005) {
    return `El monto (${simbolo} ${pagos.toFixed(2)}) es mayor que el saldo pendiente (${simbolo} ${deuda.toFixed(2)}).`;
  }
  if (!aceptarSinSaldo) {
    return 'La tienda no tiene saldo pendiente. Para registrar un adelanto marque «Aceptar pago sin saldo».';
  }
  return null;
};

/** Fecha del recibo con la hora actual de la PC: el recibo imprimía siempre las 19:00. */
const fechaConHora = (fechaIso) => {
  const dia = String(fechaIso || toLocalISODate()).slice(0, 10);
  const ahora = new Date();
  const hh = String(ahora.getHours()).padStart(2, '0');
  const mm = String(ahora.getMinutes()).padStart(2, '0');
  const ss = String(ahora.getSeconds()).padStart(2, '0');
  return `${dia}T${hh}:${mm}:${ss}`;
};

const EMPTY_ROWS = () => [
  { grupo: 'Alquileres', total: '', aCta: '', saldo: '', pagos: '0.00', moneda: 'DOLARES', tipoCambio: '0.00', soles: '0.00' },
  { grupo: 'Mantenimiento', total: '', aCta: '', saldo: '', pagos: '0.00', moneda: '', tipoCambio: '', soles: '' },
];

/** Normaliza cualquier formato de fecha a YYYY-MM-DD (o '' si vacÃ­o). */
const parseFecha = (val) => {
  if (!val) return '';
  if (typeof val === 'string') {
    if (val.includes('T')) return val.split('T')[0];
    if (val.includes('/')) { const [d, m, y] = val.split('/'); return `${y}-${m}-${d}`; }
  }
  return String(val);
};

function calcRatios(nMeses, total, aCta, fInicio) {
  if (!total || parseFloat(total) === 0) return { r1: '', r2: '', r3: '' };
  const nm = parseFloat(nMeses) || 0;
  const tot = parseFloat(total) || 0;
  const aCt = parseFloat(aCta) || 0;
  const r1 = parseFloat(((aCt * nm) / tot).toFixed(4));
  const r2 = parseFloat((nm - r1).toFixed(4));
  let r3 = '';
  if (fInicio) {
    const start = new Date(fInicio);
    const redo = (new Date() - start) / (1000 * 60 * 60 * 24 * 30);
    const redo1 = redo - Math.floor(redo) !== 0 ? Math.floor(redo) + 1 : redo;
    r3 = parseFloat((redo1 - r1).toFixed(4));
  }
  return { r1: String(r1), r2: String(r2), r3: r3 === '' ? '' : String(r3) };
}

export const useCobranzas = (tiendaData) => {
  const [recibo, setRecibo] = useState('');
  const [fecha, setFecha] = useState(todayISO);
  const [tienda, setTienda] = useState('');
  const [dni, setDni] = useState('');
  const [nMeses, setNMeses] = useState('');
  const [pagoMensual, setPagoMensual] = useState('');
  const [inquilino, setInquilino] = useState('');
  const [reg, setReg] = useState('');
  const [piso, setPiso] = useState('');
  const [ruc, setRuc] = useState('');
  const [repLegal, setRepLegal] = useState('');
  const [fInicio, setFInicio] = useState('');
  const [fFinal, setFFinal] = useState('');
  const [hasta, setHasta] = useState('');
  const [fechaVencMant, setFechaVencMant] = useState(todayISO);
  const [rows, setRows] = useState(EMPTY_ROWS);
  const [obs, setObs] = useState('');
  const [nota, setNota] = useState('');
  // FoxPro Check6 «Para aceptar los pagos cuando saldo es igual a 0»: solo habilita un
  // adelanto cuando la tienda no debe nada. Venía marcada y dejaba cobrar de más.
  const [chkAceptar, setChkAceptar] = useState(false);
  // La fecha solo se envía si un administrador la cambió; si no, el servidor pone la de hoy
  // en Lima (una pantalla abierta desde ayer mandaría la fecha de ayer).
  const [fechaManual, setFechaManual] = useState(false);
  const [reimprimir, setReimprimir] = useState('');
  const [chkAnulados, setChkAnulados] = useState(false);
  const [chkTodasDeudas, setChkTodasDeudas] = useState(false);
  const [r1, setR1] = useState('');
  const [r2, setR2] = useState('');
  const [r3, setR3] = useState('');
  const [chkRatiosCancelados, setChkRatiosCancelados] = useState(false);
  const [chkSaldosCancelados, setChkSaldosCancelados] = useState(false);
  const [chkResumenCancelados, setChkResumenCancelados] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [grabando, setGrabando] = useState(false);
  // Guard síncrono contra doble-click mientras setGrabando(true) es async
  const submittingRef = useRef(false);
  // Clave del pedido de cobro (M-01): se crea al grabar y se repite si el envío se reintenta (red lenta, error de
  // conexión); la API no graba un segundo recibo con la misma clave. Se descarta cuando el cobro sale bien.
  const claveCobroRef = useRef(null);

  // ── Modal de recibo (impresión) ──────────────────────────────────────────────
  const [reciboModal, setReciboModal] = useState({ show: false, data: null });

  // ── Toast notification ──────────────────────────────────────────────────────
  const [toast, setToast] = useState({ show: false, type: 'success', message: '', recibo: null });
  const showToast = useCallback((type, message, recibo = null) => {
    setToast({ show: true, type, message, recibo });
    if (type === 'success') setTimeout(() => setToast(t => ({ ...t, show: false })), 5000);
  }, []);
  const hideToast = useCallback(() => setToast(t => ({ ...t, show: false })), []);

  // ── Confirmación modal ───────────────────────────────────────────────────────
  const [confirmarModal, setConfirmarModal] = useState({ show: false, tipo: null });
  const pedirConfirmacion = useCallback((tipo) => {
    if (!tienda.trim()) { showToast('error', 'Debe seleccionar una tienda.'); return; }
    if (tipo === 'alquiler') {
      const pagos = parseNumber(rows[0].pagos);
      const error = errorExceso(pagos, parseNumber(rows[0].saldo), chkAceptar, rows[0].moneda === 'SOLES' ? 'S/' : 'US$');
      if (error) { showToast('error', error); return; }
      if (pagos === 0 || !rows[0].moneda)  { showToast('error', 'Ingrese un monto en Pagos y seleccione la Moneda.'); return; }
    } else {
      const pagos = parseNumber(rows[1].pagos);
      const error = errorExceso(pagos, parseNumber(rows[1].saldo), chkAceptar, 'S/');
      if (error) { showToast('error', error); return; }
      if (pagos === 0) { showToast('error', 'Ingrese un monto en Pagos.'); return; }
    }
    setConfirmarModal({ show: true, tipo });
  }, [rows, chkAceptar, tienda, showToast]);

  const handleGrabarFooter = useCallback(() => {
    if ((parseFloat(rows[0].pagos) || 0) > 0) { pedirConfirmacion('alquiler'); return; }
    if ((parseFloat(rows[1].pagos) || 0) > 0) { pedirConfirmacion('mantenimiento'); return; }
    showToast('error', 'Ingrese un monto en Pagos para grabar.');
  }, [rows, pedirConfirmacion, showToast]);

  // Modales
  const [detalleModal, setDetalleModal] = useState(null);
  const [deudasModal, setDeudasModal] = useState(null);
  const [sobreModal, setSobreModal] = useState(false);
  const [tiendaModalOpen, setTiendaModalOpen] = useState(false);
  const [dniModalOpen, setDniModalOpen] = useState(false);
  const [ratiosModal, setRatiosModal] = useState(false);
  const [ratiosData, setRatiosData] = useState([]);
  const [cargandoRatios, setCargandoRatios] = useState(false);
  const [todosModal, setTodosModal] = useState(false);
  const [todosData, setTodosData] = useState([]);
  const [saldosModal, setSaldosModal] = useState(false);
  const [saldosData, setSaldosData] = useState([]);
  const [cargandoSaldos, setCargandoSaldos] = useState(false);
  const [consolidadoModal, setConsolidadoModal] = useState(false);
  const [consolidadoData, setConsolidadoData] = useState([]);
  const [cargandoConsolidado, setCargandoConsolidado] = useState(false);

  // ── Deudas pendientes (cuotas mensuales sin pagar) ──────────────────────────
  // montosDeuda guarda el importe a cobrar de cada cuota: por defecto su saldo, pero el
  // cajero puede reducirlo para registrar un pago parcial (p. ej. 500 de una cuota de 1000).
  const [deudasPendientes, setDeudasPendientes] = useState([]);
  // Si el contrato tiene cuotas -- aunque esten todas pagadas -- ellas son la deuda.
  // dbo.SituacionActual es el saldo heredado de FoxPro y el flujo de cuotas ya no lo
  // mantiene: en una tienda renovada mostraba deuda de otro contrato.
  const [tieneCuotasAlq, setTieneCuotasAlq] = useState(false);
  const [deudasSeleccionadas, setDeudasSeleccionadas] = useState(new Set());
  const [montosDeuda, setMontosDeuda] = useState({});
  const [cargandoDeudas, setCargandoDeudas] = useState(false);

  const [deudasPendientesMant, setDeudasPendientesMant] = useState([]);
  const [tieneCuotasMant, setTieneCuotasMant] = useState(false);
  const [deudasSeleccionadasMant, setDeudasSeleccionadasMant] = useState(new Set());
  const [montosDeudaMant, setMontosDeudaMant] = useState({});
  const [cargandoDeudasMant, setCargandoDeudasMant] = useState(false);

  // Movimientos para ModalCobranzasDetalle
  const [movimientos, setMovimientos] = useState([]);
  const [cargandoMovimientos, setCargandoMovimientos] = useState(false);

  // Datos para ModalCobranzasSobre
  const [sobreData, setSobreData] = useState(null);
  const [cargandoSobre, setCargandoSobre] = useState(false);

  const updateRow = (idx, field, value) =>
    setRows((prev) => prev.map((r, i) => i === idx ? { ...r, [field]: value } : r));

  const cambiarFecha = useCallback((valor) => {
    setFecha(valor || todayISO());
    setFechaManual(Boolean(valor) && valor !== todayISO());
  }, []);

  /** Carga datos en el formulario a partir de un objeto SituacionActualDto (camelCase) o Padron legacy. */
  const cargarDatosTienda = useCallback((found) => {
    setTienda(found.tienda ?? found.puesto ?? '');
    setInquilino(found.inquilino ?? found.nombre ?? '');
    setReg(String(found.reg ?? ''));
    setPiso(found.piso ?? found.Piso ?? found.nivel ?? found.Nivel ?? found.pisoNombre ?? '');
    setDni(found.dni ?? found.DNI ?? '');
    setRuc(found.ruc ?? found.Ruc ?? '');
    setRepLegal(found.representanteLegal ?? found.repLegal ?? '');
    setNMeses(String(found.meses ?? found.N_MESES ?? ''));

    // Backend sends unused numeric fields as 0, not null — use || (skips 0) not ?? (only skips null)
    const pago = parseFloat(found.mensual) || parseFloat(found.pagoMes) || parseFloat(found.PAGO_M) || parseFloat(found.pagoMensual) || 0;
    setPagoMensual(pago > 0 ? String(pago) : '');

    const fiInicio = parseFecha(found.fechaInicio ?? found.feInicio ?? found.f_inicio ?? '');
    const fiFinal  = parseFecha(found.fechaFin   ?? found.feFinal  ?? found.f_final  ?? found.fechaFinal ?? '');
    const fiHasta  = parseFecha(found.vencimiento ?? found.hasta ?? '');
    setFInicio(fiInicio);
    setFFinal(fiFinal);
    setHasta(fiHasta);

    // Use explicit moneda if provided; otherwise infer from totals (Soles contract when TotalDolares=0 and TotalSoles>0)
    const rawMoneda = (found.moneda || 'DOLARES').toUpperCase();
    const infTotalDol = parseFloat(found.totalDolares) || parseFloat(found.dolares) || 0;
    const infTotalSol = parseFloat(found.totalSoles) || parseFloat(found.soles) || 0;
    const moneda = (rawMoneda === 'DOLARES' && infTotalDol === 0 && infTotalSol > 0)
      ? 'SOLES'
      : rawMoneda;

    // Pick saldo/total by moneda — backend sends both fields but only one is populated
    const saldoDol = parseFloat(found.saldoDolares) || 0;
    const saldoSol = parseFloat(found.saldoSoles) || 0;
    const esSoles = moneda.toUpperCase() === 'SOLES';

    const totalDol = parseFloat(found.totalDolares) || parseFloat(found.dolares) || 0;
    const totalSol = parseFloat(found.totalSoles) || parseFloat(found.soles) || 0;
    const totalAlq = esSoles
      ? (totalSol > 0 ? String(totalSol) : totalDol > 0 ? String(totalDol) : '')
      : (totalDol > 0 ? String(totalDol) : totalSol > 0 ? String(totalSol) : '');

    const aCta = parseFloat(found.aCuenta) || 0;
    const aCtaAlq = aCta > 0 ? String(aCta) : '';

    // La Situación Actual llega calculada por contrato: el saldo de alquiler solo es de alquiler
    // (cuotas o, en contratos antiguos sin cuotas, meses × mensual − pagos) y el mantenimiento
    // viene aparte. Antes SaldoSoles mezclaba los dos y había que restarlos a ojo.
    const calculada = found.origen != null;
    let saldoAlq;
    let totalMant;
    let aCtaMant;
    let saldoMant;
    if (calculada) {
      const saldoContrato = esSoles ? saldoSol : saldoDol;
      saldoAlq = saldoContrato > 0 ? String(saldoContrato) : '';
      totalMant = parseFloat(found.totalMantenimiento) || 0;
      aCtaMant = parseFloat(found.aCuentaMantenimiento) || 0;
      saldoMant = parseFloat(found.saldoMantenimiento) || 0;
    } else {
      const alqRestante = esSoles ? Math.max(0, totalSol - aCta) : 0;
      saldoAlq = esSoles
        ? (alqRestante > 0 ? String(alqRestante) : saldoDol > 0 ? String(saldoDol) : '')
        : (saldoDol > 0 ? String(saldoDol) : saldoSol > 0 ? String(saldoSol) : '');
      totalMant = parseFloat(found.totalSoles) || 0;
      aCtaMant = 0;
      saldoMant = esSoles ? Math.max(0, saldoSol - alqRestante) : Math.max(0, saldoSol);
    }

    setRows([
      { grupo: 'Alquileres', total: totalAlq, aCta: aCtaAlq, saldo: saldoAlq, pagos: '0.00', moneda, tipoCambio: '0.00', soles: '0.00' },
      {
        grupo: 'Mantenimiento',
        total: totalMant > 0 ? String(totalMant) : '',
        aCta: aCtaMant > 0 ? String(aCtaMant) : '',
        saldo: saldoMant > 0 ? String(saldoMant) : '',
        pagos: '0.00', moneda: '', tipoCambio: '', soles: '',
      },
    ]);

    const ratios = calcRatios(found.meses ?? found.N_MESES, totalAlq, aCtaAlq, fiInicio);
    setR1(found.r1 !== undefined ? String(found.r1) : ratios.r1);
    setR2(found.r2 !== undefined ? String(found.r2) : ratios.r2);
    setR3(found.r3 !== undefined ? String(found.r3) : ratios.r3);
  }, []);

  const hasDebtInfo = (data) => {
    if (!data) return false;
    return Boolean(
      data.saldoSoles ||
      data.saldoDolares ||
      data.totalSoles ||
      data.totalDolares ||
      data.saldosSoles ||
      data.saldosDolares ||
      data.dolares ||
      data.soles
    );
  };

  useEffect(() => {
    if (!tiendaData) return;
    if (hasDebtInfo(tiendaData)) {
      cargarDatosTienda(tiendaData);
      return;
    }

    let active = true;
    const loadSituacion = async () => {
      setBuscando(true);
      try {
        const tiendaKey = String(tiendaData.tienda || tiendaData.puesto || '').trim();
        const regPedido = Number(tiendaData.reg || tiendaData.registro || 0);
        let situacion = null;
        if (tiendaKey) {
          const data = await mantenimientoService.getSituacionActualByTienda(tiendaKey);
          const lista = Array.isArray(data) ? data : (data?.data ?? []);
          // Tras una renovación la tienda tiene varios contratos: hay que quedarse con el
          // que el usuario eligió, si no el recibo imprime el periodo de otro contrato.
          const porReg = regPedido
            ? lista.find(x => Number(x.reg ?? x.Reg ?? 0) === regPedido)
            : null;
          situacion = porReg ?? (lista.length ? lista[0] : null);
        }

        if (!situacion && tiendaData.reg != null) {
          const regNum = Number(tiendaData.reg || tiendaData.registro || 0);
          if (regNum) {
            const data = await mantenimientoService.getSituacionActualByReg(regNum);
            const lista = Array.isArray(data) ? data : (data?.data ?? []);
            if (lista.length) situacion = lista[0];
          }
        }

        if (!situacion) {
          const fallbackData = await mantenimientoService.getSituacionActualPadron().catch(() => []);
          const padronList = Array.isArray(fallbackData) ? fallbackData : (fallbackData?.data ?? []);
          const normalize = (value) => String(value ?? '').trim().toUpperCase();
          const tiendaNormalized = normalize(tiendaData.tienda || tiendaData.puesto || '');
          const regNormalized = Number(tiendaData.reg || tiendaData.registro || 0);

          situacion = padronList.find((item) => {
            const itemTienda = normalize(item.tienda || item.puesto || '');
            const itemReg = Number(item.reg ?? item.Reg ?? 0);
            return (tiendaNormalized && itemTienda === tiendaNormalized) || (regNormalized && itemReg && itemReg === regNormalized);
          });
        }

        if (active) {
          if (situacion) {
            // Financial fields from SituacionActual take priority, but reg/tienda from the
            // selected padron row must win — SA may belong to a different contract (different reg).
            // pagoMensual (Padron assignment price) wins over mensual (legacy FoxPro static value).
            cargarDatosTienda({
              ...tiendaData,
              ...situacion,
              reg:     tiendaData.reg ?? situacion.reg,
              mensual: tiendaData.pagoMensual || situacion.mensual,
            });
          } else {
            cargarDatosTienda(tiendaData);
          }
        }
      } catch {
        if (active) cargarDatosTienda(tiendaData);
      } finally {
        if (active) setBuscando(false);
      }
    };

    loadSituacion();
    return () => { active = false; };
  }, [tiendaData, cargarDatosTienda]);

  // Cargar estado de cuenta (cargos + cobros) cuando se abre el modal de detalle
  useEffect(() => {
    if (!detalleModal || !tienda) return;
    setMovimientos([]);
    setCargandoMovimientos(true);

    if (detalleModal === 'mantenimiento') {
      // Mantenimiento: filtrar por tienda + reg (lógica original)
      const regNum = parseInt(reg) || 0;
      cobranzasService.getEstadoCuenta(tienda.trim(), regNum, 'MANTENIMIENTO')
        .then(data => setMovimientos(Array.isArray(data) ? data : []))
        .catch(() => setMovimientos([]))
        .finally(() => setCargandoMovimientos(false));
    } else {
      // Alquileres / Gráfico: filtrar por DNI (FoxPro "Ver Alquileres")
      //   CHECK1=1 → todas las tiendas del DNI → chkTodasDeudas=true → soloTienda=false
      //   CHECK1=0 → solo esta tienda          → chkTodasDeudas=false → soloTienda=true
      if (!dni) { setCargandoMovimientos(false); return; }
      cobranzasService.getEstadoCuentaPorDni(dni.trim(), tienda.trim(), 'ALQUILER', !chkTodasDeudas, chkAnulados)
        .then(data => setMovimientos(Array.isArray(data) ? data : []))
        .catch(() => setMovimientos([]))
        .finally(() => setCargandoMovimientos(false));
    }
  }, [detalleModal, tienda, reg, dni, chkTodasDeudas, chkAnulados]);

  // Cargar deudas de MANTENIMIENTO por DNI cuando se abre ModalCobranzasDeudas
  // FoxPro "Ver Deudas del Cliente": CHECK1=0 → todas las tiendas (INVERTIDO respecto a Alquileres)
  //   CHECK1=0 → todas las tiendas del DNI → chkTodasDeudas=false → soloTienda=false
  //   CHECK1=1 → solo esta tienda          → chkTodasDeudas=true  → soloTienda=true
  useEffect(() => {
    if (!deudasModal || !tienda) return;
    setMovimientos([]);
    setCargandoMovimientos(true);
    if (!dni) { setCargandoMovimientos(false); return; }
    cobranzasService.getEstadoCuentaPorDni(dni.trim(), tienda.trim(), 'MANTENIMIENTO', chkTodasDeudas, chkAnulados)
      .then(data => setMovimientos(Array.isArray(data) ? data : []))
      .catch(() => setMovimientos([]))
      .finally(() => setCargandoMovimientos(false));
  }, [deudasModal, tienda, dni, chkTodasDeudas, chkAnulados]);

  // Cargar datos del sobre cuando se abre ModalCobranzasSobre (FoxPro: Impresión de Sobre)
  useEffect(() => {
    if (!sobreModal || !tienda) return;
    setSobreData(null);
    setCargandoSobre(true);
    const regNum = parseInt(reg) || 0;
    cobranzasService.getSobre(tienda.trim(), regNum, chkAnulados)
      .then(data => setSobreData(data ?? null))
      .catch(() => setSobreData(null))
      .finally(() => setCargandoSobre(false));
  }, [sobreModal, tienda, reg, chkAnulados]);

  // Cargar deudas pendientes de ALQUILER cuando se carga una tienda
  const cargarDeudasPendientes = useCallback(async (tiendaKey, regNum) => {
    if (!tiendaKey) {
      setDeudasPendientes([]); setDeudasSeleccionadas(new Set()); setMontosDeuda({});
      setTieneCuotasAlq(false);
      return;
    }
    setCargandoDeudas(true);
    try {
      const data = await cobranzasService.getDeudasPendientes(tiendaKey, regNum || null, 'ALQUILER');
      const lista = Array.isArray(data) ? data : [];
      setDeudasPendientes(lista);
      // Las canceladas no vienen en deudas-pendientes, y son justo las que delatan que la
      // deuda ya se cobro: sin esto un contrato al dia caia al saldo heredado.
      try {
        const todas = await cobranzasService.getCuotas(tiendaKey, regNum || null, 'ALQUILER');
        setTieneCuotasAlq(Array.isArray(todas) && todas.length > 0);
      } catch {
        setTieneCuotasAlq(lista.length > 0);
      }
      setDeudasSeleccionadas(new Set());
      setMontosDeuda({});
      // La moneda de las cuotas generadas es la del contrato: usarla como moneda del pago
      // (evita que el selector quede en DÓLARES por defecto en contratos en soles).
      if (lista.length > 0) {
        const monedaCuotas = String(lista[0].moneda || '').toUpperCase() === 'SOLES' ? 'SOLES' : 'DOLARES';
        setRows(prev => prev.map((r, i) => i === 0 ? { ...r, moneda: monedaCuotas } : r));
      }
    } catch {
      setDeudasPendientes([]);
      setTieneCuotasAlq(false);
    } finally {
      setCargandoDeudas(false);
    }
  }, []);

  useEffect(() => {
    if (!tienda) { setDeudasPendientes([]); setDeudasSeleccionadas(new Set()); setMontosDeuda({}); return; }
    const regNum = parseInt(reg) || null;
    cargarDeudasPendientes(tienda.trim(), regNum);
  }, [tienda, reg, cargarDeudasPendientes]);

  const cargarDeudasPendientesMant = useCallback(async (tiendaKey, regNum) => {
    if (!tiendaKey) {
      setDeudasPendientesMant([]); setDeudasSeleccionadasMant(new Set()); setMontosDeudaMant({});
      setTieneCuotasMant(false);
      return;
    }
    setCargandoDeudasMant(true);
    try {
      const data = await cobranzasService.getDeudasPendientes(tiendaKey, regNum || null, 'MANTENIMIENTO');
      setDeudasPendientesMant(Array.isArray(data) ? data : []);
      setDeudasSeleccionadasMant(new Set());
      setMontosDeudaMant({});
      try {
        const todas = await cobranzasService.getCuotas(tiendaKey, regNum || null, 'MANTENIMIENTO');
        setTieneCuotasMant(Array.isArray(todas) && todas.length > 0);
      } catch {
        setTieneCuotasMant(Array.isArray(data) && data.length > 0);
      }
    } catch {
      setDeudasPendientesMant([]);
      setTieneCuotasMant(false);
    } finally {
      setCargandoDeudasMant(false);
    }
  }, []);

  useEffect(() => {
    if (!tienda) { setDeudasPendientesMant([]); setDeudasSeleccionadasMant(new Set()); setMontosDeudaMant({}); return; }
    const regNum = parseInt(reg) || null;
    cargarDeudasPendientesMant(tienda.trim(), regNum);
  }, [tienda, reg, cargarDeudasPendientesMant]);

  const handleToggleDeuda = useCallback((movimientoId, saldo) => {
    setDeudasSeleccionadas(prev => {
      const next = new Set(prev);
      if (next.has(movimientoId)) next.delete(movimientoId);
      else next.add(movimientoId);
      return next;
    });
    // Al marcar una cuota se propone cobrar su saldo completo; al desmarcarla se olvida.
    setMontosDeuda(prev => {
      const next = { ...prev };
      if (next[movimientoId] !== undefined) delete next[movimientoId];
      else next[movimientoId] = Number(saldo ?? 0).toFixed(2);
      return next;
    });
  }, []);

  const handleToggleTodasDeudas = useCallback(() => {
    const todas = deudasPendientes.length > 0
      && deudasPendientes.every(d => deudasSeleccionadas.has(d.movimientoId));
    if (todas) {
      setDeudasSeleccionadas(new Set());
      setMontosDeuda({});
    } else {
      setDeudasSeleccionadas(new Set(deudasPendientes.map(d => d.movimientoId)));
      setMontosDeuda(Object.fromEntries(
        deudasPendientes.map(d => [d.movimientoId, saldoCuota(d).toFixed(2)])
      ));
    }
  }, [deudasPendientes, deudasSeleccionadas]);

  const handleMontoDeuda = useCallback((movimientoId, valor) => {
    setMontosDeuda(prev => ({ ...prev, [movimientoId]: valor }));
  }, []);

  const handleToggleDeudaMant = useCallback((movimientoId, saldo) => {
    setDeudasSeleccionadasMant(prev => {
      const next = new Set(prev);
      if (next.has(movimientoId)) next.delete(movimientoId);
      else next.add(movimientoId);
      return next;
    });
    setMontosDeudaMant(prev => {
      const next = { ...prev };
      if (next[movimientoId] !== undefined) delete next[movimientoId];
      else next[movimientoId] = Number(saldo ?? 0).toFixed(2);
      return next;
    });
  }, []);

  const handleToggleTodasDeudasMant = useCallback(() => {
    const todas = deudasPendientesMant.length > 0
      && deudasPendientesMant.every(d => deudasSeleccionadasMant.has(d.movimientoId));
    if (todas) {
      setDeudasSeleccionadasMant(new Set());
      setMontosDeudaMant({});
    } else {
      setDeudasSeleccionadasMant(new Set(deudasPendientesMant.map(d => d.movimientoId)));
      setMontosDeudaMant(Object.fromEntries(
        deudasPendientesMant.map(d => [d.movimientoId, saldoCuota(d).toFixed(2)])
      ));
    }
  }, [deudasPendientesMant, deudasSeleccionadasMant]);

  const handleMontoDeudaMant = useCallback((movimientoId, valor) => {
    setMontosDeudaMant(prev => ({ ...prev, [movimientoId]: valor }));
  }, []);

  // El monto a cobrar es la suma de los importes indicados por cuota (admite parciales)
  useEffect(() => {
    if (deudasSeleccionadas.size === 0) return;
    const seleccionadas = deudasPendientes.filter(d => deudasSeleccionadas.has(d.movimientoId));
    if (seleccionadas.length === 0) return;
    // La DB puede guardar 'Soles'/'SOLES'/'Dolares' — normalizar antes de comparar
    const esSoles = String(seleccionadas[0].moneda || 'SOLES').toUpperCase() === 'SOLES';
    const total = seleccionadas.reduce((sum, d) => sum + montoACobrar(d, montosDeuda), 0);
    setRows(prev => prev.map((r, i) => i === 0
      ? { ...r, pagos: total.toFixed(2), moneda: esSoles ? 'SOLES' : 'DOLARES' }
      : r
    ));
  }, [deudasSeleccionadas, deudasPendientes, montosDeuda]);

  // Auto-actualizar monto mantenimiento (rows[1]) cuando cambia selección mant
  useEffect(() => {
    if (deudasSeleccionadasMant.size === 0) return;
    const seleccionadas = deudasPendientesMant.filter(d => deudasSeleccionadasMant.has(d.movimientoId));
    if (seleccionadas.length === 0) return;
    const total = seleccionadas.reduce((sum, d) => sum + montoACobrar(d, montosDeudaMant), 0);
    setRows(prev => prev.map((r, i) => i === 1 ? { ...r, pagos: total.toFixed(2) } : r));
  }, [deudasSeleccionadasMant, deudasPendientesMant, montosDeudaMant]);

  const handleTiendaKeyDown = useCallback(async (e) => {
    if (e.key !== 'Enter') return;
    const busq = tienda.trim();
    if (!busq) return;
    setBuscando(true);
    try {
      const data = await mantenimientoService.getSituacionActualByTienda(busq);
      const lista = Array.isArray(data) ? data : (data?.data ?? []);
      // Padrón = fuente de verdad del contrato (nombre del inquilino, moneda, flags).
      // SituacionActual.Nombre puede traer el nombre del local ("LOCAL 1101"), no del cliente.
      const padron = await mantenimientoService.getPadron().catch(() => []);
      const padronList = Array.isArray(padron) ? padron : [];
      const found = padronList.find(
        p => String(p.puesto ?? '').trim().toLowerCase() === busq.toLowerCase()
      );
      if (!lista.length) {
        if (!found) {
          showToast('error', 'No se encontró la tienda: ' + busq);
          return;
        }
        cargarDatosTienda({
          tienda: found.puesto, nombre: found.nombre, reg: found.reg ?? 0, piso: found.pisoNombre ?? '',
          moneda: found.moneda, pagoMensual: found.pagoMensual, meses: found.numeroMeses,
          fechaInicio: found.fechaInicio, fechaFin: found.fechaFin,
          dni: found.dni, ruc: found.ruc, representanteLegal: found.representanteLegal,
        });
        return;
      }
      const sa = lista[0];
      cargarDatosTienda(found ? {
        ...sa,
        nombre:               found.nombre ?? sa.nombre,
        inquilino:            found.nombre ?? sa.inquilino ?? sa.nombre,
        moneda:               sa.moneda ?? found.moneda,
        dni:                  sa.dni ?? found.dni,
        ruc:                  sa.ruc ?? found.ruc,
        representanteLegal:   sa.representanteLegal ?? found.representanteLegal,
        cancelaAlquiler:      found.cancelaAlquiler,
        cancelaMantenimiento: found.cancelaMantenimiento,
      } : sa);
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'Error al buscar la tienda.';
      showToast('error', msg);
      logError({ module: 'Cobranzas', message: msg, error: e });
    } finally {
      setBuscando(false);
    }
  }, [tienda, cargarDatosTienda]);

  const handleReciboKeyDown = useCallback(async (e) => {
    if (e.key !== 'Enter') return;
    const nroRecibo = recibo.trim();
    if (!nroRecibo) return;
    setBuscando(true);
    try {
      const mov = await cobranzasService.getMovimientoByRecibo(nroRecibo);
      if (!mov) {
        showToast('error', 'No se encontró el recibo: ' + nroRecibo);
        return;
      }
      // Si el movimiento tiene tienda, cargar sus datos de situaciÃ³n actual
      if (mov.codigo) {
        const situData = await mantenimientoService.getSituacionActualByTienda(mov.codigo);
        const lista = Array.isArray(situData) ? situData : (situData?.data ?? []);
        if (lista.length) cargarDatosTienda(lista[0]);
      }
      if (mov.obs) setObs(mov.obs);
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'No se encontró el recibo: ' + nroRecibo;
      showToast('error', msg);
      logError({ module: 'Cobranzas', message: msg, error: e });
    } finally {
      setBuscando(false);
    }
  }, [recibo, cargarDatosTienda]);

  // FoxPro "..." button: buscar tienda por número de REG (LOCATE FOR REG=XXXXXXREG en Padron)
  const handleBuscarPorReg = useCallback(async () => {
    const regNum = parseNumber(reg);
    if (!regNum) {
      showToast('error', 'Ingrese un número de REG válido.');
      return;
    }
    setBuscando(true);
    try {
      const data = await mantenimientoService.getSituacionActualByReg(regNum);
      const lista = Array.isArray(data) ? data : (data?.data ?? []);
      if (!lista.length) {
        showToast('error', 'No se encontró ninguna tienda con REG: ' + regNum);
        return;
      }
      cargarDatosTienda(lista[0]);
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'Error al buscar por REG.';
      showToast('error', msg);
      logError({ module: 'Cobranzas', message: msg, error: e });
    } finally {
      setBuscando(false);
    }
  }, [reg, cargarDatosTienda]);

  const handleMostrarRatios = useCallback(async () => {
    setCargandoRatios(true);
    setRatiosModal(true);
    try {
      const data = await mantenimientoService.getSituacionActual();
      const lista = Array.isArray(data) ? data : (data?.data ?? []);
      const filtered = lista.filter(item => {
        if (!item.periodo || item.periodo <= 0) return false;
        if (!chkRatiosCancelados && item.estado !== 'SALDO') return false;
        return true;
      });
      setRatiosData(filtered);
    } catch {
      setRatiosData([]);
    } finally {
      setCargandoRatios(false);
    }
  }, [chkRatiosCancelados]);

  const handleExportarRatiosExcel = useCallback(async () => {
    setCargandoRatios(true);
    try {
      const data = await mantenimientoService.getSituacionActual();
      const lista = Array.isArray(data) ? data : (data?.data ?? []);
      const filtered = lista.filter(item => {
        if (!item.periodo || item.periodo <= 0) return false;
        if (!chkRatiosCancelados && item.estado !== 'SALDO') return false;
        return true;
      });

      const excelRows = filtered.map(item => {
        const isDolares = Number(item.totalDolares || 0) > 0;
        const total  = isDolares ? (item.totalDolares ?? 0) : (item.totalSoles ?? 0);
        const saldo  = isDolares ? (item.saldoDolares ?? 0) : (item.saldoSoles ?? 0);
        const final_ = isDolares ? Number(item.r3Dolares || 0) : Number(item.r3Soles || 0);
        return {
          'Tienda':       item.tienda,
          'Nombre':       item.nombre,
          'Meses':        item.meses,
          'Mensual':      Number(item.mensual || 0),
          'Fecha Inicio': item.fechaInicio ? item.fechaInicio.split('T')[0] : '',
          'Fecha Fin':    item.fechaFin    ? item.fechaFin.split('T')[0]    : '',
          'Total':        Number(total),
          'A Cuenta':     Number(item.aCuenta || 0),
          'Saldo':        Number(saldo),
          'Estado':       item.estado,
          'R1':           Number(item.r1 || 0),
          'R2':           Number(item.r2 || 0),
          'R3':           Number(item.r3 || 0),
          'Periodo':      item.periodo,
          'Final':        parseFloat(final_.toFixed(2)),
          'Vencimiento':  item.vencimiento ? item.vencimiento.split('T')[0] : '',
        };
      });

      const ws = XLSX.utils.json_to_sheet(excelRows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'RATIOS');
      XLSX.writeFile(wb, 'reporte_sistema_ratios.xlsx');
    } catch {
      showToast('error', 'Error al exportar a Excel.');
    } finally {
      setCargandoRatios(false);
    }
  }, [chkRatiosCancelados, showToast]);

  const handleMostrarTodos = useCallback(async () => {
    setCargandoRatios(true);
    try {
      const data = await mantenimientoService.getSituacionActual();
      const lista = Array.isArray(data) ? data : (data?.data ?? []);

      const processed = lista.map(item => {
        const periodo = item.periodo > 0 ? item.periodo : (Number(item.meses) || 0);
        const r1      = Number(item.r1 || 0);
        const r3      = parseFloat((periodo - r1).toFixed(4));
        const final_  = parseFloat((Number(item.mensual || 0) * r3).toFixed(2));
        return { ...item, _periodo: periodo, _r3: r3, _final: final_ };
      });

      const filtered = processed.filter(item => {
        if (item._periodo <= 0) return false;
        if (!chkRatiosCancelados && item.estado !== 'SALDO') return false;
        return true;
      });

      // Normalizar r3/final para que el modal use los valores calculados
      const normalized = filtered.map(item => ({ ...item, r3: item._r3, periodo: item._periodo }));
      setTodosData(normalized);
      setTodosModal(true);
    } catch {
      setTodosData([]);
    } finally {
      setCargandoRatios(false);
    }
  }, [chkRatiosCancelados]);

  const handleExportarTodosExcel = useCallback(async () => {
    setCargandoRatios(true);
    try {
      const data = await mantenimientoService.getSituacionActual();
      const lista = Array.isArray(data) ? data : (data?.data ?? []);

      // TODOS: fallback periodo = meses cuando no hay CtaCte match (periodo = 0)
      const processed = lista.map(item => {
        const periodo = item.periodo > 0 ? item.periodo : (Number(item.meses) || 0);
        const r1      = Number(item.r1 || 0);
        const r3      = parseFloat((periodo - r1).toFixed(4));
        const final_  = parseFloat((Number(item.mensual || 0) * r3).toFixed(2));
        return { ...item, _periodo: periodo, _r3: r3, _final: final_ };
      });

      const filtered = processed.filter(item => {
        if (item._periodo <= 0) return false;
        if (!chkRatiosCancelados && item.estado !== 'SALDO') return false;
        return true;
      });

      const excelRows = filtered.map(item => {
        const isDolares = Number(item.totalDolares || 0) > 0;
        const total = isDolares ? (item.totalDolares ?? 0) : (item.totalSoles ?? 0);
        const saldo = isDolares ? (item.saldoDolares ?? 0) : (item.saldoSoles ?? 0);
        const final_ = isDolares ? Number(item.r3Dolares || 0) : Number(item.r3Soles || 0);
        return {
          'Tienda':       item.tienda,
          'Nombre':       item.nombre,
          'Meses':        item.meses,
          'Mensual':      Number(item.mensual || 0),
          'Fecha Inicio': item.fechaInicio ? item.fechaInicio.split('T')[0] : '',
          'Fecha Fin':    item.fechaFin    ? item.fechaFin.split('T')[0]    : '',
          'Total':        Number(total),
          'A Cuenta':     Number(item.aCuenta || 0),
          'Saldo':        Number(saldo),
          'Estado':       item.estado,
          'R1':           Number(item.r1 || 0),
          'R2':           Number(item.r2 || 0),
          'R3':           item._r3,
          'Periodo':      item._periodo,
          'Final':        item._final,
          'Vencimiento':  item.vencimiento ? item.vencimiento.split('T')[0] : '',
        };
      });

      const ws = XLSX.utils.json_to_sheet(excelRows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'TODOS');
      XLSX.writeFile(wb, 'reporte_sistema_todos.xlsx');
    } catch {
      showToast('error', 'Error al exportar a Excel.');
    } finally {
      setCargandoRatios(false);
    }
  }, [chkRatiosCancelados, showToast]);

  // ── SALDOS CON R3 ──────────────────────────────────────────────────────────
  const buildSaldosData = useCallback(async () => {
    const data = await mantenimientoService.getSituacionActual();
    const lista = Array.isArray(data) ? data : (data?.data ?? []);
    return lista.filter(item => {
      if (!chkSaldosCancelados && item.estado !== 'SALDO') return false;
      return true;
    });
  }, [chkSaldosCancelados]);

  const handleMostrarSaldos = useCallback(async () => {
    setCargandoSaldos(true);
    try {
      const filtered = await buildSaldosData();
      setSaldosData(filtered);
      setSaldosModal(true);
    } catch {
      setSaldosData([]);
    } finally {
      setCargandoSaldos(false);
    }
  }, [buildSaldosData]);

  const handleExportarSaldosExcel = useCallback(async () => {
    setCargandoSaldos(true);
    try {
      const filtered = await buildSaldosData();
      const excelRows = filtered.map(item => ({
        'Tienda':    item.tienda,
        'Nombre':    item.nombre,
        'Meses':     item.meses,
        'Mensual':   Number(item.mensual || 0),
        'Total S':   Number(item.totalSoles || 0),
        'Total D':   Number(item.totalDolares || 0),
        'A Cuenta':  Number(item.aCuenta || 0),
        'Saldo S':   Number(item.saldoSoles || 0),
        'Saldo D':   Number(item.saldoDolares || 0),
        'Estado':    item.estado,
      }));
      const ws = XLSX.utils.json_to_sheet(excelRows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'SALDOS');
      XLSX.writeFile(wb, 'reporte_sistema_saldos.xlsx');
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'Error al exportar a Excel.';
      showToast('error', msg);
      logError({ module: 'Cobranzas', message: msg, error: e });
    } finally {
      setCargandoSaldos(false);
    }
  }, [buildSaldosData, showToast]);

  // ── CONSOLIDADO ────────────────────────────────────────────────────────────
  const buildConsolidadoData = useCallback(async () => {
    const data = await mantenimientoService.getSituacionActual();
    const lista = Array.isArray(data) ? data : (data?.data ?? []);
    // r3Soles / r3Dolares ya vienen calculados desde BD (mensual × r3 por moneda)
    return lista.filter(item => {
      if (!item.periodo || item.periodo <= 0) return false;
      if (!chkResumenCancelados && item.estado !== 'SALDO') return false;
      return true;
    });
  }, [chkResumenCancelados]);

  const handleMostrarConsolidado = useCallback(async () => {
    setCargandoConsolidado(true);
    try {
      const filtered = await buildConsolidadoData();
      setConsolidadoData(filtered);
      setConsolidadoModal(true);
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'Error al cargar el consolidado.';
      showToast('error', msg);
      logError({ module: 'Cobranzas', message: msg, error: e });
      setConsolidadoData([]);
    } finally {
      setCargandoConsolidado(false);
    }
  }, [buildConsolidadoData]);

  const handleExportarConsolidadoExcel = useCallback(async () => {
    setCargandoConsolidado(true);
    try {
      const filtered = await buildConsolidadoData();
      const excelRows = filtered.map(item => ({
        'TDA':      item.tienda,
        'REG':      item.reg,
        'NOMBRE':   item.nombre,
        'FECHA_I':  item.fechaInicio ? item.fechaInicio.split('T')[0] : '',
        'FECHA_F':  item.fechaFin    ? item.fechaFin.split('T')[0]    : '',
        'MENSUAL':  Number(item.mensual || 0),
        'MESES':    item.meses,
        'TOTAL_S':  Number(item.totalSoles || 0),
        'TOTAL_D':  Number(item.totalDolares || 0),
        'A_CTA_C':  '',
        'A_CTA':    Number(item.aCuenta || 0),
        'SALDO_S':  Number(item.saldoSoles || 0),
        'SALDO_D':  Number(item.saldoDolares || 0),
        'R1':       Number(item.r1 || 0),
        'R2':       Number(item.r2 || 0),
        'R3':       Number(item.r3 || 0),
        'FINAL_S':  Number(item.r3Soles || 0),
        'FINAL_D':  Number(item.r3Dolares || 0),
      }));
      const ws = XLSX.utils.json_to_sheet(excelRows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'CONSOLIDADO');
      XLSX.writeFile(wb, 'reporte_consolidado_sistema_xx.xlsx');
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'Error al exportar a Excel.';
      showToast('error', msg);
      logError({ module: 'Cobranzas', message: msg, error: e });
    } finally {
      setCargandoConsolidado(false);
    }
  }, [buildConsolidadoData, showToast]);

  const handleNuevo = () => {    setRecibo(''); setTienda(''); setDni(''); setNMeses(''); setPagoMensual('');
    setFecha(todayISO()); setFechaManual(false); setChkAceptar(false);
    setInquilino(''); setReg(''); setPiso(''); setFInicio(''); setFFinal(''); setHasta('');
    setFechaVencMant(todayISO()); setRows(EMPTY_ROWS());
    setObs(''); setNota(''); setReimprimir('');
    setR1(''); setR2(''); setR3('');
    setMovimientos([]);
    setDeudasPendientes([]); setDeudasSeleccionadas(new Set()); setMontosDeuda({});
  };

  /**
   * P-01 (10/12/2026): con cuotas marcadas, el monto cobrado tiene que ser igual a lo que se reparte entre ellas. Antes
   * se pedia confirmar y el resto quedaba en el recibo sin rebajar ninguna cuota (decia que amortizaba la deuda mas
   * antigua y no era asi). La API aplica la misma regla. Devuelve el mensaje de error o null.
   */
  const errorRepartoIncompleto = (cobrado, asignado, simbolo) => {
    const resto = cobrado - asignado;
    if (!(resto > 0.005)) return null;
    return `Está cobrando ${simbolo} ${cobrado.toFixed(2)} y repartiendo ${simbolo} ${asignado.toFixed(2)} entre las cuotas marcadas: ` +
      'el monto cobrado tiene que ser igual a lo repartido. Corrija el monto o lo que va a cada cuota ' +
      '(o no marque cuotas para repartirlo solo de la más antigua a la más nueva).';
  };

  const handleGrabarAlquileres = useCallback(async () => {
    if (submittingRef.current) return;
    const pagos  = parseNumber(rows[0].pagos);
    const moneda = rows[0].moneda;
    // La misma deuda que muestra la tarjeta: si el contrato tiene cuotas, ellas son la deuda;
    // si no, el saldo heredado de la cuenta corriente.
    const saldoCuotas = deudasPendientes.reduce((sum, d) => sum + saldoCuota(d), 0);
    const saldo = tieneCuotasAlq ? saldoCuotas : Math.max(parseNumber(rows[0].saldo), saldoCuotas);

    const exceso = errorExceso(pagos, saldo, chkAceptar, moneda === 'SOLES' ? 'S/' : 'US$');
    if (exceso) {
      showToast('error', exceso);
      return;
    }
    if (pagos <= 0 || !moneda) {
      showToast('error', 'Ingrese un monto mayor a cero en Pagos.');
      return;
    }
    if (!tienda.trim()) {
      showToast('error', 'Debe seleccionar una tienda.');
      return;
    }
    if (deudasSeleccionadas.size > 0) {
      const asignado = deudasPendientes
        .filter(d => deudasSeleccionadas.has(d.movimientoId))
        .reduce((sum, d) => sum + montoACobrar(d, montosDeuda), 0);
      const incompleto = errorRepartoIncompleto(pagos, asignado, moneda === 'DOLARES' ? 'US$' : 'S/');
      if (incompleto) { showToast('error', incompleto); return; }
    }

    submittingRef.current = true;
    setGrabando(true);
    try {
      if (!claveCobroRef.current) claveCobroRef.current = nuevaClavePedido();
      // Caja del día ya cerrada: la API pide motivo a la administración y se reintenta con él.
      const result = await conMotivoSiCajaCerrada((motivoCajaCerrada) => cobranzasService.registrarPago({
        clavePedido: claveCobroRef.current,
        motivoCajaCerrada,
        tienda:      tienda.trim(),
        reg:         parseNumber(reg),
        grupo:       'ALQUILER',
        monto:       pagos,
        moneda,
        tipoCambio:  parseNumber(rows[0].tipoCambio),
        montoSoles:  parseNumber(rows[0].soles),
        obs:         obs || null,
        nota:        nota.trim() || null,
        dni:         dni || null,
        inquilino:   inquilino || null,
        piso:        piso || null,
        fInicio:     fInicio || null,
        fFinal:      fFinal || null,
        fecha:       fechaManual ? fecha : null,
        aceptarSinSaldo: chkAceptar,
        deudaIds:    deudasSeleccionadas.size > 0
          ? [...deudasSeleccionadas]
          : deudasPendientes.map(d => d.movimientoId),
        // Importe aplicado a cada cuota: permite dejar una cuota pagada a medias.
        pagosCuota:  deudasSeleccionadas.size > 0
          ? deudasPendientes
              .filter(d => deudasSeleccionadas.has(d.movimientoId))
              .map(d => ({ deudaId: d.movimientoId, monto: montoACobrar(d, montosDeuda) }))
              .filter(p => p.monto > 0)
          : null,
      }));

      showToast('success', 'Pago ALQUILERES grabado.', result.recibo);
      claveCobroRef.current = null;

      // Abrir modal de impresión de recibo
      setReciboModal({
        show: true,
        data: {
          numero:      result.recibo,
          fecha:       fechaConHora(result.fecha ?? fecha),
          tienda:      tienda.trim(),
          inquilino:   result.afiliado || inquilino || null,
          piso:        piso || null,
          grupo:       'ALQUILER',
          monto:       pagos,
          moneda:      result.moneda || rows[0].moneda,
          obs:         obs || null,
          fInicio:     fInicio || null,
          fFinal:      fFinal || null,
          reg:         reg ? Number(reg) : null,
          nMeses:      nMeses ? Number(nMeses) : null,
          pagoMensual: pagoMensual ? Number(pagoMensual) : null,
          ruc:         ruc || null,
          dni:         dni || null,
          repLegal:    repLegal || null,
        },
      });

      // Recalcular la Situación Actual del contrato cobrado (por su Reg: tras una renovación la
      // tienda tiene varios contratos y el primero de la lista puede ser otro).
      const updData = await mantenimientoService.getSituacionActualByTienda(tienda.trim());
      const lista = Array.isArray(updData) ? updData : (updData?.data ?? []);
      const regCobrado = Number(reg) || 0;
      const sa = lista.find(x => regCobrado && Number(x.reg) === regCobrado) ?? lista[0];
      let debtCleared = false;
      if (sa) {
        const saldoContrato = moneda === 'SOLES' ? Number(sa.saldoSoles) || 0 : Number(sa.saldoDolares) || 0;
        setRows(prev => prev.map((r, i) => i === 0
          ? { ...r, aCta: String(sa.aCuenta ?? ''), saldo: saldoContrato > 0 ? String(saldoContrato) : '', pagos: '0.00', tipoCambio: '0.00', soles: '0.00' }
          : r
        ));
        setR1(String(sa.r1 ?? '')); setR2(String(sa.r2 ?? '')); setR3(String(sa.r3 ?? ''));
        debtCleared = saldoContrato <= 0;
      } else {
        debtCleared = true;
      }

      // Re-fetch deudas pendientes para que las cuotas pagadas desaparezcan
      const regNum = parseInt(reg) || null;
      cargarDeudasPendientes(tienda.trim(), regNum);

      return { cleared: debtCleared };
    } catch (err) {
      if (err?.cancelado) { showToast('warning', err.message); return; }
      const msg = 'Error al grabar: ' + (err?.response?.data?.message ?? err?.message ?? 'Error desconocido');
      showToast('error', msg);
      logError({ module: 'Cobranzas', message: msg, error: err });
      return { cleared: false };
    } finally {
      submittingRef.current = false;
      setGrabando(false);
    }
  }, [rows, chkAceptar, tienda, reg, obs, nota, dni, inquilino, piso, fInicio, fFinal, ruc, repLegal, nMeses, pagoMensual, deudasSeleccionadas, deudasPendientes, montosDeuda, cargarDeudasPendientes, tieneCuotasAlq, fecha, fechaManual]);

  const handleGrabarMantenimiento = useCallback(async () => {
    if (submittingRef.current) return;
    const pagos = parseNumber(rows[1].pagos);
    const saldoCuotasMant = deudasPendientesMant.reduce((sum, d) => sum + saldoCuota(d), 0);
    const saldo = tieneCuotasMant ? saldoCuotasMant : Math.max(parseNumber(rows[1].saldo), saldoCuotasMant);

    const exceso = errorExceso(pagos, saldo, chkAceptar, 'S/');
    if (exceso) {
      showToast('error', exceso);
      return;
    }
    if (pagos <= 0) {
      showToast('error', 'Ingrese un monto mayor a cero en Pagos.');
      return;
    }
    if (!tienda.trim()) {
      showToast('error', 'Debe seleccionar una tienda.');
      return;
    }
    if (deudasSeleccionadasMant.size > 0) {
      const asignado = deudasPendientesMant
        .filter(d => deudasSeleccionadasMant.has(d.movimientoId))
        .reduce((sum, d) => sum + montoACobrar(d, montosDeudaMant), 0);
      const incompleto = errorRepartoIncompleto(pagos, asignado, 'S/');
      if (incompleto) { showToast('error', incompleto); return; }
    }

    submittingRef.current = true;
    setGrabando(true);
    try {
      if (!claveCobroRef.current) claveCobroRef.current = nuevaClavePedido();
      // Caja del día ya cerrada: la API pide motivo a la administración y se reintenta con él.
      const result = await conMotivoSiCajaCerrada((motivoCajaCerrada) => cobranzasService.registrarPago({
        clavePedido: claveCobroRef.current,
        motivoCajaCerrada,
        tienda:     tienda.trim(),
        reg:        parseNumber(reg),
        grupo:      'MANTENIMIENTO',
        monto:      pagos,
        moneda:     'SOLES',
        tipoCambio: 0,
        montoSoles: pagos,
        obs:        obs || null,
        nota:       nota.trim() || null,
        dni:        dni || null,
        inquilino:  inquilino || null,
        piso:       piso || null,
        fInicio:    fInicio || null,
        fFinal:     fFinal || null,
        fechaMod:   fechaVencMant || null,
        fecha:      fechaManual ? fecha : null,
        aceptarSinSaldo: chkAceptar,
        deudaIds:   deudasSeleccionadasMant.size > 0
          ? [...deudasSeleccionadasMant]
          : deudasPendientesMant.map(d => d.movimientoId),
        pagosCuota: deudasSeleccionadasMant.size > 0
          ? deudasPendientesMant
              .filter(d => deudasSeleccionadasMant.has(d.movimientoId))
              .map(d => ({ deudaId: d.movimientoId, monto: montoACobrar(d, montosDeudaMant) }))
              .filter(p => p.monto > 0)
          : null,
      }));

      showToast('success', 'Pago MANTENIMIENTO grabado.', result.recibo);
      claveCobroRef.current = null;

      // Abrir modal de impresión de recibo
      setReciboModal({
        show: true,
        data: {
          numero:      result.recibo,
          fecha:       fechaConHora(result.fecha ?? fecha),
          tienda:      tienda.trim(),
          inquilino:   result.afiliado || inquilino || null,
          piso:        piso || null,
          grupo:       'MANTENIMIENTO',
          monto:       pagos,
          moneda:      result.moneda || 'SOLES',
          obs:         obs || null,
          fInicio:     fInicio || null,
          fFinal:      fFinal || null,
          reg:         reg ? Number(reg) : null,
          nMeses:      nMeses ? Number(nMeses) : null,
          pagoMensual: pagoMensual ? Number(pagoMensual) : null,
          ruc:         ruc || null,
          dni:         dni || null,
          repLegal:    repLegal || null,
        },
      });

      // Recalcular el mantenimiento del contrato cobrado (va aparte del alquiler).
      const updData = await mantenimientoService.getSituacionActualByTienda(tienda.trim());
      const lista = Array.isArray(updData) ? updData : (updData?.data ?? []);
      const regCobrado = Number(reg) || 0;
      const sa = lista.find(x => regCobrado && Number(x.reg) === regCobrado) ?? lista[0];
      let debtCleared = false;
      if (sa) {
        const saldoMant = Number(sa.saldoMantenimiento) || 0;
        const aCtaMant = Number(sa.aCuentaMantenimiento) || 0;
        setRows(prev => prev.map((r, i) => i === 1
          ? { ...r, aCta: aCtaMant > 0 ? String(aCtaMant) : '', saldo: saldoMant > 0 ? String(saldoMant) : '', pagos: '0.00' }
          : r
        ));
        debtCleared = saldoMant <= 0;
      } else {
        debtCleared = true;
      }
      // Re-fetch deudas pendientes de mantenimiento para que las cuotas pagadas desaparezcan
      const regNum2 = parseInt(reg) || null;
      cargarDeudasPendientesMant(tienda.trim(), regNum2);
      return { cleared: debtCleared };
    } catch (err) {
      if (err?.cancelado) { showToast('warning', err.message); return; }
      const msg = 'Error al grabar: ' + (err?.response?.data?.message ?? err?.message ?? 'Error desconocido');
      showToast('error', msg);
      logError({ module: 'Cobranzas', message: msg, error: err });
      return { cleared: false };
    } finally {
      submittingRef.current = false;
      setGrabando(false);
    }
  }, [rows, chkAceptar, tienda, reg, obs, nota, dni, inquilino, piso, fInicio, fFinal, ruc, repLegal, nMeses, pagoMensual, deudasPendientesMant, deudasSeleccionadasMant, montosDeudaMant, cargarDeudasPendientesMant, tieneCuotasMant, fecha, fechaManual, fechaVencMant]);

  return {
    recibo, setRecibo,
    fecha, setFecha,
    fechaManual, cambiarFecha,
    tienda, setTienda,
    dni, setDni,
    nMeses, setNMeses,
    pagoMensual, setPagoMensual,
    inquilino, setInquilino,
    reg, setReg,
    piso, setPiso,
    fInicio, setFInicio,
    fFinal, setFFinal,
    hasta, setHasta,
    fechaVencMant, setFechaVencMant,
    rows, setRows, updateRow,
    obs, setObs,
    nota, setNota,
    chkAceptar, setChkAceptar,
    reimprimir, setReimprimir,
    chkAnulados, setChkAnulados,
    chkTodasDeudas, setChkTodasDeudas,
    r1, setR1,
    r2, setR2,
    r3, setR3,
    chkRatiosCancelados, setChkRatiosCancelados,
    chkSaldosCancelados, setChkSaldosCancelados,
    chkResumenCancelados, setChkResumenCancelados,
    buscando,
    grabando,
    movimientos,
    cargandoMovimientos,
    detalleModal, setDetalleModal,
    deudasModal, setDeudasModal,
    sobreModal, setSobreModal,
    sobreData,
    cargandoSobre,
    ratiosModal, setRatiosModal,
    ratiosData,
    cargandoRatios,
    todosModal, setTodosModal,
    todosData,
    saldosModal, setSaldosModal,
    saldosData,
    cargandoSaldos,
    handleMostrarRatios,
    handleExportarRatiosExcel,
    handleMostrarTodos,
    handleExportarTodosExcel,
    handleMostrarSaldos,
    handleExportarSaldosExcel,
    consolidadoModal, setConsolidadoModal,
    consolidadoData,
    cargandoConsolidado,
    handleMostrarConsolidado,
    handleExportarConsolidadoExcel,
    tiendaModalOpen, setTiendaModalOpen,
    onOpenTiendaModal: () => setTiendaModalOpen(true),
    handleSelectTiendaFromModal: cargarDatosTienda,
    dniModalOpen, setDniModalOpen,
    onOpenDniModal: () => setDniModalOpen(true),
    handleSelectDniFromModal: (item) => { setDni(item.dni); setDniModalOpen(false); },
    handleTiendaKeyDown,
    handleReciboKeyDown,
    handleBuscarPorReg,
    handleNuevo,
    handleGrabarAlquileres,
    handleGrabarMantenimiento,
    toast, hideToast,
    confirmarModal, setConfirmarModal,
    pedirConfirmacion,
    handleGrabarFooter,
    reciboModal, setReciboModal,
    deudasPendientes,
    tieneCuotasAlq,
    tieneCuotasMant,
    montosDeuda,
    handleMontoDeuda,
    deudasSeleccionadas,
    cargandoDeudas,
    handleToggleDeuda,
    handleToggleTodasDeudas,
    deudasPendientesMant,
    montosDeudaMant,
    handleMontoDeudaMant,
    deudasSeleccionadasMant,
    cargandoDeudasMant,
    handleToggleDeudaMant,
    handleToggleTodasDeudasMant,
  };
};
