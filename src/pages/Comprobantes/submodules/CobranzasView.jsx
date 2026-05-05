import React, { useState, useCallback, useRef } from 'react';
import { mantenimientoService } from '../../../api/services';

const TODAY = new Date().toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
const TODAY_ISO = new Date().toISOString().split('T')[0];

const EMPTY_ROWS = () => [
  { grupo: 'Alquileres',    total: '', aCta: '', saldo: '', pagos: '0.00', moneda: 'DOLARES', tipoCambio: '0.00', soles: '0.00' },
  { grupo: 'Mantenimiento', total: '', aCta: '', saldo: '', pagos: '0.00', moneda: '',        tipoCambio: '',     soles: ''     },
];

function calcRatios(nMeses, total, aCta, fInicio) {
  if (!total || parseFloat(total) === 0) return { r1: '', r2: '', r3: '' };
  const nm  = parseFloat(nMeses) || 0;
  const tot = parseFloat(total)  || 0;
  const aCt = parseFloat(aCta)   || 0;
  const r1  = parseFloat(((aCt * nm) / tot).toFixed(4));
  const r2  = parseFloat((nm - r1).toFixed(4));
  let r3 = '';
  if (fInicio) {
    const start = new Date(fInicio);
    const redo  = (new Date() - start) / (1000 * 60 * 60 * 24 * 30);
    const redo1 = redo - Math.floor(redo) !== 0 ? Math.floor(redo) + 1 : redo;
    r3 = parseFloat((redo1 - r1).toFixed(4));
  }
  return { r1: String(r1), r2: String(r2), r3: r3 === '' ? '' : String(r3) };
}

function CobranzasView({ onBack }) {
  const [recibo,        setRecibo]        = useState('');
  const [fecha]                           = useState(TODAY);
  const [tienda,        setTienda]        = useState('');
  const [dni,           setDni]           = useState('');
  const [nMeses,        setNMeses]        = useState('');
  const [pagoMensual,   setPagoMensual]   = useState('');
  const [inquilino,     setInquilino]     = useState('');
  const [reg,           setReg]           = useState('');
  const [piso,          setPiso]          = useState('');
  const [fInicio,       setFInicio]       = useState('');
  const [fFinal,        setFFinal]        = useState('');
  const [hasta,         setHasta]         = useState('');
  const [fechaVencMant, setFechaVencMant] = useState(TODAY_ISO);
  const [rows,          setRows]          = useState(EMPTY_ROWS);
  const [obs,           setObs]           = useState('');
  const [nota,          setNota]          = useState('');
  const [chkAceptar,    setChkAceptar]    = useState(false);
  const [reimprimir,    setReimprimir]    = useState('');
  const [chkAnulados,      setChkAnulados]      = useState(false);
  const [chkTodasDeudas,   setChkTodasDeudas]   = useState(false);
  const [r1, setR1] = useState('');
  const [r2, setR2] = useState('');
  const [r3, setR3] = useState('');
  const [chkRatiosCancelados,  setChkRatiosCancelados]  = useState(false);
  const [chkSaldosCancelados,  setChkSaldosCancelados]  = useState(false);
  const [chkResumenCancelados, setChkResumenCancelados] = useState(false);
  const [buscando, setBuscando] = useState(false);

  // --- modales de detalle ---
  const [detalleModal, setDetalleModal] = useState(null); // null | 'alquileres' | 'mantenimiento' | 'grafico'
  const [deudasModal,  setDeudasModal]  = useState(null); // null | 'alquileres' | 'mantenimiento' | 'sobre'

  // refs para calculos de teclado (Alquileres)
  const pagosAlqRef  = useRef(null);

  // --- Calculos Enter en campos Alquileres (Text17/Text31/Text32) ---
  const handlePagosAlqKeyDown = (e) => {
    if (e.key !== 'Enter') return;
    const pagos = parseFloat(rows[0].pagos) || 0;
    const tc    = parseFloat(rows[0].tipoCambio) || 0;
    if (pagos > 0 && tc > 0) {
      updateRow(0, 'soles', String(Math.round(pagos * tc * 100) / 100));
    }
  };

  const handleTCambioKeyDown = (e) => {
    if (e.key !== 'Enter') return;
    const pagos = parseFloat(rows[0].pagos)      || 0;
    const tc    = parseFloat(rows[0].tipoCambio) || 0;
    const soles = parseFloat(rows[0].soles)      || 0;
    if (tc === 0) return;
    if (soles > 0) {
      updateRow(0, 'pagos', String(Math.round((soles / tc) * 100) / 100));
    } else {
      updateRow(0, 'soles', String(Math.round(pagos * tc * 100) / 100));
    }
  };

  const handleSolesKeyDown = (e) => {
    if (e.key !== 'Enter') return;
    const pagos = parseFloat(rows[0].pagos)      || 0;
    const tc    = parseFloat(rows[0].tipoCambio) || 0;
    const soles = parseFloat(rows[0].soles)      || 0;
    if (tc === 0) return;
    if (soles > 0) {
      updateRow(0, 'pagos', String(Math.round((soles / tc) * 100) / 100));
    } else {
      updateRow(0, 'soles', String(Math.round(pagos * tc * 100) / 100));
    }
  };

  // --- Grabar Alquileres ---
  const handleGrabarAlquileres = () => {
    const pagos  = parseFloat(rows[0].pagos)  || 0;
    const saldo  = parseFloat(rows[0].saldo)  || 0;
    const moneda = rows[0].moneda;
    if (!chkAceptar && pagos > saldo) {
      alert('El monto ingresado es mayor al SALDO, no se efectuó la operación.');
      return;
    }
    if (pagos === 0 || !moneda) {
      alert('Debe ingresar un valor en la Columna de Pagos... o Debe seleccionar MONEDA.....');
      return;
    }
    // Aquí se haría el POST al backend cuando exista el endpoint de movimientos
    alert(`Pago de ALQUILERES registrado: ${moneda} ${pagos.toFixed(2)}`);
    // Reset campos de pago
    setRows(prev => prev.map((r, i) => i === 0
      ? { ...r, pagos: '0.00', tipoCambio: '0.00', soles: '0.00' }
      : { ...r, pagos: '0.00' }
    ));
  };

  // --- Grabar Mantenimiento ---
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

  const updateRow = (idx, field, value) =>
    setRows((prev) => prev.map((r, i) => i === idx ? { ...r, [field]: value } : r));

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
      // Poblar campos del inquilino
      setInquilino(found.inquilino ?? found.nombre ?? '');
      setReg(String(found.reg ?? ''));
      setPiso(found.piso ?? found.Piso ?? '');
      setDni(found.dni ?? found.DNI ?? '');
      setNMeses(String(found.meses ?? found.N_MESES ?? ''));
      setPagoMensual(String(found.pagoMes ?? found.PAGO_M ?? ''));
      setFInicio(found.feInicio ?? found.f_inicio ?? '');
      setFFinal(found.feFinal ?? found.f_final ?? '');
      setHasta(found.hasta ?? '');

      // Poblar totales de alquileres desde padron
      const moneda    = found.moneda ?? 'DOLARES';
      const totalAlq  = String(found.dolares ?? found.soles ?? '');
      const aCtaAlq   = String(found.aCuenta ?? '');
      const saldoAlq  = String(found.saldosSoles ?? found.saldosDolares ?? '');
      setRows([
        { grupo: 'Alquileres',    total: totalAlq, aCta: aCtaAlq, saldo: saldoAlq, pagos: '0.00', moneda, tipoCambio: '0.00', soles: '0.00' },
        { grupo: 'Mantenimiento', total: '',        aCta: '',      saldo: '',       pagos: '0.00', moneda: '', tipoCambio: '', soles: '' },
      ]);

      // Calcular ratios
      const fisoStr = found.feInicio ?? found.f_inicio ?? '';
      let fisoDate = '';
      if (fisoStr) {
        // soporte "DD/MM/YYYY" o "YYYY-MM-DD"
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
    } catch {
      alert('Error al buscar la tienda.');
    } finally {
      setBuscando(false);
    }
  }, [tienda]);

  const handleNuevo = () => {
    setRecibo(''); setTienda(''); setDni(''); setNMeses(''); setPagoMensual('');
    setInquilino(''); setReg(''); setPiso(''); setFInicio(''); setFFinal(''); setHasta('');
    setFechaVencMant(TODAY_ISO); setRows(EMPTY_ROWS());
    setObs(''); setNota(''); setReimprimir('');
    setR1(''); setR2(''); setR3('');
  };

  // --- Recibo (Text21) Enter: busca datos del recibo en MOVIM donde op="I" ---
  // Si el recibo empieza con "M" → MANTENIMIENTO, sino → ALQUILERES
  // Endpoint pendiente: GET /api/movimientos/recibo/{nroRecibo}
  // Cuando disponible: popula reg(text6), tienda(text9), inquilino(text7), piso(text13),
  //   moneda, obs, f_inicio, f_final; luego busca DNI/RUC en PADRON por puesto+reg
  const handleReciboKeyDown = useCallback(async (e) => {
    if (e.key !== 'Enter') return;
    const nroRecibo = recibo.trim();
    if (!nroRecibo) return;
    const grupoDetectado = nroRecibo.toUpperCase().startsWith('M') ? 'MANTENIMIENTO' : 'ALQUILERES';
    setBuscando(true);
    try {
      // TODO: llamar a GET /api/movimientos/recibo/{nroRecibo}
      // La respuesta debe incluir: reg, codigo (tienda), afiliado (inquilino), piso,
      //   fecha, moneda, monto_S, obs, f_inicio, f_final, [fecha_mod, neg] para mantenimiento
      // Luego buscar PADRON por puesto+reg para obtener DNI, RUC, legal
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

  const fldCls = 'form-control form-control-sm';

  return (
    <>
    <div className="card shadow-sm">
      <div className="card-body p-2" style={{ fontSize: '0.82rem' }}>

        {/* ── BLOQUE 1: Cabecera del recibo ─────────────────────────────── */}
        <div className="border rounded p-2 mb-2">
          <div className="text-primary text-center fw-semibold mb-2" style={{ fontSize: '0.8rem' }}>
            SELECCIONAR TIENDA ANTES DE REALIZAR UNA OPERACION...
          </div>

          {/* Fila 1: Recibo / Fecha / Tienda / DNI / Meses / Pago/mes / PASO */}
          <div className="d-flex align-items-center flex-wrap gap-1 mb-1">
            <button className="btn btn-outline-secondary btn-sm px-1 py-0" style={{ lineHeight: 1.1 }}>...</button>
            <label className="mb-0 fw-semibold text-nowrap">Recibo:</label>
            <input className={fldCls} style={{ width: 80 }} value={recibo} onChange={e => setRecibo(e.target.value)} onKeyDown={handleReciboKeyDown} disabled={buscando} />
            <label className="mb-0 fw-semibold text-nowrap">Fecha:</label>
            <input className={fldCls} style={{ width: 96 }} value={fecha} readOnly />
            <label className="mb-0 fw-semibold text-nowrap">Tienda:</label>
            <input className={fldCls} style={{ width: 72 }} value={tienda} onChange={e => setTienda(e.target.value)} onKeyDown={handleTiendaKeyDown} disabled={buscando} title="Enter para buscar" />
            <label className="mb-0 fw-semibold text-nowrap">D.N.I.:</label>
            <input className={fldCls} style={{ width: 90 }} value={dni} onChange={e => setDni(e.target.value)} />
            <input className={fldCls} style={{ width: 55 }} value={nMeses} onChange={e => setNMeses(e.target.value)} placeholder="Meses" />
            <input className={fldCls} style={{ width: 70 }} value={pagoMensual} onChange={e => setPagoMensual(e.target.value)} placeholder="Pago/mes" />
            <button className="btn btn-secondary btn-sm ms-auto fw-bold">PASO</button>
          </div>

          {/* Fila 2: Inquilino / Reg / Piso / F.Inicio / F.Final / Hasta */}
          <div className="d-flex align-items-center flex-wrap gap-1 mb-1">
            <label className="mb-0 fw-semibold text-nowrap">Inquilino:</label>
            <input className={fldCls} style={{ width: 240 }} value={inquilino} onChange={e => setInquilino(e.target.value)} />
            <input className={fldCls} style={{ width: 45 }} value={reg} onChange={e => setReg(e.target.value)} placeholder="Reg" />
            <input className={fldCls} style={{ width: 90 }} value={piso} onChange={e => setPiso(e.target.value)} placeholder="Piso" />
            <input className={fldCls} style={{ width: 90 }} value={fInicio} onChange={e => setFInicio(e.target.value)} placeholder="F.Inicio" />
            <input className={fldCls} style={{ width: 90 }} value={fFinal} onChange={e => setFFinal(e.target.value)} placeholder="F.Final" />
            <input className={`${fldCls} bg-light text-muted`} style={{ width: 90 }} value={hasta} readOnly placeholder="Hasta" />
          </div>

          {/* Fila 3: Fecha vencimiento mantenimiento */}
          <div className="d-flex align-items-center gap-1">
            <label className="mb-0 fw-semibold text-nowrap">Ingresar Fecha de Vencimiento solo para MANTENIMIENTO:</label>
            <input type="date" className={fldCls} style={{ width: 145 }} value={fechaVencMant} onChange={e => setFechaVencMant(e.target.value)} />
          </div>
        </div>

        {/* ── BLOQUE 2: Tabla de pagos ───────────────────────────────────── */}
        <div className="border rounded p-2 mb-2" style={{ overflowX: 'auto' }}>
          <table className="table table-bordered table-sm mb-0 align-middle" style={{ fontSize: '0.82rem', minWidth: 980 }}>
            <thead className="table-light">
              <tr>
                <th style={{ width: 115 }}>Grupo</th>
                <th style={{ width: 82 }}>Total</th>
                <th style={{ width: 82 }}>A Cta.</th>
                <th style={{ width: 82 }}>Saldo</th>
                <th style={{ width: 95 }}></th>
                <th style={{ width: 82 }}>
                  <span className="text-danger me-1" style={{ fontSize: '0.72rem' }}>2</span>Pagos
                </th>
                <th style={{ width: 110 }}>Moneda</th>
                <th style={{ width: 82 }}>
                  <span className="text-danger me-1" style={{ fontSize: '0.72rem' }}>1</span>T.Cambio
                </th>
                <th style={{ width: 82 }}>
                  <span className="text-danger me-1" style={{ fontSize: '0.72rem' }}>2</span>Soles
                </th>
                <th style={{ width: 72 }}></th>
                <th style={{ minWidth: 155 }}></th>
              </tr>
            </thead>
            <tbody>
              {/* Alquileres */}
              <tr>
                <td className="fw-semibold text-primary">Alquileres</td>
                <td><input className={`${fldCls} text-end`} value={rows[0].total} onChange={e => updateRow(0,'total',e.target.value)} /></td>
                <td><input className={`${fldCls} text-end`} value={rows[0].aCta}  onChange={e => updateRow(0,'aCta', e.target.value)} /></td>
                <td><input className={`${fldCls} text-end`} value={rows[0].saldo} onChange={e => updateRow(0,'saldo',e.target.value)} /></td>
                <td><button className="btn btn-sm btn-outline-secondary w-100" onClick={() => setDetalleModal('alquileres')}>Ver Detalle</button></td>
                <td><input ref={pagosAlqRef} className={`${fldCls} text-end`} value={rows[0].pagos} onChange={e => updateRow(0,'pagos',e.target.value)} onKeyDown={handlePagosAlqKeyDown} /></td>
                <td>
                  <select className="form-select form-select-sm" value={rows[0].moneda} onChange={e => updateRow(0,'moneda',e.target.value)}>
                    <option value="DOLARES">DOLARES</option>
                    <option value="SOLES">SOLES</option>
                  </select>
                </td>
                <td><input className={`${fldCls} text-end`} value={rows[0].tipoCambio} onChange={e => updateRow(0,'tipoCambio',e.target.value)} onKeyDown={handleTCambioKeyDown} /></td>
                <td><input className={`${fldCls} text-end`} value={rows[0].soles} onChange={e => updateRow(0,'soles',e.target.value)} onKeyDown={handleSolesKeyDown} /></td>
                <td><button className="btn btn-sm btn-primary fw-bold w-100" onClick={handleGrabarAlquileres}>Grabar</button></td>
                <td><button className="btn btn-sm btn-outline-secondary text-nowrap" onClick={() => setDetalleModal('grafico')}>Ver Detalle con Grafico</button></td>
              </tr>
              {/* Mantenimiento */}
              <tr>
                <td className="fw-semibold">Mantenimiento</td>
                <td><input className={`${fldCls} text-end`} value={rows[1].total} onChange={e => updateRow(1,'total',e.target.value)} /></td>
                <td><input className={`${fldCls} text-end`} value={rows[1].aCta}  onChange={e => updateRow(1,'aCta', e.target.value)} /></td>
                <td><input className={`${fldCls} text-end`} value={rows[1].saldo} onChange={e => updateRow(1,'saldo',e.target.value)} /></td>
                <td><button className="btn btn-sm btn-outline-secondary w-100" onClick={() => setDetalleModal('mantenimiento')}>Ver Detalle</button></td>
                <td><input className={`${fldCls} text-end`} value={rows[1].pagos} onChange={e => updateRow(1,'pagos',e.target.value)} /></td>
                <td></td>
                <td>
                  <div className="d-flex align-items-center gap-1">
                    <label className="mb-0 fw-semibold text-nowrap">Dscto.:</label>
                    <input className={fldCls} value={rows[1].tipoCambio} onChange={e => updateRow(1,'tipoCambio',e.target.value)} />
                  </div>
                </td>
                <td></td>
                <td><button className="btn btn-sm btn-primary fw-bold w-100" onClick={handleGrabarMantenimiento}>Grabar</button></td>
                <td></td>
              </tr>
            </tbody>
          </table>

          {/* Obs / Aceptar / Nota */}
          <div className="d-flex align-items-center gap-2 mt-2 flex-wrap">
            <label className="mb-0 fw-semibold text-nowrap">Obs.:</label>
            <input className={fldCls} style={{ width: 180 }} value={obs} onChange={e => setObs(e.target.value)} />
            <div className="form-check mb-0">
              <input type="checkbox" className="form-check-input" id="chkAceptar" checked={chkAceptar} onChange={e => setChkAceptar(e.target.checked)} />
              <label className="form-check-label" htmlFor="chkAceptar" style={{ fontSize: '0.78rem' }}>
                PARA ACEPTAR LOS PAGOS CUANDO SALDO ES IGUAL A 0 HACER CLICK AQUI.....
              </label>
            </div>
          </div>
          <div className="d-flex align-items-center gap-2 mt-1">
            <label className="mb-0 fw-semibold text-nowrap">Nota:</label>
            <input className={fldCls} style={{ width: 360 }} value={nota} onChange={e => setNota(e.target.value)} />
          </div>
        </div>

        {/* ── BLOQUE 3: Acciones inferiores ─────────────────────────────── */}
        <div className="row g-2 mb-2">

          {/* Col izq: Nuevo/Salir + checkboxes + reimprimir */}
          <div className="col-md-6">
            <div className="border rounded p-2 h-100">
              <div className="d-flex gap-3 mb-2">
                <button className="btn btn-outline-secondary btn-sm d-flex flex-column align-items-center px-3" onClick={handleNuevo}>
                  <i className="bi bi-file-earmark fs-5"></i>
                  <span style={{ fontSize: '0.75rem' }}>Nuevo</span>
                </button>
                <button className="btn btn-outline-secondary btn-sm d-flex flex-column align-items-center px-3" onClick={onBack}>
                  <i className="bi bi-box-arrow-right fs-5"></i>
                  <span style={{ fontSize: '0.75rem' }}>Salir</span>
                </button>
                <div className="ms-auto d-flex align-items-center gap-2">
                  <label className="mb-0 fw-semibold text-nowrap">Reimprimir Recibo:</label>
                  <input className={fldCls} style={{ width: 80 }} value={reimprimir} onChange={e => setReimprimir(e.target.value)} />
                </div>
              </div>
              <div className="form-check mb-1">
                <input type="checkbox" className="form-check-input" id="chkAnulados" checked={chkAnulados} onChange={e => setChkAnulados(e.target.checked)} />
                <label className="form-check-label text-danger fw-semibold" htmlFor="chkAnulados" style={{ fontSize: '0.78rem' }}>MOSTRAR LOS RECIBOS ANULADOS</label>
              </div>
              <div className="form-check">
                <input type="checkbox" className="form-check-input" id="chkTodasDeudas" checked={chkTodasDeudas} onChange={e => setChkTodasDeudas(e.target.checked)} />
                <label className="form-check-label text-danger fw-semibold" htmlFor="chkTodasDeudas" style={{ fontSize: '0.78rem' }}>MOSTRAR TODAS LAS DEUDAS DEL CLIENTE</label>
              </div>
            </div>
          </div>

          {/* Col der: botones de deudas */}
          <div className="col-md-6">
            <div className="border rounded p-2 h-100 d-flex flex-column justify-content-center gap-2">
              <button className="btn btn-sm btn-danger" onClick={() => setDeudasModal('alquileres')}>Ver deudas del cliente (Alquileres)</button>
              <button className="btn btn-sm btn-danger" onClick={() => setDeudasModal('mantenimiento')}>Ver deudas del cliente (Mantenimiento)</button>
              <button className="btn btn-sm btn-danger fw-bold" onClick={() => setDeudasModal('sobre')}>IMPRESION DE SOBRE</button>
            </div>
          </div>
        </div>

        {/* ── BLOQUE 4: RATIOS ──────────────────────────────────────────── */}
        <div className="border rounded p-2 mb-2">
          <div className="d-flex align-items-start gap-3">
            <div className="flex-grow-1">
              <div className="text-danger fw-bold mb-2" style={{ fontSize: '1.1rem' }}>RATIOS</div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <span className="fw-semibold text-nowrap" style={{ minWidth: 380 }}>R1 -&gt; LO QUE PAGO</span>
                <input className={fldCls} style={{ width: 110 }} value={r1} onChange={e => setR1(e.target.value)} />
              </div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <span className="fw-semibold text-nowrap" style={{ minWidth: 380 }}>R2 -&gt; LO QUE FALTA PAGAR</span>
                <input className={fldCls} style={{ width: 110 }} value={r2} onChange={e => setR2(e.target.value)} />
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="fw-semibold text-nowrap" style={{ minWidth: 380 }}>R3 -&gt; LO QUE FALTA PAGAR PARA ESTAR AL DIA EN EL PERIODO ACTUAL</span>
                <input className={fldCls} style={{ width: 110 }} value={r3} onChange={e => setR3(e.target.value)} />
              </div>
            </div>
            <button className="btn btn-sm btn-outline-secondary mt-4">...</button>
          </div>
        </div>

        {/* ── BLOQUE 5: Consolidados y Cálculos ────────────────────────── */}
        <div className="border rounded p-2">
          <div className="row g-0">
            <div className="col">
              <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                <span className="fw-bold text-nowrap" style={{ minWidth: 108 }}>RATIOS</span>
                <button className="btn btn-sm btn-warning fw-bold">MOSTRAR</button>
                <button className="btn btn-sm btn-success fw-bold">A EXCEL</button>
                <span className="fw-bold ms-2">TODOS</span>
                <button className="btn btn-sm btn-success fw-bold">A EXCEL</button>
                <div className="form-check mb-0 ms-1">
                  <input type="checkbox" className="form-check-input" checked={chkRatiosCancelados} onChange={e => setChkRatiosCancelados(e.target.checked)} />
                  <label className="form-check-label text-danger" style={{ fontSize: '0.78rem' }}>Mostrar Cancelados</label>
                </div>
              </div>
              <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                <span className="fw-bold text-nowrap" style={{ minWidth: 108 }}>SALDOS CON R3</span>
                <button className="btn btn-sm btn-warning fw-bold">MOSTRAR</button>
                <button className="btn btn-sm btn-success fw-bold">A EXCEL</button>
                <div className="form-check mb-0 ms-1">
                  <input type="checkbox" className="form-check-input" checked={chkSaldosCancelados} onChange={e => setChkSaldosCancelados(e.target.checked)} />
                  <label className="form-check-label text-danger" style={{ fontSize: '0.78rem' }}>Mostrar Cancelados</label>
                </div>
              </div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <button className="btn btn-sm btn-secondary fw-bold">RESUMEN CONSOLIDADO</button>
                <button className="btn btn-sm btn-success fw-bold">EXCEL CONSOLIDADO</button>
                <div className="form-check mb-0 ms-1">
                  <input type="checkbox" className="form-check-input" checked={chkResumenCancelados} onChange={e => setChkResumenCancelados(e.target.checked)} />
                  <label className="form-check-label text-danger" style={{ fontSize: '0.78rem' }}>Mostrar Cancelados</label>
                </div>
              </div>
            </div>
            <div className="col-auto d-flex flex-column gap-2 justify-content-center ps-3 border-start ms-2">
              <button className="btn btn-sm btn-danger fw-bold">CALCULO ALQUILER</button>
              <button className="btn btn-sm btn-danger fw-bold">CALCULO MANTENIMIENTO</button>
            </div>
          </div>
        </div>

      </div>
    </div>

    {/* Modal Ver Detalle */}
    {detalleModal && (
      <div className="modal d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.45)' }}>
        <div className="modal-dialog modal-lg modal-dialog-scrollable">
          <div className="modal-content">
            <div className="modal-header py-2">
              <h6 className="modal-title fw-bold">
                {detalleModal === 'alquileres' && 'Ver Detalle — Alquileres'}
                {detalleModal === 'mantenimiento' && 'Ver Detalle — Mantenimiento'}
                {detalleModal === 'grafico' && 'Ver Detalle con Gráfico — Alquileres'}
              </h6>
              <button type="button" className="btn-close" onClick={() => setDetalleModal(null)} />
            </div>
            <div className="modal-body">
              <div className="mb-2 small text-muted">
                <strong>Tienda:</strong> {tienda || '—'} &nbsp;
                <strong>Inquilino:</strong> {inquilino || '—'} &nbsp;
                <strong>Reg:</strong> {reg || '—'}
              </div>
              {detalleModal === 'grafico' && (
                <div className="alert alert-info small mb-3">
                  <strong>Gráfico de pagos:</strong> se mostrará cuando se integre el endpoint de movimientos (<code>GET /api/movimientos</code>).
                  Los datos del gráfico se construyen con el cursor <em>BARRA</em> basado en CTA_CTE y MOVIM.
                </div>
              )}
              <table className="table table-bordered table-sm small mb-3">
                <thead className="table-light">
                  <tr>
                    <th>Grupo</th>
                    <th className="text-end">Total</th>
                    <th className="text-end">A Cta.</th>
                    <th className="text-end">Saldo</th>
                    <th>Moneda</th>
                  </tr>
                </thead>
                <tbody>
                  {detalleModal === 'mantenimiento' ? (
                    <tr>
                      <td>Mantenimiento</td>
                      <td className="text-end">{rows[1].total || '0.00'}</td>
                      <td className="text-end">{rows[1].aCta  || '0.00'}</td>
                      <td className="text-end">{rows[1].saldo || '0.00'}</td>
                      <td>SOLES</td>
                    </tr>
                  ) : (
                    <tr>
                      <td>Alquileres</td>
                      <td className="text-end">{rows[0].total || '0.00'}</td>
                      <td className="text-end">{rows[0].aCta  || '0.00'}</td>
                      <td className="text-end">{rows[0].saldo || '0.00'}</td>
                      <td>{rows[0].moneda || '—'}</td>
                    </tr>
                  )}
                </tbody>
              </table>
              <div className="alert alert-warning small mb-0">
                El detalle completo de cargos y pagos (CTA_CTE + MOVIM) se mostrará aquí cuando se implemente
                el endpoint <code>GET /api/movimientos?tienda={tienda}&amp;grupo={detalleModal === 'mantenimiento' ? 'MANTENIMIENTO' : 'ALQUILER'}</code>.
              </div>
            </div>
            <div className="modal-footer py-2">
              <button className="btn btn-secondary btn-sm" onClick={() => setDetalleModal(null)}>Cerrar</button>
            </div>
          </div>
        </div>
      </div>
    )}

    {/* Modal Ver deudas / Impresión de Sobre */}
    {deudasModal && (() => {
      const esAlq  = deudasModal === 'alquileres';
      const esMant = deudasModal === 'mantenimiento';
      const esSob  = deudasModal === 'sobre';
      // Lógica de filtro CHECK1 (chkTodasDeudas):
      //   Alquileres: CHECK1=1 (true)  → todas por DNI; false → solo puesto actual
      //   Mantenimiento: CHECK1=0 (false) → todas por DNI; true → solo puesto actual  ← INVERTIDO
      const filtroTodasAlq  = chkTodasDeudas;
      const filtroTodasMant = !chkTodasDeudas;
      const filtroTodas     = esAlq ? filtroTodasAlq : filtroTodasMant;
      const grupoParam      = esAlq || esSob ? 'ALQUILER' : 'MANTENIMIENTO';

      let endpointInfo;
      if (esSob) {
        endpointInfo = `GET /api/movimientos/sobre?puesto=${tienda}&reg=${reg}&incluirAnulados=${chkAnulados}`;
      } else {
        const base = esAlq ? '/api/deudas/alquileres' : '/api/deudas/mantenimiento';
        endpointInfo = `${base}?dni=${dni}&puesto=${tienda}&reg=${reg}&todasDeudas=${filtroTodas}&incluirAnulados=${chkAnulados}`;
      }

      return (
        <div className="modal d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.45)' }}>
          <div className="modal-dialog modal-xl modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header py-2">
                <h6 className="modal-title fw-bold">
                  {esAlq  && 'Deudas del cliente — Alquileres'}
                  {esMant && 'Deudas del cliente — Mantenimiento'}
                  {esSob  && 'Impresión de Sobre — Alquileres'}
                </h6>
                <button type="button" className="btn-close" onClick={() => setDeudasModal(null)} />
              </div>
              <div className="modal-body small">

                {/* Resumen del cliente */}
                <div className="d-flex gap-3 mb-2 flex-wrap border-bottom pb-2">
                  <span><strong>Tienda:</strong> {tienda || '—'}</span>
                  <span><strong>Inquilino:</strong> {inquilino || '—'}</span>
                  <span><strong>DNI:</strong> {dni || '—'}</span>
                  <span><strong>Reg:</strong> {reg || '—'}</span>
                  <span><strong>Piso:</strong> {piso || '—'}</span>
                  {esSob && <span><strong>Monto (Text17):</strong> {rows[0].pagos}</span>}
                  {esSob && <span><strong>Fecha:</strong> {fecha}</span>}
                </div>

                {/* Parámetros de filtro activos */}
                {!esSob && (
                  <div className="d-flex gap-3 mb-2 flex-wrap text-muted">
                    <span>
                      <strong>Filtro tienda:</strong>{' '}
                      {filtroTodas
                        ? <span className="text-warning fw-semibold">Todas las tiendas del cliente (DNI: {dni || '—'})</span>
                        : <span className="text-info fw-semibold">Solo tienda <em>{tienda || '—'}</em> (reg: {reg || '—'})</span>}
                    </span>
                    <span><strong>Anulados:</strong> {chkAnulados ? <span className="text-danger">Incluidos</span> : 'Excluidos'}</span>
                  </div>
                )}
                {esSob && (
                  <div className="text-muted mb-2">
                    <strong>Anulados:</strong> {chkAnulados ? <span className="text-danger">Incluidos</span> : 'Excluidos'}
                  </div>
                )}

                {/* Endpoint pendiente */}
                <div className="alert alert-warning py-2 mb-3">
                  <strong>Endpoint pendiente:</strong>
                  <code className="d-block mt-1">{endpointInfo}</code>
                  {!esSob && (
                    <div className="text-muted mt-1">
                      Fuente: <strong>CTA_CTE</strong> (cargos, op=E, grupo={grupoParam})
                      {' + '}<strong>MOVIM</strong> (pagos, op=S, grupo={grupoParam})
                      {esAlq && <span>; concepto incluye rango <em>(f_inicio–f_final)</em></span>}
                    </div>
                  )}
                  {esSob && (
                    <div className="text-muted mt-1">
                      Fuente: <strong>MOVIM</strong> donde codigo={tienda}, reg={reg}, grupo=ALQUILER, op=S
                    </div>
                  )}
                </div>

                {/* Tabla de cargos/pagos (estructura CTAS) */}
                <table className="table table-bordered table-sm mb-2 align-middle">
                  <thead className="table-secondary">
                    <tr>
                      <th>Tienda</th>
                      <th>Recibo</th>
                      <th>Fecha</th>
                      <th>Concepto</th>
                      <th>Mes</th>
                      <th>Año</th>
                      <th className="text-end">Monto</th>
                      <th className="text-center">Op</th>
                      <th>Piso</th>
                      <th>Moneda</th>
                      <th>Reg</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td colSpan={11} className="text-center text-muted py-3">
                        <em>Los registros aparecerán aquí cuando se implemente el endpoint.</em>
                        <br />
                        <span className="text-secondary">
                          Filas <span className="badge bg-warning text-dark">E</span> = cargos (CTA_CTE) &nbsp;
                          Filas <span className="badge bg-success">S</span> = pagos (MOVIM)
                        </span>
                      </td>
                    </tr>
                  </tbody>
                  <tfoot className="table-light fw-semibold">
                    {!esSob ? (
                      <>
                        <tr>
                          <td colSpan={6} className="text-end">Total Cargos (E) Soles:</td>
                          <td className="text-end">—</td>
                          <td colSpan={4}></td>
                        </tr>
                        <tr>
                          <td colSpan={6} className="text-end">Total Cargos (E) Dólares:</td>
                          <td className="text-end">—</td>
                          <td colSpan={4}></td>
                        </tr>
                        <tr>
                          <td colSpan={6} className="text-end">Total Pagos (S) Soles:</td>
                          <td className="text-end">—</td>
                          <td colSpan={4}></td>
                        </tr>
                        <tr>
                          <td colSpan={6} className="text-end">Total Pagos (S) Dólares:</td>
                          <td className="text-end">—</td>
                          <td colSpan={4}></td>
                        </tr>
                      </>
                    ) : (
                      <tr>
                        <td colSpan={6} className="text-end">Total Pagos:</td>
                        <td className="text-end">—</td>
                        <td colSpan={4}></td>
                      </tr>
                    )}
                  </tfoot>
                </table>

              </div>
              <div className="modal-footer py-2">
                <button className="btn btn-secondary btn-sm" onClick={() => setDeudasModal(null)}>Cerrar</button>
              </div>
            </div>
          </div>
        </div>
      );
    })()}
  </>
  );
}

export default CobranzasView;
