import React from 'react';

function CobranzasSearch({
  recibo, setRecibo,
  fecha,
  tienda, setTienda,
  inquilino,
  dni, setDni,
  nMeses, setNMeses,
  pagoMensual, setPagoMensual,
  reg, setReg,
  piso, setPiso,
  fInicio, setFInicio,
  fFinal, setFFinal,
  buscando,
  handleReciboKeyDown,
  handleTiendaKeyDown,
  onOpenTiendaModal,
  onOpenDniModal,
}) {
  return (
    <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
      <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">DATOS DEL RECIBO</h6>
      <div className="row g-3 align-items-end">
        <div className="col-md-2">
          <label className="form-label fw-semibold small">Recibo:</label>
          <input type="text" className="form-control form-control-sm" value={recibo} onChange={e => setRecibo(e.target.value)} onKeyDown={handleReciboKeyDown} disabled={buscando} />
        </div>
        <div className="col-md-2">
          <label className="form-label fw-semibold small">Fecha:</label>
          <div className="input-group input-group-sm">
            <input type="date" className="form-control" value={fecha} readOnly />
            <span className="input-group-text bg-light text-secondary"><i className="bi bi-calendar3"></i></span>
          </div>
        </div>
        <div className="col-md-2">
          <label className="form-label fw-semibold small">Tienda:</label>
          <div className="input-group input-group-sm">
            <input
              type="text"
              className={`form-control fw-bold bg-white ${inquilino ? 'border-success text-success' : 'border-primary text-primary'}`}
              value={tienda}
              onChange={e => setTienda(e.target.value)}
              onKeyDown={handleTiendaKeyDown}
              disabled={buscando}
              title="Escribe el código y pulsa Enter, o haz clic en 🔍 para buscar"
            />
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={onOpenTiendaModal}
              disabled={buscando}
              title="Seleccionar tienda"
            >
              <i className="bi bi-search"></i>
            </button>
          </div>
        </div>
        <div className="col-md-2">
          <label className="form-label fw-semibold small">D.N.I.:</label>
          <div className="input-group input-group-sm">
            <input
              type="text"
              className="form-control border-primary fw-bold text-primary bg-white"
              value={dni}
              onChange={e => setDni(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={onOpenDniModal}
              disabled={buscando}
              title="Buscar DNI/RUC"
            >
              <i className="bi bi-person-badge"></i>
            </button>
          </div>
        </div>
        <div className="col-md-1">
          <label className="form-label fw-semibold small">N° Meses:</label>
          <input type="text" className="form-control form-control-sm text-end" value={nMeses} onChange={e => setNMeses(e.target.value)} onFocus={(e) => e.target.select()} placeholder="0" />
        </div>
        <div className="col-md-1">
          <label className="form-label fw-semibold small">Pago/Mes:</label>
          <input type="text" className="form-control form-control-sm text-end" value={pagoMensual} onChange={e => setPagoMensual(e.target.value)} onFocus={(e) => e.target.select()} placeholder="0.00" />
        </div>
        <div className="col-md-2">
          <label className="form-label d-none d-md-block">&nbsp;</label>
          <button className="btn btn-primary btn-sm w-100 fw-bold">PASO</button>
        </div>
      </div>

      <div className="row g-3 mt-1">
        <div className="col-md-4">
          <label className="form-label fw-semibold small">Inquilino:</label>
          <input type="text" className="form-control form-control-sm text-primary fw-bold border-primary bg-white" value={inquilino} onChange={e => setInquilino(e.target.value)} readOnly />
        </div>
        <div className="col-md-2">
          <label className="form-label fw-semibold small">Reg:</label>
          <input type="text" className="form-control form-control-sm text-center border-primary fw-bold text-primary bg-white" value={reg} onChange={e => setReg(e.target.value)} readOnly />
        </div>
        <div className="col-md-2">
          <label className="form-label fw-semibold small">Nivel:</label>
          <input type="text" className="form-control form-control-sm text-center text-primary border-primary fw-bold bg-white" value={piso} onChange={e => setPiso(e.target.value)} readOnly />
        </div>
        <div className="col-md-2">
          <label className="form-label fw-semibold small">Fecha Inicio:</label>
          <div className="input-group input-group-sm">
            <input type="date" className="form-control border-end-0 pe-0" value={fInicio.includes('/') ? fInicio.split('/').reverse().join('-') : fInicio} onChange={e => setFInicio(e.target.value)} />
            <span className="input-group-text bg-white border-start-0 text-secondary"><i className="bi bi-calendar3"></i></span>
          </div>
        </div>
        <div className="col-md-2">
          <label className="form-label fw-semibold small">Fecha Fin:</label>
          <div className="input-group input-group-sm">
            <input type="date" className="form-control border-end-0 pe-0" value={fFinal.includes('/') ? fFinal.split('/').reverse().join('-') : fFinal} onChange={e => setFFinal(e.target.value)} />
            <span className="input-group-text bg-white border-start-0 text-secondary"><i className="bi bi-calendar3"></i></span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CobranzasSearch;
