import React from 'react';
import { useCobranzas } from './hooks/useCobranzas';
import CobranzasSearch from './components/CobranzasSearch';
import CobranzasPagos from './components/CobranzasPagos';
import CobranzasRatios from './components/CobranzasRatios';
import ModalCobranzasDetalle from './components/Modals/ModalCobranzasDetalle';
import ModalCobranzasDeudas from './components/Modals/ModalCobranzasDeudas';
import './Cobranzas.css';

function CobranzasPage({ onBack, tiendaData }) {
  const hooks = useCobranzas(tiendaData);

  return (
    <div className="cobranzas-module position-relative">

      <div className="row">
        <div className="col-12">
          <CobranzasSearch {...hooks} />
          <CobranzasPagos {...hooks} />
          <CobranzasRatios {...hooks} />
        </div>
      </div>

      <div className="card-footer bg-transparent d-flex justify-content-between py-3 border-0 mt-2">
        <button type="button" className="btn btn-outline-secondary px-4 fw-semibold border-2" onClick={hooks.handleNuevo}>
          <i className="bi bi-file-earmark me-2"></i>NUEVO
        </button>
        <button type="button" className="btn btn-primary px-5 fw-bold shadow-sm" style={{ backgroundColor: '#0d6efd' }} onClick={() => alert('Opción Grabar/Imprimir seleccionada')}>
          <i className="bi bi-save me-2"></i>GRABAR / IMPRIMIR
        </button>
      </div>

      <ModalCobranzasDetalle 
        detalleModal={hooks.detalleModal}
        setDetalleModal={hooks.setDetalleModal}
        tienda={hooks.tienda}
        inquilino={hooks.inquilino}
        reg={hooks.reg}
        rows={hooks.rows}
      />
      
      <ModalCobranzasDeudas 
        deudasModal={hooks.deudasModal}
        setDeudasModal={hooks.setDeudasModal}
        tienda={hooks.tienda}
        inquilino={hooks.inquilino}
      />
    </div>
  );
}

export default CobranzasPage;
