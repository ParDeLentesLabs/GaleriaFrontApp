import React from 'react';
import { useControlCobranza } from './hooks/useControlCobranza';
import ControlCobranzaForm from './components/ControlCobranzaForm';
import ControlCobranzaTable from './components/ControlCobranzaTable';

function ControlCobranzaUsuariosView({ onBack }) {
  const hooks = useControlCobranza();

  return (
    <div className="control-cobranza-module position-relative">
      <ControlCobranzaForm 
        usuario={hooks.usuario}
        setUsuario={hooks.setUsuario}
        estadoMarcado={hooks.estadoMarcado}
        setEstadoMarcado={hooks.setEstadoMarcado}
        tipoConcepto={hooks.tipoConcepto}
        setTipoConcepto={hooks.setTipoConcepto}
      />
      
      <ControlCobranzaTable rows={hooks.rows} />

      <div className="card-footer bg-transparent d-flex justify-content-between py-3 border-0 mt-2 px-0">
        <div className="d-flex gap-2">
          <button type="button" className="btn btn-outline-secondary px-4 fw-semibold border-2" style={{ height: '40px' }}>
            <i className="bi bi-eye me-2"></i>MOSTRAR
          </button>
        </div>
        
        <div className="d-flex gap-2">
          <button type="button" className="btn btn-outline-dark px-4 fw-semibold border-2" style={{ height: '40px' }} onClick={onBack}>
            <i className="bi bi-box-arrow-left me-2"></i>SALIR
          </button>
          <button type="button" className="btn btn-primary px-5 fw-bold shadow-sm" style={{ backgroundColor: '#0d6efd', height: '40px' }}>
            <i className="bi bi-save me-2"></i>GRABAR
          </button>
        </div>
      </div>
    </div>
  );
}

export default ControlCobranzaUsuariosView;
