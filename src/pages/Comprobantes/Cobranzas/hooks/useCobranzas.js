import { useState, useCallback, useEffect } from 'react';
import { mantenimientoService } from '../../../../api/services';

const TODAY = new Date().toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
const TODAY_ISO = new Date().toISOString().split('T')[0];

const EMPTY_ROWS = () => [
  { grupo: 'Alquileres', total: '', aCta: '', saldo: '', pagos: '0.00', moneda: 'DOLARES', tipoCambio: '0.00', soles: '0.00' },
  { grupo: 'Mantenimiento', total: '', aCta: '', saldo: '', pagos: '0.00', moneda: '', tipoCambio: '', soles: '' },
];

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
  const [fecha] = useState(TODAY);
  const [tienda, setTienda] = useState('');
  const [dni, setDni] = useState('');
  const [nMeses, setNMeses] = useState('');
  const [pagoMensual, setPagoMensual] = useState('');
  const [inquilino, setInquilino] = useState('');
  const [reg, setReg] = useState('');
  const [piso, setPiso] = useState('');
  const [fInicio, setFInicio] = useState('');
  const [fFinal, setFFinal] = useState('');
  const [hasta, setHasta] = useState('');
  const [fechaVencMant, setFechaVencMant] = useState(TODAY_ISO);
  const [rows, setRows] = useState(EMPTY_ROWS);
  const [obs, setObs] = useState('');
  const [nota, setNota] = useState('');
  const [chkAceptar, setChkAceptar] = useState(false);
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

  // Modales
  const [detalleModal, setDetalleModal] = useState(null);
  const [deudasModal, setDeudasModal] = useState(null);

  const updateRow = (idx, field, value) =>
    setRows((prev) => prev.map((r, i) => i === idx ? { ...r, [field]: value } : r));

  const cargarDatosTienda = useCallback((found) => {
    setTienda(found.tienda ?? found.puesto ?? '');
    setInquilino(found.inquilino ?? found.nombre ?? '');
    setReg(String(found.reg ?? ''));
    setPiso(found.piso ?? found.Piso ?? '');
    setDni(found.dni ?? found.DNI ?? '');
    setNMeses(String(found.meses ?? found.N_MESES ?? ''));
    setPagoMensual(String(found.pagoMes ?? found.PAGO_M ?? ''));
    setFInicio(found.feInicio ?? found.f_inicio ?? '');
    setFFinal(found.feFinal ?? found.f_final ?? '');
    setHasta(found.hasta ?? '');

    const moneda = found.moneda ?? 'DOLARES';
    const totalAlq = String(found.dolares ?? found.soles ?? '');
    const aCtaAlq = String(found.aCuenta ?? '');
    const saldoAlq = String(found.saldosSoles ?? found.saldosDolares ?? '');
    setRows([
      { grupo: 'Alquileres', total: totalAlq, aCta: aCtaAlq, saldo: saldoAlq, pagos: '0.00', moneda, tipoCambio: '0.00', soles: '0.00' },
      { grupo: 'Mantenimiento', total: '', aCta: '', saldo: '', pagos: '0.00', moneda: '', tipoCambio: '', soles: '' },
    ]);

    const fisoStr = found.feInicio ?? found.f_inicio ?? '';
    let fisoDate = '';
    if (fisoStr) {
      if (fisoStr.includes('/')) {
        const [d, m, y] = fisoStr.split('/');
        fisoDate = `${y}-${m}-${d}`;
      } else {
        fisoDate = fisoStr;
      }
    }
    const ratios = calcRatios(found.meses ?? found.N_MESES, totalAlq, aCtaAlq, fisoDate);
    setR1(found.r1 !== undefined ? String(found.r1) : ratios.r1);
    setR2(found.r2 !== undefined ? String(found.r2) : ratios.r2);
    setR3(found.r3 !== undefined ? String(found.r3) : ratios.r3);
  }, []);

  useEffect(() => {
    if (tiendaData) {
      cargarDatosTienda(tiendaData);
    }
  }, [tiendaData, cargarDatosTienda]);

  const handleTiendaKeyDown = useCallback(async (e) => {
    if (e.key !== 'Enter') return;
    const busq = tienda.trim();
    if (!busq) return;
    setBuscando(true);
    try {
      const data = await mantenimientoService.getPadron();
      const lista = Array.isArray(data) ? data : (data?.data ?? []);
      const found = lista.find(
        (p) => String(p.tienda ?? p.puesto ?? '').toUpperCase() === busq.toUpperCase()
      );
      if (!found) {
        alert('No se encontró la tienda: ' + busq);
        setBuscando(false);
        return;
      }
      cargarDatosTienda(found);
    } catch {
      alert('Error al buscar la tienda.');
    } finally {
      setBuscando(false);
    }
  }, [tienda, cargarDatosTienda]);

  const handleReciboKeyDown = useCallback(async (e) => {
    if (e.key !== 'Enter') return;
    const nroRecibo = recibo.trim();
    if (!nroRecibo) return;
    const grupoDetectado = nroRecibo.toUpperCase().startsWith('M') ? 'MANTENIMIENTO' : 'ALQUILERES';
    setBuscando(true);
    try {
      alert(
        `Búsqueda por Nro. de Recibo aún no disponible.\n` +
        `Recibo: ${nroRecibo}  →  Grupo detectado: ${grupoDetectado}\n\n` +
        `Endpoint pendiente:\n  GET /api/movimientos/recibo/${nroRecibo}`
      );
    } catch {
      alert('Error al buscar el recibo.');
    } finally {
      setBuscando(false);
    }
  }, [recibo]);

  const handleNuevo = () => {
    setRecibo(''); setTienda(''); setDni(''); setNMeses(''); setPagoMensual('');
    setInquilino(''); setReg(''); setPiso(''); setFInicio(''); setFFinal(''); setHasta('');
    setFechaVencMant(TODAY_ISO); setRows(EMPTY_ROWS());
    setObs(''); setNota(''); setReimprimir('');
    setR1(''); setR2(''); setR3('');
  };

  const handleGrabarAlquileres = () => {
    const pagos = parseFloat(rows[0].pagos) || 0;
    const saldo = parseFloat(rows[0].saldo) || 0;
    const moneda = rows[0].moneda;
    if (!chkAceptar && pagos > saldo) {
      alert('El monto ingresado es mayor al SALDO, no se efectuó la operación.');
      return;
    }
    if (pagos === 0 || !moneda) {
      alert('Debe ingresar un valor en la Columna de Pagos... o Debe seleccionar MONEDA.....');
      return;
    }
    alert(`Pago de ALQUILERES registrado: ${moneda} ${pagos.toFixed(2)}`);
    setRows(prev => prev.map((r, i) => i === 0
      ? { ...r, pagos: '0.00', tipoCambio: '0.00', soles: '0.00' }
      : { ...r, pagos: '0.00' }
    ));
  };

  const handleGrabarMantenimiento = () => {
    const pagos = parseFloat(rows[1].pagos) || 0;
    const saldo = parseFloat(rows[1].saldo) || 0;
    if (!chkAceptar && pagos > saldo) {
      alert('El monto ingresado es mayor al SALDO, no se efectuó la operación.');
      return;
    }
    if (pagos === 0) {
      alert('Debe ingresar un valor en la Columna de Pagos.....');
      return;
    }
    alert(`Pago de MANTENIMIENTO registrado: S/ ${pagos.toFixed(2)}`);
    setRows(prev => prev.map((r, i) => i === 1 ? { ...r, pagos: '0.00' } : r));
  };

  return {
    recibo, setRecibo,
    fecha,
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
    detalleModal, setDetalleModal,
    deudasModal, setDeudasModal,
    handleTiendaKeyDown,
    handleReciboKeyDown,
    handleNuevo,
    handleGrabarAlquileres,
    handleGrabarMantenimiento,
  };
};
