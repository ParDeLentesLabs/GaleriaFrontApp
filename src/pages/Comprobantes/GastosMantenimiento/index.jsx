import React, { useState } from 'react';
import { grillaGastosMantenimientoMock } from '../../../data/comprobantesSubmodulosMock';
import ModalGenerarDeudaMantenimiento from '../../../components/ModalGenerarDeudaMantenimiento';

export default function GastosMantenimientoView() {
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
