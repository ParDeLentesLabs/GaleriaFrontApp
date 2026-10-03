import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import Spinner from '../../../components/Spinner';
import ModalConfirmar from '../../../components/ModalConfirmar';
import ControlesArbitrios from './components/ControlesArbitrios';
import TablaArbitrios from './components/TablaArbitrios';
import ModalFactorArbitrio from './components/ModalFactorArbitrio';
import ModalGuardarArbitrios from './components/ModalGuardarArbitrios';
import ModalHistorialArbitrios from './components/ModalHistorialArbitrios';
import useAuth from '../../../hooks/useAuth';
import { esSoloConsulta, MOTIVO_SOLO_CONSULTA } from '../../../utils/roleUtils';
import {
  useArbitrios, VISTAS, factorTexto, fechaHora, nombrePeriodo, plural, soles,
} from './hooks/useArbitrios';

export default function DeudaArbitriosView() {
  const ar = useArbitrios();
  const { user } = useAuth();
  // Consulta (Lector): ve, marca y prueba importes en pantalla; no cambia el factor ni guarda los arbitrios.
  const soloConsulta = esSoloConsulta(user);
  const [verGuardar, setVerGuardar] = useState(false);
  const [verFactor, setVerFactor] = useState(false);
  const [verHistorial, setVerHistorial] = useState(false);
  const [periodoPedido, setPeriodoPedido] = useState(null);

  if (ar.loading) return <div className="p-4"><Spinner /></div>;

  const periodo = nombrePeriodo(ar.mes, ar.anno);
  const { resumen, conteos, visibles, ultimoGuardado } = ar;
  const sinFactor = !ar.factor;
  const filtrando = Boolean(ar.filtro.trim());
  const factorCambio = Boolean(ultimoGuardado && ar.factor
    && Number(ultimoGuardado.factor) !== Number(ar.factor.valor));

  // Cambiar de período descarta lo marcado y escrito en pantalla: se pregunta antes.
  const pedirPeriodo = (m, a) => {
    if (m === ar.mes && a === ar.anno) return;
    if (resumen.cambiosSinGuardar > 0 || ar.redondear !== ar.redondeoInicial) setPeriodoPedido({ mes: m, anno: a });
    else ar.cambiarPeriodo(m, a);
  };

  const motivoNoGuardar = sinFactor
    ? 'Defina primero el factor'
    : !ar.puedeGuardar
      ? (ar.hayGuardado ? 'No hay cambios respecto del último guardado' : 'Marque al menos una tienda que tenga importe')
      : undefined;

  return (
    <div className="container-fluid px-0">
      {/* Abajo y al centro, sobre la tabla y por encima de la barra de guardar: arriba a la derecha tapaba
          los botones de la cabecera. Va en <body> para que ningún contenedor lo recorte ni lo tape. */}
      {ar.toast && createPortal(
        <div className={`alert alert-${ar.toast.type} alert-dismissible shadow position-fixed`} role="status"
             style={{ zIndex: 2000, left: 0, right: 0, bottom: 76, margin: '0 auto', width: 'min(520px, calc(100vw - 2rem))' }}>
          {ar.toast.msg}
          <button type="button" className="btn-close" onClick={() => ar.setToast(null)} aria-label="Cerrar" />
        </div>,
        document.body,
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
        redondear={ar.redondear}
        onCambiarRedondeo={ar.cambiarRedondeo}
        soloConsulta={soloConsulta}
      >
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setVerHistorial(true)}>
          <i className="bi bi-clock-history me-1" />Historial
        </button>
      </ControlesArbitrios>

      {/* Qué está guardado del período */}
      <div className="small mb-2 px-1 d-flex flex-wrap align-items-center column-gap-3 row-gap-1"
           style={{ fontVariantNumeric: 'tabular-nums' }}>
        {ultimoGuardado ? (
          <span>
            <i className="bi bi-check2-circle text-success me-1" />
            {periodo} guardado el {fechaHora(ultimoGuardado.fechaRegistro)} por {ultimoGuardado.usuario || '—'}:{' '}
            <strong>{plural(ultimoGuardado.generadas, 'tienda', 'tiendas')}</strong> por{' '}
            <strong>S/ {soles(ultimoGuardado.totalGenerado)}</strong>, con factor S/ {factorTexto(ultimoGuardado.factor)}
            {ultimoGuardado.redondeo ? ' y en soles enteros' : ''}.
          </span>
        ) : (
          <span className="text-secondary">
            <i className="bi bi-circle me-1" />
            {periodo} todavía no se guardó: los importes son los calculados con el factor vigente.
          </span>
        )}
        {factorCambio && (
          <span className="text-warning-emphasis">
            <i className="bi bi-exclamation-circle me-1" />
            El factor vigente es S/ {factorTexto(ar.factor.valor)}: «Volver al calculado» lo aplica.
          </span>
        )}
      </div>

      {resumen.sinMetrajeMarcadas > 0 && (
        <div className="alert alert-warning py-2 px-3 mb-2 small d-flex flex-wrap align-items-center gap-2" role="status">
          <i className="bi bi-rulers" />
          <span>
            <strong>
              {plural(resumen.sinMetrajeMarcadas, 'tienda marcada no tiene', 'tiendas marcadas no tienen')} metraje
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

      {/* Marcar en bloque (solo lo visible), deshacer, calculados y copiar */}
      <div className="d-flex flex-wrap align-items-center gap-2 mb-2 small">
        {visibles.total > 0 ? (
          <>
            <span className="text-secondary">
              Marcadas: <strong className="text-body">{visibles.marcadas}</strong> de {visibles.total}
              {ar.vista !== 'todas' || filtrando ? ' visibles' : ''}
            </span>
            <button type="button" className="btn btn-sm btn-outline-primary py-0"
                    disabled={ar.loadingGen || visibles.marcadas === visibles.total}
                    onClick={() => ar.marcarVisibles(true)}>
              <i className="bi bi-check2-square me-1" />Marcar las {visibles.total}
            </button>
            <button type="button" className="btn btn-sm btn-outline-secondary py-0"
                    disabled={ar.loadingGen || visibles.marcadas === 0}
                    onClick={() => ar.marcarVisibles(false)}>
              <i className="bi bi-square me-1" />Desmarcar las {visibles.total}
            </button>
          </>
        ) : (
          <span className="text-secondary">No hay tiendas en esta vista.</span>
        )}

        <div className="ms-auto d-flex flex-wrap gap-2">
          {(resumen.cambiosSinGuardar > 0 || ar.redondear !== ar.redondeoInicial) && (
            <button type="button" className="btn btn-sm btn-outline-secondary py-0"
                    onClick={ar.deshacerCambios} disabled={ar.loadingGen}
                    title="Deja las marcas, los importes y «Redondear» como estaban al abrir el período">
              <i className="bi bi-arrow-return-left me-1" />Deshacer cambios
              {resumen.cambiosSinGuardar > 0 ? ` (${resumen.cambiosSinGuardar})` : ''}
            </button>
          )}
          {resumen.editados > 0 && (
            <button type="button" className="btn btn-sm btn-outline-secondary py-0"
                    onClick={ar.usarCalculados} disabled={ar.loadingGen}
                    title="Pone en todas las tiendas el metraje × factor vigente">
              <i className="bi bi-arrow-counterclockwise me-1" />Volver al calculado ({resumen.editados})
            </button>
          )}
          <button type="button" className="btn btn-sm btn-outline-info py-0"
                  onClick={ar.copiarMesAnterior} disabled={ar.loadingGen || resumen.total === 0}
                  title="Pone el importe y la marca con que quedó cada tienda en el último guardado del mes anterior">
            <i className="bi bi-cloud-arrow-down me-1" />Copiar del mes anterior
          </button>
        </div>
      </div>

      <TablaArbitrios
        rows={ar.rows}
        rowsFiltrados={ar.rowsFiltrados}
        vista={ar.vista}
        filtro={ar.filtro}
        hayGuardado={ar.hayGuardado}
        loadingGrilla={ar.loadingGrilla}
        loadingGen={ar.loadingGen}
        cambiarMarca={ar.cambiarMarca}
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
          ) : !ar.puedeGuardar ? (
            <span className="text-secondary">
              {ar.hayGuardado
                ? `Sin cambios respecto del guardado del ${fechaHora(ultimoGuardado.fechaRegistro)}.`
                : 'Marque al menos una tienda que tenga importe para guardar.'}
            </span>
          ) : (
            <>
              Al guardar {periodo}: <strong>{plural(resumen.aRegistrar, 'tienda', 'tiendas')}</strong> por{' '}
              <strong>S/ {soles(resumen.importeARegistrar)}</strong>, a cargo de la administración
              {resumen.aRegistrarSinContrato > 0 && (
                <span className="text-secondary"> ({resumen.aRegistrarSinContrato} sin contrato)</span>
              )}
              {ar.redondear && <span className="text-secondary"> · en soles enteros</span>}
              {resumen.desmarcadas > 0 && (
                <span className="text-secondary"> · {plural(resumen.desmarcadas, 'desmarcada', 'desmarcadas')}</span>
              )}
              {resumen.sinImporte > 0 && (
                <span className="text-warning-emphasis"> · {resumen.sinImporte} con importe cero</span>
              )}
              {ar.hayGuardado && <span className="text-secondary"> · reemplaza el guardado anterior</span>}
            </>
          )}
        </div>
        <button type="button" className="btn btn-primary btn-sm px-3" style={{ height: 36 }}
                disabled={!ar.puedeGuardar || ar.loadingGen || ar.loadingGrilla || soloConsulta}
                onClick={() => setVerGuardar(true)} title={soloConsulta ? MOTIVO_SOLO_CONSULTA : motivoNoGuardar}>
          <i className="bi bi-shield-lock me-1" />Guardar arbitrios de {periodo}
        </button>
      </div>

      <p className="mt-2 mb-0 text-muted" style={{ fontSize: '0.78rem' }}>
        <i className="bi bi-info-circle me-1" />
        El arbitrio es lo que la administración paga a la municipalidad por cada tienda; no se le cobra al inquilino.
        Se calcula para todas las tiendas, tengan o no contrato: metraje × factor («Redondear» lo deja en soles
        enteros). El metraje solo se cambia en
        Mantenimiento → Tiendas (pulse los m² de una tienda). Cada guardado reemplaza al anterior del mismo mes,
        que queda en el historial.
      </p>

      {verGuardar && (
        <ModalGuardarArbitrios
          mes={ar.mes}
          anno={ar.anno}
          factor={ar.factor}
          resumen={resumen}
          ultimoGuardado={ultimoGuardado}
          redondear={ar.redondear}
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
          {resumen.cambiosSinGuardar > 0
            ? <>En {periodo} hay {plural(resumen.cambiosSinGuardar, 'tienda', 'tiendas')} con marcas o importes que todavía no se guardaron.</>
            : <>En {periodo} el cambio de «Redondear» todavía no se guardó.</>}
          {' '}Si pasa a{' '}
          {periodoPedido ? nombrePeriodo(periodoPedido.mes, periodoPedido.anno) : 'otro período'}, esos cambios se pierden.
        </p>
      </ModalConfirmar>

      {verFactor && (
        <ModalFactorArbitrio
          factor={ar.factor}
          rows={ar.rows}
          redondear={ar.redondear}
          onClose={() => setVerFactor(false)}
          onGuardar={ar.guardarFactor}
        />
      )}

      {verHistorial && <ModalHistorialArbitrios onClose={() => setVerHistorial(false)} />}
    </div>
  );
}
