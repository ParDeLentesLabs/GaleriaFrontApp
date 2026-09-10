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

      {/* Qué se está mirando y cómo va el período */}
      <div className="card border-0 shadow-sm mb-3">
        <div className="card-body py-2 px-3 d-flex flex-wrap align-items-center gap-2 gap-md-4">
          <span className="fw-semibold text-primary">
            <i className="bi bi-tools me-1" />{gm.concepto} · {periodo}
          </span>
          <span className="small">
            <strong>{resumen.faltan}</strong> tienda(s) sin cargo ·{' '}
            <strong>{resumen.generadas - resumen.cobradas}</strong> por cobrar ·{' '}
            <strong>{resumen.cobradas}</strong> cobrada(s)
          </span>
          <span className="ms-auto small text-muted">
            Facturado: <strong className="text-dark">S/ {resumen.importeGenerado.toFixed(2)}</strong>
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
        aplicarATodas={gm.aplicarATodas}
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
      />

      {/* Acciones: generar es la principal, el resto ayuda a llenar los importes */}
      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        <button
          className="btn btn-primary btn-sm d-flex align-items-center gap-2"
          style={{ height: 38 }}
          onClick={() => setConfirmar(true)}
          disabled={gm.loadingGen || gm.listas.length === 0}
          title={gm.listas.length === 0
            ? 'Escriba el importe de al menos una tienda'
            : `Generar el cargo de ${gm.listas.length} tienda(s)`}
        >
          {gm.loadingGen ? <ButtonSpinner /> : <i className="bi bi-lightning-charge-fill" />}
          Generar {gm.listas.length > 0 ? `${gm.listas.length} cargo(s)` : 'cargos'}
          {gm.listas.length > 0 && (
            <span className="badge bg-white text-primary">S/ {gm.totalListas.toFixed(2)}</span>
          )}
        </button>

        <button className="btn btn-outline-info btn-sm d-flex align-items-center gap-2"
                style={{ height: 38 }}
                onClick={gm.copiarMesAnterior} disabled={gm.loadingMes}
                title="Copia los importes del mes anterior en las tiendas a las que les falta el cargo">
          {gm.loadingMes ? <ButtonSpinner /> : <i className="bi bi-cloud-arrow-down" />}
          Copiar importes del mes anterior
        </button>

        <button className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2"
                style={{ height: 38 }} onClick={gm.limpiarImportes}
                title="Deja en blanco los importes escritos; lo ya generado no se toca">
          <i className="bi bi-eraser" />
          Limpiar importes
        </button>

        <QuickReportLink
          to="/reportes/deudas-mantenimiento"
          label="Ver deudas mantenimiento"
          icon="bi-journal-text"
        />
      </div>

      {/* Filtro */}
      <div className="mb-2 d-flex flex-wrap align-items-center gap-3">
        <div className="input-group input-group-sm" style={{ maxWidth: 340 }}>
          <span className="input-group-text bg-white"><i className="bi bi-search text-secondary" /></span>
          <input type="text" className="form-control" style={{ fontSize: '0.85rem' }}
                 placeholder="Filtrar por tienda, cliente o piso…"
                 value={gm.filtro} onChange={e => gm.setFiltro(e.target.value)} />
          {gm.filtro && (
            <button className="btn btn-outline-secondary" type="button"
                    onClick={() => gm.setFiltro('')} aria-label="Quitar el filtro">
              <i className="bi bi-x" />
            </button>
          )}
        </div>

        <div className="form-check form-switch mb-0">
          <input className="form-check-input" type="checkbox" id="gmSoloFaltan"
                 checked={gm.soloFaltan} onChange={e => gm.setSoloFaltan(e.target.checked)} />
          <label className="form-check-label small" htmlFor="gmSoloFaltan">
            Ver solo las que faltan
          </label>
        </div>

        {(gm.filtro || gm.soloFaltan) && (
          <span className="text-muted small">
            {gm.rowsFiltrados.length} de {gm.rows.length} tiendas
          </span>
        )}
      </div>

      <TablaGastoMantenimiento
        rows={gm.rows}
        rowsFiltrados={gm.rowsFiltrados}
        loadingGrilla={gm.loadingGrilla}
        cambiarMonto={gm.cambiarMonto}
        generarUna={gm.generarUna}
        generandoPuesto={gm.generandoPuesto}
        loadingGen={gm.loadingGen}
      />

      <p className="mt-2 text-muted mb-0" style={{ fontSize: '0.78rem' }}>
        <i className="bi bi-info-circle me-1" />
        Se cobra a la tienda que tenga importe escrito y le falte el cargo del mes. Para dejar
        una fuera, basta con borrar su importe.
      </p>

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
        <ul className="mb-0 ps-3 small text-muted">
          <li>Concepto: <strong>{gm.concepto}</strong> ({gm.cconcepto})</li>
          <li>Período: <strong>{periodo}</strong></li>
          <li>Vence el: <strong>{gm.fechaVencimiento}</strong></li>
          <li>Total: <strong>S/ {gm.totalListas.toFixed(2)}</strong></li>
        </ul>
      </ModalConfirmar>
    </div>
  );
}
