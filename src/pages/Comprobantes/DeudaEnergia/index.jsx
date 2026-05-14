import React, { useRef, useState } from 'react';
import { grillaLecturasMock } from '../../../data/comprobantesSubmodulosMock';
import ModalGenerarDeudaEnergia from '../../../components/ModalGenerarDeudaEnergia';
import ModalLecturaMedidores from '../../../components/ModalLecturaMedidores';
import ModalImpresionGenerico from '../../../components/shared/ModalImpresionGenerico';

export default function DeudaEnergiaView({ onBack }) {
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

