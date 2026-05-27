import React from 'react';

const FMT_NUM  = (val, dec = 2) => (val != null ? Number(val).toFixed(dec) : '—');

function ModalCobranzasSaldos({ open, onClose, data, cargando }) {
  if (!open) return null;

  return (
    <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-xl modal-dialog-scrollable">
        <div className="modal-content">

          <div className="modal-header bg-primary text-white py-2">
            <h6 className="modal-title fw-bold mb-0">
              <i className="bi bi-table me-2"></i>Reporte SALDOS
            </h6>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          <div className="modal-body p-0">
            {cargando ? (
              <div className="d-flex justify-content-center align-items-center py-5">
                <span className="spinner-border text-primary" role="status" />
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="table table-sm table-striped table-bordered mb-0" style={{ fontSize: '0.8rem' }}>
                  <thead className="table-primary" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                    <tr>
                      <th>#</th>
                      <th>Tienda</th>
                      <th>Nombre</th>
                      <th className="text-center">Meses</th>
                      <th className="text-end">Mensual</th>
                      <th className="text-end">Total S</th>
                      <th className="text-end">Total D</th>
                      <th className="text-end">A Cuenta</th>
                      <th className="text-end">Saldo S</th>
                      <th className="text-end">Saldo D</th>
                      <th className="text-center">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {!data.length ? (
                      <tr>
                        <td colSpan={11} className="text-center text-muted py-4">Sin resultados</td>
                      </tr>
                    ) : data.map((item, idx) => {
                      const cancelado = item.estado === 'CANCELADO';
                      return (
                        <tr key={idx} className={cancelado ? 'table-success' : ''}>
                          <td className="text-muted">{idx + 1}</td>
                          <td className="fw-semibold text-primary text-nowrap">{item.tienda}</td>
                          <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                              title={item.nombre}>{item.nombre}</td>
                          <td className="text-center">{item.meses}</td>
                          <td className="text-end">{FMT_NUM(item.mensual)}</td>
                          <td className="text-end">{FMT_NUM(item.totalSoles)}</td>
                          <td className="text-end">{FMT_NUM(item.totalDolares)}</td>
                          <td className="text-end">{FMT_NUM(item.aCuenta)}</td>
                          <td className="text-end fw-semibold">{FMT_NUM(item.saldoSoles)}</td>
                          <td className="text-end fw-semibold">{FMT_NUM(item.saldoDolares)}</td>
                          <td className="text-center">
                            <span className={`badge ${cancelado ? 'bg-success' : 'bg-danger'}`}>
                              {item.estado || '—'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="modal-footer py-2">
            <span className="text-muted small me-auto">{data.length} registro(s)</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
              <i className="bi bi-x-lg me-1"></i>Cerrar
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default ModalCobranzasSaldos;
