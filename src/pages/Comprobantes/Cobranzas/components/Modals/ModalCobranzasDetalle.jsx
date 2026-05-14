import React from 'react';

function ModalCobranzasDetalle({ detalleModal, setDetalleModal, tienda, inquilino, reg, rows }) {
  if (!detalleModal) return null;

  return (
    <div className="modal d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.45)' }}>
      <div className="modal-dialog modal-lg modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header py-2">
            <h6 className="modal-title fw-bold">
              {detalleModal === 'alquileres' && 'Ver Detalle — Alquileres'}
              {detalleModal === 'mantenimiento' && 'Ver Detalle — Mantenimiento'}
              {detalleModal === 'grafico' && 'Ver Detalle con Gráfico — Alquileres'}
            </h6>
            <button type="button" className="btn-close" onClick={() => setDetalleModal(null)} />
          </div>
          <div className="modal-body">
            <div className="mb-2 small text-muted">
              <strong>Tienda:</strong> {tienda || '—'} &nbsp;
              <strong>Inquilino:</strong> {inquilino || '—'} &nbsp;
              <strong>Reg:</strong> {reg || '—'}
            </div>
            {detalleModal === 'grafico' && (
              <div className="alert alert-info small mb-3">
                <strong>Gráfico de pagos:</strong> se mostrará cuando se integre el endpoint de movimientos (<code>GET /api/movimientos</code>).
                Los datos del gráfico se construyen con el cursor <em>BARRA</em> basado en CTA_CTE y MOVIM.
              </div>
            )}
            <table className="table table-bordered table-sm small mb-3">
              <thead className="table-light">
                <tr>
                  <th>Grupo</th>
                  <th className="text-end">Total</th>
                  <th className="text-end">A Cta.</th>
                  <th className="text-end">Saldo</th>
                  <th>Moneda</th>
                </tr>
              </thead>
              <tbody>
                {detalleModal === 'mantenimiento' ? (
                  <tr>
                    <td>Mantenimiento</td>
                    <td className="text-end">{rows[1].total || '0.00'}</td>
                    <td className="text-end">{rows[1].aCta || '0.00'}</td>
                    <td className="text-end">{rows[1].saldo || '0.00'}</td>
                    <td>SOLES</td>
                  </tr>
                ) : (
                  <tr>
                    <td>Alquileres</td>
                    <td className="text-end">{rows[0].total || '0.00'}</td>
                    <td className="text-end">{rows[0].aCta || '0.00'}</td>
                    <td className="text-end">{rows[0].saldo || '0.00'}</td>
                    <td>{rows[0].moneda || '—'}</td>
                  </tr>
                )}
              </tbody>
            </table>
            <div className="alert alert-warning small mb-0">
              El detalle completo de cargos y pagos (CTA_CTE + MOVIM) se mostrará aquí cuando se implemente
              el endpoint <code>GET /api/movimientos?tienda={tienda}&amp;grupo={detalleModal === 'mantenimiento' ? 'MANTENIMIENTO' : 'ALQUILER'}</code>.
            </div>
          </div>
          <div className="modal-footer py-2">
            <button className="btn btn-secondary btn-sm" onClick={() => setDetalleModal(null)}>Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalCobranzasDetalle;
