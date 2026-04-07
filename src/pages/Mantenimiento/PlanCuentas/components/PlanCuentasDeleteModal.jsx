import React from 'react';

function PlanCuentasDeleteModal({ show, onHide, onConfirm, selected }) {
  if (!show) return null;
  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header bg-danger text-white">
            <h5 className="modal-title fw-bold">Eliminar Concepto</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onHide}></button>
          </div>
          <div className="modal-body">
            <p>¿Está seguro que desea eliminar el concepto <b>{selected?.cuenta}</b> (código: <b>{selected?.codigo}</b>)?</p>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onHide}>Cancelar</button>
            <button className="btn btn-danger" onClick={onConfirm}>Eliminar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PlanCuentasDeleteModal;
