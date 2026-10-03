import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import egresoCajaService from '../../../../api/services/egresoCajaService';
import mantenimientoService from '../../../../api/services/mantenimientoService';
import conceptoEgresoService from '../../../../api/services/conceptoEgresoService';
import tipoCambioDiaService from '../../../../api/services/tipoCambioDiaService';
import { AuthContext } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import { logError } from '../../../../utils/errorLog';
import { toLocalISODate } from '../../../../utils/formatters';
import { puedeCargarTipoCambioDia, puedeCorregirTipoCambioDia } from '../../../../utils/roleUtils';

const todayIso = () => toLocalISODate();

const emptyForm = () => ({
  recibo: '',
  fecha: todayIso(),
  nombre: '',
  dni: '',
  concepto: '',
  ccodigo: '',
  grupo: '',
  monto: '0.00',
  moneda: 'SOLES',
  obs: '',
  codigo: '',
  reg: '',
  cheque: '',
  banco: '',
  ctacte: '',
  efectivo: false,
  anulado: false,
  fechaAnu: '',
});

/** Solo conceptos de salida (FoxPro: plan_5 con tc="S"); antes aparecían también los de cobro. */
export const esConceptoDeEgreso = (c) =>
  Boolean(c?.activo) && String(c?.tc ?? 'S').trim().toUpperCase() === 'S';

const normalizeDate = (value) => {
  if (!value) return todayIso();
  if (typeof value === 'string' && value.includes('T')) return value.split('T')[0];
  return String(value).slice(0, 10);
};

const formatAmount = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount.toFixed(2) : '0.00';
};

const normalizeMoneda = (value) => {
  const upper = String(value ?? '').trim().toUpperCase();
  return upper.includes('DOL') ? 'DOLARES' : 'SOLES';
};

const formatDateForReceipt = (value) => {
  const date = normalizeDate(value);
  const [year, month, day] = date.split('-');
  if (!year || !month || !day) return date;
  return `${day}/${month}/${year}`;
};

const capitaliseFirst = (value) => {
  const text = String(value ?? '').trim();
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

const convertIntegerToWords = (value) => {
  const units = ['Cero', 'Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve'];
  const specials = ['Diez', 'Once', 'Doce', 'Trece', 'Catorce', 'Quince', 'Dieciseis', 'Diecisiete', 'Dieciocho', 'Diecinueve'];
  const twenties = ['Veinte', 'Veintiuno', 'Veintidos', 'Veintitres', 'Veinticuatro', 'Veinticinco', 'Veintiseis', 'Veintisiete', 'Veintiocho', 'Veintinueve'];
  // El índice es la decena: tens[3] = treinta. Estaba corrido y 150 se imprimía «Ciento Sesenta».
  const tens = ['', 'Diez', 'Veinte', 'Treinta', 'Cuarenta', 'Cincuenta', 'Sesenta', 'Setenta', 'Ochenta', 'Noventa'];
  const hundreds = ['','Ciento', 'Doscientos', 'Trescientos', 'Cuatrocientos', 'Quinientos', 'Seiscientos', 'Setecientos', 'Ochocientos', 'Novecientos'];

  const number = Math.max(0, Math.trunc(Number(value) || 0));
  if (number < 10) return units[number];
  if (number < 20) return specials[number - 10];
  if (number < 30) return twenties[number - 20];
  if (number < 100) {
    const ten = Math.trunc(number / 10);
    const unit = number % 10;
    return unit === 0 ? tens[ten] : `${tens[ten]} y ${units[unit]}`;
  }
  if (number === 100) return 'Cien';
  if (number < 1000) {
    const hundred = Math.trunc(number / 100);
    const rest = number % 100;
    return rest === 0 ? hundreds[hundred] : `${hundreds[hundred]} ${convertIntegerToWords(rest)}`;
  }
  if (number < 2000) {
    const rest = number % 1000;
    return rest === 0 ? 'Mil' : `Mil ${convertIntegerToWords(rest)}`;
  }
  if (number < 1000000) {
    const thousands = Math.trunc(number / 1000);
    const rest = number % 1000;
    const thousandsText = thousands === 1 ? 'Mil' : `${convertIntegerToWords(thousands)} Mil`;
    return rest === 0 ? thousandsText : `${thousandsText} ${convertIntegerToWords(rest)}`;
  }
  return String(number);
};

const amountToWords = (value, currency) => {
  // En céntimos enteros, como el monto impreso al lado (toFixed(2)): 10,999 salía «Diez y 100/100» (B-19 del CODIGO 123).
  const totalCents = Math.round(Number((Number(value) || 0).toFixed(2)) * 100);
  const integerPart = Math.trunc(totalCents / 100);
  const cents = totalCents % 100;
  const currencyLabel = String(currency ?? '').trim().toUpperCase() === 'DOLARES' ? 'Dólares Americanos' : 'Soles';
  return `${convertIntegerToWords(integerPart)} y ${String(cents).padStart(2, '0')}/100 ${currencyLabel}`;
};

const escapeHtml = (value) => {
  const text = String(value ?? '');
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
};

export const useEgresoCaja = () => {
  const { notify } = useToast();
  const reciboRef = useRef(null);
  const [form, setForm] = useState(() => emptyForm());
  const [padronList, setPadronList] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [reciboEditable, setReciboEditable] = useState(false);
  const [isLocked, setIsLocked] = useState(false);

  const [conceptosEgreso, setConceptosEgreso] = useState([]);
  const [confirmDlg, setConfirmDlg] = useState({ show: false, titulo: '', mensaje: '', onConfirm: null, danger: false });

  // ── Tipo de cambio de un egreso en dólares ────────────────────────────────────────────────
  // Como el cobro: se registra con el que la oficina cargó para la fecha del egreso y guarda su
  // número. El servidor aplica la misma regla; aquí es para avisar antes de pulsar Grabar.
  const user = useContext(AuthContext)?.user;
  const puedeCargarTc = puedeCargarTipoCambioDia(user);
  const puedeCorregirTc = puedeCorregirTipoCambioDia(user);
  // El egreso tal como quedó grabado: si solo se corrige otro dato, conserva su tipo de cambio.
  const [original, setOriginal] = useState(null);
  // Lo consultado se guarda con su fecha: así «consultando» y «sin cargar» salen de comparar,
  // sin poner estado dentro del efecto.
  const [tcConsultado, setTcConsultado] = useState({ fecha: null, dato: null });
  const enDolares = form.moneda === 'DOLARES';

  useEffect(() => {
    if (!enDolares || !form.fecha) return undefined;
    let vivo = true;
    const fecha = form.fecha;
    const leer = () => tipoCambioDiaService.obtenerVigente(fecha)
      .then((dato) => { if (vivo) setTcConsultado({ fecha, dato }); })
      .catch(() => { if (vivo) setTcConsultado({ fecha, dato: null }); });
    leer();
    // Si lo cargan desde la cabecera con el egreso a medio llenar, se desbloquea sin recargar.
    window.addEventListener('galeia:tipo-cambio-dia', leer);
    return () => { vivo = false; window.removeEventListener('galeia:tipo-cambio-dia', leer); };
  }, [enDolares, form.fecha]);

  const tcCargando = enDolares && tcConsultado.fecha !== form.fecha;
  const tcDelDia = enDolares && tcConsultado.fecha === form.fecha ? tcConsultado.dato : null;
  const conservaTc = Boolean(original) && original.moneda === 'DOLARES' && enDolares
    && original.fecha === form.fecha;
  const requiereTc = enDolares && !conservaTc && !form.anulado;

  const tipoCambioEgreso = useMemo(() => {
    if (!enDolares) return null;
    if (conservaTc) return { estado: 'registrado', valor: original.tipoCambio, numero: original.tipoCambioDiaId };
    if (tcCargando) return { estado: 'cargando' };
    if (tcDelDia) return { estado: 'vigente', valor: tcDelDia.valor, numero: tcDelDia.tipoCambioDiaId, fecha: form.fecha };
    return { estado: 'falta' };
  }, [enDolares, conservaTc, original, tcCargando, tcDelDia, form.fecha]);

  // Por qué no deja grabar, pegado al botón y con el camino que le sirve a quien lo lee.
  const motivoSinGrabar = useMemo(() => {
    if (!requiereTc || tcCargando || tcDelDia) return null;
    const base = `no está cargado el tipo de cambio del ${formatDateForReceipt(form.fecha)}, y sin él no se puede registrar un egreso en dólares. `;
    if (form.fecha !== todayIso())
      return base + (puedeCorregirTc
        ? 'Cárgalo en Mantenimiento → Tipo de Cambio con la fecha del egreso.'
        : 'El de otro día lo carga la administración, en Mantenimiento → Tipo de Cambio.');
    if (!puedeCargarTc)
      return base + 'Lo carga la administración: pídeselo y, cuando lo haya cargado, vuelve a abrir esta pantalla.';
    return base + (puedeCorregirTc
      ? 'Cárgalo arriba, en el recuadro rojo «Sin cargar», o en Mantenimiento → Tipo de Cambio.'
      : 'Cárgalo arriba, en el recuadro rojo «Sin cargar».');
  }, [requiereTc, tcCargando, tcDelDia, form.fecha, puedeCargarTc, puedeCorregirTc]);

  useEffect(() => {
    conceptoEgresoService.getAll()
      .then((data) => setConceptosEgreso(
        (data || [])
          .filter(esConceptoDeEgreso)
          .sort((a, b) => String(a.cuenta).localeCompare(String(b.cuenta), 'es', { sensitivity: 'base' }))
      ))
      .catch(() => setConceptosEgreso([]));
  }, []);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return padronList;
    return padronList.filter((item) => {
      const values = [item.puesto, item.nombre, item.dni, item.reg, item.pisoNombre];
      return values.some((value) => String(value ?? '').toLowerCase().includes(q));
    });
  }, [padronList, searchQuery]);

  const showToast = useCallback((type, message) => {
    notify(message, type);
  }, [notify]);

  useEffect(() => {
    mantenimientoService.getPadron()
      .then((items) => setPadronList(Array.isArray(items) ? items : []))
      .catch(() => setPadronList([]));
  }, []);

  const fillFromPadron = useCallback((item) => {
    if (!item) return;
    setForm((current) => ({
      ...current,
      nombre: item.nombre ?? '',
      dni: item.dni ?? item.Dni ?? '',
      reg: String(item.reg ?? item.Reg ?? ''),
      codigo: item.puesto ?? item.Puesto ?? '',
    }));
  }, []);

  const findPadronByDni = useCallback((dni) => {
    const target = String(dni ?? '').trim().toLowerCase();
    if (!target) return null;
    return padronList.find((item) => String(item.dni ?? item.Dni ?? '').trim().toLowerCase() === target) || null;
  }, [padronList]);

  const handleInputChange = useCallback((event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : (name === 'recibo' ? value.toUpperCase() : value),
    }));
  }, []);

  const handleConceptoChange = useCallback((event) => {
    const concept = conceptosEgreso.find((item) => item.cuenta === event.target.value) || null;
    setForm((current) => ({
      ...current,
      concepto: concept?.cuenta ?? '',
      ccodigo: concept?.codigo ?? '',
      grupo: concept?.grupo ?? '',
    }));
  }, [conceptosEgreso]);

  const handleReciboLookup = useCallback(async () => {
    const recibo = form.recibo.trim();
    if (!recibo) return;

    setLoading(true);
    try {
      const egreso = await egresoCajaService.getByRecibo(recibo);
      // Cada importe está en la columna de su moneda (los egresos en dólares antiguos
      // quedaron en MontoS: se toma la que tenga dato).
      const enDolares = normalizeMoneda(egreso?.moneda) === 'DOLARES';
      const monto = enDolares
        ? (Number(egreso?.montoD ?? 0) || Number(egreso?.montoS ?? 0))
        : (Number(egreso?.montoS ?? 0) || Number(egreso?.montoD ?? 0));
      setForm((current) => ({
        ...current,
        recibo: egreso.recibo || current.recibo,
        fecha: normalizeDate(egreso?.fecha),
        nombre: egreso?.afiliado ?? '',
        dni: egreso?.dni ?? '',
        concepto: egreso?.concepto ?? '',
        ccodigo: egreso?.ccodigo ?? '',
        grupo: egreso?.grupo ?? '',
        monto: formatAmount(monto),
        moneda: normalizeMoneda(egreso?.moneda),
        obs: egreso?.obs ?? '',
        codigo: egreso?.codigo ?? '',
        reg: egreso?.reg ? String(egreso.reg) : '',
        efectivo: false,
        anulado: egreso?.estado === false,
        fechaAnu: egreso?.fechaAnu ? normalizeDate(egreso.fechaAnu) : '',
      }));
      setOriginal({
        fecha: normalizeDate(egreso?.fecha),
        moneda: normalizeMoneda(egreso?.moneda),
        tipoCambio: egreso?.tipoCambio ?? null,
        tipoCambioDiaId: egreso?.tipoCambioDiaId ?? null,
      });
      setIsLocked(true);
      setReciboEditable(false);
      showToast(egreso?.estado === false ? 'warning' : 'success',
        egreso?.estado === false ? 'Este egreso está anulado.' : 'Registro cargado.');
    } catch (error) {
      if (error?.response?.status === 404) {
        setForm((current) => ({
          ...emptyForm(),
          recibo: current.recibo,
        }));
        setOriginal(null);
        setIsLocked(false);
        setReciboEditable(true);
        showToast('warning', 'No se encontró el recibo.');
      } else {
        const msg = 'Error al buscar el recibo.';
        showToast('danger', msg);
        logError({ module: 'EgresoCaja', message: msg, error });
      }
    } finally {
      setLoading(false);
    }
  }, [form.recibo, showToast]);

  const handleReciboKeyDown = useCallback((event) => {
    if (event.key === 'Enter' || event.key === 'Tab') {
      handleReciboLookup();
    }
  }, [handleReciboLookup]);

  const handleReciboButton = useCallback(() => {
    setReciboEditable(true);
    requestAnimationFrame(() => reciboRef.current?.focus());
  }, []);

  const handleDniLookup = useCallback(() => {
    const found = findPadronByDni(form.dni);
    if (found) fillFromPadron(found);
  }, [fillFromPadron, findPadronByDni, form.dni]);

  const handleDniKeyDown = useCallback((event) => {
    if (event.key === 'Enter' || event.key === 'Tab') {
      handleDniLookup();
    }
  }, [handleDniLookup]);

  const handleNameKeyDown = useCallback((event) => {
    if (event.key === 'F2') {
      event.preventDefault();
      setShowSearch(true);
    }
  }, []);

  const handleUserSelect = useCallback((user) => {
    fillFromPadron(user);
    setSearchQuery('');
    setShowSearch(false);
  }, [fillFromPadron]);

  const handleNuevo = useCallback(() => {
    setForm(emptyForm());
    setOriginal(null);
    setReciboEditable(false);
    setIsLocked(false);
    requestAnimationFrame(() => reciboRef.current?.focus());
  }, []);

  const handleModificar = useCallback(() => {
    if (!form.recibo || form.anulado) return;
    setIsLocked(false);
  }, [form.recibo, form.anulado]);

  const handleGrabar = useCallback(async () => {
    const monto = Number.parseFloat(form.monto) || 0;
    if (monto <= 0) {
      showToast('danger', 'Ingrese un monto mayor a cero.');
      return;
    }
    if (!form.concepto) {
      showToast('danger', 'Seleccione un concepto.');
      return;
    }
    if (motivoSinGrabar) {
      showToast('warning', `No se puede grabar todavía: ${motivoSinGrabar}`);
      return;
    }

    setLoading(true);
    try {
      const saved = await egresoCajaService.grabar({
        recibo: form.recibo || null,
        fecha: form.fecha,
        codigo: form.codigo || null,
        ccodigo: form.ccodigo || null,
        dni: form.dni || null,
        afiliado: form.nombre || null,
        concepto: form.concepto || null,
        grupo: form.grupo || null,
        // El servidor lo guarda en la columna de la moneda elegida.
        monto,
        moneda: form.moneda,
        reg: form.reg ? Number.parseInt(form.reg, 10) : null,
        obs: form.obs || null,
        efectivo: form.efectivo,
        cheque: form.cheque || null,
        banco: form.banco || null,
        ctacte: form.ctacte || null,
      });
      setForm((current) => ({ ...current, recibo: saved.recibo }));
      setOriginal({
        fecha: form.fecha,
        moneda: form.moneda,
        tipoCambio: saved?.tipoCambio ?? null,
        tipoCambioDiaId: saved?.tipoCambioDiaId ?? null,
      });
      setIsLocked(true);
      setReciboEditable(false);
      showToast('success', 'Registro grabado correctamente.');
    } catch (error) {
      const msg = error?.response?.data?.message ?? 'No se pudo grabar el registro.';
      showToast('danger', msg);
      logError({ module: 'EgresoCaja', message: msg, error });
    } finally {
      setLoading(false);
    }
  }, [form, showToast, motivoSinGrabar]);

  const handleEliminar = useCallback(() => {
    const recibo = form.recibo.trim();
    if (!recibo) {
      showToast('danger', 'Debe indicar un recibo.');
      return;
    }
    if (form.anulado) {
      showToast('warning', `El egreso ${recibo} ya está anulado.`);
      return;
    }
    setConfirmDlg({
      show: true,
      titulo: 'Anular egreso de caja',
      mensaje: `¿Anular el egreso de caja con recibo "${recibo}"? Deja de contar en la caja; el registro se conserva.`,
      danger: true,
      onConfirm: async () => {
        setConfirmDlg(d => ({ ...d, show: false }));
        setLoading(true);
        try {
          await egresoCajaService.anular(recibo);
          showToast('success', 'Registro anulado.');
          await handleReciboLookup();
        } catch (error) {
          const msg = error?.response?.data?.message ?? 'No se pudo eliminar el registro.';
          showToast('danger', msg);
          logError({ module: 'EgresoCaja', message: msg, error });
        } finally {
          setLoading(false);
        }
      },
    });
  }, [form.recibo, form.anulado, handleReciboLookup, showToast]);

  const handleImprimir = useCallback(() => {
    if (!isLocked || !form.recibo) {
      showToast('warning', 'Primero debe guardar el egreso para habilitar la impresión.');
      return;
    }

    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      showToast('danger', 'El navegador bloqueó la impresión.');
      return;
    }

    const receiptDate = formatDateForReceipt(form.fecha);
    const amount = Number.parseFloat(form.monto || 0) || 0;
    const amountLabel = form.moneda === 'SOLES' ? 'S/.' : 'US$';
    const amountWords = amountToWords(amount, form.moneda);
    const printableName = capitaliseFirst(form.nombre);
    const safeRecibo = escapeHtml(form.recibo || '');
    const safeName = escapeHtml(printableName);
    const safeConcepto = escapeHtml(form.concepto || '');
    const safeObs = escapeHtml(form.obs || '');
    const safeDni = escapeHtml(form.dni || '');
    printWindow.document.write(`
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Recibo de Egreso</title>
          <style>
            @page { size: A4; margin: 12mm; }
            body { font-family: Arial, Helvetica, sans-serif; color: #000; margin: 0; }
            .sheet { width: 100%; border: 1px solid #222; min-height: 245px; box-sizing: border-box; padding: 12px 16px 16px; }
            .header-title { text-align: center; font-size: 24px; font-weight: 700; letter-spacing: 0.5px; margin: 0 0 8px; }
            .top-row { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 10px; margin-bottom: 12px; }
            .box { border: 1px solid #222; min-height: 34px; display: flex; align-items: center; justify-content: space-between; padding: 4px 10px; font-size: 14px; font-weight: 700; }
            .box.right { justify-content: space-between; max-width: 185px; margin-left: auto; }
            .center-title { text-align: center; font-size: 18px; font-weight: 700; }
            .line { display: flex; align-items: baseline; gap: 8px; font-size: 15px; margin: 6px 0; }
            .line .label { min-width: 132px; text-align: right; font-weight: 700; }
            .line .value { flex: 1; border-bottom: 1px solid transparent; padding-bottom: 1px; }
            .signature-row { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-top: 26px; align-items: end; }
            .sig-block { text-align: center; }
            .sig-line { border-top: 1px solid #222; height: 1px; margin: 0 18px 6px; }
            .sig-name { font-size: 13px; margin-top: 6px; }
            .sig-doc { font-size: 13px; font-weight: 700; }
          </style>
        </head>
        <body>
          <div class="sheet">
            <div class="header-title">GALERIA EXPORTADORES</div>
            <div class="top-row">
              <div class="box"><span>Recibo N°:</span><span>${safeRecibo}</span></div>
              <div class="center-title">RECIBO DE EGRESO</div>
              <div class="box right"><span>${amountLabel}</span><span>${amount.toFixed(2)}</span></div>
            </div>
            <div class="line"><span class="label">Nombre y Apellido :</span><span class="value">${safeName}</span></div>
            <div class="line"><span class="label">La suma de :</span><span class="value">${amountWords}</span></div>
            <div class="line"><span class="label">Por Concepto :</span><span class="value">${safeConcepto}</span></div>
            <div class="line"><span class="label">Obs. :</span><span class="value">${safeObs}</span></div>
            <div class="line"><span class="label">Fecha :</span><span class="value">Lima, ${receiptDate}</span></div>
            <div class="signature-row">
              <div class="sig-block">
                <div style="text-align:left;font-weight:700;margin-left:34px;">V°B°</div>
                <div class="sig-line"></div>
              </div>
              <div class="sig-block">
                <div class="sig-line"></div>
                <div class="sig-name">${safeName}</div>
                <div class="sig-doc">DNI : ${safeDni}</div>
              </div>
            </div>
          </div>
          <script>
            window.onload = () => { window.focus(); window.print(); };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  }, [form, isLocked, showToast]);

  const handleEfectivoChange = useCallback((event) => {
    const checked = event.target.checked;
    setForm((current) => ({
      ...current,
      efectivo: checked,
      cheque: checked ? '' : current.cheque,
      banco: checked ? '' : current.banco,
      ctacte: checked ? '' : current.ctacte,
    }));
  }, []);

  return {
    form,
    conceptosEgreso,
    setConceptosEgreso,
    loading,
    showSearch,
    setShowSearch,
    searchQuery,
    setSearchQuery,
    filteredUsers,
    reciboEditable,
    isLocked,
    reciboRef,
    handleInputChange,
    handleConceptoChange,
    handleNameKeyDown,
    handleReciboLookup,
    handleReciboKeyDown,
    handleDniLookup,
    handleDniKeyDown,
    handleUserSelect,
    handleNuevo,
    handleModificar,
    handleGrabar,
    handleEliminar,
    handleImprimir,
    handleReciboButton,
    handleEfectivoChange,
    confirmDlg,
    setConfirmDlg,
    tipoCambioEgreso,
    motivoSinGrabar,
  };
};