import React, { useState } from 'react';
import { ButtonSpinner } from '../../../../../components/Spinner';
import ModalCobranzasSobre from '../../../../Comprobantes/Cobranzas/components/Modals/ModalCobranzasSobre';
import ModalCobranzasRatios from '../../../../Comprobantes/Cobranzas/components/Modals/ModalCobranzasRatios';
import ModalCobranzasSaldos from '../../../../Comprobantes/Cobranzas/components/Modals/ModalCobranzasSaldos';
import ModalCobranzasConsolidado from '../../../../Comprobantes/Cobranzas/components/Modals/ModalCobranzasConsolidado';
import ModalCobranzasDetalle from '../../../../Comprobantes/Cobranzas/components/Modals/ModalCobranzasDetalle';

/**
 * P-12 (10/12/2026): lo que solo estaba en la pantalla de Cobranzas anterior (que ya no se abre: la ruta lleva a esta) y
 * FoxPro tenía en Cobranzas: R1, R2 y R3 «para estar al día» del contrato elegido, el SOBRE (R-11), el GRÁFICO de pagos
 * (R-12), los RATIOS de todos (R-53), Saldos con R3 y el CONSOLIDADO (R-54). Usa los mismos datos y modales de antes.
 */
function Reporte({ titulo, chkId, chk, onChk, cargando, onMostrar, onExcel, extra }) {
  return (
    <div className="col-12 col-md-6 col-xl-3">
      <div className="border rounded p-2 h-100">
        <div className="fw-semibold small mb-1">{titulo}</div>
        <div className="form-check form-check-sm mb-2">
          <input className="form-check-input" type="checkbox" id={chkId} checked={chk} onChange={(e) => onChk(e.target.checked)} />
          <label className="form-check-label small" htmlFor={chkId}>Incluir cancelados</label>
        </div>
        <div className="d-flex gap-1 flex-wrap">
          <button className="btn btn-outline-primary btn-sm" onClick={onMostrar} disabled={cargando}>
            {cargando ? <ButtonSpinner /> : <i className="bi bi-eye me-1" />}Ver
          </button>
          <button className="btn btn-outline-success btn-sm" onClick={onExcel} disabled={cargando}>
            <i className="bi bi-file-earmark-excel me-1" />Excel
          </button>
          {extra}
        </div>
      </div>
    </div>
  );
}

export default function ReportesCobranza({ hooks }) {
  const [abierto, setAbierto] = useState(false);
  const conTienda = Boolean(String(hooks.tienda || '').trim());

  return (
    <div className="card shadow-sm mt-3">
      <button type="button" className="card-header py-2 d-flex justify-content-between align-items-center border-0 bg-light text-start"
        onClick={() => setAbierto(!abierto)} aria-expanded={abierto}>
        <span className="fw-semibold small"><i className="bi bi-graph-up me-2" />Sobre, gráfico, ratios y consolidado</span>
        <i className={`bi ${abierto ? 'bi-chevron-up' : 'bi-chevron-down'}`} />
      </button>
      {abierto && (
        <div className="card-body">
          <div className="row g-3 mb-2">
            <div className="col-12 col-lg-5">
              <div className="border rounded p-2 h-100">
                <div className="fw-semibold small mb-2">Contrato elegido {conTienda ? `— tienda ${hooks.tienda}${hooks.reg ? ` · Reg. ${hooks.reg}` : ''}` : ''}</div>
                {conTienda ? (
                  <div className="d-flex gap-3 small mb-2">
                    <span title="Lo que pagó (meses)">R1 <strong>{hooks.r1 || '—'}</strong></span>
                    <span title="Falta por pagar (meses)">R2 <strong>{hooks.r2 || '—'}</strong></span>
                    <span className="text-danger" title="Para estar al día en el período actual (meses)">R3 para estar al día <strong>{hooks.r3 || '—'}</strong></span>
                  </div>
                ) : <div className="text-muted small mb-2">Elija una tienda para ver sus ratios, su sobre y su gráfico.</div>}
                <div className="d-flex gap-2 flex-wrap">
                  <button className="btn btn-danger btn-sm" disabled={!conTienda} onClick={() => hooks.setSobreModal(true)}>
                    <i className="bi bi-envelope-paper me-1" />Sobre
                  </button>
                  <button className="btn btn-outline-secondary btn-sm" disabled={!conTienda} onClick={() => hooks.setDetalleModal('grafico')}>
                    <i className="bi bi-bar-chart me-1" />Gráfico de pagos
                  </button>
                  <div className="form-check form-check-sm align-self-center">
                    <input className="form-check-input" type="checkbox" id="c2-sobre-anulados" checked={hooks.chkAnulados}
                      onChange={(e) => hooks.setChkAnulados(e.target.checked)} />
                    <label className="form-check-label small" htmlFor="c2-sobre-anulados">Sobre con anulados</label>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-12 col-lg-7">
              <div className="row g-2">
                <Reporte titulo="Ratios (con saldo)" chkId="c2-ratios" chk={hooks.chkRatiosCancelados} onChk={hooks.setChkRatiosCancelados}
                  cargando={hooks.cargandoRatios} onMostrar={hooks.handleMostrarRatios} onExcel={hooks.handleExportarRatiosExcel}
                  extra={(
                    <button className="btn btn-outline-secondary btn-sm" onClick={hooks.handleMostrarTodos} disabled={hooks.cargandoRatios}
                      title="Ratios de todos los contratos">Todos</button>
                  )} />
                <Reporte titulo="Saldos con R3" chkId="c2-saldos" chk={hooks.chkSaldosCancelados} onChk={hooks.setChkSaldosCancelados}
                  cargando={hooks.cargandoSaldos} onMostrar={hooks.handleMostrarSaldos} onExcel={hooks.handleExportarSaldosExcel} />
                <Reporte titulo="Consolidado" chkId="c2-consolidado" chk={hooks.chkResumenCancelados} onChk={hooks.setChkResumenCancelados}
                  cargando={hooks.cargandoConsolidado} onMostrar={hooks.handleMostrarConsolidado} onExcel={hooks.handleExportarConsolidadoExcel} />
              </div>
            </div>
          </div>
        </div>
      )}

      <ModalCobranzasSobre
        sobreModal={hooks.sobreModal} setSobreModal={hooks.setSobreModal} tienda={hooks.tienda} inquilino={hooks.inquilino}
        reg={hooks.reg} piso={hooks.piso} sobreData={hooks.sobreData} cargandoSobre={hooks.cargandoSobre}
      />
      <ModalCobranzasRatios open={hooks.ratiosModal} onClose={() => hooks.setRatiosModal(false)} data={hooks.ratiosData} cargando={hooks.cargandoRatios} />
      <ModalCobranzasRatios open={hooks.todosModal} onClose={() => hooks.setTodosModal(false)} data={hooks.todosData} cargando={hooks.cargandoRatios} titulo="Reporte TODOS" />
      <ModalCobranzasSaldos open={hooks.saldosModal} onClose={() => hooks.setSaldosModal(false)} data={hooks.saldosData} cargando={hooks.cargandoSaldos} />
      <ModalCobranzasConsolidado open={hooks.consolidadoModal} onClose={() => hooks.setConsolidadoModal(false)} data={hooks.consolidadoData} cargando={hooks.cargandoConsolidado} />
      {hooks.detalleModal === 'grafico' && (
        <ModalCobranzasDetalle
          detalleModal={hooks.detalleModal} setDetalleModal={hooks.setDetalleModal} tienda={hooks.tienda} inquilino={hooks.inquilino}
          reg={hooks.reg} rows={hooks.rows} movimientos={hooks.movimientos} cargandoMovimientos={hooks.cargandoMovimientos}
          nMeses={hooks.nMeses} pagoMensual={hooks.pagoMensual} fInicio={hooks.fInicio} fFinal={hooks.fFinal}
        />
      )}
    </div>
  );
}
