import { useState, useMemo } from 'react';
import '../styles/components/GeneracionDeudasModal.css';

function GeneracionDeudasModal({ show, onClose, tiendasData }) {
  const [selectedTienda, setSelectedTienda] = useState(null);
  const [detalles, setDetalles] = useState(null);
  const [lineas, setLineas] = useState([]);
  const [searchTienda, setSearchTienda] = useState('');
  const [searchInquilino, setSearchInquilino] = useState('');

  const handleSelectTienda = (tienda) => {
    setSelectedTienda(tienda);
    // Simular carga de detalles de la tienda
    setDetalles({
      inquilino: tienda.inquilino,
      piso: tienda.piso,
      metraje: '37.54',
      pagoMensual: '250.00',
      moneda: 'DOLARES',
      ruc: tienda.ruc || '44386699'
    });
    setLineas([]);
  };

  const agregarLinea = () => {
    if (!selectedTienda) return;
    setLineas([
      ...lineas,
      {
        id: Date.now(),
        tienda: selectedTienda.tienda || '',
        fechaVencimiento: '',
        desde: '',
        hasta: '',
        importe: '',
        mes: '',
        año: new Date().getFullYear()
      }
    ]);
  };

  const eliminarLinea = (id) => {
    setLineas(lineas.filter(l => l.id !== id));
  };

  const actualizarLinea = (id, campo, valor) => {
    setLineas(lineas.map(l => l.id === id ? { ...l, [campo]: valor } : l));
  };

  const generarDeuda = () => {
    if (lineas.length === 0) {
      alert('Debe agregar al menos una línea de deuda');
      return;
    }
    alert('Deuda generada exitosamente');
    handleClose();
  };

  const handleClose = () => {
    setSelectedTienda(null);
    setDetalles(null);
    setLineas([]);
    setSearchTienda('');
    setSearchInquilino('');
    onClose();
  };

  const filteredTiendas = useMemo(() => {
    return tiendasData?.filter(tienda => {
      const matchTienda = tienda.tienda.toString().includes(searchTienda);
      const matchInquilino = tienda.inquilino.toLowerCase().includes(searchInquilino.toLowerCase());
      return matchTienda && matchInquilino;
    }) || [];
  }, [tiendasData, searchTienda, searchInquilino]);

  if (!show) return null;

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '1000px' }}>
        <div className="modal-content" style={{ width: '1000px', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
          {/* Header */}
          <div className="modal-header text-white" style={{ backgroundColor: '#0d6efd', flexShrink: 0 }}>
            <h5 className="modal-title fw-bold">GENERACIÓN DE DEUDAS DE ALQUILER</h5>
            <button type="button" className="btn-close btn-close-white" onClick={handleClose}></button>
          </div>

          {/* Body */}
          <div className="modal-body" style={{ backgroundColor: '#f5f5f5', overflowY: 'auto', flex: 1 }}>
            {!selectedTienda && (
              <div className="bg-danger-light p-3 rounded mb-3" style={{ backgroundColor: '#fff3cd', border: '1px solid #ffe69c' }}>
                <div className="text-danger fw-bold" style={{ fontSize: '13px' }}>
                  SELECCIONAR LA TIENDA PREVIAMENTE PARA HACER CUALQUIER OPERACIÓN...
                </div>
              </div>
            )}

            {/* Sección 1: Búsqueda de Tienda */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">BÚSQUEDA Y SELECCIÓN DE TIENDA</h6>
              <div className="row g-3 mb-3">
                <div className="col-md-3">
                  <label className="form-label fw-semibold small">BUSCAR</label>
                  <input 
                    type="text" 
                    className="form-control form-control-sm"
                    placeholder="Código / # Tienda"
                    value={searchTienda}
                    onChange={(e) => setSearchTienda(e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label fw-semibold small">INQUILINO</label>
                  <input 
                    type="text" 
                    className="form-control form-control-sm"
                    placeholder="Nombre"
                    value={searchInquilino}
                    onChange={(e) => setSearchInquilino(e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label fw-semibold small">TIENDA SELECCIONADA</label>
                  <input 
                    type="text" 
                    className="form-control form-control-sm"
                    placeholder="---"
                    value={selectedTienda?.tienda || ''}
                    readOnly
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label fw-semibold small">&nbsp;</label>
                  <button className="btn btn-primary btn-sm w-100">
                    Buscar
                  </button>
                </div>
              </div>

              {/* Tabla de tiendas disponibles */}
              <div className="table-responsive">
                <table className="table table-bordered table-sm mb-0" style={{ fontSize: '11px' }}>
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: '15%' }}>Tienda</th>
                      <th style={{ width: '30%' }}>Inquilino</th>
                      <th style={{ width: '15%' }}>Piso</th>
                      <th style={{ width: '20%' }}>Situación</th>
                      <th style={{ width: '20%' }}>Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTiendas.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center text-muted py-3">
                          No hay tiendas para mostrar
                        </td>
                      </tr>
                    ) : (
                      filteredTiendas.map((tienda) => (
                        <tr key={`${tienda.reg}-${tienda.tienda}`}>
                          <td className="fw-semibold">{tienda.tienda}</td>
                          <td>{tienda.inquilino}</td>
                          <td className="text-center">{tienda.piso}</td>
                          <td className="text-center">
                            <span className={`badge ${tienda.situacion === 'ACTUAL' ? 'bg-success' : 'bg-secondary'}`}>
                              {tienda.situacion}
                            </span>
                          </td>
                          <td className="text-center">
                            <button 
                              className="btn btn-primary btn-sm"
                              onClick={() => handleSelectTienda(tienda)}
                            >
                              Seleccionar
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Sección 2: Información de la Tienda Seleccionada */}
            {selectedTienda && detalles && (
              <div className="bg-white p-3 rounded mb-3 shadow-sm">
                <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">INFORMACIÓN DE LA TIENDA</h6>
                <div className="row g-2">
                  <div className="col-md-2">
                    <small className="form-label fw-semibold d-block mb-1">Tienda</small>
                    <div className="fw-bold text-primary" style={{ fontSize: '13px' }}>{selectedTienda.tienda}</div>
                  </div>
                  <div className="col-md-3">
                    <small className="form-label fw-semibold d-block mb-1">Inquilino</small>
                    <div className="fw-bold" style={{ fontSize: '12px' }}>{detalles.inquilino}</div>
                  </div>
                  <div className="col-md-2">
                    <small className="form-label fw-semibold d-block mb-1">Piso</small>
                    <div className="fw-bold" style={{ fontSize: '12px' }}>{detalles.piso}</div>
                  </div>
                  <div className="col-md-2">
                    <small className="form-label fw-semibold d-block mb-1">Metraje</small>
                    <div className="fw-bold" style={{ fontSize: '12px' }}>{detalles.metraje} m²</div>
                  </div>
                  <div className="col-md-2">
                    <small className="form-label fw-semibold d-block mb-1">Pago Mensual</small>
                    <div className="fw-bold text-success" style={{ fontSize: '12px' }}>${detalles.pagoMensual}</div>
                  </div>
                  <div className="col-md-1">
                    <small className="form-label fw-semibold d-block mb-1">RUC</small>
                    <div className="fw-bold" style={{ fontSize: '11px' }}>{detalles.ruc}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Sección 3: Líneas de Deuda */}
            {selectedTienda && (
              <div className="bg-white p-3 rounded shadow-sm">
                <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">LÍNEAS DE DEUDA</h6>
                <div className="table-responsive">
                  <table className="table table-bordered table-sm mb-0" style={{ fontSize: '11px' }}>
                    <thead className="table-light">
                      <tr>
                        <th style={{ width: '10%' }}>Tienda</th>
                        <th style={{ width: '13%' }}>Fecha Vencimiento</th>
                        <th style={{ width: '11%' }}>Desde</th>
                        <th style={{ width: '11%' }}>Hasta</th>
                        <th style={{ width: '11%' }}>Importe</th>
                        <th style={{ width: '10%' }}>Mes</th>
                        <th style={{ width: '8%' }}>Año</th>
                        <th style={{ width: '16%' }}>Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lineas.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="text-center text-muted py-3">
                            No hay líneas agregadas. Haga clic en "Agregar Línea" para comenzar.
                          </td>
                        </tr>
                      ) : (
                        lineas.map((linea) => (
                          <tr key={linea.id}>
                            <td>{linea.tienda}</td>
                            <td>
                              <input 
                                type="date" 
                                className="form-control form-control-sm"
                                value={linea.fechaVencimiento}
                                onChange={(e) => actualizarLinea(linea.id, 'fechaVencimiento', e.target.value)}
                              />
                            </td>
                            <td>
                              <input 
                                type="date" 
                                className="form-control form-control-sm"
                                value={linea.desde}
                                onChange={(e) => actualizarLinea(linea.id, 'desde', e.target.value)}
                              />
                            </td>
                            <td>
                              <input 
                                type="date" 
                                className="form-control form-control-sm"
                                value={linea.hasta}
                                onChange={(e) => actualizarLinea(linea.id, 'hasta', e.target.value)}
                              />
                            </td>
                            <td>
                              <input 
                                type="number" 
                                className="form-control form-control-sm"
                                step="0.01"
                                value={linea.importe}
                                onChange={(e) => actualizarLinea(linea.id, 'importe', e.target.value)}
                              />
                            </td>
                            <td>
                              <input 
                                type="text" 
                                className="form-control form-control-sm"
                                value={linea.mes}
                                onChange={(e) => actualizarLinea(linea.id, 'mes', e.target.value)}
                              />
                            </td>
                            <td>
                              <input 
                                type="number" 
                                className="form-control form-control-sm"
                                value={linea.año}
                                onChange={(e) => actualizarLinea(linea.id, 'año', e.target.value)}
                              />
                            </td>
                            <td className="text-center">
                              <button 
                                className="btn btn-danger btn-sm"
                                onClick={() => eliminarLinea(linea.id)}
                              >
                                Eliminar
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Botones de acción */}
                <div className="mt-3 d-flex gap-2 flex-wrap">
                  <button 
                    className="btn btn-success btn-sm"
                    onClick={generarDeuda}
                  >
                    ✓ Generar Deuda
                  </button>
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={agregarLinea}
                  >
                    + Agregar Línea
                  </button>
                  <button 
                    className="btn btn-outline-secondary btn-sm"
                    onClick={handleClose}
                  >
                    Salir
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default GeneracionDeudasModal;
