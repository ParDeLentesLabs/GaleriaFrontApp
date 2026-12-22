import React, { useState } from 'react';
import reportesService from '../../../api/services/reportesService';
import { exportXlsxHojas } from '../../../utils/exportXlsx';
import { ButtonSpinner } from '../../../components/Spinner';

/**
 * MC-4 (brecha FoxPro saldo_x / saldo_xx / saldo_xxx): ingresos y egresos lado a lado, cada lado con su propio rango de
 * fechas y su caja, totalizados por concepto, con Excel. Usa la misma regla de la Caja (sin anulados, cada importe en su
 * moneda; un recibo en dólares pagado en soles suma sus soles).
 */
const CAJAS = [
  { value: '', label: 'Ambas cajas' },
  { value: 'ALQUILER', label: 'Alquiler' },
  { value: 'MANTENIMIENTO', label: 'Mantenimiento' },
];
const fmt = (n) => (Number(n) || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const hoy = () => new Date().toISOString().slice(0, 10);
const primerDia = () => `${hoy().slice(0, 8)}01`;

function porConcepto(movimientos, tipo) {
  const mapa = new Map();
  (movimientos ?? []).filter((m) => !m.anulado).forEach((m) => {
    const s = tipo === 'ingresos' ? Number(m.ingresoSoles) || 0 : Number(m.salidaSoles) || 0;
    const d = tipo === 'ingresos' ? Number(m.ingresoDolares) || 0 : Number(m.salidaDolares) || 0;
    if (!s && !d) return;
    const k = String(m.concepto || '(sin concepto)').trim();
    const f = mapa.get(k) || { concepto: k, cantidad: 0, soles: 0, dolares: 0 };
    f.cantidad += 1; f.soles += s; f.dolares += d;
    mapa.set(k, f);
  });
  return [...mapa.values()].sort((a, b) => b.soles - a.soles || a.concepto.localeCompare(b.concepto));
}

function Lado({ titulo, tipo, estado, setEstado }) {
  const { desde, hasta, caja, filas, cargando, error } = estado;
  const consultar = async () => {
    setEstado({ ...estado, cargando: true, error: null });
    try {
      const data = await reportesService.caja({ fechaDesde: desde, fechaHasta: hasta, grupo: caja });
      setEstado({ ...estado, cargando: false, error: null, filas: porConcepto(data?.movimientos, tipo) });
    } catch (e) {
      setEstado({ ...estado, cargando: false, error: e?.message ?? 'No se pudo consultar.' });
    }
  };
  const total = (filas ?? []).reduce((t, f) => ({ soles: t.soles + f.soles, dolares: t.dolares + f.dolares, cantidad: t.cantidad + f.cantidad }), { soles: 0, dolares: 0, cantidad: 0 });

  return (
    <div className="col-12 col-lg-6">
      <div className="border rounded p-2 h-100">
        <div className="fw-semibold mb-2">{titulo}</div>
        <div className="d-flex flex-wrap gap-2 align-items-end mb-2">
          <input type="date" className="form-control form-control-sm" style={{ width: 140 }} aria-label={`${titulo} desde`}
            value={desde} onChange={(e) => setEstado({ ...estado, desde: e.target.value })} />
          <input type="date" className="form-control form-control-sm" style={{ width: 140 }} aria-label={`${titulo} hasta`}
            value={hasta} onChange={(e) => setEstado({ ...estado, hasta: e.target.value })} />
          <select className="form-select form-select-sm" style={{ width: 'auto' }} aria-label={`${titulo}: caja`}
            value={caja} onChange={(e) => setEstado({ ...estado, caja: e.target.value })}>
            {CAJAS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <button className="btn btn-primary btn-sm" onClick={consultar} disabled={cargando || !desde || !hasta || desde > hasta}>
            {cargando ? <ButtonSpinner /> : <i className="bi bi-search me-1" />}Ver
          </button>
        </div>
        {error && <div className="alert alert-danger py-1 small">{error}</div>}
        {filas && (
          <table className="table table-sm table-bordered mb-0" style={{ fontSize: '0.8rem', fontVariantNumeric: 'tabular-nums' }}>
            <thead className="table-light"><tr><th>Concepto</th><th className="text-end">Mov.</th><th className="text-end">S/</th><th className="text-end">US$</th></tr></thead>
            <tbody>
              {filas.length === 0 && <tr><td colSpan={4} className="text-muted text-center">Sin {tipo} en ese rango.</td></tr>}
              {filas.map((f) => (
                <tr key={f.concepto}><td>{f.concepto}</td><td className="text-end">{f.cantidad}</td><td className="text-end">{fmt(f.soles)}</td><td className="text-end">{fmt(f.dolares)}</td></tr>
              ))}
            </tbody>
            <tfoot className="fw-semibold">
              <tr><td>TOTAL</td><td className="text-end">{total.cantidad}</td><td className="text-end">{fmt(total.soles)}</td><td className="text-end">{fmt(total.dolares)}</td></tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  );
}

export default function CuadroIngresosEgresos() {
  const [abierto, setAbierto] = useState(false);
  const inicial = () => ({ desde: primerDia(), hasta: hoy(), caja: '', filas: null, cargando: false, error: null });
  const [ing, setIng] = useState(inicial);
  const [egr, setEgr] = useState(inicial);
  const etiquetaCaja = (v) => CAJAS.find((c) => c.value === v)?.label ?? 'Ambas cajas';

  const exportar = () => {
    const col = [
      { label: 'Concepto', value: (f) => f.concepto }, { label: 'Movimientos', value: (f) => f.cantidad },
      { label: 'S/', value: (f) => f.soles }, { label: 'US$', value: (f) => f.dolares },
    ];
    exportXlsxHojas([
      { nombre: 'Ingresos', title: `Ingresos del ${ing.desde} al ${ing.hasta} — ${etiquetaCaja(ing.caja)}`, columns: col, rows: ing.filas ?? [], integerColumns: [1] },
      { nombre: 'Egresos', title: `Egresos del ${egr.desde} al ${egr.hasta} — ${etiquetaCaja(egr.caja)}`, columns: col, rows: egr.filas ?? [], integerColumns: [1] },
    ], `INGRESOS_EGRESOS_${ing.desde}_${egr.hasta}.xlsx`);
  };

  return (
    <div className="card shadow-sm mt-3">
      <button type="button" className="card-header py-2 d-flex justify-content-between align-items-center border-0 bg-light text-start"
        onClick={() => setAbierto(!abierto)} aria-expanded={abierto}>
        <span className="fw-semibold small"><i className="bi bi-layout-split me-2" />Cuadro de ingresos y egresos, lado a lado</span>
        <i className={`bi ${abierto ? 'bi-chevron-up' : 'bi-chevron-down'}`} />
      </button>
      {abierto && (
        <div className="card-body">
          <p className="small text-muted mb-2">Cada lado tiene su propio rango y su caja, como el cuadre del sistema anterior. Totales por concepto, sin anulados.</p>
          <div className="row g-3">
            <Lado titulo="Ingresos" tipo="ingresos" estado={ing} setEstado={setIng} />
            <Lado titulo="Egresos" tipo="egresos" estado={egr} setEstado={setEgr} />
          </div>
          {(ing.filas || egr.filas) && (
            <button className="btn btn-outline-success btn-sm mt-2" onClick={exportar}>
              <i className="bi bi-file-earmark-excel me-1" />Excel (dos hojas)
            </button>
          )}
        </div>
      )}
    </div>
  );
}
