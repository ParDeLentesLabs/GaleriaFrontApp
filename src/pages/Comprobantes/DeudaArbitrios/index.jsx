import React, { useState } from 'react';
import Spinner, { ButtonSpinner } from '../../../components/Spinner';
import ModalConfirmar from '../../../components/ModalConfirmar';
import QuickReportLink from '../../../components/QuickReportLink';
import ControlesArbitrios from './components/ControlesArbitrios';
import TablaArbitrios from './components/TablaArbitrios';
import ModalFactorArbitrio from './components/ModalFactorArbitrio';
import ModalHistorialArbitrios from './components/ModalHistorialArbitrios';
import { useArbitrios, MESES_NOMBRE, factorTexto, soles } from './hooks/useArbitrios';

const VISTAS = [
  { valor: 'todas', texto: 'Todas' },
  { valor: 'con',   texto: 'Con contrato' },
  { valor: 'sin',   texto: 'Sin contrato' },
];

export default function DeudaArbitriosView() {
  const ar = useArbitrios();
  const [confirmar, setConfirmar] = useState(false);
  const [verFactor, setVerFactor] = useState(false);
  const [verHistorial, setVerHistorial] = useState(false);

  if (ar.loading) return <div className="p-4"><Spinner /></div>;

  const periodo = `${MESES_NOMBRE[ar.mes - 1]} ${ar.anno}`;
  const { resumen } = ar;
  const sinFactor = !ar.factor;

  return (
    <div className="container-fluid px-0">
      {ar.toast && (
        <div className={`alert alert-${ar.toast.type} alert-dismissible position-fixed top-0 end-0 m-3`}
             style={{ zIndex: 9999, maxWidth: 480 }} role="alert">
          {ar.toast.msg}
          <button type="button" className="btn-close" onClick={() => ar.setToast(null)} aria-label="Cerrar" />
        </div>
      )}

      {/* Cómo va el período */}
      <div className="card border-0 shadow-sm mb-3">
        <div className="card-body py-2 px-3 d-flex flex-wrap align-items-center gap-2 gap-md-4">
          <span className="fw-semibold text-primary">
            <i className="bi bi-building-check me-1" />ARBITRIOS · {periodo}
          </span>
          <span className="small">
            <strong>{resumen.faltan}</strong> con contrato sin cargo ·{' '}
            <strong>{resumen.generadas - resumen.cobradas}</strong> por cobrar ·{' '}
            <strong>{resumen.cobradas}</strong> cobrada(s)
          </span>
          <span className="ms-auto small text-muted">
            Cargado en el período: <strong className="text-dark">S/ {soles(resumen.importeGenerado)}</strong>
          </span>
        </div>
      </div>

      <ControlesArbitrios
        factor={ar.factor}
        resumen={resumen}
        mes={ar.mes}
        anno={ar.anno}
        cambiarMes={ar.cambiarMes}
        cambiarAnno={ar.cambiarAnno}
        fechaEmision={ar.fechaEmision}
        setFechaEmision={ar.setFechaEmision}
        fechaVencimiento={ar.fechaVencimiento}
        setFechaVencimiento={ar.setFechaVencimiento}
        onCambiarFactor={() => setVerFactor(true)}
        refrescar={ar.refrescar}
        loadingGrilla={ar.loadingGrilla}
      />

      {/* Acciones: generar es la principal */}
      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        <button
          className="btn btn-primary btn-sm d-flex align-items-center gap-2"
          style={{ height: 38 }}
          onClick={() => setConfirmar(true)}
          disabled={ar.loadingGen || sinFactor || ar.listas.length === 0}
          title={sinFactor
            ? 'Defina primero el factor'
            : ar.listas.length === 0
              ? 'Ninguna tienda con contrato tiene cargo pendiente con importe'
              : `Generar el cargo de ${ar.listas.length} tienda(s) con contrato`}
        >
          {ar.loadingGen ? <ButtonSpinner /> : <i className="bi bi-lightning-charge-fill" />}
          Generar {ar.listas.length > 0 ? `${ar.listas.length} cargo(s)` : 'cargos'}
          {ar.listas.length > 0 && (
            <span className="badge bg-white text-primary">S/ {soles(ar.totalListas)}</span>
          )}
        </button>

        <button className="btn btn-outline-info btn-sm d-flex align-items-center gap-2" style={{ height: 38 }}
                onClick={ar.copiarMesAnterior}
                title="Pone en las tiendas con contrato que faltan el importe con que se generó el mes anterior">
          <i className="bi bi-cloud-arrow-down" />Copiar importes del mes anterior
        </button>

        <button className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2" style={{ height: 38 }}
                onClick={ar.recalcular} disabled={sinFactor}
                title="Descarta los importes escritos a mano y vuelve al metraje × factor">
          <i className="bi bi-calculator" />Volver a calcular
        </button>

        <button className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2" style={{ height: 38 }}
                onClick={() => setVerHistorial(true)}>
          <i className="bi bi-clock-history" />Historial de generaciones
        </button>

        <QuickReportLink to="/reportes/deudas-mantenimiento" label="Ver deudas" icon="bi-journal-text" />
      </div>

      {/* Filtros */}
      <div className="mb-2 d-flex flex-wrap align-items-center gap-3">
        <div className="input-group input-group-sm" style={{ maxWidth: 320 }}>
          <span className="input-group-text bg-white"><i className="bi bi-search text-secondary" /></span>
          <input type="text" className="form-control" style={{ fontSize: '0.85rem' }}
                 placeholder="Filtrar por tienda, cliente o piso…" aria-label="Filtrar"
                 value={ar.filtro} onChange={e => ar.setFiltro(e.target.value)} />
          {ar.filtro && (
            <button className="btn btn-outline-secondary" type="button"
                    onClick={() => ar.setFiltro('')} aria-label="Quitar el filtro">
              <i className="bi bi-x" />
            </button>
          )}
        </div>

        <div className="btn-group btn-group-sm" role="group" aria-label="Qué tiendas ver">
          {VISTAS.map(v => (
            <button key={v.valor} type="button"
                    className={`btn ${ar.vista === v.valor ? 'btn-secondary' : 'btn-outline-secondary'}`}
                    onClick={() => ar.setVista(v.valor)}>
              {v.texto}
            </button>
          ))}
        </div>

        <div className="form-check form-switch mb-0">
          <input className="form-check-input" type="checkbox" id="arbSoloFaltan"
                 checked={ar.soloFaltan} onChange={e => ar.setSoloFaltan(e.target.checked)} />
          <label className="form-check-label small" htmlFor="arbSoloFaltan">Solo las que faltan generar</label>
        </div>

        {(ar.filtro || ar.vista !== 'todas' || ar.soloFaltan) && (
          <span className="text-muted small">{ar.rowsFiltrados.length} de {ar.rows.length} tiendas</span>
        )}
      </div>

      <TablaArbitrios
        rows={ar.rows}
        rowsFiltrados={ar.rowsFiltrados}
        loadingGrilla={ar.loadingGrilla}
        cambiarMonto={ar.cambiarMonto}
        loadingGen={ar.loadingGen}
      />

      <p className="mt-2 text-muted mb-0" style={{ fontSize: '0.78rem' }}>
        <i className="bi bi-info-circle me-1" />
        El arbitrio se calcula para todas las tiendas: metraje × factor. Solo se cobra a las que tienen
        contrato; el de las libres queda registrado a cargo de la galería. Para no cobrarle a una tienda,
        deje su importe en cero.
      </p>

      <ModalConfirmar
        show={confirmar}
        titulo="Generar arbitrios"
        confirmLabel="Generar"
        maxWidth="520px"
        onConfirm={() => { setConfirmar(false); ar.generar(); }}
        onCancel={() => setConfirmar(false)}
        disabled={ar.loadingGen}
      >
        <p className="mb-2">
          Se generará el cargo de <strong>{ar.listas.length}</strong> tienda(s) con contrato por{' '}
          <strong>S/ {soles(ar.totalListas)}</strong>.
        </p>
        <ul className="mb-2 ps-3 small text-muted">
          <li>Período: <strong>{periodo}</strong></li>
          <li>Factor: <strong>S/ {factorTexto(ar.factor?.valor)}</strong> por m²</li>
          <li>Vence el: <strong>{ar.fechaVencimiento}</strong></li>
          <li>
            {resumen.sinContrato} tienda(s) sin contrato quedan registradas sin deuda
            (S/ {soles(resumen.aCargoGaleria)} a cargo de la galería)
          </li>
        </ul>
        <p className="mb-0 small text-muted">
          La foto de las {resumen.total} tiendas queda guardada en el historial.
        </p>
      </ModalConfirmar>

      {verFactor && (
        <ModalFactorArbitrio
          factor={ar.factor}
          rows={ar.rows}
          onClose={() => setVerFactor(false)}
          onGuardar={ar.guardarFactor}
        />
      )}

      {verHistorial && <ModalHistorialArbitrios onClose={() => setVerHistorial(false)} />}
    </div>
  );
}
