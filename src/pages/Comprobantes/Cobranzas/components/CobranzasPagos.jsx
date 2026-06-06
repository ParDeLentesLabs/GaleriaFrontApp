import React, { useRef } from 'react';

function CobranzasPagos({
  rows,
  updateRow,
  obs, setObs,
  nota, setNota,
  chkAceptar, setChkAceptar,
  handleGrabarAlquileres,
  handleGrabarMantenimiento,
  setDetalleModal,
  grabando,
  pedirConfirmacion,
}) {
  const pagosAlqRef = useRef(null);

  const handleNumericKeyDown = (e) => {
    if (!/^[0-9.]$/.test(e.key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'].includes(e.key)) {
      e.preventDefault();
    }
  };

  const handlePagosAlqKeyDown = (e) => {
    if (e.key !== 'Enter') return;
    const pagos = parseFloat(rows[0].pagos) || 0;
    const tc = parseFloat(rows[0].tipoCambio) || 0;
    if (pagos > 0 && tc > 0) {
      updateRow(0, 'soles', String(Math.round(pagos * tc * 100) / 100));
    }
  };

  const handleTCambioKeyDown = (e) => {
    if (e.key !== 'Enter') return;
    const pagos = parseFloat(rows[0].pagos) || 0;
    const tc = parseFloat(rows[0].tipoCambio) || 0;
    const soles = parseFloat(rows[0].soles) || 0;
    if (tc === 0) return;
    if (soles > 0) {
      updateRow(0, 'pagos', String(Math.round((soles / tc) * 100) / 100));
    } else {
      updateRow(0, 'soles', String(Math.round(pagos * tc * 100) / 100));
    }
  };

  const handleSolesKeyDown = (e) => {
    if (e.key !== 'Enter') return;
    const pagos = parseFloat(rows[0].pagos) || 0;
    const tc = parseFloat(rows[0].tipoCambio) || 0;
    const soles = parseFloat(rows[0].soles) || 0;
    if (tc === 0) return;
    if (soles > 0) {
      updateRow(0, 'pagos', String(Math.round((soles / tc) * 100) / 100));
    } else {
      updateRow(0, 'soles', String(Math.round(pagos * tc * 100) / 100));
    }
  };

  return (
    <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
      <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">DETALLE DE PAGOS</h6>
      <div className="table-responsive">
        <table className="table table-bordered table-sm align-middle mb-0">
          <thead className="table-light text-center align-middle">
            <tr>
              <th style={{ width: '15%' }}>Grupo</th>
              <th style={{ width: '9%' }}>Total ($)</th>
              <th style={{ width: '9%' }}>A Cta. ($)</th>
              <th style={{ width: '9%' }}>Saldo ($)</th>
              <th style={{ width: '9%' }}>Detalle</th>
              <th style={{ width: '8%' }} className="text-danger">Pagos<br />2</th>
              <th style={{ width: '12%' }}>Moneda</th>
              <th style={{ width: '8%' }} className="text-danger">T.Cambio<br />1</th>
              <th style={{ width: '8%' }} className="text-danger">Soles<br />2</th>
              <th colSpan="2">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="fw-bold text-primary text-center">Alquileres</td>
              <td><input type="text" className="form-control form-control-sm text-end" value={rows[0].total} onChange={e => updateRow(0, 'total', e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} /></td>
              <td><input type="text" className="form-control form-control-sm text-end" value={rows[0].aCta} onChange={e => updateRow(0, 'aCta', e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} /></td>
              <td><input type="text" className={`form-control form-control-sm text-end fw-bold ${parseFloat(rows[0].saldo) > 0 ? 'border-warning text-danger bg-warning bg-opacity-10' : 'text-primary'}`} value={rows[0].saldo} onChange={e => updateRow(0, 'saldo', e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} /></td>
              <td className="text-center"><button className="btn btn-link btn-sm text-decoration-none py-0" onClick={() => setDetalleModal('alquileres')}>Ver Detalle</button></td>
              <td><input type="text" ref={pagosAlqRef} className={`form-control form-control-sm text-end fw-bold ${parseFloat(rows[0].pagos) > 0 ? 'border-success text-success' : ''}`} value={rows[0].pagos} onChange={e => updateRow(0, 'pagos', e.target.value)} onKeyDown={handlePagosAlqKeyDown} onFocus={(e) => e.target.select()} /></td>
              <td>
                <select className="form-select form-select-sm" value={rows[0].moneda} onChange={e => updateRow(0, 'moneda', e.target.value)}>
                  <option value="DOLARES">DOLARES</option>
                  <option value="SOLES">SOLES</option>
                </select>
              </td>
              <td><input type="text" className="form-control form-control-sm text-end" value={rows[0].tipoCambio} onChange={e => updateRow(0, 'tipoCambio', e.target.value)} onKeyDown={handleTCambioKeyDown} onFocus={(e) => e.target.select()} /></td>
              <td><input type="text" className="form-control form-control-sm text-end" value={rows[0].soles} onChange={e => updateRow(0, 'soles', e.target.value)} onKeyDown={handleSolesKeyDown} onFocus={(e) => e.target.select()} /></td>
              <td className="text-center">
                <button
                  className="btn btn-outline-danger btn-sm py-0 rounded-pill px-3"
                  onClick={() => pedirConfirmacion('alquiler')}
                  disabled={grabando}
                >
                  {grabando
                    ? <span className="spinner-border spinner-border-sm" role="status" />
                    : 'Grabar'
                  }
                </button>
              </td>
              <td className="text-center"><button className="btn btn-outline-secondary btn-sm py-0 rounded-pill px-3" onClick={() => setDetalleModal('grafico')}>Ver Gráfico</button></td>
            </tr>
            <tr>
              <td className="fw-bold text-primary text-center">Mantenimiento</td>
              <td><input type="text" className="form-control form-control-sm text-end" value={rows[1].total} onChange={e => updateRow(1, 'total', e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} /></td>
              <td><input type="text" className="form-control form-control-sm text-end" value={rows[1].aCta} onChange={e => updateRow(1, 'aCta', e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} /></td>
              <td><input type="text" className="form-control form-control-sm text-end text-primary fw-bold" value={rows[1].saldo} onChange={e => updateRow(1, 'saldo', e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} /></td>
              <td className="text-center"><button className="btn btn-link btn-sm text-decoration-none py-0" onClick={() => setDetalleModal('mantenimiento')}>Ver Detalle</button></td>
              <td><input type="text" className="form-control form-control-sm text-end" value={rows[1].pagos} onChange={e => updateRow(1, 'pagos', e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} /></td>
              <td></td>
              <td colSpan="2" className="align-middle">
                <div className="d-flex align-items-center justify-content-end gap-2 pe-1">
                  <span className="fw-bold">Dscto.:</span>
                  <input type="text" className="form-control form-control-sm text-end" style={{ width: '60px' }} value={rows[1].tipoCambio} onChange={e => updateRow(1, 'tipoCambio', e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={handleNumericKeyDown} />
                </div>
              </td>
              <td className="text-center">
                <button
                  className="btn btn-outline-danger btn-sm py-0 rounded-pill px-3"
                  onClick={() => pedirConfirmacion('mantenimiento')}
                  disabled={grabando}
                >
                  {grabando
                    ? <span className="spinner-border spinner-border-sm" role="status" />
                    : 'Grabar'
                  }
                </button>
              </td>
              <td></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="row g-3 mt-2">
        <div className="col-md-9">
          <div className="d-flex align-items-center mb-2">
            <label className="form-label fw-semibold small me-2 mb-0" style={{ width: '45px' }}>Obs.:</label>
            <input type="text" className="form-control form-control-sm" value={obs} onChange={e => setObs(e.target.value)} />
          </div>
          <div className="d-flex align-items-center">
            <label className="form-label fw-semibold small me-2 mb-0" style={{ width: '45px' }}>Nota :</label>
            <input type="text" className="form-control form-control-sm" value={nota} onChange={e => setNota(e.target.value)} />
          </div>
        </div>
        <div className="col-md-3 d-flex align-items-center justify-content-end">
          <div className="form-check d-flex align-items-center gap-2 mb-0">
            <input className="form-check-input m-0" style={{ width: '18px', height: '18px' }} type="checkbox" id="chkAceptarPagos" checked={chkAceptar} onChange={e => setChkAceptar(e.target.checked)} />
            <label className="form-check-label fw-bold text-secondary" htmlFor="chkAceptarPagos" style={{ whiteSpace: 'nowrap' }}>
              ACEPTAR SALDOS
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CobranzasPagos;
