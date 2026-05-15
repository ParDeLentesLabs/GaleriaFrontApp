import React, { useState } from 'react';
import { deudaAlquilerCabeceraMock, deudaAlquilerLineasMock } from '../../../data/comprobantesSubmodulosMock';
import { formatNumber } from '../shared';
import ModalAgregarLineaDeuda from '../../../components/ModalAgregarLineaDeuda';
import '../Gastos/Gastos.css';

function DeudaAlquilerView({ onBack }) {
  const labelStyle = { fontSize: '0.82rem', fontWeight: '500', marginBottom: '0.25rem' };

  const [lineas, setLineas] = useState(deudaAlquilerLineasMock);
  const [showModal, setShowModal] = useState(false);
  const [selectedIndexes, setSelectedIndexes] = useState(new Set());

  const handleAddLinea = (newLinea) => {
    setLineas([...lineas, newLinea]);
  };

  const handleDeleteLineas = () => {
    if (selectedIndexes.size === 0) return;
    const newLineas = lineas.filter((_, idx) => !selectedIndexes.has(idx));
    setLineas(newLineas);
    setSelectedIndexes(new Set());
  };

  const handleToggleSelect = (idx) => {
    const newSelected = new Set(selectedIndexes);
    if (newSelected.has(idx)) {
      newSelected.delete(idx);
    } else {
      newSelected.add(idx);
    }
    setSelectedIndexes(newSelected);
  };

  const handleToggleAll = (e) => {
    if (e.target.checked) {
      setSelectedIndexes(new Set(lineas.map((_, idx) => idx)));
    } else {
      setSelectedIndexes(new Set());
    }
  };

  return (
    <>
      <div className="card shadow-sm mb-4">
        <div className="card-body p-4">
          <div className="comprobantes-form-box p-4 border rounded bg-light">
            <div className="row g-3">
              <div className="col-12 col-md-2">
                <label className="form-label text-secondary" style={labelStyle}>Tienda</label>
                <input className="form-control form-control-sm" value={deudaAlquilerCabeceraMock.tienda} readOnly />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label text-secondary" style={labelStyle}>Inquilino</label>
                <input className="form-control form-control-sm" value={deudaAlquilerCabeceraMock.inquilino} readOnly />
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label text-secondary" style={labelStyle}>Cód. Inquilino</label>
                <input className="form-control form-control-sm" value={deudaAlquilerCabeceraMock.codigoInquilino} readOnly />
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label text-secondary" style={labelStyle}>Documento</label>
                <input className="form-control form-control-sm" value={deudaAlquilerCabeceraMock.documento} readOnly />
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label text-secondary" style={labelStyle}>Piso</label>
                <input className="form-control form-control-sm" value={deudaAlquilerCabeceraMock.piso} readOnly />
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label text-secondary" style={labelStyle}>Metraje</label>
                <input className="form-control form-control-sm" value={formatNumber(deudaAlquilerCabeceraMock.metraje)} readOnly />
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label text-secondary" style={labelStyle}>Pago Mensual</label>
                <input className="form-control form-control-sm" value={formatNumber(deudaAlquilerCabeceraMock.pagoMensual)} readOnly />
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label text-secondary" style={labelStyle}>Moneda</label>
                <input className="form-control form-control-sm" value={deudaAlquilerCabeceraMock.moneda} readOnly />
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label text-secondary" style={labelStyle}>Nro. Meses</label>
                <input className="form-control form-control-sm" value={deudaAlquilerCabeceraMock.numeroMeses} readOnly />
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label text-secondary" style={labelStyle}>Desde</label>
                <input className="form-control form-control-sm" value={deudaAlquilerCabeceraMock.desde} readOnly />
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label text-secondary" style={labelStyle}>Hasta</label>
                <input className="form-control form-control-sm" value={deudaAlquilerCabeceraMock.hasta} readOnly />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body p-4">
          <div className="row g-2 mb-3 align-items-center border-bottom pb-3">
            <div className="col-12 col-md-2">
              <button className="btn btn-primary btn-sm w-100 fw-medium d-flex align-items-center justify-content-center" type="button" style={{ fontSize: '0.82rem', height: '40px' }}>
                <i className="bi bi-gear-fill me-2 fs-6"></i>Generar Deuda
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-dark btn-sm w-100 fw-medium d-flex align-items-center justify-content-center" type="button" style={{ fontSize: '0.82rem', height: '40px' }} onClick={() => setShowModal(true)}>
                <i className="bi bi-plus-square me-2 fs-6"></i>Agregar Línea
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button className="btn btn-outline-danger btn-sm w-100 fw-medium d-flex align-items-center justify-content-center" type="button" style={{ fontSize: '0.82rem', height: '40px' }} onClick={handleDeleteLineas} disabled={selectedIndexes.size === 0}>
                <i className="bi bi-file-earmark-x me-2 fs-6"></i>Eliminar Línea
              </button>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-bordered table-sm mb-0 comprobantes-submodule-grid align-middle" style={{ fontSize: '10px' }}>
              <thead className="table-light">
                <tr>
                  <th style={{ width: '40px', textAlign: 'center' }}>
                    <input type="checkbox" className="form-check-input m-0" onChange={handleToggleAll} checked={lineas.length > 0 && selectedIndexes.size === lineas.length} />
                  </th>
                  <th>Tienda</th>
                  <th>Fecha Venc.</th>
                  <th>Desde</th>
                  <th>Hasta</th>
                  <th>Importe</th>
                  <th>Mes</th>
                  <th>Anio</th>
                </tr>
              </thead>
              <tbody>
                {lineas.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-3 text-secondary">No hay líneas de deuda.</td>
                  </tr>
                ) : (
                  lineas.map((item, idx) => (
                    <tr key={`${item.tienda}-${item.mes}-${idx}`}>
                      <td style={{ textAlign: 'center' }}>
                        <input type="checkbox" className="form-check-input m-0" checked={selectedIndexes.has(idx)} onChange={() => handleToggleSelect(idx)} />
                      </td>
                      <td style={{ textAlign: 'center' }}>{item.tienda}</td>
                      <td style={{ textAlign: 'center' }}>{item.fechaVencimiento}</td>
                      <td style={{ textAlign: 'center' }}>{item.desde}</td>
                      <td style={{ textAlign: 'center' }}>{item.hasta}</td>
                      <td className="text-end">{formatNumber(item.importe)}</td>
                      <td style={{ textAlign: 'center' }}>{item.mes}</td>
                      <td style={{ textAlign: 'center' }}>{item.anio}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ModalAgregarLineaDeuda show={showModal} onClose={() => setShowModal(false)} onAdd={handleAddLinea} />
    </>
  );
}

export default DeudaAlquilerView;
