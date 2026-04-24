import { useEffect, useMemo, useState } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import ModalAgregarTienda from '../../../components/ModalAgregarTienda';
import ModalModificarTienda from '../../../components/ModalModificarTienda';
import GeneracionDeudasModal from '../../../components/GeneracionDeudasModal';
import ConfirmRenovationModal from '../../../components/ConfirmRenovationModal';
import ModalImpresionGenerico from '../../../components/shared/ModalImpresionGenerico';
import ModalCobranza from '../../../components/ModalCobranza';
import ModalCtaCte from '../../../components/ModalCtaCte';
import ModalAlerta from '../../../components/ModalAlerta';
import { mantenimientoService } from '../../../api/services';

import { usePadron } from './hooks/usePadron';
import VerPadronActions from './components/VerPadronActions';
import VerPadronFilters from './components/VerPadronFilters';
import VerPadronTable from './components/VerPadronTable';

import '../../../styles/pages/VerPadron.css';

function VerPadron() {
  const { rows, filteredRows, isLoading, loadError, filtros, reload } = usePadron();

  const [selectedRow, setSelectedRow] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showModificarModal, setShowModificarModal] = useState(false);
  const [showGeneracionDeudas, setShowGeneracionDeudas] = useState(false);
  const [showConfirmRenovation, setShowConfirmRenovation] = useState(false);
  const [showImprimirModal, setShowImprimirModal] = useState(false);
  const [showCobranzaModal, setShowCobranzaModal] = useState(false);
  const [showCtaCteModal, setShowCtaCteModal] = useState(false);
  const [alertaConfig, setAlertaConfig] = useState({ show: false, mensaje: '' });

  const [page, setPage] = useState(1);
  const pageSize = 100;

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, currentPage]);

  useEffect(() => {
    setPage(1);
  }, [filteredRows.length]);

  const pisoTabs = useMemo(() => {
    const unique = new Set();
    rows.forEach((item) => {
      const piso = String(item.piso || '').trim();
      if (piso) {
        unique.add(piso);
      }
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [rows]);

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
      moneda: data?.moneda || null,
      celular: data?.celular || null,
      fax: data?.fax || null,
      direccion: data?.direccion || null,
      numeroPartida: data?.partidaElectronica || null,
      numeroCarnet: data?.carnetExtra || null,
      observaciones: data?.referencia || null,
      libre: data?.tiendaLibre || null,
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
    } catch (error) {
      alert('No se pudo renovar el contrato.');
    }
  };

  const handleModificarFila = (item) => {
    setSelectedRow(item);
    setShowModificarModal(true);
  };

  const handleGuardarModificacion = async (updatedItem) => {
    if (!selectedRow?.id) {
      alert('Seleccione una tienda antes de modificar.');
      return;
    }

    try {
      await mantenimientoService.updatePadron(selectedRow.id, buildPadronPayload(updatedItem));
      await reload();
      setShowModificarModal(false);
      setSelectedRow(null);
      alert('Tienda modificada correctamente.');
    } catch (error) {
      const apiMessage = error?.response?.data?.message;
      alert(apiMessage || 'No se pudo modificar la tienda.');
    }
  };

  const handleEliminarFila = async (item) => {
    if (!item?.id) {
      return;
    }

    const confirmed = window.confirm('Esta seguro de eliminar el registro?');
    if (!confirmed) {
      return;
    }

    try {
      await mantenimientoService.deletePadron(item.id);
      await reload();
      if (selectedRow?.id === item.id) {
        setSelectedRow(null);
        setShowModificarModal(false);
      }
    } catch (error) {
      alert('No se pudo eliminar el registro.');
    }
  };

  const handleAgregarTienda = async (formData) => {
    try {
      const created = await mantenimientoService.createPadron(buildPadronPayload(formData));
      await reload();
      setShowModal(false);
      const createdId = created?.id;
      if (createdId) {
        alert(`Tienda guardada correctamente. ID: ${createdId}. Si no la ve, revise filtros de piso o busqueda.`);
      } else {
        alert('Tienda guardada correctamente. Si no la ve, revise filtros de piso o busqueda.');
      }
    } catch (error) {
      const apiMessage = error?.response?.data?.message;
      alert(apiMessage || 'No se pudo agregar la tienda.');
    }
  };

  const handleVerBase = () => {
    if (!selectedRow) {
      alert('Seleccione una tienda para ver la base.');
      return;
    }

    const data = JSON.stringify(selectedRow, null, 2);
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(`<pre>${data}</pre>`);
      win.document.title = `Padron ${selectedRow.tienda || ''}`;
    } else {
      alert(data);
    }
  };

  const handleCtaCteClick = () => {
    if (selectedRow) {
      setShowCtaCteModal(true);
    } else {
      setAlertaConfig({ show: true, mensaje: 'Por favor, selecciona una fila primero.' });
    }
  };

  const handleMostrarTodo = () => {
    filtros.setSelectedPiso('');
    filtros.setBusqueda('');
    filtros.setSoloMostrarActuales(false);
    filtros.setTiendasInactivas(true);
    filtros.setSearchMode('TIENDA');
    filtros.setOrderMode('TIENDA');
    filtros.setNivelFiltrado('');
  };

  const printHeaderLines = useMemo(() => {
    const lines = [];
    lines.push(`Registros impresos: ${filteredRows.length}`);
    lines.push(`Busqueda: ${filtros.busqueda?.trim() ? filtros.busqueda : 'TODOS'}`);
    lines.push(`Piso: ${filtros.selectedPiso?.trim() ? filtros.selectedPiso : 'TODOS'}`);
    lines.push(`Orden: ${filtros.orderMode || 'TIENDA'}`);
    lines.push(`Solo actuales: ${filtros.soloMostrarActuales ? 'SI' : 'NO'}`);
    lines.push(`Incluir inactivas: ${filtros.tiendasInactivas ? 'SI' : 'NO'}`);
    return lines;
  }, [filteredRows.length, filtros.busqueda, filtros.selectedPiso, filtros.orderMode, filtros.soloMostrarActuales, filtros.tiendasInactivas]);

  return (
    <div className="container-fluid ver-padron-page">
      <Breadcrumb items={breadcrumbItems} />

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <VerPadronActions
            setShowModal={setShowModal}
            handleRenovar={handleRenovar}
            setShowImprimirModal={setShowImprimirModal}
            setShowCobranzaModal={setShowCobranzaModal}
            handleCtaCteClick={handleCtaCteClick}
            onVerBase={handleVerBase}
          />
          <VerPadronFilters filtros={filtros} />
        </div>
      </div>

      <div className="row g-2 align-items-center mb-2">
        <div className="col-12 col-md-7 d-flex flex-wrap gap-2">
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={() => filtros.setOrderMode('TIENDA')}
          >
            Orden por tiendas
          </button>
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={() => filtros.setOrderMode('INQUILINO')}
          >
            Orden por inquilino
          </button>
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={() => filtros.setOrderMode('PISO_TIENDA')}
          >
            Orden por piso/tienda
          </button>
        </div>
        <div className="col-12 col-md-5 d-flex justify-content-end">
          <button className="btn btn-outline-primary btn-sm" onClick={handleMostrarTodo}>
            Mostrar todo
          </button>
        </div>
      </div>

      {pisoTabs.length > 0 && (
        <div className="d-flex flex-wrap gap-2 mb-3">
          {pisoTabs.map((piso) => (
            <button
              key={piso}
              className={`btn btn-sm ${filtros.selectedPiso === piso ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => filtros.setSelectedPiso(piso)}
            >
              {piso}
            </button>
          ))}
          <button
            className={`btn btn-sm ${filtros.selectedPiso === '' ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => filtros.setSelectedPiso('')}
          >
            Mostrar Todo
          </button>
        </div>
      )}

      <VerPadronTable
        filteredRows={pagedRows}
        isLoading={isLoading}
        loadError={loadError}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
        handleModificarFila={handleModificarFila}
        handleEliminarFila={handleEliminarFila}
      />

      <div className="d-flex flex-wrap justify-content-between align-items-center px-2 py-2 gap-2" style={{ fontSize: '0.85rem' }}>
        <div>
          {filteredRows.length} registros | Pagina {currentPage} de {totalPages}
        </div>
        <div className="d-flex align-items-center gap-2">
          <input
            type="number"
            min="1"
            max={totalPages}
            value={currentPage}
            onChange={(e) => {
              const next = Number(e.target.value);
              if (!Number.isNaN(next)) {
                setPage(Math.min(Math.max(1, next), totalPages));
              }
            }}
            className="form-control form-control-sm"
            style={{ width: '90px' }}
            aria-label="Ir a pagina"
          />
          <button
            className="btn btn-outline-secondary btn-sm"
            disabled={currentPage <= 1}
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
          >
            Anterior
          </button>
          <button
            className="btn btn-outline-secondary btn-sm"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
          >
            Siguiente
          </button>
        </div>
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
        tiendasData={rows}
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
          {!filteredRows || filteredRows.length === 0 ? (
            <tr>
              <td colSpan="12" className="text-center text-secondary py-3">No hay registros disponibles.</td>
            </tr>
          ) : (
            filteredRows.map((row, index) => (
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

      <ModalCobranza show={showCobranzaModal} onClose={() => setShowCobranzaModal(false)} tiendaData={selectedRow} />

      <ModalCtaCte show={showCtaCteModal} onClose={() => setShowCtaCteModal(false)} tiendaData={selectedRow} />

      <ModalAlerta
        show={alertaConfig.show}
        mensaje={alertaConfig.mensaje}
        onClose={() => setAlertaConfig({ ...alertaConfig, show: false })}
      />
    </div>
  );
}

export default VerPadron;
