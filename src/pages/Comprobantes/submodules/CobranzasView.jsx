import React, { useState, useCallback, useRef } from 'react';
import { mantenimientoService } from '../../../api/services';
import '../../../components/ModalCobranza.css';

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

function CobranzasView({ onBack }) {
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

  // --- modales de detalle ---
  const [detalleModal, setDetalleModal] = useState(null); // null | 'alquileres' | 'mantenimiento' | 'grafico'
  const [deudasModal, setDeudasModal] = useState(null); // null | 'alquileres' | 'mantenimiento' | 'sobre'

  // refs para calculos de teclado (Alquileres)
  const pagosAlqRef = useRef(null);

  // --- Calculos Enter en campos Alquileres (Text17/Text31/Text32) ---
  const handlePagosAlqKeyDown = (e) => {
    if (e.key !== 'Enter') return;
    const pagos = parseFloat(rows[0].pagos) || 0;
    const tc = parseFloat(rows[0].tipoCambio) || 0;
    if (pagos > 0 && tc > 0) {
      updateRow(0, 'soles', String(Math.round(pagos * tc * 100) / 100));
    }
  };

  const handleTCambioKeyDown = (e) => {
    if (e.key !== 'Enter') return;
    const pagos = parseFloat(rows[0].pagos) || 0;
    const tc = parseFloat(rows[0].tipoCambio) || 0;
    const soles = parseFloat(rows[0].soles) || 0;
    if (tc === 0) return;
    if (soles > 0) {
      updateRow(0, 'pagos', String(Math.round((soles / tc) * 100) / 100));
    } else {
      updateRow(0, 'soles', String(Math.round(pagos * tc * 100) / 100));
    }
  };

  const handleSolesKeyDown = (e) => {
    if (e.key !== 'Enter') return;
    const pagos = parseFloat(rows[0].pagos) || 0;
    const tc = parseFloat(rows[0].tipoCambio) || 0;
    const soles = parseFloat(rows[0].soles) || 0;
    if (tc === 0) return;
    if (soles > 0) {
      updateRow(0, 'pagos', String(Math.round((soles / tc) * 100) / 100));
    } else {
      updateRow(0, 'soles', String(Math.round(pagos * tc * 100) / 100));
    }
  };

  // --- Grabar Alquileres ---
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
      const moneda = found.moneda ?? 'DOLARES';
      const totalAlq = String(found.dolares ?? found.soles ?? '');
      const aCtaAlq = String(found.aCuenta ?? '');
      const saldoAlq = String(found.saldosSoles ?? found.saldosDolares ?? '');
      setRows([
        { grupo: 'Alquileres', total: totalAlq, aCta: aCtaAlq, saldo: saldoAlq, pagos: '0.00', moneda, tipoCambio: '0.00', soles: '0.00' },
        { grupo: 'Mantenimiento', total: '', aCta: '', saldo: '', pagos: '0.00', moneda: '', tipoCambio: '', soles: '' },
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

  const handleNumericKeyDown = (e) => {
    if (!/^[0-9.]$/.test(e.key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'].includes(e.key)) {
      e.preventDefault();
    }
  };

  const fldCls = 'form-control form-control-sm';

  return (
    <>


      <div className="card shadow-sm border-0 cobranza-modal-custom mb-4">
        <div className="card-body bg-white" style={{ minHeight: '70vh' }}>

          {/* Sección 1: Búsqueda y Recibo */}
          <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
            <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">DATOS DEL RECIBO</h6>
            <div className="row g-3 align-items-end">
              <div className="col-md-2">
                <label className="form-label fw-semibold small">Recibo:</label>
                <input type="text" className="form-control form-control-sm" value={recibo} onChange={e => setRecibo(e.target.value)} onKeyDown={handleReciboKeyDown} disabled={buscando} />
              </div>
              <div className="col-md-2">
                <label className="form-label fw-semibold small">Fecha:</label>
                <input type="date" className="form-control form-control-sm" value={fecha} readOnly />
              </div>
              <div className="col-md-2">
                <label className="form-label fw-semibold small">Tienda:</label>
                <input type="text" className="form-control form-control-sm border-primary fw-bold text-primary bg-white" value={tienda} onChange={e => setTienda(e.target.value)} onKeyDown={handleTiendaKeyDown} disabled={buscando} title="Enter para buscar" />
              </div>
              <div className="col-md-2">
                <label className="form-label fw-semibold small">D.N.I.:</label>
                <input type="text" className="form-control form-control-sm border-primary fw-bold text-primary bg-white" value={dni} onChange={e => setDni(e.target.value)} />
              </div>
              <div className="col-md-1">
                <label className="form-label fw-semibold small">Extra 1:</label>
                <input type="text" className="form-control form-control-sm text-end" value={nMeses} onChange={e => setNMeses(e.target.value)} onFocus={(e) => e.target.select()} placeholder="Meses" />
              </div>
              <div className="col-md-1">
                <label className="form-label fw-semibold small">Extra 2:</label>
                <input type="text" className="form-control form-control-sm text-end" value={pagoMensual} onChange={e => setPagoMensual(e.target.value)} onFocus={(e) => e.target.select()} placeholder="Pago/mes" />
              </div>
              <div className="col-md-2">
                <label className="form-label d-none d-md-block">&nbsp;</label>
                <button className="btn btn-primary btn-sm w-100 fw-bold">PASO</button>
              </div>
            </div>

            <div className="row g-3 mt-1">
              <div className="col-md-4">
                <label className="form-label fw-semibold small">Inquilino:</label>
                <input type="text" className="form-control form-control-sm text-primary fw-bold border-primary bg-white" value={inquilino} onChange={e => setInquilino(e.target.value)} readOnly />
              </div>
              <div className="col-md-2">
                <label className="form-label fw-semibold small">Reg:</label>
                <input type="text" className="form-control form-control-sm text-center border-primary fw-bold text-primary bg-white" value={reg} onChange={e => setReg(e.target.value)} readOnly />
              </div>
              <div className="col-md-2">
                <label className="form-label fw-semibold small">Nivel:</label>
                <input type="text" className="form-control form-control-sm text-center text-primary border-primary fw-bold bg-white" value={piso} onChange={e => setPiso(e.target.value)} readOnly />
              </div>
              <div className="col-md-2">
                <label className="form-label fw-semibold small">Fecha Inicio:</label>
                <input type="date" className="form-control form-control-sm" value={fInicio.includes('/') ? fInicio.split('/').reverse().join('-') : fInicio} onChange={e => setFInicio(e.target.value)} />
              </div>
              <div className="col-md-2">
                <label className="form-label fw-semibold small">Fecha Fin:</label>
                <input type="date" className="form-control form-control-sm" value={fFinal.includes('/') ? fFinal.split('/').reverse().join('-') : fFinal} onChange={e => setFFinal(e.target.value)} />
              </div>
            </div>

          </div>

          {/* Sección 2: Pagos */}
          <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
            <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">DETALLE DE PAGOS</h6>
            <div className="table-responsive">
              <table className="table table-bordered table-sm align-middle mb-0">
                <thead className="table-light text-center align-middle">
                  <tr>
                    <th style={{ width: '15%' }}>Grupo</th>
                    <th style={{ width: '9%' }}>Total ($)</th>
                    <th style={{ width: '9%' }}>A Cta. ($)</th>
                    <th style={{ width: '9%' }}>Saldo ($)</th>
                    <th style={{ width: '9%' }}>Detalle</th>
                    <th style={{ width: '8%' }} className="text-danger">Pagos<br />2</th>
                    <th style={{ width: '12%' }}>Moneda</th>
                    <th style={{ width: '8%' }} className="text-danger">T.Cambio<br />1</th>
                    <th style={{ width: '8%' }} className="text-danger">Soles<br />2</th>
                    <th colSpan="2">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="fw-bold text-primary text-center">Alquileres</td>
                    <td><input type="text" className="form-control form-control-sm text-end" value={rows[0].total} onChange={e => updateRow(0, 'total', e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} /></td>
                    <td><input type="text" className="form-control form-control-sm text-end" value={rows[0].aCta} onChange={e => updateRow(0, 'aCta', e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} /></td>
                    <td><input type="text" className="form-control form-control-sm text-end text-primary fw-bold" value={rows[0].saldo} onChange={e => updateRow(0, 'saldo', e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} /></td>
                    <td className="text-center"><button className="btn btn-link btn-sm text-decoration-none py-0" onClick={() => setDetalleModal('alquileres')}>Ver Detalle</button></td>
                    <td><input type="text" ref={pagosAlqRef} className="form-control form-control-sm text-end" value={rows[0].pagos} onChange={e => updateRow(0, 'pagos', e.target.value)} onKeyDown={handlePagosAlqKeyDown} onFocus={(e) => e.target.select()} /></td>
                    <td>
                      <select className="form-select form-select-sm" value={rows[0].moneda} onChange={e => updateRow(0, 'moneda', e.target.value)}>
                        <option value="DOLARES">DOLARES</option>
                        <option value="SOLES">SOLES</option>
                      </select>
                    </td>
                    <td><input type="text" className="form-control form-control-sm text-end" value={rows[0].tipoCambio} onChange={e => updateRow(0, 'tipoCambio', e.target.value)} onKeyDown={handleTCambioKeyDown} onFocus={(e) => e.target.select()} /></td>
                    <td><input type="text" className="form-control form-control-sm text-end" value={rows[0].soles} onChange={e => updateRow(0, 'soles', e.target.value)} onKeyDown={handleSolesKeyDown} onFocus={(e) => e.target.select()} /></td>
                    <td className="text-center"><button className="btn btn-outline-danger btn-sm py-0 rounded-pill px-3" onClick={handleGrabarAlquileres}>Grabar</button></td>
                    <td className="text-center"><button className="btn btn-outline-secondary btn-sm py-0 rounded-pill px-3" onClick={() => setDetalleModal('grafico')}>Ver Gráfico</button></td>
                  </tr>
                  <tr>
                    <td className="fw-bold text-primary text-center">Mantenimiento</td>
                    <td><input type="text" className="form-control form-control-sm text-end" value={rows[1].total} onChange={e => updateRow(1, 'total', e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} /></td>
                    <td><input type="text" className="form-control form-control-sm text-end" value={rows[1].aCta} onChange={e => updateRow(1, 'aCta', e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} /></td>
                    <td><input type="text" className="form-control form-control-sm text-end text-primary fw-bold" value={rows[1].saldo} onChange={e => updateRow(1, 'saldo', e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} /></td>
                    <td className="text-center"><button className="btn btn-link btn-sm text-decoration-none py-0" onClick={() => setDetalleModal('mantenimiento')}>Ver Detalle</button></td>
                    <td><input type="text" className="form-control form-control-sm text-end" value={rows[1].pagos} onChange={e => updateRow(1, 'pagos', e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} /></td>
                    <td></td>
                    <td colSpan="2" className="align-middle">
                      <div className="d-flex align-items-center justify-content-end gap-2 pe-1">
                        <span className="fw-bold">Dscto.:</span>
                        <input type="text" className="form-control form-control-sm text-end" style={{ width: '60px' }} value={rows[1].tipoCambio} onChange={e => updateRow(1, 'tipoCambio', e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} />
                      </div>
                    </td>
                    <td className="text-center"><button className="btn btn-outline-danger btn-sm py-0 rounded-pill px-3" onClick={handleGrabarMantenimiento}>Grabar</button></td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="row g-3 mt-2">
              <div className="col-md-9">
                <div className="d-flex align-items-center mb-2">
                  <label className="form-label fw-semibold small me-2 mb-0" style={{ width: '45px' }}>Obs.:</label>
                  <input type="text" className="form-control form-control-sm" value={obs} onChange={e => setObs(e.target.value)} />
                </div>
                <div className="d-flex align-items-center">
                  <label className="form-label fw-semibold small me-2 mb-0" style={{ width: '45px' }}>Nota :</label>
                  <input type="text" className="form-control form-control-sm" value={nota} onChange={e => setNota(e.target.value)} />
                </div>
              </div>
              <div className="col-md-3 d-flex align-items-center justify-content-end">
                <div className="form-check d-flex align-items-center gap-2 mb-0">
                  <input className="form-check-input m-0" style={{ width: '18px', height: '18px' }} type="checkbox" id="chkAceptarPagos" checked={chkAceptar} onChange={e => setChkAceptar(e.target.checked)} />
                  <label className="form-check-label fw-bold text-secondary" htmlFor="chkAceptarPagos" style={{ whiteSpace: 'nowrap' }}>
                    ACEPTAR SALDOS
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Sección 3: Reimpresión y Ratios */}
          <div className="row g-3">
            <div className="col-md-6">
              <div className="bg-white p-3 rounded h-100 shadow-sm border border-light">
                <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom border-light">RATIOS DE DEUDA</h6>

                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="d-flex align-items-center">
                    <span className="badge bg-light text-secondary border me-2" style={{ padding: '0.4em 0.6em', fontSize: '0.75rem' }}>R1</span>
                    <span className="fw-semibold text-secondary small">LO QUE PAGÓ</span>
                  </div>
                  <div className="input-group input-group-sm w-50">
                    <span className="input-group-text bg-light text-secondary fw-bold">$</span>
                    <input type="text" className="form-control text-end fw-bold text-dark" value={r1} onChange={e => setR1(e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} />
                  </div>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="d-flex align-items-center">
                    <span className="badge bg-light text-secondary border me-2" style={{ padding: '0.4em 0.6em', fontSize: '0.75rem' }}>R2</span>
                    <span className="fw-semibold text-secondary small">FALTA PAGAR</span>
                  </div>
                  <div className="input-group input-group-sm w-50">
                    <span className="input-group-text bg-light text-secondary fw-bold">$</span>
                    <input type="text" className="form-control text-end fw-bold text-dark" value={r2} onChange={e => setR2(e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} />
                  </div>
                </div>

                <div className="d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center">
                    <span className="badge bg-danger bg-opacity-10 text-danger border border-danger me-2" style={{ padding: '0.4em 0.6em', fontSize: '0.75rem' }}>R3</span>
                    <span className="fw-bold text-danger" style={{ fontSize: '0.75rem', lineHeight: '1.2' }}>PERIODO ACTUAL</span>
                  </div>
                  <div className="d-flex w-50 gap-1">
                    <div className="input-group input-group-sm">
                      <span className="input-group-text bg-danger bg-opacity-10 text-danger fw-bold border-danger">$</span>
                      <input type="text" className="form-control border-danger text-end fw-bold text-danger" value={r3} onChange={e => setR3(e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} />
                    </div>
                    <button className="btn btn-outline-danger btn-sm" style={{ padding: '0 8px' }}><i className="bi bi-three-dots"></i></button>
                  </div>
                </div>

              </div>
            </div>

            <div className="col-md-6">
              <div className="bg-white p-3 rounded h-100 shadow-sm border border-light">
                <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">REIMPRESIÓN Y REPORTES</h6>

                <div className="row g-2 mb-3 align-items-end">
                  <div className="col-8">
                    <label className="form-label fw-semibold small text-primary">Reimprimir Recibo:</label>
                    <input type="text" className="form-control form-control-sm" value={reimprimir} onChange={e => setReimprimir(e.target.value)} placeholder="Ingrese número..." />
                  </div>
                  <div className="col-4">
                    <button className="btn btn-outline-primary btn-sm w-100 fw-semibold">Consultar</button>
                  </div>
                </div>

                <div className="row g-2">
                  <div className="col-6">
                    <div className="form-check mb-2">
                      <input className="form-check-input" type="checkbox" id="chkAnulados" checked={chkAnulados} onChange={e => setChkAnulados(e.target.checked)} />
                      <label className="form-check-label small text-danger fw-semibold" htmlFor="chkAnulados">
                        Mostrar anulados
                      </label>
                    </div>
                    <div className="form-check">
                      <input className="form-check-input" type="checkbox" id="chkDeudas" checked={chkTodasDeudas} onChange={e => setChkTodasDeudas(e.target.checked)} />
                      <label className="form-check-label small text-danger fw-semibold" htmlFor="chkDeudas">
                        Mostrar todas las deudas
                      </label>
                    </div>
                  </div>
                  <div className="col-6 d-flex flex-column gap-2">
                    <button className="btn btn-outline-danger btn-sm text-start justify-content-start w-100 fw-semibold" onClick={() => setDeudasModal('alquileres')}>
                      <i className="bi bi-file-earmark-person me-2"></i>Ver Deudas (Alquileres)
                    </button>
                    <button className="btn btn-outline-danger btn-sm text-start justify-content-start w-100 fw-semibold" onClick={() => setDeudasModal('mantenimiento')}>
                      <i className="bi bi-file-earmark-person me-2"></i>Ver Deudas (Mante...)
                    </button>
                    <button className="btn btn-danger btn-sm text-start w-100 justify-content-start fw-bold" onClick={() => setDeudasModal('sobre')}>
                      <i className="bi bi-envelope-paper me-2"></i>IMPRESIÓN DE SOBRE
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Exportaciones (Excel) */}
          <div className="bg-white p-3 rounded shadow-sm mt-3 border border-light">
            <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom border-light">REPORTES Y CONSOLIDADOS</h6>
            <div className="row g-3">
              {/* Ratios */}
              <div className="col-md-3">
                <div className="p-3 border border-light rounded text-center h-100 d-flex flex-column shadow-sm" style={{ backgroundColor: '#fdfdfd' }}>
                  <span className="badge bg-light text-dark border text-uppercase fw-bold mb-3 w-100">RATIOS</span>
                  <div className="mt-auto d-flex gap-2">
                    <button className="btn btn-outline-primary fw-semibold flex-fill">Mostrar</button>
                    <button className="btn btn-outline-secondary fw-semibold flex-fill"><i className="bi bi-file-earmark-excel me-1"></i>Excel</button>
                  </div>
                </div>
              </div>

              {/* Todos */}
              <div className="col-md-3">
                <div className="p-3 border border-light rounded text-center h-100 d-flex flex-column shadow-sm" style={{ backgroundColor: '#fdfdfd' }}>
                  <span className="badge bg-light text-dark border text-uppercase fw-bold mb-3 w-100">TODOS</span>
                  <div className="mt-auto d-flex gap-2">
                    <button className="btn btn-outline-secondary fw-semibold flex-fill"><i className="bi bi-file-earmark-excel me-1"></i>Excel</button>
                  </div>
                </div>
              </div>

              {/* Saldos R3 */}
              <div className="col-md-3">
                <div className="p-3 border border-light rounded text-center h-100 d-flex flex-column shadow-sm" style={{ backgroundColor: '#fdfdfd' }}>
                  <span className="badge bg-light text-dark border text-uppercase fw-bold mb-3 w-100">SALDOS CON R3</span>
                  <div className="mt-auto d-flex gap-2">
                    <button className="btn btn-outline-primary fw-semibold flex-fill">Mostrar</button>
                    <button className="btn btn-outline-secondary fw-semibold flex-fill"><i className="bi bi-file-earmark-excel me-1"></i>Excel</button>
                  </div>
                </div>
              </div>

              {/* Consolidado */}
              <div className="col-md-3">
                <div className="p-3 border border-light rounded text-center h-100 d-flex flex-column shadow-sm" style={{ backgroundColor: '#fdfdfd' }}>
                  <span className="badge bg-light text-dark border text-uppercase fw-bold mb-2 w-100">CONSOLIDADO</span>
                  <div className="mt-auto row g-1 align-items-center">
                    <div className="col-6">
                      <button className="btn btn-outline-secondary fw-semibold w-100 px-1"><i className="bi bi-file-earmark-excel me-1"></i>Excel</button>
                    </div>
                    <div className="col-6 text-start ps-1">
                      <div className="form-check mb-0 d-flex gap-1 align-items-center p-0 m-0">
                        <input className="form-check-input m-0 flex-shrink-0" type="checkbox" id="chkCanceladosGeneral" checked={chkResumenCancelados} onChange={e => setChkResumenCancelados(e.target.checked)} style={{ width: '16px', height: '16px' }} />
                        <label className="form-check-label fw-bold text-secondary lh-1" style={{ fontSize: '0.70rem' }} htmlFor="chkCanceladosGeneral">
                          Incluir<br />Cancelados
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

        <div className="card-footer bg-white d-flex justify-content-end p-3">
          <div className="d-flex gap-2">
            <button type="button" className="btn btn-outline-secondary px-4 fw-semibold border-2" onClick={handleNuevo}>
              <i className="bi bi-file-earmark me-2"></i>NUEVO
            </button>
            <button type="button" className="btn btn-primary px-4 fw-bold" style={{ backgroundColor: '#0d6efd' }}>
              <i className="bi bi-save me-2"></i>GRABAR / IMPRIMIR
            </button>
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
                        <td className="text-end">{rows[1].aCta || '0.00'}</td>
                        <td className="text-end">{rows[1].saldo || '0.00'}</td>
                        <td>SOLES</td>
                      </tr>
                    ) : (
                      <tr>
                        <td>Alquileres</td>
                        <td className="text-end">{rows[0].total || '0.00'}</td>
                        <td className="text-end">{rows[0].aCta || '0.00'}</td>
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
        const esAlq = deudasModal === 'alquileres';
        const esMant = deudasModal === 'mantenimiento';
        const esSob = deudasModal === 'sobre';
        // Lógica de filtro CHECK1 (chkTodasDeudas):
        //   Alquileres: CHECK1=1 (true)  → todas por DNI; false → solo puesto actual
        //   Mantenimiento: CHECK1=0 (false) → todas por DNI; true → solo puesto actual  ← INVERTIDO
        const filtroTodasAlq = chkTodasDeudas;
        const filtroTodasMant = !chkTodasDeudas;
        const filtroTodas = esAlq ? filtroTodasAlq : filtroTodasMant;
        const grupoParam = esAlq || esSob ? 'ALQUILER' : 'MANTENIMIENTO';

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
                    {esAlq && 'Deudas del cliente — Alquileres'}
                    {esMant && 'Deudas del cliente — Mantenimiento'}
                    {esSob && 'Impresión de Sobre — Alquileres'}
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
