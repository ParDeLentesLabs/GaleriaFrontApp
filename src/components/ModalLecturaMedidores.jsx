import React from 'react';

function ModalLecturaMedidores({ show, onClose, lecturas }) {
  if (!show) return null;

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header bg-primary text-white border-0 py-3">
            <h5 className="modal-title fs-6 fw-bold mb-0 d-flex align-items-center">
              <i className="bi bi-speedometer2 me-2"></i>Lectura de Medidores por Mes
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} aria-label="Close"></button>
          </div>
          <div className="modal-body p-4 bg-light">
            <div className="table-responsive bg-white rounded shadow-sm border border-light" style={{ maxHeight: '400px' }}>
              <table className="table table-bordered table-hover table-sm align-middle mb-0" style={{ fontSize: '0.85rem' }}>
                <thead className="table-light text-center" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                  <tr>
                    <th>TIENDA</th>
                    <th>Lec.Ant.</th>
                    <th>Lec.Act.</th>
                    <th>Consumo(KW)</th>
                  </tr>
                </thead>
                <tbody>
                  {lecturas && lecturas.length > 0 ? (
                    lecturas.map((item, index) => (
                      <tr key={index}>
                        <td className="text-center">{item.tienda} - {item.piso}</td>
                        <td className="text-end">{Number(item.lecturaAnterior).toFixed(2)}</td>
                        <td className="text-end">{Number(item.lecturaActual).toFixed(2)}</td>
                        <td className="text-end fw-bold text-primary">{Number(item.consumo).toFixed(2)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center text-secondary py-3">No hay lecturas disponibles.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <div className="modal-footer border-0 bg-white pt-3 pb-3 px-4 justify-content-end">
            <div className="row g-2 w-100 justify-content-end m-0">
              <div className="col-12 col-sm-auto p-0">
                <button type="button" className="btn btn-outline-dark w-100 d-flex align-items-center justify-content-center fw-medium px-4" style={{ height: '40px' }} onClick={onClose}>
                  <i className="bi bi-door-open me-2 fs-6"></i>Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalLecturaMedidores;
