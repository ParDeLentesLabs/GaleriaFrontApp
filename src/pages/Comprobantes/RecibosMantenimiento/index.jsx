import React, { useCallback, useContext, useMemo, useState } from 'react';
import mantenimientoService from '../../../api/services/mantenimientoService';
import { CardHeader, formatNumber } from '../shared';
import { exportXlsx } from '../../../utils/exportXlsx';
import { ButtonSpinner } from '../../../components/Spinner';
import { AuthContext } from '../../../context/AuthContext';
import ModalMemorandum from '../../../components/memorandum/ModalMemorandum';
import VisorImpresion from '../../../components/impresion/VisorImpresion';
import { fechaCorta } from '../../../components/impresion/hoja';
import { avisosMantenimiento } from '../../../components/impresion/reportes/avisoMantenimiento';
import { cuadroMantenimiento } from '../../../components/impresion/reportes/cuadroMantenimiento';

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const cero = (v) => (Math.abs(Number(v) || 0) < 0.005 ? '' : formatNumber(v));

/**
 * Recibos de Mantenimiento (FoxPro cuadro_x): el cuadro del mes con los cargos por concepto de
 * cada tienda, lo cargado antes, lo cobrado y lo que falta; el aviso impreso por tienda y el
 * memorándum de deuda de mantenimiento.
 */
function RecibosMantenimientoView({ onBack }) {
  const authCtx = useContext(AuthContext);
  const galeria = authCtx?.selectedGaleria?.nombreComercial || authCtx?.selectedGaleria?.razonSocial || 'Galería Exportadores';
  const usuario = authCtx?.user?.nombre || authCtx?.user?.username || '';
  const hoy = new Date();

  const [mes, setMes] = useState(hoy.getMonth() + 1);
  const [anno, setAnno] = useState(hoy.getFullYear());
  const [cuadro, setCuadro] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [vista, setVista] = useState('todos');
  const [soloConCargo, setSoloConCargo] = useState(true);
  const [tiendaAviso, setTiendaAviso] = useState('');
  const [nota, setNota] = useState('');
  const [showMemo, setShowMemo] = useState(false);
  const [visor, setVisor] = useState(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCuadro(await mantenimientoService.getRecibosMantenimiento(mes, anno));
    } catch (e) {
      setCuadro(null);
      setError(e?.response?.data?.message ?? e?.message ?? 'Error al cargar el cuadro.');
    } finally {
      setLoading(false);
    }
  }, [mes, anno]);

  const filas = useMemo(() => {
    let f = cuadro?.filas ?? [];
    if (soloConCargo) f = f.filter((r) => r.tieneCargoMes);
    if (vista === 'pendientes') f = f.filter((r) => r.porCobrar > 0.005);
    if (vista === 'cancelados') f = f.filter((r) => r.porCobrar <= 0.005);
    const q = busqueda.trim().toLowerCase();
    if (q) f = f.filter((r) => r.tienda?.toLowerCase().includes(q) || r.nombre?.toLowerCase().includes(q));
    return f;
  }, [cuadro, soloConCargo, vista, busqueda]);

  const conceptos = useMemo(() => cuadro?.conceptos ?? [], [cuadro]);
  const suma = (campo) => filas.reduce((s, r) => s + (Number(r[campo]) || 0), 0);
  const sumaConcepto = (clave) => filas.reduce((s, r) => s + (Number(r.montos?.[clave]) || 0), 0);

  const descripcion = [
    soloConCargo ? 'Tiendas con cargo en el mes' : 'Tiendas con cargo o deuda',
    vista === 'pendientes' ? 'no se muestran los cancelados' : vista === 'cancelados' ? 'solo cancelados' : '',
    busqueda.trim() ? `búsqueda «${busqueda.trim()}»` : '',
  ].filter(Boolean).join(' · ');

  const handleAvisos = () => {
    const tienda = tiendaAviso.trim().toLowerCase();
    const elegidas = tienda ? filas.filter((r) => r.tienda?.toLowerCase() === tienda) : filas;
    if (elegidas.length === 0) {
      setError(tienda ? `La tienda ${tiendaAviso} no está en el cuadro mostrado.` : 'No hay tiendas para imprimir.');
      return;
    }
    setError(null);
    setVisor(avisosMantenimiento(cuadro, elegidas, { galeria, nota: nota.trim() }));
  };

  const handleCuadro = () => {
    setVisor(cuadroMantenimiento(cuadro, filas, { galeria, usuario, descripcion, factorLuz: cuadro?.factorLuz }));
  };

  const handleExcel = () => exportXlsx([
    { label: 'Tienda', value: (r) => r.tienda },
    { label: 'Nombre', value: (r) => r.nombre },
    { label: 'Reg', value: (r) => r.reg },
    { label: 'L. Anterior', value: (r) => r.lecturaAnterior },
    { label: 'L. Actual', value: (r) => r.lecturaActual },
    { label: 'Consumo', value: (r) => (r.lecturaActual || 0) - (r.lecturaAnterior || 0) },
    ...conceptos.map((c) => ({ label: c.nombre, value: (r) => r.montos?.[c.clave] ?? 0 })),
    { label: 'Total Mes', value: (r) => r.totalMes },
    { label: 'Saldo Anterior (cargos)', value: (r) => r.cargosAnteriores },
    { label: 'Total Deuda', value: (r) => r.totalDeuda },
    { label: 'Cobrado', value: (r) => r.cobrado },
    { label: 'Descuento', value: (r) => r.descuento },
    { label: 'S.A. Real', value: (r) => r.saldoAnterior },
    { label: 'Por Cobrar', value: (r) => r.porCobrar },
    { label: 'Ultimo dia de pago', value: (r) => fechaCorta(r.ultimoDiaPago) },
  ], filas, `Recibos_Mantenimiento_${anno}_${String(mes).padStart(2, '0')}.xlsx`,
  { title: `Recibos de Mantenimiento — ${cuadro?.periodo ?? ''}`, totalsLastRow: false });

  const annos = Array.from({ length: 6 }, (_, i) => hoy.getFullYear() + 1 - i);

  return (
    <div className="card shadow-sm">
      <div className="card-body p-0">
        <div className="p-3 border-bottom">
          <CardHeader title="Recibos de Mantenimiento" description="Cuadro del mes por tienda, avisos de pago y memorándum de deuda" />
          <div className="row g-2 align-items-end">
            <div className="col-6 col-md-2">
              <label className="form-label small mb-1" htmlFor="rm-mes">Mes</label>
              <select id="rm-mes" className="form-select form-select-sm" value={mes} onChange={(e) => setMes(Number(e.target.value))}>
                {MESES.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
              </select>
            </div>
            <div className="col-6 col-md-2">
              <label className="form-label small mb-1" htmlFor="rm-anno">Año</label>
              <select id="rm-anno" className="form-select form-select-sm" value={anno} onChange={(e) => setAnno(Number(e.target.value))}>
                {annos.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div className="col-md-auto">
              <button className="btn btn-primary btn-sm" onClick={cargar} disabled={loading}>
                {loading ? <><ButtonSpinner />Calculando…</> : <><i className="bi bi-eye me-1" />Mostrar</>}
              </button>
            </div>
            {cuadro && (
              <div className="col-md d-flex flex-wrap gap-3 small text-muted justify-content-md-end">
                <span><i className="bi bi-speedometer2 me-1" />Lectura hasta: <strong className="text-body">{fechaCorta(cuadro.lecturaHasta) || '—'}</strong></span>
                <span><i className="bi bi-calendar-check me-1" />Último día de pago: <strong className="text-body">{fechaCorta(cuadro.ultimoDiaPago) || '—'}</strong></span>
                <span><i className="bi bi-lightning me-1" />Corte de luz: <strong className="text-danger">{fechaCorta(cuadro.corteLuz) || '—'}</strong></span>
              </div>
            )}
          </div>

          {cuadro && (
            <div className="row g-2 align-items-end mt-1">
              <div className="col-md-3">
                <div className="input-group input-group-sm">
                  <span className="input-group-text bg-white"><i className="bi bi-search text-secondary" /></span>
                  <input type="text" className="form-control" placeholder="Tienda o nombre…" value={busqueda}
                         onChange={(e) => setBusqueda(e.target.value)} aria-label="Buscar tienda o nombre" />
                </div>
              </div>
              <div className="col-md-3">
                <select className="form-select form-select-sm" value={vista} onChange={(e) => setVista(e.target.value)} aria-label="Mostrar">
                  <option value="todos">Todos</option>
                  <option value="pendientes">No mostrar cancelados</option>
                  <option value="cancelados">Mostrar solo cancelados</option>
                </select>
              </div>
              <div className="col-md-auto">
                <div className="form-check mb-0">
                  <input id="rm-cargo" className="form-check-input" type="checkbox" checked={soloConCargo} onChange={(e) => setSoloConCargo(e.target.checked)} />
                  <label className="form-check-label small" htmlFor="rm-cargo">Solo con cargo en el mes</label>
                </div>
              </div>
              <div className="col-md-auto ms-auto text-muted small">{filas.length} de {cuadro.filas.length} tienda(s)</div>
            </div>
          )}
          {error && <div className="alert alert-danger py-1 mt-2 mb-0 small">{error}</div>}
        </div>

        {!cuadro && !loading && (
          <div className="text-center text-muted py-5">
            <i className="bi bi-table fs-2 d-block mb-3 text-secondary" />
            <p className="mb-1">Elija el mes y presione <strong>Mostrar</strong>.</p>
            <p className="small" style={{ maxWidth: 520, margin: '0 auto' }}>
              El cuadro toma los cargos de mantenimiento del mes (mantenimiento, energía, agua…) de cada tienda,
              lo que quedó sin pagar de los meses anteriores y lo cobrado, igual que el cuadro de FoxPro.
            </p>
          </div>
        )}

        {cuadro && (
          <div className="table-responsive">
            <table className="table table-bordered table-sm mb-0 comprobantes-submodule-grid" style={{ fontSize: '0.78rem' }}>
              <thead className="table-light">
                <tr>
                  <th>Tienda</th>
                  <th>Nombre</th>
                  <th className="text-end">Ant.</th>
                  <th className="text-end">Act.</th>
                  <th className="text-end">Consumo</th>
                  {conceptos.map((c) => <th key={c.clave} className="text-end" title={c.codigo ?? ''}>{c.nombre}</th>)}
                  <th className="text-end">Total Mes</th>
                  <th className="text-end" title="Cargos de los meses anteriores">Saldo Ant.</th>
                  <th className="text-end">Total Deuda</th>
                  <th className="text-end" title="Cobrado más descuentos">Cobrado</th>
                  <th className="text-end" title="Lo que quedó sin pagar de los meses anteriores">S.A. Real</th>
                  <th className="text-end">Por Cobrar</th>
                </tr>
              </thead>
              <tbody>
                {filas.length === 0 ? (
                  <tr>
                    <td colSpan={11 + conceptos.length} className="text-center text-muted py-4">
                      <i className="bi bi-inbox me-2" />No hay tiendas con los filtros actuales.
                    </td>
                  </tr>
                ) : filas.map((r) => (
                  <tr key={r.padronId} className={r.porCobrar > 0.005 ? '' : 'text-muted'}>
                    <td className="fw-semibold text-primary">{r.tienda}</td>
                    <td>{r.nombre}</td>
                    <td className="text-end">{formatNumber(r.lecturaAnterior, 0)}</td>
                    <td className="text-end">{formatNumber(r.lecturaActual, 0)}</td>
                    <td className="text-end">{formatNumber((r.lecturaActual || 0) - (r.lecturaAnterior || 0), 0)}</td>
                    {conceptos.map((c) => <td key={c.clave} className="text-end">{cero(r.montos?.[c.clave])}</td>)}
                    <td className="text-end fw-semibold">{formatNumber(r.totalMes)}</td>
                    <td className="text-end">{cero(r.cargosAnteriores)}</td>
                    <td className="text-end">{formatNumber(r.totalDeuda)}</td>
                    <td className="text-end">{cero(r.cobrado + r.descuento)}</td>
                    <td className="text-end">{cero(r.saldoAnterior)}</td>
                    <td className={`text-end fw-semibold ${r.porCobrar > 0.005 ? 'text-danger' : 'text-success'}`}>
                      {r.porCobrar > 0.005 ? formatNumber(r.porCobrar) : 'CANCELADO'}
                    </td>
                  </tr>
                ))}
              </tbody>
              {filas.length > 0 && (
                <tfoot className="table-secondary fw-semibold">
                  <tr>
                    <td colSpan={5}>TOTAL ({filas.length} tiendas)</td>
                    {conceptos.map((c) => <td key={c.clave} className="text-end">{formatNumber(sumaConcepto(c.clave))}</td>)}
                    <td className="text-end">{formatNumber(suma('totalMes'))}</td>
                    <td className="text-end">{formatNumber(suma('cargosAnteriores'))}</td>
                    <td className="text-end">{formatNumber(suma('totalDeuda'))}</td>
                    <td className="text-end">{formatNumber(suma('cobrado') + suma('descuento'))}</td>
                    <td className="text-end">{formatNumber(suma('saldoAnterior'))}</td>
                    <td className="text-end text-danger">{formatNumber(suma('porCobrar'))}</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}

        {cuadro && (
          <div className="p-3 border-top">
            <div className="row g-2 align-items-end">
              <div className="col-md-2">
                <label className="form-label small mb-1" htmlFor="rm-tienda-aviso">Aviso de una tienda</label>
                <input id="rm-tienda-aviso" className="form-control form-control-sm" placeholder="Todas" value={tiendaAviso}
                       onChange={(e) => setTiendaAviso(e.target.value)} />
              </div>
              <div className="col-md-5">
                <label className="form-label small mb-1" htmlFor="rm-nota">Nota del aviso</label>
                <input id="rm-nota" className="form-control form-control-sm" maxLength={300} value={nota}
                       placeholder="Texto que se imprime en cada aviso (opcional)" onChange={(e) => setNota(e.target.value)} />
              </div>
              <div className="col-md d-flex flex-wrap gap-2 justify-content-md-end">
                <button className="btn btn-primary btn-sm" onClick={handleAvisos} disabled={filas.length === 0}>
                  <i className="bi bi-receipt me-1" />Imprimir avisos
                </button>
                <button className="btn btn-outline-primary btn-sm" onClick={handleCuadro} disabled={filas.length === 0}>
                  <i className="bi bi-printer me-1" />Imprimir cuadro
                </button>
                <button className="btn btn-outline-danger btn-sm" onClick={() => setShowMemo(true)}>
                  <i className="bi bi-envelope-exclamation me-1" />MEMO
                </button>
                <button className="btn btn-outline-success btn-sm" onClick={handleExcel} disabled={filas.length === 0}>
                  <i className="bi bi-file-earmark-excel me-1" />Excel
                </button>
                {onBack && <button className="btn btn-outline-dark btn-sm" onClick={onBack}>Salir</button>}
              </div>
            </div>
          </div>
        )}
        {!cuadro && onBack && (
          <div className="p-3 border-top text-end">
            <button className="btn btn-outline-dark btn-sm" onClick={onBack}>Salir</button>
          </div>
        )}
      </div>

      <ModalMemorandum
        show={showMemo}
        tipo="MANTENIMIENTO"
        periodo={{ mes, anno }}
        tiendaInicial={tiendaAviso.trim()}
        onClose={() => setShowMemo(false)}
      />
      <VisorImpresion documento={visor} onCerrar={() => setVisor(null)} subtitulo={descripcion} />
    </div>
  );
}

export default RecibosMantenimientoView;
