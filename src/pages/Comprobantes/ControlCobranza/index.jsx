import React from 'react';
import { useToast } from '../../../context/ToastContext';
import { useControlCobranza } from './hooks/useControlCobranza';
import ControlCobranzaForm from './components/ControlCobranzaForm';
import ControlCobranzaTable from './components/ControlCobranzaTable';
import { useReimpresionRecibo } from '../../../components/recibos/useReimpresionRecibo';

function ControlCobranzaUsuariosView({ onBack }) {
  const hooks = useControlCobranza();
  const { notify } = useToast();
  const reimpresion = useReimpresionRecibo();

  const reimprimir = async (recibo) => {
    const ok = await reimpresion.reimprimir(recibo);
    if (!ok) notify(`No se pudo abrir el recibo ${recibo}.`, 'danger');
  };

  const marcar = async (valor) => {
    try {
      const r = await hooks.marcar(valor);
      if (r?.message) notify(r.message, 'success');
    } catch (e) {
      notify(e?.response?.data?.message ?? 'No se pudo guardar el control.', 'danger', 7000);
    }
  };

  return (
    <div className="control-cobranza-module position-relative">
      <ControlCobranzaForm
        tienda={hooks.tienda}         setTienda={hooks.setTienda}
        piso={hooks.piso}             setPiso={hooks.setPiso}
        busqueda={hooks.busqueda}     setBusqueda={hooks.setBusqueda}
        grupo={hooks.grupo}           setGrupo={hooks.setGrupo}
        fechaDesde={hooks.fechaDesde} setFechaDesde={hooks.setFechaDesde}
        fechaHasta={hooks.fechaHasta} setFechaHasta={hooks.setFechaHasta}
        usuario={hooks.usuario}       setUsuario={hooks.setUsuario}
        control={hooks.control}       setControl={hooks.setControl}
        incluirAnulados={hooks.incluirAnulados} setIncluirAnulados={hooks.setIncluirAnulados}
        usuarios={hooks.usuarios}
        cargando={hooks.cargando}
        buscar={hooks.buscar}
        limpiar={hooks.limpiar}
      />

      <ControlCobranzaTable
        rows={hooks.rows}
        rowsPagina={hooks.rowsPagina}
        totalRows={hooks.rows.length}
        buscado={hooks.buscado}
        error={hooks.error}
        pagina={hooks.pagina}
        setPagina={hooks.setPagina}
        totalPaginas={hooks.totalPaginas}
        pageSize={hooks.pageSize}
        resumen={hooks.resumen}
        seleccion={hooks.seleccion}
        toggleFila={hooks.toggleFila}
        togglePagina={hooks.togglePagina}
        porMarcar={hooks.porMarcar}
        porDesmarcar={hooks.porDesmarcar}
        marcando={hooks.marcando || hooks.cargando}
        onMarcar={() => marcar(true)}
        onDesmarcar={() => marcar(false)}
        onReimprimir={reimprimir}
      />
      {reimpresion.modales}

      <div className="card-footer bg-transparent d-flex justify-content-end py-3 border-0 mt-2 px-0">
        <button
          type="button"
          className="btn btn-outline-dark px-4 fw-semibold border-2"
          onClick={onBack}
        >
          <i className="bi bi-arrow-left me-2" />Volver
        </button>
      </div>
    </div>
  );
}

export default ControlCobranzaUsuariosView;
