import React from 'react';

const FMT_NUM  = (val, dec = 2) => (val != null ? Number(val).toFixed(dec) : '—');
const FMT_DATE = (val) => {
  if (!val) return '—';
  const s = typeof val === 'string' ? val.split('T')[0] : '';
  return s || '—';
};

function ModalCobranzasRatios({ open, onClose, data, cargando, titulo = 'Reporte de RATIOS' }) {
  if (!open) return null;

  return (
    <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-xl modal-dialog-scrollable">
        <div className="modal-content">

          <div className="modal-header bg-primary text-white py-2">
            <h6 className="modal-title fw-bold mb-0">
              <i className="bi bi-graph-up me-2"></i>{titulo}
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
                      <th className="text-end">Total</th>
                      <th className="text-end">A Cta.</th>
                      <th className="text-end">Saldo</th>
                      <th className="text-center">Estado</th>
                      <th className="text-end">R1</th>
                      <th className="text-end">R2</th>
                      <th className="text-end fw-bold">R3</th>
                      <th className="text-center">Periodo</th>
                      <th className="text-end">Final</th>
                      <th className="text-center">Vencimiento</th>
                    </tr>
                  </thead>
                  <tbody>
                    {!data.length ? (
                      <tr>
                        <td colSpan={15} className="text-center text-muted py-4">Sin resultados</td>
                      </tr>
                    ) : data.map((item, idx) => {
                      const isDolares = Number(item.totalDolares || 0) > 0;
                      const total     = isDolares ? item.totalDolares : item.totalSoles;
                      const saldo     = isDolares ? item.saldoDolares : item.saldoSoles;
                      const final_    = isDolares ? Number(item.r3Dolares || 0) : Number(item.r3Soles || 0);
                      const cancelado = item.estado === 'CANCELADO';
                      return (
                        <tr key={idx} className={cancelado ? 'table-success' : ''}>
                          <td className="text-muted">{idx + 1}</td>
                          <td className="fw-semibold text-primary text-nowrap">{item.tienda}</td>
                          <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                              title={item.nombre}>{item.nombre}</td>
                          <td className="text-center">{item.meses}</td>
                          <td className="text-end">{FMT_NUM(item.mensual)}</td>
                          <td className="text-end">{FMT_NUM(total)}</td>
                          <td className="text-end">{FMT_NUM(item.aCuenta)}</td>
                          <td className="text-end fw-semibold">{FMT_NUM(saldo)}</td>
                          <td className="text-center">
                            <span className={`badge ${cancelado ? 'bg-success' : 'bg-danger'}`}>
                              {item.estado || '—'}
                            </span>
                          </td>
                          <td className="text-end">{FMT_NUM(item.r1, 4)}</td>
                          <td className="text-end">{FMT_NUM(item.r2, 4)}</td>
                          <td className="text-end fw-bold text-danger">{FMT_NUM(item.r3, 4)}</td>
                          <td className="text-center">{item.periodo > 0 ? item.periodo : '—'}</td>
                          <td className="text-end fw-semibold">{FMT_NUM(final_)}</td>
                          <td className="text-center text-nowrap">{FMT_DATE(item.vencimiento)}</td>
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

export default ModalCobranzasRatios;
