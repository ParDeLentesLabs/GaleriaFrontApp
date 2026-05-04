import { useEffect, useState } from 'react';
import '../styles/pages/MemoPadron.css';

const defaultNota = 'NOTA: SE LE ADJUNTA EL ESTADO DE CUENTA CORRIENTE PARA UN MAYOR ENTENDIMIENTO';

function getToday() {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  return `${day}/${month}/${year}`;
}

function ModalMemoPadron({ show, onClose }) {
  const [fecha, setFecha] = useState(getToday());
  const [r3Desde, setR3Desde] = useState('');
  const [r3Hasta, setR3Hasta] = useState('');
  const [incluyeAgrupa, setIncluyeAgrupa] = useState(false);
  const [numeroMemo, setNumeroMemo] = useState('');
  const [incluyeEstadoCuenta, setIncluyeEstadoCuenta] = useState(false);
  const [notaActiva, setNotaActiva] = useState(false);
  const [nota, setNota] = useState(defaultNota);

  useEffect(() => {
    if (!show) {
      return;
    }

    setFecha(getToday());
  }, [show]);

  if (!show) {
    return null;
  }

  return (
    <div className="modal fade show d-block print-modal-backdrop" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
      <div className="modal-dialog modal-lg modal-dialog-scrollable">
        <div className="modal-content memo-modal">
          <div className="modal-header">
            <h5 className="modal-title">Memorandum</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <div className="row g-3">
              <div className="col-12 col-md-4">
                <label className="form-label" htmlFor="memo-fecha">Fecha</label>
                <input
                  id="memo-fecha"
                  type="text"
                  className="form-control form-control-sm"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                />
              </div>
              <div className="col-12 col-md-8">
                <label className="form-label">R3 -&gt; Desde / Hasta</label>
                <div className="d-flex gap-2">
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    value={r3Desde}
                    onChange={(e) => setR3Desde(e.target.value)}
                  />
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    value={r3Hasta}
                    onChange={(e) => setR3Hasta(e.target.value)}
                  />
                </div>
              </div>
              <div className="col-12">
                <div className="form-check">
                  <input
                    id="memo-agrupa"
                    className="form-check-input"
                    type="checkbox"
                    checked={incluyeAgrupa}
                    onChange={(e) => setIncluyeAgrupa(e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="memo-agrupa">
                    Incluye y agrupa saldos contratos vencidos
                  </label>
                </div>
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label" htmlFor="memo-numero">Nro de Memorandum</label>
                <input
                  id="memo-numero"
                  type="text"
                  className="form-control form-control-sm"
                  value={numeroMemo}
                  onChange={(e) => setNumeroMemo(e.target.value)}
                />
              </div>
              <div className="col-12 col-md-8 d-flex align-items-end">
                <div className="form-check">
                  <input
                    id="memo-estado"
                    className="form-check-input"
                    type="checkbox"
                    checked={incluyeEstadoCuenta}
                    onChange={(e) => setIncluyeEstadoCuenta(e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="memo-estado">
                    Incluye estado de cuenta
                  </label>
                </div>
              </div>
              <div className="col-12">
                <div className="form-check mb-2">
                  <input
                    id="memo-nota"
                    className="form-check-input"
                    type="checkbox"
                    checked={notaActiva}
                    onChange={(e) => setNotaActiva(e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="memo-nota">
                    Nota
                  </label>
                </div>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                  disabled={!notaActiva}
                />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
              Cerrar
            </button>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              Imprimir
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalMemoPadron;
