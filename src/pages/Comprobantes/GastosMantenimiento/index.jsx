import React, { useState } from 'react';
import Spinner, { ButtonSpinner } from '../../../components/Spinner';
import QuickReportLink from '../../../components/QuickReportLink';
import ModalConfirmar from '../../../components/ModalConfirmar';
import ControlesGastoMantenimiento from './components/ControlesGastoMantenimiento';
import TablaGastoMantenimiento from './components/TablaGastoMantenimiento';
import { useGastosMantenimiento, MESES_NOMBRE } from './hooks/useGastosMantenimiento';

export default function GastosMantenimientoView() {
  const gm = useGastosMantenimiento();
  const [confirmar, setConfirmar] = useState(false);

  if (gm.loading) return <div className="p-4"><Spinner /></div>;

  const periodo = `${MESES_NOMBRE[gm.mes - 1]} ${gm.anno}`;
  const { resumen } = gm;

  return (
    <div className="container-fluid px-0">
      {gm.toast && (
        <div className={`alert alert-${gm.toast.type} alert-dismissible position-fixed top-0 end-0 m-3`}
             style={{ zIndex: 9999, maxWidth: 460 }} role="alert">
          {gm.toast.msg}
          <button type="button" className="btn-close" onClick={() => gm.setToast(null)} />
        </div>
      )}

      {/* Resumen del período: es la pregunta que trae al usuario a esta pantalla */}
      <div className="card border-0 shadow-sm mb-3">
        <div className="card-body py-2 px-3 d-flex flex-wrap align-items-center gap-3">
          <span className="fw-semibold text-primary">
            <i className="bi bi-tools me-1" />{gm.concepto} · {periodo}
          </span>
          <span className="vr d-none d-md-block" />
          <span className="small">
            <span className="badge bg-success me-1">{resumen.cobradas}</span>cobradas
          </span>
          <span className="small">
            <span className="badge bg-info text-dark me-1">{resumen.generadas - resumen.cobradas}</span>
            generadas por cobrar
          </span>
          <span className="small">
            <span className="badge bg-secondary me-1">{resumen.pendientes}</span>sin generar
          </span>
          <span className="ms-auto small text-muted">
            Facturado en el período: <strong className="text-dark">S/ {resumen.importeGenerado.toFixed(2)}</strong>
            {' '}sobre {resumen.total} tienda(s) activas
          </span>
        </div>
      </div>

      <ControlesGastoMantenimiento
        conceptos={gm.conceptos}
        cconcepto={gm.cconcepto}
        concepto={gm.concepto}
        cambiarConcepto={gm.cambiarConcepto}
        calcTipo={gm.calcTipo}
        setCalcTipo={gm.setCalcTipo}
        monto={gm.monto}
        setMonto={gm.setMonto}
        aplicarMonto={gm.aplicarMonto}
        mes={gm.mes}
        anno={gm.anno}
        cambiarMes={gm.cambiarMes}
        cambiarAnno={gm.cambiarAnno}
        fechaEmision={gm.fechaEmision}
        setFechaEmision={gm.setFechaEmision}
        fechaVencimiento={gm.fechaVencimiento}
        setFechaVencimiento={gm.setFechaVencimiento}
        lecturaHasta={gm.lecturaHasta}
        setLecturaHasta={gm.setLecturaHasta}
        proximoRecibo={gm.proximoRecibo}
        refrescar={gm.refrescar}
        loadingGrilla={gm.loadingGrilla}
        marcadas={gm.listas.length}
        totalListas={gm.totalListas}
      />

      {/* Acciones */}
      <div className="d-flex flex-wrap gap-2 mb-3">
        <button
          className={`btn btn-sm d-flex align-items-center gap-2 ${gm.listas.length > 0 ? 'btn-primary' : 'btn-outline-primary'}`}
          style={{ fontSize: '0.82rem', height: 38 }}
          onClick={() => setConfirmar(true)}
          disabled={gm.loadingGen || gm.listas.length === 0}
          title={gm.listas.length === 0
            ? 'Marque tiendas pendientes y asígneles un importe'
            : `Generar el cargo de ${gm.listas.length} tienda(s)`}
        >
          {gm.loadingGen ? <ButtonSpinner /> : <i className="bi bi-lightning-charge-fill fs-6" />}
          Generar deuda
          <span className={`badge ${gm.listas.length > 0 ? 'bg-white text-primary' : 'bg-secondary'} ms-1`}>
            {gm.listas.length}
          </span>
        </button>

        <button className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2"
                style={{ fontSize: '0.82rem', height: 38 }} onClick={() => gm.marcarTodo(true)}>
          <i className="bi bi-check2-square fs-6" />Marcar todo
        </button>
        <button className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2"
                style={{ fontSize: '0.82rem', height: 38 }} onClick={() => gm.marcarTodo(false)}>
          <i className="bi bi-square fs-6" />Desmarcar todo
        </button>
        <button className="btn btn-outline-info btn-sm d-flex align-items-center gap-2"
                style={{ fontSize: '0.82rem', height: 38 }}
                onClick={gm.cargarMesAnterior} disabled={gm.loadingMes}
                title="Copia los importes del mes anterior en las tiendas que aún no tienen el cargo.">
          {gm.loadingMes ? <ButtonSpinner /> : <i className="bi bi-cloud-arrow-down fs-6" />}
          Cargar mes anterior
        </button>

        <QuickReportLink
          to="/reportes/deudas-mantenimiento"
          label="Ver deudas mantenimiento"
          icon="bi-journal-text"
        />
      </div>

      {gm.marcadasSinImporte.length > 0 && (
        <div className="alert alert-warning py-2 px-3 mb-2 d-flex align-items-center gap-2"
             style={{ fontSize: '0.82rem' }}>
          <i className="bi bi-exclamation-triangle-fill" />
          <span>
            <strong>{gm.marcadasSinImporte.length}</strong> tienda(s) marcada(s) siguen sin importe y no se
            generarán. Escriba el monto en la fila, o use el importe de arriba y presione <strong>Aplicar</strong>.
          </span>
        </div>
      )}

      {/* Filtro */}
      <div className="mb-2 d-flex flex-wrap align-items-center gap-3">
        <div className="input-group input-group-sm" style={{ maxWidth: 340 }}>
          <span className="input-group-text bg-white"><i className="bi bi-search text-secondary" /></span>
          <input type="text" className="form-control" style={{ fontSize: '0.82rem' }}
                 placeholder="Filtrar por tienda, cliente o piso…"
                 value={gm.filtro} onChange={e => gm.setFiltro(e.target.value)} />
          {gm.filtro && (
            <button className="btn btn-outline-secondary" type="button" onClick={() => gm.setFiltro('')}>
              <i className="bi bi-x" />
            </button>
          )}
        </div>

        <div className="form-check form-switch mb-0">
          <input className="form-check-input" type="checkbox" id="gmSoloPendientes"
                 checked={gm.soloPendientes} onChange={e => gm.setSoloPendientes(e.target.checked)} />
          <label className="form-check-label small" htmlFor="gmSoloPendientes">
            Ver solo las que faltan generar
          </label>
        </div>

        {(gm.filtro || gm.soloPendientes) && (
          <span className="text-muted small">
            {gm.rowsFiltrados.length} de {gm.rows.length} tiendas
          </span>
        )}
      </div>

      <TablaGastoMantenimiento
        rows={gm.rows}
        rowsFiltrados={gm.rowsFiltrados}
        loadingGrilla={gm.loadingGrilla}
        seleccionada={gm.seleccionada}
        setSeleccionada={gm.setSeleccionada}
        onGrillaKeyDown={gm.onGrillaKeyDown}
        toggleMarca={gm.toggleMarca}
        marcarTodo={gm.marcarTodo}
        cambiarMonto={gm.cambiarMonto}
        generarUna={gm.generarUna}
        generandoPuesto={gm.generandoPuesto}
        loadingGen={gm.loadingGen}
      />

      <ModalConfirmar
        show={confirmar}
        titulo="Generar deuda de mantenimiento"
        confirmLabel="Generar"
        onConfirm={() => { setConfirmar(false); gm.generarLote(); }}
        onCancel={() => setConfirmar(false)}
        disabled={gm.loadingGen}
      >
        <p className="mb-2">
          Se generará el cargo de <strong>{gm.listas.length}</strong> tienda(s).
        </p>
        <ul className="mb-2 ps-3 small text-muted">
          <li>Concepto: <strong>{gm.concepto}</strong> ({gm.cconcepto})</li>
          <li>Período: <strong>{periodo}</strong></li>
          <li>Vence el: <strong>{gm.fechaVencimiento}</strong></li>
          <li>Total: <strong>S/ {gm.totalListas.toFixed(2)}</strong></li>
        </ul>
        {gm.marcadasSinImporte.length > 0 && (
          <p className="mb-0 small text-warning-emphasis">
            <i className="bi bi-exclamation-triangle-fill me-1" />
            {gm.marcadasSinImporte.length} tienda(s) marcada(s) sin importe quedarán fuera.
          </p>
        )}
      </ModalConfirmar>
    </div>
  );
}
