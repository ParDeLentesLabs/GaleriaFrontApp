import React, { useRef, useState } from 'react';
import { grillaLecturasMock, grillaArbitriosMock, grillaGastosMantenimientoMock } from '../../../data/comprobantesSubmodulosMock';
import { GridWithActionPanel } from './shared';
import ModalGenerarDeudaEnergia from '../../../components/ModalGenerarDeudaEnergia';
import ModalLecturaMedidores from '../../../components/ModalLecturaMedidores';
import ModalImpresionGenerico from '../../../components/shared/ModalImpresionGenerico';

export function DeudaEnergiaView({ onBack }) {
  const [showModalGenerar, setShowModalGenerar] = useState(false);
  const [showModalLectura, setShowModalLectura] = useState(false);
  const [showModalImprimir, setShowModalImprimir] = useState(false);
  const [lecturas, setLecturas] = useState(grillaLecturasMock);

  const handleToggleMarca = (marcar) => {
    setLecturas(prev => prev.map(item => ({ ...item, marca: marcar ? 'X' : '' })));
  };

  return (
    <div className="container-fluid px-0">
      {/* Toolbar */}
      <div className="card shadow-sm mb-3 border-0">
        <div className="card-body p-3">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-2">
              <button className="btn btn-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }} onClick={() => setShowModalGenerar(true)}>
                <i className="bi bi-gear-fill me-2 fs-6"></i>Generar Deuda
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }} onClick={() => setShowModalLectura(true)}>
                <i className="bi bi-speedometer2 me-2 fs-6"></i>Lect. Medidores
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }} onClick={() => handleToggleMarca(false)}>
                <i className="bi bi-square me-2 fs-6"></i>Desmarcar Todo
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }} onClick={() => handleToggleMarca(true)}>
                <i className="bi bi-check2-square me-2 fs-6"></i>Marcar Todo
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }} onClick={() => setShowModalImprimir(true)}>
                <i className="bi bi-printer me-2 fs-6"></i>Imprimir Lectura
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }} onClick={onBack}>
                <i className="bi bi-door-open me-2 fs-6"></i>Salir
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="table-responsive bg-white rounded shadow-sm border border-light">
        <table className="table table-bordered table-hover table-sm align-middle mb-0" style={{ fontSize: '0.85rem' }}>
          <thead className="table-light text-center">
            <tr>
              <th>Tienda</th>
              <th>Piso</th>
              <th>Socio</th>
              <th>L. Anterior</th>
              <th>L. Actual</th>
              <th>Diferencia</th>
              <th>Consumo</th>
              <th>Marca</th>
              <th>Situación</th>
            </tr>
          </thead>
          <tbody>
            {lecturas.map((item, index) => (
              <tr key={index}>
                <td className="text-center">{item.tienda}</td>
                <td className="text-center">{item.piso}</td>
                <td>{item.socio}</td>
                <td className="text-end">{item.lecturaAnterior}</td>
                <td className="text-end">{item.lecturaActual}</td>
                <td className="text-end">{item.diferencia}</td>
                <td className="text-end fw-medium text-primary">{item.consumo}</td>
                <td className="text-center fw-bold">{item.marca}</td>
                <td className="text-center">{item.situacion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModalGenerarDeudaEnergia 
        show={showModalGenerar} 
        onClose={() => setShowModalGenerar(false)} 
        onGenerate={() => console.log('Generar deuda')} 
      />
      <ModalLecturaMedidores 
        show={showModalLectura} 
        onClose={() => setShowModalLectura(false)} 
        lecturas={grillaLecturasMock} 
      />
      <ModalImpresionGenerico 
        show={showModalImprimir} 
        onClose={() => setShowModalImprimir(false)}
        modalTitle="Vista Previa - Consumo de Energía Eléctrica"
        docTitle="LECTURA DE MEDIDORES"
      >
        <thead className="text-center align-middle" style={{ position: 'sticky', top: 0, zIndex: 1, backgroundColor: '#f8f9fa' }}>
          <tr>
            <th rowSpan="2" style={{ width: '80px' }}>Tda.</th>
            <th rowSpan="2">Socio</th>
            <th colSpan="2">Lectura</th>
            <th rowSpan="2" style={{ width: '100px' }}>Diferencia</th>
            <th rowSpan="2" style={{ width: '100px' }}>Consumo</th>
          </tr>
          <tr>
            <th style={{ width: '100px' }}>Anterior</th>
            <th style={{ width: '100px' }}>Actual</th>
          </tr>
        </thead>
        <tbody>
          {lecturas && lecturas.length > 0 ? (
            lecturas.map((item, index) => (
              <tr key={index}>
                <td className="text-center">{item.tienda}</td>
                <td>{item.socio}</td>
                <td className="text-end">{item.lecturaAnterior}</td>
                <td className="text-end">{item.lecturaActual}</td>
                <td className="text-end">{item.diferencia}</td>
                <td className="text-end fw-bold text-dark">{item.consumo}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="text-center text-secondary py-3">No hay lecturas disponibles.</td>
            </tr>
          )}
        </tbody>
      </ModalImpresionGenerico>
    </div>
  );
}

export function DeudaArbitriosView() {
  const fechaVencRef = useRef(null);
  const fechaEmisionRef = useRef(null);
  const lecturaHastaRef = useRef(null);

  return (
    <div className="container-fluid px-0">
      <style>{`
        .custom-date-input::-webkit-calendar-picker-indicator {
          display: none;
          -webkit-appearance: none;
        }
      `}</style>
      {/* Toolbar */}
      <div className="card shadow-sm mb-3 border-0">
        <div className="card-body p-3">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-2">
              <button className="btn btn-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }}>
                <i className="bi bi-gear-fill me-2 fs-6"></i>Generar Deuda
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }}>
                <i className="bi bi-calculator me-2 fs-6"></i>Calcular x Tienda
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }}>
                <i className="bi bi-square me-2 fs-6"></i>Desmarcar Todo
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }}>
                <i className="bi bi-check2-square me-2 fs-6"></i>Marcar Todo
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }}>
                <i className="bi bi-arrow-counterclockwise me-2 fs-6"></i>Mes Anterior
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }}>
                <i className="bi bi-door-open me-2 fs-6"></i>Salir
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="card shadow-sm mb-3 border-0">
        <div className="card-body p-3">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary small fw-semibold mb-1">Mes</label>
              <select className="form-select form-select-sm" style={{ height: '40px', fontSize: '0.85rem' }} defaultValue="ABRIL">
                <option>ENERO</option>
                <option>FEBRERO</option>
                <option>MARZO</option>
                <option>ABRIL</option>
                <option>MAYO</option>
              </select>
            </div>
            <div className="col-12 col-md-1">
              <label className="form-label text-secondary small fw-semibold mb-1">Año</label>
              <input type="number" className="form-control form-control-sm text-center" defaultValue="2026" style={{ height: '40px', fontSize: '0.85rem' }} />
            </div>
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary small fw-semibold mb-1">Fecha Venc.</label>
              <div className="input-group input-group-sm" style={{ height: '40px' }}>
                <input type="date" className="form-control custom-date-input" defaultValue="2026-04-23" style={{ fontSize: '0.85rem' }} ref={fechaVencRef} />
                <button className="btn btn-outline-secondary bg-white" type="button" onClick={() => fechaVencRef.current && fechaVencRef.current.showPicker()}>
                  <i className="bi bi-calendar3 text-primary"></i>
                </button>
              </div>
            </div>
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary small fw-semibold mb-1">Fecha Emisión</label>
              <div className="input-group input-group-sm" style={{ height: '40px' }}>
                <input type="date" className="form-control custom-date-input" defaultValue="2026-04-28" style={{ fontSize: '0.85rem' }} ref={fechaEmisionRef} />
                <button className="btn btn-outline-secondary bg-white" type="button" onClick={() => fechaEmisionRef.current && fechaEmisionRef.current.showPicker()}>
                  <i className="bi bi-calendar3 text-primary"></i>
                </button>
              </div>
            </div>
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary small fw-semibold mb-1">Lectura Hasta</label>
              <div className="input-group input-group-sm" style={{ height: '40px' }}>
                <input type="date" className="form-control custom-date-input" defaultValue="2026-04-28" style={{ fontSize: '0.85rem' }} ref={lecturaHastaRef} />
                <button className="btn btn-outline-secondary bg-white" type="button" onClick={() => lecturaHastaRef.current && lecturaHastaRef.current.showPicker()}>
                  <i className="bi bi-calendar3 text-primary"></i>
                </button>
              </div>
            </div>
            <div className="col-12 col-md-3">
              <div className="d-flex gap-2">
                <div className="w-50">
                  <label className="form-label text-secondary small fw-semibold mb-1">Monto Total</label>
                  <input type="number" step="0.01" className="form-control form-control-sm text-end" defaultValue="0.00" style={{ height: '40px', fontSize: '0.85rem' }} />
                </div>
                <div className="w-50">
                  <label className="form-label text-secondary small fw-semibold mb-1">Costo x Metro</label>
                  <input type="number" step="0.01" className="form-control form-control-sm text-end bg-light" defaultValue="0.00" style={{ height: '40px', fontSize: '0.85rem' }} readOnly />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="table-responsive bg-white rounded shadow-sm border border-light">
        <table className="table table-bordered table-hover table-sm align-middle mb-0" style={{ fontSize: '0.85rem' }}>
          <thead className="table-light text-center">
            <tr>
              <th>Tienda</th>
              <th>Piso</th>
              <th>Nombre</th>
              <th>Metraje</th>
              <th>Arbitrio S/.</th>
              <th>Marca</th>
              <th>Situación</th>
            </tr>
          </thead>
          <tbody>
            {grillaArbitriosMock.map((item, index) => (
              <tr key={index}>
                <td className="text-center">{item.tienda}</td>
                <td className="text-center">{item.piso}</td>
                <td>{item.nombre}</td>
                <td className="text-end">{item.metraje}</td>
                <td className="text-end fw-medium text-primary">{item.arbitrio}</td>
                <td className="text-center fw-bold">{item.marca}</td>
                <td className="text-center">{item.situacion}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="table-secondary fw-bold" style={{ borderTop: '2px solid #dee2e6' }}>
            <tr>
              <td colSpan="3" className="text-end pe-3">TOTALES:</td>
              <td className="text-end">4580.48</td>
              <td className="text-end text-primary">0.00</td>
              <td colSpan="2"></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

import ModalGenerarDeudaMantenimiento from '../../../components/ModalGenerarDeudaMantenimiento';

export function GastosMantenimientoView() {
  const [gastos, setGastos] = useState(grillaGastosMantenimientoMock.map(g => ({ ...g, marca: '' })));
  const [showModalGenerar, setShowModalGenerar] = useState(false);

  const handleMarcarTodo = () => {
    setGastos(prev => prev.map(item => ({ ...item, marca: 'X' })));
  };

  const handleDesmarcarTodo = () => {
    setGastos(prev => prev.map(item => ({ ...item, marca: '' })));
  };

  const handleGenerarDeuda = () => {
    console.log("Generando deuda...");
  };

  return (
    <div className="container-fluid px-0">
      <style>{`
        .custom-date-input::-webkit-calendar-picker-indicator {
          display: none;
          -webkit-appearance: none;
        }
      `}</style>
      
      {/* Toolbar Superior */}
      <div className="card shadow-sm mb-3 border-0">
        <div className="card-body p-3">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-2">
              <button className="btn btn-primary btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }} onClick={() => setShowModalGenerar(true)}>
                <i className="bi bi-gear-fill me-2 fs-6"></i>Generar Deuda
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }} onClick={handleDesmarcarTodo}>
                <i className="bi bi-square me-2 fs-6"></i>Desmarcar Todo
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }} onClick={handleMarcarTodo}>
                <i className="bi bi-check2-square me-2 fs-6"></i>Marcar Todo
              </button>
            </div>
            <div className="col-12 col-md-3">
              <div className="input-group input-group-sm" style={{ height: '40px' }}>
                <button className="btn btn-outline-dark d-flex align-items-center justify-content-center fw-medium px-3" style={{ fontSize: '0.82rem' }}>
                  <i className="bi bi-cloud-arrow-down me-2 fs-6"></i>Mes Anterior
                </button>
                <input type="text" className="form-control text-center" placeholder="ID/Ref" style={{ fontSize: '0.85rem' }} />
              </div>
            </div>
            <div className="col-12 col-md-3 text-end">
              <button className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center fw-medium" style={{ fontSize: '0.82rem', height: '40px' }}>
                <i className="bi bi-door-open me-2 fs-6"></i>Salir
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Barra de Filtros y Cálculo */}
      <div className="card shadow-sm mb-3 border-0">
        <div className="card-body p-3">
          <div className="row g-3 align-items-end">
            {/* Opciones de Cálculo */}
            <div className="col-12 col-md-6">
              <div className="d-flex align-items-center gap-3 p-2 rounded" style={{ backgroundColor: '#f8f9fa', border: '1px solid #dee2e6' }}>
                <div className="d-flex flex-column gap-2" style={{ minWidth: '140px' }}>
                  <div className="form-check mb-0">
                    <input className="form-check-input" type="radio" name="calcType" id="calcMonto" defaultChecked />
                    <label className="form-check-label text-secondary small fw-semibold" htmlFor="calcMonto" style={{ fontSize: '0.8rem' }}>Por Monto</label>
                  </div>
                  <div className="form-check mb-0">
                    <input className="form-check-input" type="radio" name="calcType" id="calcMetro" />
                    <label className="form-check-label text-secondary small fw-semibold" htmlFor="calcMetro" style={{ fontSize: '0.8rem' }}>Por Metro Cuadrado</label>
                  </div>
                </div>
                <div className="flex-grow-1 border-start ps-3">
                  <div className="row g-2 align-items-center mb-2">
                    <div className="col-4">
                      <label className="form-label text-secondary small fw-semibold mb-0" style={{ fontSize: '0.75rem' }}>CONCEPTO:</label>
                    </div>
                    <div className="col-8">
                      <select className="form-select form-select-sm" style={{ fontSize: '0.8rem' }}>
                        <option>MANTENIMIENTO</option>
                      </select>
                    </div>
                  </div>
                  <div className="row g-2 align-items-center">
                    <div className="col-4">
                      <label className="form-label text-secondary small fw-semibold mb-0" style={{ fontSize: '0.75rem' }}>MONTO:</label>
                    </div>
                    <div className="col-8 d-flex gap-2">
                      <input type="number" className="form-control form-control-sm text-end" style={{ fontSize: '0.8rem' }} defaultValue="0.00" />
                      <button className="btn btn-secondary btn-sm px-3" style={{ fontSize: '0.8rem' }}>Calcular</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-12 col-md-6 text-end">
              <div className="alert alert-info d-inline-block m-0 py-2 px-3 small">
                <i className="bi bi-info-circle-fill me-2"></i>
                Haga clic en <strong>Generar Deuda</strong> para ingresar las fechas de vencimiento y emisión.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla Principal */}
      <div className="table-responsive bg-white rounded shadow-sm border border-light">
        <table className="table table-bordered table-hover table-sm align-middle mb-0" style={{ fontSize: '0.85rem' }}>
          <thead className="table-light text-center">
            <tr>
              <th>Tienda</th>
              <th>Piso</th>
              <th>Nombre</th>
              <th>Metraje</th>
              <th>Monto S/.</th>
              <th>Marca</th>
              <th>Situación</th>
            </tr>
          </thead>
          <tbody>
            {gastos && gastos.length > 0 ? (
              gastos.map((item, index) => (
                <tr key={index}>
                  <td className="text-center">{item.tienda}</td>
                  <td className="text-center">{item.piso}</td>
                  <td>{item.nombre}</td>
                  <td className="text-end">{Number(item.metraje).toFixed(2)}</td>
                  <td className="text-end fw-medium text-primary">{Number(item.monto).toFixed(2)}</td>
                  <td className="text-center fw-bold">{item.marca}</td>
                  <td className="text-center">{item.situacion}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center text-secondary py-3">No hay registros disponibles.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ModalGenerarDeudaMantenimiento
        show={showModalGenerar}
        onClose={() => setShowModalGenerar(false)}
        onGenerate={handleGenerarDeuda}
      />
    </div>
  );
}
