import { useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Breadcrumb from '../../../../components/Breadcrumb';
import ModalAyuda from '../../../../components/ModalAyuda';
import { AYUDA } from '../../../../data/ayudaContent';
import ModalAgregarTienda from './components/ModalAgregarTienda';
import ModalModificarTienda from './components/ModalModificarTienda';
import ModalRenovarContrato from '../../../../components/contratos/ModalRenovarContrato';
import ModalHistorialCliente from '../../../../components/contratos/ModalHistorialCliente';
import ModalImpresionGenerico from '../../../../components/shared/ModalImpresionGenerico';
import ModalCtaCte from './components/ModalCtaCte';
import ModalGestionarSituacion from './components/ModalGestionarSituacion';
import ModalAlerta from '../../../../components/ModalAlerta';
import ModalAnularContrato from '../../../../components/contratos/ModalAnularContrato';
import { mantenimientoService } from '../../../../api/services';
import Spinner from '../../../../components/Spinner';
import { AuthContext } from '../../../../context/AuthContext';
import { esAdministrador, esSoloConsulta } from '../../../../utils/roleUtils';

import { usePadron } from './hooks/usePadron';
import VerPadronActions from './components/VerPadronActions';
import VerPadronFilters from './components/VerPadronFilters';
import VerPadronTable from './components/VerPadronTable';
import VerPadronPaginacion from './components/VerPadronPaginacion';

import '../../../../styles/pages/VerPadron.css';

function VerPadron() {
  const {
    filteredRows,
    isLoading,
    loadError,
    totalCount,
    totalPages,
    pisoTabs,
    page,
    setPage,
    filtros,
    reload,
    cargarTodoFiltrado,
  } = usePadron();

  const location = useLocation();

  const [selectedRow, setSelectedRow] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showModificarModal, setShowModificarModal] = useState(false);
  const [renovando, setRenovando] = useState(null);
  const [historialPadronId, setHistorialPadronId] = useState(null);
  const [showImprimirModal, setShowImprimirModal] = useState(false);
  // P-11 (P10): lo que se imprime es todo lo filtrado (no solo la página visible).
  const [filasImpresion, setFilasImpresion] = useState([]);
  const [armandoImpresion, setArmandoImpresion] = useState(false);
  const abrirImpresion = async (mostrar) => {
    if (!mostrar) { setShowImprimirModal(false); return; }
    setArmandoImpresion(true);
    try {
      setFilasImpresion(await cargarTodoFiltrado());
    } catch {
      setFilasImpresion(filteredRows);
    } finally {
      setArmandoImpresion(false);
      setShowImprimirModal(true);
    }
  };
  const [showCtaCteModal, setShowCtaCteModal] = useState(false);
  const [alertaConfig, setAlertaConfig] = useState({ show: false, mensaje: '' });

  useEffect(() => {
    if (location.state?.successMessage) {
      setAlertaConfig({ show: true, mensaje: location.state.successMessage });
      window.history.replaceState({}, '', window.location.pathname + window.location.search);
    }
  }, []);
  const [confirmarEliminar, setConfirmarEliminar] = useState({ show: false, item: null });

  const [showGestionarModal, setShowGestionarModal] = useState(false);
  const [showAyuda, setShowAyuda] = useState(false);

  const authCtx = useContext(AuthContext);
  const soloConsulta = esSoloConsulta(authCtx?.user);
  // Anular un contrato lo hace la administración (la API también lo exige).
  const puedeAnular = esAdministrador(authCtx?.user);
  const usuario = authCtx?.user?.nombre || authCtx?.user?.username || '';
  const galeria = authCtx?.selectedGaleria?.nombreComercial
    || authCtx?.selectedGaleria?.razonSocial || 'Galeria Exportadores';

  const currentPage = page;

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Padron de Tiendas', path: '/mantenimiento/padron-tiendas' },
    { label: 'Ver Padron', path: '/mantenimiento/padron-tiendas/ver-padron' }
  ];

  const buildPadronPayload = (data) => {
    const parsedReg = data?.reg ? Number(data.reg) : null;
    const parsedOrden = data?.nOrden ? Number(data.nOrden) : null;
    const parsedMeses = data?.meses ? Number(data.meses) : null;
    const parsedMetraje = data?.metraje ? Number(data.metraje) : null;
    const parsedPisoId = data?.pisoId ? Number(data.pisoId) : null;
    const pisoTexto = data?.pisoTexto || data?.piso || null;

    return {
      puesto: data?.tienda?.trim() || '',
      nombre: data?.inquilino?.trim() || '',
      reg: Number.isNaN(parsedReg) ? null : parsedReg,
      pisoId: Number.isNaN(parsedPisoId) ? null : parsedPisoId,
      pisoTexto: pisoTexto,
      situacion: data?.situacion || null,
      ruc: data?.ruc || null,
      dni: data?.dni || null,
      representanteLegal: data?.representante || null,
      telefono: data?.telefono || null,
      cancelaAlquiler: data?.alquileres || null,
      cancelaMantenimiento: data?.mantenimiento || null,
      upe: data?.upe || null,
      activo: data?.activo === 'N' ? 'N' : '',
      orden: Number.isNaN(parsedOrden) ? null : parsedOrden,
      fechaInicio: data?.fechaInicio || null,
      fechaFin: data?.fechaFinal || data?.fechaFin || null,
      numeroMeses: Number.isNaN(parsedMeses) ? null : parsedMeses,
      metraje: Number.isNaN(parsedMetraje) ? null : parsedMetraje,
      pagoMensual: data?.pagoMensual ? Number(data.pagoMensual) : null,
      moneda: data?.moneda || null,
      celular: data?.celular || null,
      fax: data?.fax || null,
      direccion: data?.direccion || null,
      numeroPartida: data?.partidaElectronica || null,
      numeroCarnet: data?.carnetExtra || null,
      observaciones: data?.referencia || null,
      libre: data?.tiendaLibre || null,
      tiendaId: data?.tiendaId ? Number(data.tiendaId) : null,
      inquilinoId: data?.inquilinoId ? Number(data.inquilinoId) : null,
    };
  };

  // Ampliar o renovar: sumar meses al mismo contrato con una adenda, o el contrato nuevo a continuación
  // (FoxPro RENOVAR, con su Reg y sus cuotas). Antes se abría la generación de deuda sobre la fila seleccionada.
  const handleRenovar = () => {
    if (!selectedRow?.id) {
      setAlertaConfig({ show: true, mensaje: 'Seleccione una tienda antes de ampliar o renovar su contrato.' });
      return;
    }
    setRenovando({
      id: selectedRow.id,
      tienda: selectedRow.tienda,
      reg: selectedRow.reg,
      nombre: selectedRow.inquilino,
      situacion: selectedRow.situacion,
      fechaInicio: selectedRow.fechaInicio,
      fechaFin: selectedRow.fechaFinal,
      meses: selectedRow.meses,
      pagoMensual: selectedRow.pagoMensual,
      moneda: selectedRow.moneda,
    });
  };

  const handleHistorial = () => {
    if (!selectedRow?.id) {
      setAlertaConfig({ show: true, mensaje: 'Seleccione una tienda para ver el historial del cliente.' });
      return;
    }
    setHistorialPadronId(selectedRow.id);
  };

  const handleModificarFila = (item) => {
    setSelectedRow(item);
    setShowModificarModal(true);
  };

  const handleGuardarModificacion = async (updatedItem) => {
    if (!selectedRow?.id) {
      setAlertaConfig({ show: true, mensaje: 'Seleccione una tienda antes de modificar.' });
      return;
    }

    try {
      await mantenimientoService.updatePadron(selectedRow.id, buildPadronPayload(updatedItem));
      await reload();
      setShowModificarModal(false);
      setSelectedRow(null);
      setAlertaConfig({ show: true, mensaje: 'Tienda modificada correctamente.' });
    } catch (error) {
      const apiMessage = error?.response?.data?.message;
      setAlertaConfig({ show: true, mensaje: apiMessage || 'No se pudo modificar la tienda.' });
    }
  };

  const handleEliminarFila = (item) => {
    if (!item?.id) return;
    setConfirmarEliminar({ show: true, item });
  };

  // La anulación la hace ModalAnularContrato (muestra qué pasará y pide el motivo); aquí solo se refresca la lista.
  const handleAnulado = async (respuesta) => {
    const item = confirmarEliminar.item;
    setConfirmarEliminar({ show: false, item: null });
    await reload();
    if (item?.id && selectedRow?.id === item.id) {
      setSelectedRow(null);
      setShowModificarModal(false);
    }
    setAlertaConfig({ show: true, mensaje: respuesta?.message || 'Contrato anulado.' });
  };

  const handleAgregarTienda = async (formData) => {
    try {
      const created = await mantenimientoService.createPadron(buildPadronPayload(formData));
      await reload();
      setShowModal(false);
      const createdId = created?.id;
      // Contrato siguiente de una tienda ocupada: la API dice si quedó A FUTURO o si reemplazó al vigente.
      const msg = created?.situacion === 'FUTURO' || created?.anteriorCerrado
        ? created.message
        : createdId
          ? `Tienda guardada correctamente (ID: ${createdId}). Si no la ve, revise los filtros.`
          : 'Tienda guardada correctamente. Si no la ve, revise los filtros.';
      setAlertaConfig({ show: true, mensaje: msg });
    } catch (error) {
      const apiMessage = error?.response?.data?.message;
      setAlertaConfig({ show: true, mensaje: apiMessage || 'No se pudo agregar la tienda.' });
    }
  };

  const handleCtaCteClick = () => {
    if (selectedRow) {
      setShowCtaCteModal(true);
    } else {
      setAlertaConfig({ show: true, mensaje: 'Por favor, selecciona una fila primero.' });
    }
  };




  const printHeaderLines = useMemo(() => {
    const lines = [];
    lines.push(`Registros impresos: ${filasImpresion.length} de ${totalCount}`);
    lines.push(`Busqueda: ${filtros.busqueda?.trim() ? filtros.busqueda : 'TODOS'}`);
    lines.push(`Piso: ${filtros.selectedPiso?.trim() ? filtros.selectedPiso : 'TODOS'}`);
    lines.push(`Orden: ${filtros.orderMode || 'TIENDA'}`);
    lines.push(`Solo actuales: ${filtros.soloMostrarActuales ? 'SI' : 'NO'}`);
    lines.push(`Incluir inactivas: ${filtros.tiendasInactivas ? 'SI' : 'NO'}`);
    return lines;
  }, [totalCount, filasImpresion.length, filtros.busqueda, filtros.selectedPiso, filtros.orderMode,
    filtros.soloMostrarActuales, filtros.tiendasInactivas]);

  return (
    <div className="container-fluid ver-padron-page">
      <Breadcrumb items={breadcrumbItems} />

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <VerPadronActions
            setShowModal={setShowModal}
            handleRenovar={handleRenovar}
            handleHistorial={handleHistorial}
            setShowImprimirModal={abrirImpresion}
            armandoImpresion={armandoImpresion}
            handleCtaCteClick={handleCtaCteClick}
            handleCobranza2Click={() => {
              if (!selectedRow) {
                setAlertaConfig({ show: true, mensaje: 'Seleccione una fila primero para ir a Cobranza.' });
                return false;
              }
              return selectedRow;
            }}
            selectedRow={selectedRow}
            onGestionar={() => setShowGestionarModal(true)}
            onAyuda={() => setShowAyuda(true)}
            soloConsulta={soloConsulta}
          />
          <VerPadronFilters filtros={filtros} pisoTabs={pisoTabs} totalFiltered={totalCount} />
          {!selectedRow && (
            <small className="text-muted d-block mt-1">
              <i className="bi bi-arrow-up-circle me-1"></i>Selecciona una fila de la tabla para habilitar acciones.
            </small>
          )}
          {selectedRow && (
            <small className="text-success d-block mt-1">
              <i className="bi bi-check-circle me-1"></i>Fila seleccionada: <strong>{selectedRow.tienda}</strong> — {selectedRow.inquilino}
            </small>
          )}
        </div>
      </div>

      <div className="bg-transparent border-0 position-relative" style={{ minHeight: '200px' }}>
        <div className="p-0">
          <VerPadronTable
            filteredRows={filteredRows}
            isLoading={isLoading}
            loadError={loadError}
            selectedRow={selectedRow}
            setSelectedRow={setSelectedRow}
            handleModificarFila={handleModificarFila}
            handleEliminarFila={handleEliminarFila}
            soloConsulta={soloConsulta}
            puedeAnular={puedeAnular}
          />

          <VerPadronPaginacion 
            page={currentPage}
            setPage={setPage}
            totalPages={totalPages}
          />
        </div>
        {isLoading && <Spinner local={true} />}
      </div>

      <ModalRenovarContrato
        show={renovando != null}
        contrato={renovando}
        onClose={() => setRenovando(null)}
        onRenovado={() => {
          setSelectedRow(null);
          reload();
        }}
      />

      <ModalHistorialCliente
        show={historialPadronId != null}
        padronId={historialPadronId}
        onClose={() => setHistorialPadronId(null)}
      />

      <ModalAgregarTienda show={showModal} onClose={() => setShowModal(false)} onSave={handleAgregarTienda} />

      <ModalModificarTienda
        show={showModificarModal}
        tiendaData={selectedRow}
        onClose={() => {
          setShowModificarModal(false);
          setSelectedRow(null);
        }}
        onSave={handleGuardarModificacion}
      />

      <ModalImpresionGenerico
        show={showImprimirModal}
        onClose={() => setShowImprimirModal(false)}
        modalTitle="Vista Previa - Ver Padrón"
        docTitle="PADRON DE TIENDAS"
        landscape
        userName={usuario}
        galeriaName={galeria}
        extraHeaderLines={printHeaderLines}
      >
        <thead className="bg-light text-center align-middle" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
          <tr>
            <th>Reg.</th>
            <th>Tienda</th>
            <th>Piso</th>
            <th>Inquilino</th>
            <th>Situacion</th>
            <th>Ruc</th>
            <th>Dni</th>
            <th>Representante Legal</th>
            <th>Telefono</th>
            <th>Celular</th>
            <th>Fax</th>
            <th>Metraje</th>
            <th>Alquileres</th>
            <th>Mantenimiento</th>
            <th>U.P.E</th>
          </tr>
        </thead>
        <tbody>
          {filasImpresion.length === 0 ? (
            <tr>
              <td colSpan="15" className="text-center text-secondary py-3">No hay registros disponibles.</td>
            </tr>
          ) : (
            filasImpresion.map((row, index) => (
              <tr key={row.id ?? `${row.reg ?? 'reg'}-${row.tienda ?? 'tienda'}-${index}`}>
                <td className="text-center">{row.reg}</td>
                <td className="text-center">{row.tienda}</td>
                <td className="text-center">{row.piso}</td>
                <td>{row.inquilino}</td>
                <td className="text-center">{row.situacion}</td>
                <td className="text-center">{row.ruc}</td>
                <td className="text-center">{row.dni}</td>
                <td>{row.representante}</td>
                <td className="text-center">{row.telefono}</td>
                <td className="text-center">{row.celular}</td>
                <td className="text-center">{row.fax}</td>
                <td className="text-center">{row.metraje}</td>
                <td className="text-center">{row.alquileres}</td>
                <td className="text-center">{row.mantenimiento}</td>
                <td className="text-center">{row.upe}</td>
              </tr>
            ))
          )}
        </tbody>
      </ModalImpresionGenerico>

      <ModalCtaCte show={showCtaCteModal} onClose={() => setShowCtaCteModal(false)} tiendaData={selectedRow} />

      <ModalGestionarSituacion
        show={showGestionarModal}
        onClose={(changed) => {
          setShowGestionarModal(false);
          if (changed) reload();
        }}
      />

      <ModalAlerta
        show={alertaConfig.show}
        mensaje={alertaConfig.mensaje}
        onClose={() => setAlertaConfig({ ...alertaConfig, show: false })}
      />

      <ModalAnularContrato
        show={confirmarEliminar.show}
        contrato={confirmarEliminar.item}
        onClose={() => setConfirmarEliminar({ show: false, item: null })}
        onAnulado={handleAnulado}
      />

      <ModalAyuda
        show={showAyuda}
        onClose={() => setShowAyuda(false)}
        content={AYUDA['ver-padron']}
      />
    </div>
  );
}

export default VerPadron;
