import React, { useMemo } from 'react';
import { ButtonSpinner } from '../../../../../components/Spinner';
import { formatNumber } from '../../../../../utils/formatters';

const FMT_FECHA = (val) => {
  if (!val) return '—';
  return typeof val === 'string' ? val.split('T')[0] : String(val);
};
const FMT_MONTO = (val) => formatNumber(val, 2);

function ModalCobranzasDeudas({
  deudasModal, setDeudasModal,
  tienda, inquilino, dni,
  rows,
  movimientos = [], cargandoMovimientos = false,
}) {
  if (!deudasModal) return null;

  const orderedMovimientos = useMemo(() => {
    return [...movimientos].sort((a, b) => {
      const fa = new Date(a.fecha || 0).getTime();
      const fb = new Date(b.fecha || 0).getTime();
      return fb - fa;
    });
  }, [movimientos]);

  const { totalCargos, totalCobros } = useMemo(() => {
    let te = 0, ts = 0;
    for (const l of orderedMovimientos) {
      if (l.op === 'E') te += Number(l.monto) || 0;
      else if (l.op === 'S') ts += Number(l.monto) || 0;
    }
    return { totalCargos: te, totalCobros: ts };
  }, [orderedMovimientos]);

  const saldoFinal = totalCargos - totalCobros;

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ background: 'rgba(0,0,0,0.45)', zIndex: 1055 }}
      onClick={e => { if (e.target === e.currentTarget) setDeudasModal(null); }}
    >
      <div className="modal-dialog modal-xl modal-dialog-scrollable">
        <div className="modal-content">

          <div className="modal-header py-2 bg-danger text-white">
            <h6 className="modal-title fw-bold mb-0">
              Deudas del Cliente — Mantenimiento
            </h6>
            <button type="button" className="btn-close btn-close-white" onClick={() => setDeudasModal(null)} />
          </div>

          <div className="modal-body pb-2">
            <div className="d-flex gap-3 mb-3 small text-muted">
              <span><strong>Tienda:</strong> {tienda || '—'}</span>
              <span><strong>Inquilino:</strong> {inquilino || '—'}</span>
              {dni && <span><strong>DNI:</strong> {dni}</span>}
            </div>

            {/* Resumen de saldos */}
            <div className="row g-2 mb-3">
              <div className="col-md-4">
                <div className="card card-body py-2 text-center bg-light border-0">
                  <div className="text-muted small">Total Mantenimiento</div>
                  <div className="fw-bold">S/ {FMT_MONTO(rows?.[1]?.total)}</div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card card-body py-2 text-center bg-light border-0">
                  <div className="text-muted small">Saldo (padrón)</div>
                  <div className={`fw-bold ${Number(rows?.[1]?.saldo) > 0 ? 'text-danger' : 'text-success'}`}>
                    S/ {FMT_MONTO(rows?.[1]?.saldo)}
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card card-body py-2 text-center bg-light border-0">
                  <div className="text-muted small">Saldo (calculado)</div>
                  <div className={`fw-bold ${saldoFinal > 0 ? 'text-danger' : 'text-success'}`}>
                    S/ {FMT_MONTO(saldoFinal)}
                  </div>
                </div>
              </div>
            </div>

            <div className="alert alert-info py-2 mb-3 small">
              Deudas ordenadas por fecha. Los cargos se muestran como E, los pagos como S.
            </div>
            {/* Tabla de movimientos */}
            {cargandoMovimientos ? (
              <div className="text-center py-4 text-muted small">
                <ButtonSpinner />
                Cargando estado de cuenta…
              </div>
            ) : movimientos.length === 0 ? (
              <div className="alert alert-light text-center small">No hay movimientos de mantenimiento para este cliente.</div>
            ) : (
              <div style={{ maxHeight: '50vh', overflowY: 'auto' }}>
                <table className="table table-bordered table-sm small mb-0">
                  <thead className="table-secondary sticky-top">
                    <tr>
                      <th style={{ width: '40px' }}>Op</th>
                      <th style={{ width: '95px' }}>Fecha</th>
                      <th style={{ width: '80px' }}>Tienda</th>
                      <th style={{ width: '110px' }}>Recibo</th>
                      <th>Concepto</th>
                      <th style={{ width: '55px' }}>Mes</th>
                      <th className="text-end" style={{ width: '100px' }}>Monto</th>
                      <th style={{ width: '70px' }}>Moneda</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderedMovimientos.map((l, idx) => (
                      <tr key={idx} className={l.op === 'E' ? '' : 'table-success'}>
                        <td className="text-center fw-bold">
                          <span className={`badge ${l.op === 'E' ? 'bg-danger' : 'bg-success'}`}>
                            {l.op === 'E' ? 'Cargo' : 'Pago'}
                          </span>
                        </td>
                        <td className="text-nowrap">{FMT_FECHA(l.fecha)}</td>
                        <td className="text-nowrap">{l.tienda || '—'}</td>
                        <td className="text-nowrap">{l.recibo || '—'}</td>
                        <td>{l.concepto || '—'}</td>
                        <td className="text-center">{l.mes ?? '—'}</td>
                        <td className="text-end fw-semibold">S/ {FMT_MONTO(l.monto)}</td>
                        <td className="small text-muted">{l.moneda || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="table-light fw-bold">
                    <tr>
                      <td colSpan={6} className="text-end">Total Cargos:</td>
                      <td className="text-end text-danger">S/ {FMT_MONTO(totalCargos)}</td>
                      <td />
                    </tr>
                    <tr>
                      <td colSpan={6} className="text-end">Total Cobros:</td>
                      <td className="text-end text-success">S/ {FMT_MONTO(totalCobros)}</td>
                      <td />
                    </tr>
                    <tr className={saldoFinal > 0 ? 'table-danger' : 'table-success'}>
                      <td colSpan={6} className="text-end">Saldo:</td>
                      <td className="text-end">S/ {FMT_MONTO(saldoFinal)}</td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>

          <div className="modal-footer py-2">
            <span className="text-muted small me-auto">
              {!cargandoMovimientos && movimientos.length > 0 &&
                `${movimientos.filter(l => l.op === 'E').length} cargos · ${movimientos.filter(l => l.op === 'S').length} cobros`}
            </span>
            <button className="btn btn-secondary btn-sm" onClick={() => setDeudasModal(null)}>Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalCobranzasDeudas;
