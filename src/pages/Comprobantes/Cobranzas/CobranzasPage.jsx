import React from 'react';
import ModalConfirmar from '../../../components/ModalConfirmar';
import { useCobranzas } from './hooks/useCobranzas';
import QuickReportLink from '../../../components/QuickReportLink';
import CobranzasSearch from './components/CobranzasSearch';
import CobranzasPagos from './components/CobranzasPagos';
import CobranzasRatios from './components/CobranzasRatios';
import ModalCobranzasDetalle from './components/Modals/ModalCobranzasDetalle';
import ModalCobranzasDeudas from './components/Modals/ModalCobranzasDeudas';
import ModalCobranzasSobre from './components/Modals/ModalCobranzasSobre';
import ModalCobranzasRatios from './components/Modals/ModalCobranzasRatios';
import ModalCobranzasSaldos from './components/Modals/ModalCobranzasSaldos';
import ModalCobranzasConsolidado from './components/Modals/ModalCobranzasConsolidado';
import ModalSeleccionTienda from './components/Modals/ModalSeleccionTienda';
import ModalSeleccionDNI from './components/Modals/ModalSeleccionDNI';
import ModalReciboCobranza from './components/Modals/ModalReciboCobranza';
import { useReimpresionRecibo } from '../../../components/recibos/useReimpresionRecibo';
import './Cobranzas.css';
import { ButtonSpinner } from '../../../components/Spinner';

function CobranzasPage({ onBack, tiendaData }) {
  const hooks = useCobranzas(tiendaData);
  const reimpresion = useReimpresionRecibo();

  return (
    <div className="cobranzas-module position-relative">

      <div className="row">
        <div className="col-12">
          <CobranzasSearch {...hooks} onVerDetalle={() => hooks.setDetalleModal('alquileres')} />
          <CobranzasPagos {...hooks} />
          <CobranzasRatios
            {...hooks}
            onReimprimir={() => reimpresion.reimprimir(hooks.reimprimir)}
            reimprimiendo={reimpresion.buscando}
            errorReimpresion={reimpresion.error}
          />
        </div>
      </div>

      <div className="cobranzas-footer-sticky d-flex gap-2 justify-content-between mt-2">
        <div className="d-flex gap-2">
          <button type="button" className="btn btn-outline-secondary px-4 fw-semibold border-2" onClick={hooks.handleNuevo}>
            <i className="bi bi-file-earmark me-2"></i>NUEVO
          </button>
          <QuickReportLink
            to="/reportes/detalle-ingresos"
            label="Ver cobros"
            icon="bi-cash-stack"
            variant="outline-info"
          />
        </div>
        <button
          type="button"
          className="btn btn-primary px-5 fw-bold shadow-sm"
          onClick={hooks.handleGrabarFooter}
          disabled={hooks.grabando}
        >
          {hooks.grabando
            ? <><ButtonSpinner />Grabando...</>
            : (() => {
                const tieneAlq  = (parseFloat(hooks.rows[0]?.pagos) || 0) > 0;
                const tieneMant = (parseFloat(hooks.rows[1]?.pagos) || 0) > 0;
                const label = tieneAlq && tieneMant ? 'GRABAR AMBOS'
                  : tieneAlq ? 'GRABAR ALQUILER'
                  : tieneMant ? 'GRABAR MANTENIMIENTO'
                  : 'GRABAR';
                return <><i className="bi bi-save me-2" />{label}</>;
              })()
          }
        </button>
        </div>
      </div>

      <ModalCobranzasRatios
        open={hooks.ratiosModal}
        onClose={() => hooks.setRatiosModal(false)}
        data={hooks.ratiosData}
        cargando={hooks.cargandoRatios}
      />
      <ModalCobranzasRatios
        open={hooks.todosModal}
        onClose={() => hooks.setTodosModal(false)}
        data={hooks.todosData}
        cargando={hooks.cargandoRatios}
        titulo="Reporte TODOS"
      />

      <ModalCobranzasSaldos
        open={hooks.saldosModal}
        onClose={() => hooks.setSaldosModal(false)}
        data={hooks.saldosData}
        cargando={hooks.cargandoSaldos}
      />
      <ModalCobranzasConsolidado
        open={hooks.consolidadoModal}
        onClose={() => hooks.setConsolidadoModal(false)}
        data={hooks.consolidadoData}
        cargando={hooks.cargandoConsolidado}
      />

      <ModalSeleccionTienda
        open={hooks.tiendaModalOpen}
        onClose={() => hooks.setTiendaModalOpen(false)}
        onSelect={hooks.handleSelectTiendaFromModal}
      />

      <ModalSeleccionDNI
        open={hooks.dniModalOpen}
        onClose={() => hooks.setDniModalOpen(false)}
        onSelect={hooks.handleSelectDniFromModal}
        tienda={hooks.tienda}
      />

      <ModalCobranzasDetalle 
        detalleModal={hooks.detalleModal}
        setDetalleModal={hooks.setDetalleModal}
        tienda={hooks.tienda}
        inquilino={hooks.inquilino}
        reg={hooks.reg}
        rows={hooks.rows}
        movimientos={hooks.movimientos}
        cargandoMovimientos={hooks.cargandoMovimientos}
        nMeses={hooks.nMeses}
        pagoMensual={hooks.pagoMensual}
        fInicio={hooks.fInicio}
        fFinal={hooks.fFinal}
      />
      
      <ModalCobranzasDeudas 
        deudasModal={hooks.deudasModal}
        setDeudasModal={hooks.setDeudasModal}
        tienda={hooks.tienda}
        inquilino={hooks.inquilino}
        dni={hooks.dni}
        rows={hooks.rows}
        movimientos={hooks.movimientos}
        cargandoMovimientos={hooks.cargandoMovimientos}
      />

      <ModalCobranzasSobre
        sobreModal={hooks.sobreModal}
        setSobreModal={hooks.setSobreModal}
        tienda={hooks.tienda}
        inquilino={hooks.inquilino}
        reg={hooks.reg}
        piso={hooks.piso}
        sobreData={hooks.sobreData}
        cargandoSobre={hooks.cargandoSobre}
      />

      {/* Toast notification */}
      {hooks.toast.show && (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1100 }}>
          <div
            className={`toast show align-items-center text-white border-0 rounded-3 shadow-lg ${
              hooks.toast.type === 'success' ? 'bg-success' : 'bg-danger'
            }`}
            style={{ minWidth: '320px' }}
          >
            <div className="d-flex">
              <div className="toast-body fw-semibold d-flex align-items-center gap-2">
                <i className={`bi fs-5 ${
                  hooks.toast.type === 'success' ? 'bi-check-circle-fill' : 'bi-x-circle-fill'
                }`} />
                <span>
                  {hooks.toast.message}
                  {hooks.toast.recibo && (
                    <span className="ms-2 badge bg-white text-success fw-bold">Recibo: {hooks.toast.recibo}</span>
                  )}
                </span>
              </div>
              <button type="button" className="btn-close btn-close-white me-2 m-auto" onClick={hooks.hideToast} />
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmación */}
      <ModalConfirmar
        show={hooks.confirmarModal.show}
        disabled={hooks.grabando}
        titulo={<><i className="bi bi-shield-check me-2" />
          {hooks.confirmarModal.tipo === 'alquiler' && (parseFloat(hooks.rows[1]?.pagos) || 0) > 0
            ? 'Confirmar — Alquileres + Mantenimiento'
            : 'Confirmar Pago'}
        </>}
        onConfirm={async () => {
          const tipo = hooks.confirmarModal.tipo;
          const montoMant = parseFloat(hooks.rows[1]?.pagos) || 0;
          hooks.setConfirmarModal({ show: false, tipo: null });
          if (tipo === 'alquiler') {
            await hooks.handleGrabarAlquileres();
            if (montoMant > 0) await hooks.handleGrabarMantenimiento();
          } else {
            await hooks.handleGrabarMantenimiento();
          }
        }}
        onCancel={() => hooks.setConfirmarModal({ show: false, tipo: null })}
        confirmLabel={<><i className="bi bi-check-circle-fill me-2" />Confirmar</>}
        headerClass="bg-primary text-white"
        maxWidth="500px"
      >
        <p className="mb-3 text-secondary small">¿Confirma el registro del siguiente pago?</p>
        <div className="bg-light rounded-3 p-3 border">
          <div className="row g-2 small mb-2">
            <div className="col-6"><span className="text-muted">Tienda:</span> <strong>{hooks.tienda}</strong></div>
            <div className="col-6"><span className="text-muted">Reg:</span> <strong>{hooks.reg}</strong></div>
            <div className="col-12"><span className="text-muted">Inquilino:</span> <strong>{hooks.inquilino}</strong></div>
          </div>
          <hr className="my-2" />
          {hooks.confirmarModal.tipo === 'alquiler' && (parseFloat(hooks.rows[1]?.pagos) || 0) > 0 ? (
            <div className="d-flex flex-column gap-2">
              <div className="d-flex justify-content-between align-items-center">
                <span className="badge bg-primary px-3 py-2">ALQUILERES</span>
                <strong className="text-success fs-5">
                  {parseFloat(hooks.rows[0]?.pagos ?? 0).toFixed(2)} {hooks.rows[0]?.moneda ?? ''}
                </strong>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span className="badge bg-info text-dark px-3 py-2">MANTENIMIENTO</span>
                <strong className="text-success fs-5">
                  {parseFloat(hooks.rows[1]?.pagos ?? 0).toFixed(2)} SOLES
                </strong>
              </div>
            </div>
          ) : (
            <div className="d-flex justify-content-between align-items-center">
              <span className={`badge ${hooks.confirmarModal.tipo === 'alquiler' ? 'bg-primary' : 'bg-info text-dark'} px-3 py-2`}>
                {hooks.confirmarModal.tipo === 'alquiler' ? 'ALQUILERES' : 'MANTENIMIENTO'}
              </span>
              <strong className="text-success fs-5">
                {hooks.confirmarModal.tipo === 'alquiler'
                  ? `${parseFloat(hooks.rows[0]?.pagos ?? 0).toFixed(2)} ${hooks.rows[0]?.moneda ?? ''}`
                  : `${parseFloat(hooks.rows[1]?.pagos ?? 0).toFixed(2)} SOLES`
                }
              </strong>
            </div>
          )}
        </div>
      </ModalConfirmar>

      <ModalReciboCobranza
        show={hooks.reciboModal?.show}
        recibo={hooks.reciboModal?.data}
        onClose={() => hooks.setReciboModal({ show: false, data: null })}
      />
      {reimpresion.modales}
    </div>
  );
}

export default CobranzasPage;
