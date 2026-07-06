import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Breadcrumb from '../../../../components/Breadcrumb';
import ModalAyuda from '../../../../components/ModalAyuda';
import { AYUDA } from '../../../../data/ayudaContent';
import ModalAgregarTienda from './components/ModalAgregarTienda';
import ModalModificarTienda from './components/ModalModificarTienda';
import GeneracionDeudasModal from './components/GeneracionDeudasModal';
import ConfirmRenovationModal from './components/ConfirmRenovationModal';
import ModalImpresionGenerico from '../../../../components/shared/ModalImpresionGenerico';
import ModalCtaCte from './components/ModalCtaCte';
import ModalGestionarSituacion from './components/ModalGestionarSituacion';
import ModalAlerta from '../../../../components/ModalAlerta';
import ModalConfirmar from '../../../../components/ModalConfirmar';
import { mantenimientoService } from '../../../../api/services';
import Spinner from '../../../../components/Spinner';

import { usePadron } from './hooks/usePadron';
import VerPadronActions from './components/VerPadronActions';
import VerPadronFilters from './components/VerPadronFilters';
import VerPadronTable from './components/VerPadronTable';
import VerPadronPaginacion from './components/VerPadronPaginacion';

import '../../../../styles/pages/VerPadron.css';

const mapPadronItem = (item) => ({
  id: item.id,
  reg: item.reg,
  tienda: item.puesto,
  pisoId: item.pisoId ?? item.piso_id ?? null,
  piso: item.piso || '',
  pisoTexto: item.pisoTexto || item.piso || '',
  inquilino: item.nombre,
  situacion: item.situacion || '',
  ruc: item.ruc || '',
  dni: item.dni || '',
  representante: item.representanteLegal || '',
  telefono: item.telefono || '',
  celular: item.celular || '',
  fax: item.fax || '',
  direccion: item.direccion || '',
  partidaElectronica: item.numeroPartida || '',
  carnetExtra: item.numeroCarnet || '',
  referencia: item.observaciones || '',
  nOrden: item.orden ?? '',
  fechaInicio: item.fechaInicio || '',
  fechaFinal: item.fechaFin || '',
  meses: item.numeroMeses ?? '',
  metraje: item.metraje ?? '',
  pagoMensual: item.pagoMensual ?? 0,
  moneda: item.moneda || '',
  tiendaLibre: item.libre || '',
  alquileres: item.cancelaAlquiler || '',
  mantenimiento: item.cancelaMantenimiento || '',
  upe: item.upe || '',
  activo: item.activo,
  tiendaId: item.tiendaId ?? null,
  inquilinoId: item.inquilinoId ?? null,
});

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
  } = usePadron();

  const location = useLocation();

  const [selectedRow, setSelectedRow] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showModificarModal, setShowModificarModal] = useState(false);
  const [showGeneracionDeudas, setShowGeneracionDeudas] = useState(false);
  const [showConfirmRenovation, setShowConfirmRenovation] = useState(false);
  const [showImprimirModal, setShowImprimirModal] = useState(false);
  const [showCtaCteModal, setShowCtaCteModal] = useState(false);
  const [alertaConfig, setAlertaConfig] = useState({ show: false, mensaje: '' });

  useEffect(() => {
    if (location.state?.successMessage) {
      setAlertaConfig({ show: true, mensaje: location.state.successMessage });
      window.history.replaceState({}, '', window.location.pathname + window.location.search);
    }
  }, []);
  const [confirmarEliminar, setConfirmarEliminar] = useState({ show: false, item: null });
  const [verBaseData, setVerBaseData] = useState(null);
  const [printRows, setPrintRows] = useState([]);
  const [showGestionarModal, setShowGestionarModal] = useState(false);
  const [showAyuda, setShowAyuda] = useState(false);

  const currentPage = page;

  useEffect(() => {
    if (!showImprimirModal) {
      return;
    }

    let cancelled = false;

    const loadPrintRows = async () => {
      try {
        const data = await mantenimientoService.getPadron();
        if (!cancelled) {
          setPrintRows((data || []).map(mapPadronItem));
        }
      } catch {
        if (!cancelled) {
          setPrintRows(filteredRows);
        }
      }
    };

    loadPrintRows();

    return () => {
      cancelled = true;
    };
  }, [showImprimirModal, filteredRows]);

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

  const handleRenovar = () => {
    setShowConfirmRenovation(true);
  };

  const handleConfirmRenovation = async () => {
    if (!selectedRow?.id) {
      alert('Seleccione una tienda antes de renovar.');
      return;
    }

    setShowConfirmRenovation(false);
    try {
      await mantenimientoService.renovarPadron(selectedRow.id);
      await reload();
      setShowGeneracionDeudas(true);
    } catch {
      alert('No se pudo renovar el contrato.');
    }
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

  const handleEliminarConfirmado = async () => {
    const item = confirmarEliminar.item;
    setConfirmarEliminar({ show: false, item: null });
    if (!item?.id) return;
    try {
      await mantenimientoService.deletePadron(item.id);
      await reload();
      if (selectedRow?.id === item.id) {
        setSelectedRow(null);
        setShowModificarModal(false);
      }
    } catch {
      setAlertaConfig({ show: true, mensaje: 'No se pudo eliminar el registro.' });
    }
  };

  const handleAgregarTienda = async (formData) => {
    try {
      const created = await mantenimientoService.createPadron(buildPadronPayload(formData));
      await reload();
      setShowModal(false);
      const createdId = created?.id;
      const msg = createdId
        ? `Tienda guardada correctamente (ID: ${createdId}). Si no la ve, revise los filtros.`
        : 'Tienda guardada correctamente. Si no la ve, revise los filtros.';
      setAlertaConfig({ show: true, mensaje: msg });
    } catch (error) {
      const apiMessage = error?.response?.data?.message;
      setAlertaConfig({ show: true, mensaje: apiMessage || 'No se pudo agregar la tienda.' });
    }
  };

  const handleVerBase = () => {
    if (!selectedRow) {
      setAlertaConfig({ show: true, mensaje: 'Seleccione una tienda para ver la base.' });
      return;
    }
    setVerBaseData(selectedRow);
  };

  const handleCtaCteClick = () => {
    if (selectedRow) {
      setShowCtaCteModal(true);
    } else {
      setAlertaConfig({ show: true, mensaje: 'Por favor, selecciona una fila primero.' });
    }
  };

  const handleCobranzaClick = async () => {
    if (!selectedRow) {
      setAlertaConfig({ show: true, mensaje: 'Seleccione una fila primero para ir a Cobranza.' });
      return false;
    }

    if (!selectedRow.dni?.trim()) {
      setAlertaConfig({ show: true, mensaje: 'La tienda seleccionada no tiene DNI registrado. Actualice el registro antes de continuar.' });
      return false;
    }

    try {
      const pendiente = await mantenimientoService.getPadronPendiente(selectedRow.tienda, selectedRow.dni);
      if (!pendiente) {
        setAlertaConfig({ show: true, mensaje: 'No hay registros PENDIENTES activos para esta tienda/inquilino.' });
        return false;
      }

      return mapPadronItem(pendiente);
    } catch {
      setAlertaConfig({ show: true, mensaje: 'No se pudo consultar la cobranza pendiente.' });
      return false;
    }
  };



  const printHeaderLines = useMemo(() => {
    const lines = [];
    lines.push(`Registros impresos: ${totalCount}`);
    lines.push(`Busqueda: ${filtros.busqueda?.trim() ? filtros.busqueda : 'TODOS'}`);
    lines.push(`Piso: ${filtros.selectedPiso?.trim() ? filtros.selectedPiso : 'TODOS'}`);
    lines.push(`Orden: ${filtros.orderMode || 'TIENDA'}`);
    lines.push(`Solo actuales: ${filtros.soloMostrarActuales ? 'SI' : 'NO'}`);
    lines.push(`Incluir inactivas: ${filtros.tiendasInactivas ? 'SI' : 'NO'}`);
    return lines;
  }, [totalCount, filtros.busqueda, filtros.selectedPiso, filtros.orderMode, filtros.soloMostrarActuales, filtros.tiendasInactivas]);

  return (
    <div className="container-fluid ver-padron-page">
      <Breadcrumb items={breadcrumbItems} />

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <VerPadronActions
            setShowModal={setShowModal}
            handleRenovar={handleRenovar}
            setShowImprimirModal={setShowImprimirModal}
            handleCtaCteClick={handleCtaCteClick}
            onVerBase={handleVerBase}
            handleCobranzaClick={handleCobranzaClick}
            handleCobranza2Click={() => {
              if (!selectedRow) {
                setAlertaConfig({ show: true, mensaje: 'Seleccione una fila primero para ir a Cobranza 2.' });
                return false;
              }
              return selectedRow;
            }}
            selectedRow={selectedRow}
            onGestionar={() => setShowGestionarModal(true)}
            onAyuda={() => setShowAyuda(true)}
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
          />

          <VerPadronPaginacion 
            page={currentPage}
            setPage={setPage}
            totalPages={totalPages}
          />
        </div>
        {isLoading && <Spinner local={true} />}
      </div>

      <ConfirmRenovationModal
        show={showConfirmRenovation}
        onConfirm={handleConfirmRenovation}
        onCancel={() => setShowConfirmRenovation(false)}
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

      <GeneracionDeudasModal
        show={showGeneracionDeudas}
        onClose={() => setShowGeneracionDeudas(false)}
        onSaved={reload}
        tiendaData={selectedRow}
      />

      <ModalImpresionGenerico
        show={showImprimirModal}
        onClose={() => setShowImprimirModal(false)}
        modalTitle="Vista Previa - Ver Padrón"
        docTitle="PADRON DE TIENDAS"
        extraHeaderLines={printHeaderLines}
      >
        <thead className="text-center align-middle" style={{ position: 'sticky', top: 0, zIndex: 1, backgroundColor: '#f8f9fa' }}>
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
            <th>Alquileres</th>
            <th>Mantenimiento</th>
            <th>U.P.E</th>
          </tr>
        </thead>
        <tbody>
          {(printRows.length === 0 ? filteredRows : printRows).length === 0 ? (
            <tr>
              <td colSpan="12" className="text-center text-secondary py-3">No hay registros disponibles.</td>
            </tr>
          ) : (
            (printRows.length > 0 ? printRows : filteredRows).map((row, index) => (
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

      <ModalConfirmar
        show={confirmarEliminar.show}
        titulo="Confirmar eliminación"
        mensaje={`¿Seguro que deseas eliminar la tienda ${confirmarEliminar.item?.tienda ?? ''}?`}
        onConfirm={handleEliminarConfirmado}
        onCancel={() => setConfirmarEliminar({ show: false, item: null })}
        danger
      />

      <ModalAlerta
        show={!!verBaseData}
        mensaje={<pre style={{ fontSize: '0.75rem', maxHeight: '60vh', overflow: 'auto' }}>{JSON.stringify(verBaseData, null, 2)}</pre>}
        onClose={() => setVerBaseData(null)}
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
