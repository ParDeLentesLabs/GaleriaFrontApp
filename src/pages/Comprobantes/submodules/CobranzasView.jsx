import React, { useState, useCallback } from 'react';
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

  return (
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
          <input className="form-control form-control-sm" style={{ width: 85 }} value={recibo} onChange={e => setRecibo(e.target.value)} />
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
                <td><button className="btn btn-sm btn-outline-secondary">Ver Detalle</button></td>
                <td style={{ width: 75 }}><input className="form-control form-control-sm text-end" value={rows[0].pagos} onChange={e => updateRow(0, 'pagos', e.target.value)} /></td>
                <td>
                  <select className="form-select form-select-sm" style={{ width: 95 }} value={rows[0].moneda} onChange={e => updateRow(0, 'moneda', e.target.value)}>
                    <option value="DOLARES">DOLARES</option>
                    <option value="SOLES">SOLES</option>
                  </select>
                </td>
                <td style={{ width: 75 }}><input className="form-control form-control-sm text-end" value={rows[0].tipoCambio} onChange={e => updateRow(0, 'tipoCambio', e.target.value)} /></td>
                <td style={{ width: 75 }}><input className="form-control form-control-sm text-end" value={rows[0].soles} onChange={e => updateRow(0, 'soles', e.target.value)} /></td>
                <td><button className="btn btn-sm btn-primary fw-semibold">Grabar</button></td>
                <td><button className="btn btn-sm btn-outline-secondary">Ver Detalle con Grafico</button></td>
              </tr>
              {/* Fila Mantenimiento */}
              <tr>
                <td className="fw-semibold">Mantenimiento</td>
                <td><input className="form-control form-control-sm text-end" value={rows[1].total} onChange={e => updateRow(1, 'total', e.target.value)} /></td>
                <td><input className="form-control form-control-sm text-end" value={rows[1].aCta} onChange={e => updateRow(1, 'aCta', e.target.value)} /></td>
                <td><input className="form-control form-control-sm text-end" value={rows[1].saldo} onChange={e => updateRow(1, 'saldo', e.target.value)} /></td>
                <td><button className="btn btn-sm btn-outline-secondary">Ver Detalle</button></td>
                <td><input className="form-control form-control-sm text-end" value={rows[1].pagos} onChange={e => updateRow(1, 'pagos', e.target.value)} /></td>
                <td></td>
                <td>
                  <div className="d-flex align-items-center gap-1">
                    <label className="mb-0 small fw-semibold text-nowrap">Dscto.:</label>
                    <input className="form-control form-control-sm" style={{ width: 70 }} value={rows[1].tipoCambio} onChange={e => updateRow(1, 'tipoCambio', e.target.value)} />
                  </div>
                </td>
                <td></td>
                <td><button className="btn btn-sm btn-primary fw-semibold">Grabar</button></td>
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
              <button className="btn btn-sm btn-danger">Ver deudas del cliente (Alquileres)</button>
              <button className="btn btn-sm btn-danger">Ver deudas del cliente (Mantenimiento)</button>
              <button className="btn btn-sm btn-danger fw-bold">IMPRESION DE SOBRE</button>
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
  );
}

export default CobranzasView;
