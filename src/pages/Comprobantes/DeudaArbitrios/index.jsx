import React, { useState } from 'react';
import Spinner from '../../../components/Spinner';
import ModalConfirmar from '../../../components/ModalConfirmar';
import QuickReportLink from '../../../components/QuickReportLink';
import ControlesArbitrios from './components/ControlesArbitrios';
import TablaArbitrios from './components/TablaArbitrios';
import ModalFactorArbitrio from './components/ModalFactorArbitrio';
import ModalGuardarArbitrios from './components/ModalGuardarArbitrios';
import ModalHistorialArbitrios from './components/ModalHistorialArbitrios';
import { useArbitrios, VISTAS, nombrePeriodo, plural, soles } from './hooks/useArbitrios';

export default function DeudaArbitriosView() {
  const ar = useArbitrios();
  const [verGuardar, setVerGuardar] = useState(false);
  const [verFactor, setVerFactor] = useState(false);
  const [verHistorial, setVerHistorial] = useState(false);
  const [periodoPedido, setPeriodoPedido] = useState(null);

  if (ar.loading) return <div className="p-4"><Spinner /></div>;

  const periodo = nombrePeriodo(ar.mes, ar.anno);
  const { resumen, conteos, visibles } = ar;
  const sinFactor = !ar.factor;
  const filtrando = Boolean(ar.filtro.trim());

  // Cambiar de período descarta lo marcado y escrito en pantalla: se pregunta antes.
  const pedirPeriodo = (m, a) => {
    if (m === ar.mes && a === ar.anno) return;
    if (resumen.cambiosSinGuardar > 0) setPeriodoPedido({ mes: m, anno: a });
    else ar.cambiarPeriodo(m, a);
  };

  const motivoNoGuardar = sinFactor
    ? 'Defina primero el factor'
    : resumen.pendientes === 0
      ? 'No quedan tiendas con contrato por guardar'
      : !ar.puedeGuardar
        ? 'Nada nuevo que guardar: marque alguna tienda que tenga importe'
        : undefined;

  return (
    <div className="container-fluid px-0">
      {ar.toast && (
        <div className={`alert alert-${ar.toast.type} alert-dismissible position-fixed top-0 end-0 m-3`}
             style={{ zIndex: 9999, maxWidth: 480 }} role="alert">
          {ar.toast.msg}
          <button type="button" className="btn-close" onClick={() => ar.setToast(null)} aria-label="Cerrar" />
        </div>
      )}

      <ControlesArbitrios
        factor={ar.factor}
        resumen={resumen}
        mes={ar.mes}
        anno={ar.anno}
        cambiarPeriodo={pedirPeriodo}
        onCambiarFactor={() => setVerFactor(true)}
        refrescar={ar.refrescar}
        loadingGrilla={ar.loadingGrilla}
      >
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setVerHistorial(true)}>
          <i className="bi bi-clock-history me-1" />Historial
        </button>
        <QuickReportLink to="/reportes/deudas-mantenimiento" label="Ver deudas" icon="bi-journal-text" />
      </ControlesArbitrios>

      {resumen.sinMetrajePorGuardar > 0 && (
        <div className="alert alert-warning py-2 px-3 mb-2 small d-flex flex-wrap align-items-center gap-2" role="status">
          <i className="bi bi-rulers" />
          <span>
            <strong>
              {plural(resumen.sinMetrajePorGuardar, 'tienda por guardar no tiene', 'tiendas por guardar no tienen')} metraje
            </strong>{' '}
            y su arbitrio sale en cero. El metraje solo se cambia en Mantenimiento → Tiendas.
          </span>
          <button type="button" className="btn btn-sm btn-outline-dark ms-auto py-0"
                  onClick={() => ar.setVista('sinMetraje')}>
            Ver cuáles
          </button>
        </div>
      )}

      {/* Qué tiendas ver */}
      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
        <div className="input-group input-group-sm" style={{ maxWidth: 280 }}>
          <span className="input-group-text bg-white"><i className="bi bi-search text-secondary" /></span>
          <input type="text" className="form-control" style={{ fontSize: '0.85rem' }}
                 placeholder="Tienda, cliente o piso…" aria-label="Filtrar por tienda, cliente o piso"
                 value={ar.filtro} onChange={e => ar.setFiltro(e.target.value)} />
          {ar.filtro && (
            <button className="btn btn-outline-secondary" type="button"
                    onClick={() => ar.setFiltro('')} aria-label="Quitar el filtro">
              <i className="bi bi-x" />
            </button>
          )}
        </div>

        <div className="btn-group btn-group-sm flex-wrap" role="group" aria-label="Qué tiendas ver">
          {VISTAS.map(v => {
            const activa = ar.vista === v.valor;
            return (
              <button key={v.valor} type="button" aria-pressed={activa}
                      className={`btn ${activa ? 'btn-secondary' : 'btn-outline-secondary'}`}
                      onClick={() => ar.setVista(v.valor)}>
                {v.texto}
                <span className={`badge rounded-pill ms-1 ${activa ? 'text-bg-light' : 'text-bg-secondary'}`}>
                  {conteos[v.valor]}
                </span>
              </button>
            );
          })}
        </div>

        {conteos.sinMetraje > 0 && (
          <button type="button" aria-pressed={ar.vista === 'sinMetraje'}
                  className={`btn btn-sm ${ar.vista === 'sinMetraje' ? 'btn-warning' : 'btn-outline-warning text-warning-emphasis'}`}
                  onClick={() => ar.setVista('sinMetraje')}
                  title="Tiendas con el metraje en cero en el catálogo">
            <i className="bi bi-exclamation-triangle me-1" />Sin metraje
            <span className="badge rounded-pill text-bg-warning ms-1">{conteos.sinMetraje}</span>
          </button>
        )}

        {filtrando && (
          <span className="text-muted small">{plural(ar.rowsFiltrados.length, 'coincide', 'coinciden')}</span>
        )}
      </div>

      {/* Marcar en bloque (solo lo visible), copiar y descartar */}
      <div className="d-flex flex-wrap align-items-center gap-2 mb-2 small">
        {visibles.porGuardar > 0 ? (
          <>
            <span className="text-secondary">
              Marcadas para cobrar: <strong className="text-body">{visibles.marcadas}</strong> de {visibles.porGuardar}
              {ar.vista !== 'pendientes' || filtrando ? ' visibles' : ''}
            </span>
            <button type="button" className="btn btn-sm btn-outline-primary py-0"
                    disabled={ar.loadingGen || visibles.marcadas === visibles.porGuardar}
                    onClick={() => ar.marcarVisibles(true)}>
              <i className="bi bi-check2-square me-1" />Marcar las {visibles.porGuardar}
            </button>
            <button type="button" className="btn btn-sm btn-outline-secondary py-0"
                    disabled={ar.loadingGen || visibles.marcadas === 0}
                    onClick={() => ar.marcarVisibles(false)}>
              <i className="bi bi-square me-1" />Desmarcar las {visibles.porGuardar}
            </button>
          </>
        ) : (
          <span className="text-secondary">
            {resumen.pendientes === 0
              ? `No quedan tiendas con contrato por guardar en ${periodo}.`
              : 'En esta vista no hay tiendas por guardar.'}
          </span>
        )}

        <div className="ms-auto d-flex flex-wrap gap-2">
          {resumen.editados > 0 && (
            <button type="button" className="btn btn-sm btn-outline-secondary py-0"
                    onClick={ar.descartarEditados} disabled={ar.loadingGen}
                    title="Vuelve al metraje × factor en todas las tiendas por guardar">
              <i className="bi bi-arrow-counterclockwise me-1" />
              Descartar {plural(resumen.editados, 'importe escrito', 'importes escritos')}
            </button>
          )}
          <button type="button" className="btn btn-sm btn-outline-info py-0"
                  onClick={ar.copiarMesAnterior} disabled={ar.loadingGen || resumen.pendientes === 0}
                  title="Pone en las tiendas por guardar el importe y la marca del último guardado del mes anterior">
            <i className="bi bi-cloud-arrow-down me-1" />Copiar del mes anterior
          </button>
        </div>
      </div>

      <TablaArbitrios
        rows={ar.rows}
        rowsFiltrados={ar.rowsFiltrados}
        vista={ar.vista}
        filtro={ar.filtro}
        loadingGrilla={ar.loadingGrilla}
        loadingGen={ar.loadingGen}
        cambiarCobrar={ar.cambiarCobrar}
        cambiarMonto={ar.cambiarMonto}
        restablecerMonto={ar.restablecerMonto}
      />

      {/* Guardar: siempre a la vista */}
      <div className="position-sticky bottom-0 mt-2 bg-body border rounded shadow-sm px-3 py-2 d-flex flex-wrap align-items-center gap-2"
           style={{ zIndex: 5 }}>
        <div className="small me-auto" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {sinFactor ? (
            <span className="text-warning-emphasis">
              <i className="bi bi-exclamation-triangle me-1" />Defina el factor para poder guardar.
            </span>
          ) : resumen.pendientes === 0 ? (
            <span className="text-secondary">
              {resumen.guardadas > 0
                ? `${periodo}: ${plural(resumen.guardadas, 'cargo guardado', 'cargos guardados')} por S/ ${soles(resumen.importeGuardado)} · ${plural(resumen.cobradas, 'cobrado', 'cobrados')}.`
                : `Ninguna tienda tiene contrato en ${periodo}.`}
            </span>
          ) : !ar.puedeGuardar ? (
            <span className="text-secondary">
              Nada nuevo que guardar en {periodo}
              {resumen.desmarcadas > 0 && `: ${plural(resumen.desmarcadas, 'tienda sigue desmarcada', 'tiendas siguen desmarcadas')}`}
              {resumen.sinImporte > 0 && `${resumen.desmarcadas > 0 ? ' y' : ':'} ${resumen.sinImporte} con importe cero`}.
            </span>
          ) : (
            <>
              Al guardar {periodo}: <strong>{plural(resumen.aCobrar, 'cargo', 'cargos')}</strong> por{' '}
              <strong>S/ {soles(resumen.importeACobrar)}</strong>
              {resumen.desmarcadas > 0 && (
                <span className="text-secondary"> · {plural(resumen.desmarcadas, 'desmarcada', 'desmarcadas')}</span>
              )}
              {resumen.sinImporte > 0 && (
                <span className="text-warning-emphasis"> · {resumen.sinImporte} con importe cero</span>
              )}
              {resumen.editados > 0 && (
                <span className="text-secondary"> · {plural(resumen.editados, 'importe escrito', 'importes escritos')} a mano</span>
              )}
            </>
          )}
        </div>
        <button type="button" className="btn btn-primary btn-sm px-3" style={{ height: 36 }}
                disabled={!ar.puedeGuardar || ar.loadingGen || ar.loadingGrilla}
                onClick={() => setVerGuardar(true)} title={motivoNoGuardar}>
          <i className="bi bi-shield-lock me-1" />Guardar arbitrios de {periodo}
        </button>
      </div>

      <p className="mt-2 mb-0 text-muted" style={{ fontSize: '0.78rem' }}>
        <i className="bi bi-info-circle me-1" />
        Arbitrio = metraje × factor. El metraje viene del catálogo y solo se cambia en Mantenimiento → Tiendas:
        pulse los m² de una tienda para abrirla y después «Actualizar». Solo se cobra a las tiendas con contrato
        que queden marcadas; cada guardado queda en el historial con la foto de todas.
      </p>

      {verGuardar && (
        <ModalGuardarArbitrios
          mes={ar.mes}
          anno={ar.anno}
          factor={ar.factor}
          resumen={resumen}
          fechaEmision={ar.fechaEmision}
          setFechaEmision={ar.setFechaEmision}
          fechaVencimiento={ar.fechaVencimiento}
          setFechaVencimiento={ar.setFechaVencimiento}
          onGuardar={ar.guardar}
          onClose={() => setVerGuardar(false)}
        />
      )}

      <ModalConfirmar
        show={Boolean(periodoPedido)}
        titulo="Cambios sin guardar"
        confirmLabel="Cambiar de período"
        maxWidth="460px"
        onConfirm={() => { ar.cambiarPeriodo(periodoPedido.mes, periodoPedido.anno); setPeriodoPedido(null); }}
        onCancel={() => setPeriodoPedido(null)}
      >
        <p className="mb-0">
          En {periodo} hay {plural(resumen.cambiosSinGuardar, 'tienda', 'tiendas')} con marcas o importes que
          todavía no se guardaron. Si pasa a{' '}
          {periodoPedido ? nombrePeriodo(periodoPedido.mes, periodoPedido.anno) : 'otro período'}, esos cambios se pierden.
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
