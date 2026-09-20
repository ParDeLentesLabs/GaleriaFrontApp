import React from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import Spinner from '../../../components/Spinner';
import ModalMemorandum from '../../../components/memorandum/ModalMemorandum';
import ModalHistorialCliente from '../../../components/contratos/ModalHistorialCliente';
import { formatNumber } from '../../../utils/formatters';
import '../../../styles/pages/PadronTiendas.css';

import PadronTiendasToolbar from './components/PadronTiendasToolbar';
import PadronTiendasFiltros from './components/PadronTiendasFiltros';
import PadronTiendasTabla from './components/PadronTiendasTabla';
import PadronTiendasPaginacion from './components/PadronTiendasPaginacion';
import ModalImpresionPadron from './components/ModalImpresionPadron';
import { usePadronTiendas } from './hooks/usePadronTiendas';

const fmt = (v) => formatNumber(v, 2);

function Indicador({ etiqueta, valor, detalle, color }) {
  return (
    <div className="col-6 col-md-3">
      <div className={`card border-${color} shadow-sm h-100`}>
        <div className="card-body py-2 px-3">
          <div className="text-muted small">{etiqueta}</div>
          <div className={`fw-bold fs-5 text-${color}`}>{valor}</div>
          {detalle && <div className="text-muted" style={{ fontSize: '0.72rem' }}>{detalle}</div>}
        </div>
      </div>
    </div>
  );
}

/**
 * Situación Actual (FoxPro «Padrón de Tiendas»): la deuda de alquiler de cada contrato calculada
 * hoy desde sus cuotas y pagos (los contratos antiguos sin cuotas, con meses × mensual como
 * FoxPro). R3 son los meses vencidos sin pagar: el alquiler se paga por adelantado, así que el
 * mes que ya empezó cuenta.
 */
function PadronTiendasPage() {
  const h = usePadronTiendas();

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Situación Actual', path: '/mantenimiento/padron-tiendas' },
  ];

  return (
    <div className="container-fluid padron-tiendas-page">
      <div className="d-flex align-items-center gap-2 flex-wrap">
        <Breadcrumb items={breadcrumbItems} />
      </div>

      <div className="d-flex align-items-baseline gap-2 mb-2 flex-wrap">
        <h5 className="fw-semibold mb-0"><i className="bi bi-graph-up-arrow me-2 text-primary" />Situación Actual</h5>
        <small className="text-muted">
          Deuda de alquiler de cada contrato, calculada
          {h.calculadoEn ? ` a las ${h.calculadoEn.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}` : ' al abrir'}
          {' '}desde sus cuotas y pagos.
        </small>
      </div>

      <div className="row g-2 mb-3">
        <Indicador etiqueta="Contratos con saldo" valor={h.totals.contratosConSaldo}
                   detalle={`de ${h.rowsFiltradas.length} mostrados`} color="primary" />
        <Indicador etiqueta="Con deuda vencida (R3 > 0)" valor={h.totals.morosos}
                   detalle="candidatos a memorándum" color="danger" />
        <Indicador etiqueta="Vencido en soles" valor={`S/ ${fmt(h.totals.saldosR3Soles)}`}
                   detalle={`Saldo total S/ ${fmt(h.totals.saldosSoles)}`} color="danger" />
        <Indicador etiqueta="Vencido en dólares" valor={`US$ ${fmt(h.totals.saldosR3Dolares)}`}
                   detalle={`Saldo total US$ ${fmt(h.totals.saldosDolares)}`} color="danger" />
      </div>

      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <PadronTiendasToolbar
            onVerTodos={h.handleVerTodos}
            onImprimir={() => h.setShowImprimirModal(true)}
            onMemoClick={() => h.setShowMemoModal(true)}
            onExportExcel={h.handleExportExcel}
            onActualizar={h.cargarDatos}
          />
          <PadronTiendasFiltros
            busqueda={h.busqueda} setBusqueda={h.setBusqueda}
            filtro={h.filtro} setFiltro={h.setFiltro} tiendaOptions={h.tiendaOptions}
            vista={h.vista} setVista={h.setVista}
            agrupacion={h.agrupacion} setAgrupacion={h.setAgrupacion}
            orden={h.orden} setOrden={h.setOrden}
          />
          <small className="text-muted d-block mt-2">
            <i className="bi bi-info-circle me-1" />
            R1 meses pagados · R2 meses que faltan · R3 meses vencidos sin pagar. Haga clic en un contrato para ver el historial del cliente.
          </small>
        </div>
      </div>

      <div className="bg-transparent border-0 position-relative" style={{ minHeight: '200px' }}>
        <PadronTiendasTabla
          isLoading={h.isLoading}
          loadError={h.loadError}
          paginatedRows={h.paginatedRows}
          totals={h.totals}
          onVerHistorial={(item) => h.setHistorialPadronId(item.padronId)}
        />
        <PadronTiendasPaginacion page={h.page} setPage={h.setPage} totalPages={h.totalPages} />
        {h.isLoading && <Spinner local={true} />}
      </div>

      <ModalImpresionPadron
        show={h.showImprimirModal}
        onClose={() => h.setShowImprimirModal(false)}
        rowsFiltradas={h.rowsFiltradas}
        totals={h.totals}
        descripcionFiltro={h.descripcionFiltro}
      />
      <ModalMemorandum
        show={h.showMemoModal}
        tipo="ALQUILER"
        onClose={() => h.setShowMemoModal(false)}
      />
      <ModalHistorialCliente
        show={h.historialPadronId != null}
        padronId={h.historialPadronId}
        onClose={() => h.setHistorialPadronId(null)}
      />
    </div>
  );
}

export default PadronTiendasPage;
