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

  return (
    <>
    <div className="card shadow-sm">
      <div className="card-body p-3">

        {/* Banner */}
        <div className="text-primary text-center fw-semibold small mb-2">
          SELECCIONAR TIENDA ANTES DE REALIZAR UNA OPERACION...
        </div>

        {/* Fila 1: Recibo / Fecha / Tienda / DNI / nMeses / pagoMensual / PASO */}
        <div className="d-flex align-items-center flex-wrap gap-2 mb-1">
          <button className="btn btn-outline-secondary btn-sm px-1 py-0" style={{ lineHeight: 1.2 }}>...</button>
          <label className="mb-0 small fw-semibold">Recibo:</label>
          <input
            className="form-control form-control-sm"
            style={{ width: 85 }}
            value={recibo}
            onChange={e => setRecibo(e.target.value)}
            onKeyDown={handleReciboKeyDown}
            disabled={buscando}
            title="Enter: busca por número de recibo en MOVIM (op=I)"
          />
          <label className="mb-0 small fw-semibold">Fecha:</label>
          <input className="form-control form-control-sm" style={{ width: 90 }} value={fecha} readOnly />
          <label className="mb-0 small fw-semibold">Tienda:</label>
          <input
            className="form-control form-control-sm"
            style={{ width: 80 }}
            value={tienda}
            onChange={e => setTienda(e.target.value)}
            onKeyDown={handleTiendaKeyDown}
            disabled={buscando}
            title="Presiona Enter para buscar"
          />
          <label className="mb-0 small fw-semibold">D.N.I.:</label>
          <input className="form-control form-control-sm" style={{ width: 90 }} value={dni} onChange={e => setDni(e.target.value)} />
          <input className="form-control form-control-sm" style={{ width: 65 }} value={nMeses} onChange={e => setNMeses(e.target.value)} placeholder="Meses" />
          <input className="form-control form-control-sm" style={{ width: 70 }} value={pagoMensual} onChange={e => setPagoMensual(e.target.value)} placeholder="Pago/mes" />
          <div className="ms-auto">
            <button className="btn btn-secondary btn-sm">PASO</button>
          </div>
        </div>

        {/* Fila 2: Inquilino / reg / piso / fInicio / fFinal / hasta */}
        <div className="d-flex align-items-center flex-wrap gap-2 mb-1">
          <label className="mb-0 small fw-semibold">Inquilino:</label>
          <input className="form-control form-control-sm" style={{ width: 260 }} value={inquilino} onChange={e => setInquilino(e.target.value)} />
          <input className="form-control form-control-sm" style={{ width: 50 }} value={reg} onChange={e => setReg(e.target.value)} title="Reg" />
          <input className="form-control form-control-sm" style={{ width: 100 }} value={piso} onChange={e => setPiso(e.target.value)} placeholder="Piso" />
          <input className="form-control form-control-sm ms-2" style={{ width: 95 }} value={fInicio} onChange={e => setFInicio(e.target.value)} placeholder="F.Inicio" />
          <input className="form-control form-control-sm" style={{ width: 95 }} value={fFinal} onChange={e => setFFinal(e.target.value)} placeholder="F.Final" />
          <input className="form-control form-control-sm bg-light text-muted" style={{ width: 95 }} value={hasta} readOnly placeholder="Hasta" title="Hasta (automático)" />
        </div>

        {/* Fila 3: Fecha vencimiento mantenimiento */}
        <div className="d-flex align-items-center gap-2 mb-3">
          <label className="mb-0 small fw-semibold text-nowrap">Ingresar Fecha de Vencimiento solo para MANTENIMIENTO:</label>
          <input type="date" className="form-control form-control-sm" style={{ width: 150 }} value={fechaVencMant} onChange={e => setFechaVencMant(e.target.value)} />
        </div>

        {/* Tabla principal */}
        <div className="table-responsive mb-3">
          <table className="table table-bordered table-sm comprobantes-submodule-grid mb-0 align-middle">
            <thead className="table-light">
              <tr>
                <th colSpan={4} className="border-0 bg-white"></th>
                <th className="border-0 bg-white"></th>
                <th className="text-center text-danger border-0 bg-white py-0" style={{ fontSize: '0.78rem' }}>2</th>
                <th className="border-0 bg-white"></th>
                <th className="text-center text-danger border-0 bg-white py-0" style={{ fontSize: '0.78rem' }}>1</th>
                <th className="text-center text-danger border-0 bg-white py-0" style={{ fontSize: '0.78rem' }}>2</th>
                <th colSpan={2} className="border-0 bg-white"></th>
              </tr>
              <tr>
                <th>Grupo</th>
                <th>Total</th>
                <th>A Cta.</th>
                <th>Saldo</th>
                <th></th>
                <th>Pagos</th>
                <th>Moneda</th>
                <th>T.Cambio</th>
                <th>Soles</th>
                <th></th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {/* Fila Alquileres */}
              <tr>
                <td className="fw-semibold text-primary">Alquileres</td>
                <td style={{ width: 60 }}><input className="form-control form-control-sm text-end" value={rows[0].total} onChange={e => updateRow(0, 'total', e.target.value)} /></td>
                <td style={{ width: 60 }}><input className="form-control form-control-sm text-end" value={rows[0].aCta} onChange={e => updateRow(0, 'aCta', e.target.value)} /></td>
                <td style={{ width: 60 }}><input className="form-control form-control-sm text-end" value={rows[0].saldo} onChange={e => updateRow(0, 'saldo', e.target.value)} /></td>
                <td><button className="btn btn-sm btn-outline-secondary" onClick={() => setDetalleModal('alquileres')}>Ver Detalle</button></td>
                <td style={{ width: 75 }}>
                  <input
                    ref={pagosAlqRef}
                    className="form-control form-control-sm text-end"
                    value={rows[0].pagos}
                    onChange={e => updateRow(0, 'pagos', e.target.value)}
                    onKeyDown={handlePagosAlqKeyDown}
                    title="Enter: calcula Soles = Pagos × T.Cambio"
                  />
                </td>
                <td>
                  <select className="form-select form-select-sm" style={{ width: 95 }} value={rows[0].moneda} onChange={e => updateRow(0, 'moneda', e.target.value)}>
                    <option value="DOLARES">DOLARES</option>
                    <option value="SOLES">SOLES</option>
                  </select>
                </td>
                <td style={{ width: 75 }}>
                  <input
                    className="form-control form-control-sm text-end"
                    value={rows[0].tipoCambio}
                    onChange={e => updateRow(0, 'tipoCambio', e.target.value)}
                    onKeyDown={handleTCambioKeyDown}
                    title="Enter: si Soles>0 calcula Pagos=Soles/TC, sino Soles=Pagos×TC"
                  />
                </td>
                <td style={{ width: 75 }}>
                  <input
                    className="form-control form-control-sm text-end"
                    value={rows[0].soles}
                    onChange={e => updateRow(0, 'soles', e.target.value)}
                    onKeyDown={handleSolesKeyDown}
                    title="Enter: si Soles>0 calcula Pagos=Soles/TC, sino Soles=Pagos×TC"
                  />
                </td>
                <td><button className="btn btn-sm btn-primary fw-semibold" onClick={handleGrabarAlquileres}>Grabar</button></td>
                <td><button className="btn btn-sm btn-outline-secondary" onClick={() => setDetalleModal('grafico')}>Ver Detalle con Grafico</button></td>
              </tr>
              {/* Fila Mantenimiento */}
              <tr>
                <td className="fw-semibold">Mantenimiento</td>
                <td><input className="form-control form-control-sm text-end" value={rows[1].total} onChange={e => updateRow(1, 'total', e.target.value)} /></td>
                <td><input className="form-control form-control-sm text-end" value={rows[1].aCta} onChange={e => updateRow(1, 'aCta', e.target.value)} /></td>
                <td><input className="form-control form-control-sm text-end" value={rows[1].saldo} onChange={e => updateRow(1, 'saldo', e.target.value)} /></td>
                <td><button className="btn btn-sm btn-outline-secondary" onClick={() => setDetalleModal('mantenimiento')}>Ver Detalle</button></td>
                <td><input className="form-control form-control-sm text-end" value={rows[1].pagos} onChange={e => updateRow(1, 'pagos', e.target.value)} /></td>
                <td></td>
                <td>
                  <div className="d-flex align-items-center gap-1">
                    <label className="mb-0 small fw-semibold text-nowrap">Dscto.:</label>
                    <input className="form-control form-control-sm" style={{ width: 70 }} value={rows[1].tipoCambio} onChange={e => updateRow(1, 'tipoCambio', e.target.value)} />
                  </div>
                </td>
                <td></td>
                <td><button className="btn btn-sm btn-primary fw-semibold" onClick={handleGrabarMantenimiento}>Grabar</button></td>
                <td></td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Obs / checkbox / Nota */}
        <div className="d-flex align-items-center flex-wrap gap-2 mb-1">
          <label className="mb-0 small fw-semibold">Obs.:</label>
          <input className="form-control form-control-sm" style={{ width: 200 }} value={obs} onChange={e => setObs(e.target.value)} />
          <div className="form-check mb-0 ms-2">
            <input type="checkbox" className="form-check-input" checked={chkAceptar} onChange={e => setChkAceptar(e.target.checked)} />
            <label className="form-check-label small">PARA ACEPTAR LOS PAGOS CUANDO SALDO ES IGUAL A O HACER CLICK AQUI.....</label>
          </div>
        </div>
        <div className="d-flex align-items-center flex-wrap gap-2 mb-3">
          <label className="mb-0 small fw-semibold">Nota:</label>
          <input className="form-control form-control-sm" style={{ width: 380 }} value={nota} onChange={e => setNota(e.target.value)} />
        </div>

        {/* Fila inferior: izquierda (Nuevo/Salir + checkboxes) | centro (Reimprimir) | derecha (botones rojos) */}
        <div className="row g-2 mb-3">
          <div className="col-md-5">
            <div className="d-flex gap-3 mb-2">
              <button className="btn btn-outline-secondary btn-sm d-flex flex-column align-items-center px-3" onClick={handleNuevo}>
                <i className="bi bi-file-earmark fs-5"></i>
                <span style={{ fontSize: '0.75rem' }}>Nuevo</span>
              </button>
              <button className="btn btn-outline-secondary btn-sm d-flex flex-column align-items-center px-3" onClick={onBack}>
                <i className="bi bi-box-arrow-right fs-5"></i>
                <span style={{ fontSize: '0.75rem' }}>Salir</span>
              </button>
            </div>
            <div className="form-check mb-1">
              <input type="checkbox" className="form-check-input" checked={chkAnulados} onChange={e => setChkAnulados(e.target.checked)} />
              <label className="form-check-label small text-danger fw-semibold">MOSTRAR LOS RECIBOS ANULADOS</label>
            </div>
            <div className="form-check">
              <input type="checkbox" className="form-check-input" checked={chkTodasDeudas} onChange={e => setChkTodasDeudas(e.target.checked)} />
              <label className="form-check-label small text-danger fw-semibold">MOSTRAR TODAS LAS DEUDAS DEL CLIENTE</label>
            </div>
          </div>
          <div className="col-md-3 d-flex align-items-start pt-1">
            <label className="mb-0 small fw-semibold text-nowrap me-2">Reimprimir Recibo:</label>
            <input className="form-control form-control-sm" style={{ width: 80 }} value={reimprimir} onChange={e => setReimprimir(e.target.value)} />
          </div>
          <div className="col-md-4">
            <div className="d-grid gap-2">
              <button className="btn btn-sm btn-danger" onClick={() => setDeudasModal('alquileres')}>Ver deudas del cliente (Alquileres)</button>
              <button className="btn btn-sm btn-danger" onClick={() => setDeudasModal('mantenimiento')}>Ver deudas del cliente (Mantenimiento)</button>
              <button className="btn btn-sm btn-danger fw-bold" onClick={() => setDeudasModal('sobre')}>IMPRESION DE SOBRE</button>
            </div>
          </div>
        </div>

        {/* RATIOS */}
        <div className="border rounded p-3 mb-3">
          <div className="d-flex align-items-start">
            <div className="flex-grow-1">
              <div className="text-danger fw-bold fs-4 mb-2">RATIOS</div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <span className="small fw-semibold" style={{ minWidth: 420 }}>R1 -&gt; LO QUE PAGO</span>
                <input className="form-control form-control-sm" style={{ width: 110 }} value={r1} onChange={e => setR1(e.target.value)} />
              </div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <span className="small fw-semibold" style={{ minWidth: 420 }}>R2 -&gt; LO QUE FALTA PAGAR</span>
                <input className="form-control form-control-sm" style={{ width: 110 }} value={r2} onChange={e => setR2(e.target.value)} />
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="small fw-semibold" style={{ minWidth: 420 }}>R3 -&gt; LO QUE FALTA PAGAR PARA ESTAR AL DIA EN EL PERIODO ACTUAL</span>
                <input className="form-control form-control-sm" style={{ width: 110 }} value={r3} onChange={e => setR3(e.target.value)} />
              </div>
            </div>
            <button className="btn btn-sm btn-outline-secondary ms-3 mt-4">...</button>
          </div>
        </div>

        {/* Sección de acciones inferiores */}
        <div className="border rounded p-3">
          <div className="row g-0">
            <div className="col">
          {/* Fila RATIOS */}
          <div className="d-flex align-items-center flex-wrap gap-2 mb-2">
            <span className="fw-bold small" style={{ minWidth: 115 }}>RATIOS</span>
            <button className="btn btn-sm btn-warning fw-bold">MOSTRAR</button>
            <button className="btn btn-sm btn-success fw-bold">A EXCEL</button>
            <span className="fw-bold small ms-2">TODOS</span>
            <button className="btn btn-sm btn-success fw-bold">A EXCEL</button>
            <div className="form-check mb-0 ms-1">
              <input type="checkbox" className="form-check-input" checked={chkRatiosCancelados} onChange={e => setChkRatiosCancelados(e.target.checked)} />
              <label className="form-check-label small text-danger">Mostrar Cancelados</label>
            </div>
          </div>
          {/* Fila SALDOS CON R3 */}
          <div className="d-flex align-items-center flex-wrap gap-2 mb-2">
            <span className="fw-bold small" style={{ minWidth: 115 }}>SALDOS CON R3</span>
            <button className="btn btn-sm btn-warning fw-bold">MOSTRAR</button>
            <button className="btn btn-sm btn-success fw-bold">A EXCEL</button>
            <div className="form-check mb-0 ms-1">
              <input type="checkbox" className="form-check-input" checked={chkSaldosCancelados} onChange={e => setChkSaldosCancelados(e.target.checked)} />
              <label className="form-check-label small text-danger">Mostrar Cancelados</label>
            </div>
          </div>
          {/* Fila RESUMEN CONSOLIDADO */}
          <div className="d-flex align-items-center flex-wrap gap-2">
            <button className="btn btn-sm btn-secondary fw-bold">RESUMEN CONSOLIDADO</button>
            <button className="btn btn-sm btn-success fw-bold">EXCEL CONSOLIDADO</button>
            <div className="form-check mb-0 ms-1">
              <input type="checkbox" className="form-check-input" checked={chkResumenCancelados} onChange={e => setChkResumenCancelados(e.target.checked)} />
              <label className="form-check-label small text-danger">Mostrar Cancelados</label>
            </div>
          </div>
            </div>{/* col */}
            <div className="col-auto d-flex flex-column gap-2 justify-content-end ps-3 border-start ms-2">
              <button className="btn btn-sm btn-danger fw-bold">CALCULO ALQUILER</button>
              <button className="btn btn-sm btn-danger fw-bold">CALCULO MANTENIMIENTO</button>
            </div>
          </div>{/* row */}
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
