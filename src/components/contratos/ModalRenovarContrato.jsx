import { useEffect, useState } from 'react';
import { mantenimientoService } from '../../api/services';
import { formatNumber, esDolares, sumarMeses, toLocalISODate } from '../../utils/formatters';
import { ButtonSpinner } from '../Spinner';

const fecha = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '—';
};

/** El padrón guarda «Soles» o «Dólares» (así lo graba Contratos); se respeta al cambiarla. */
const MONEDAS = [
  { valor: 'Soles', etiqueta: 'Soles (S/)' },
  { valor: 'Dólares', etiqueta: 'Dólares (US$)' },
];

/**
 * Renovar contrato (FoxPro padron_x, RENOVAR). El contrato nuevo empieza donde termina el anterior
 * con el mismo plazo y pago, que aquí se pueden cambiar. Al renovar, el nuevo queda ACTUAL con sus
 * cuotas y el anterior VENCIDO (sigue activo para cobrarle lo que deba).
 *
 * @param {object} contrato - { id, tienda, reg, nombre, fechaInicio, fechaFin, meses, pagoMensual, moneda }
 * @param {Function} onRenovado - recibe la respuesta de la API: { renovacion, message }
 */
export default function ModalRenovarContrato({ show, contrato, onClose, onRenovado }) {
  const [inicio, setInicio] = useState('');
  const [meses, setMeses] = useState('');
  const [pago, setPago] = useState('');
  const [moneda, setMoneda] = useState('Soles');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    if (!show || !contrato) return;
    const fin = contrato.fechaFin ? toLocalISODate(contrato.fechaFin) : toLocalISODate();
    setInicio(fin);
    setMeses(String(Number(contrato.meses) || ''));
    setPago(contrato.pagoMensual ? String(Number(contrato.pagoMensual)) : '');
    setMoneda(esDolares(contrato.moneda) ? 'Dólares' : 'Soles');
    setError('');
    setResultado(null);
  }, [show, contrato]);

  if (!show || !contrato) return null;

  const nMeses = Number(meses);
  const nPago = Number(pago);
  const finNuevo = inicio && Number.isInteger(nMeses) && nMeses > 0 ? sumarMeses(inicio, nMeses) : '';
  const simbolo = moneda === 'Dólares' ? 'US$' : 'S/';
  const monedaCambio = esDolares(moneda) !== esDolares(contrato.moneda);
  const valido = !!inicio && Number.isInteger(nMeses) && nMeses >= 1 && nMeses <= 120 && nPago > 0;

  const handleRenovar = async () => {
    if (!valido || guardando) return;
    setGuardando(true);
    setError('');
    try {
      const resp = await mantenimientoService.renovarPadron(contrato.id, {
        numeroMeses: nMeses,
        pagoMensual: nPago,
        fechaInicio: inicio,
        ...(monedaCambio ? { moneda } : {}),
      });
      setResultado(resp);
      onRenovado?.(resp);
    } catch (e) {
      setError(e?.response?.data?.message || 'No se pudo renovar el contrato.');
    } finally {
      setGuardando(false);
    }
  };

  const ren = resultado?.renovacion;

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header bg-primary text-white py-2">
            <h5 className="modal-title fw-bold" style={{ fontSize: '0.95rem' }}>
              <i className="bi bi-arrow-repeat me-2" />RENOVAR CONTRATO
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} disabled={guardando} aria-label="Cerrar" />
          </div>

          {!resultado ? (
            <>
              <div className="modal-body">
                <div className="border rounded p-2 mb-3 bg-light small">
                  <div className="fw-semibold">{contrato.nombre}</div>
                  <div className="text-muted">
                    Tienda <strong>{contrato.tienda}</strong> · Reg {contrato.reg ?? '—'} · {fecha(contrato.fechaInicio)} – {fecha(contrato.fechaFin)}
                    {' · '}{contrato.meses} mes(es) de {esDolares(contrato.moneda) ? 'US$' : 'S/'} {formatNumber(contrato.pagoMensual)}
                  </div>
                </div>

                <div className="row g-2">
                  <div className="col-6">
                    <label className="form-label small fw-semibold mb-1" htmlFor="ren-inicio">Inicio del contrato nuevo</label>
                    <input id="ren-inicio" type="date" className="form-control form-control-sm" value={inicio}
                           onChange={(e) => setInicio(e.target.value)} />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold mb-1" htmlFor="ren-meses">Plazo (meses)</label>
                    <input id="ren-meses" type="number" min="1" max="120" step="1" className="form-control form-control-sm"
                           value={meses} onChange={(e) => setMeses(e.target.value)} />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold mb-1" htmlFor="ren-pago">Pago mensual</label>
                    <div className="input-group input-group-sm">
                      <span className="input-group-text">{simbolo}</span>
                      <input id="ren-pago" type="number" min="0.01" step="0.01" className="form-control"
                             value={pago} onChange={(e) => setPago(e.target.value)} />
                    </div>
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold mb-1" htmlFor="ren-moneda">Moneda</label>
                    <select id="ren-moneda" className="form-select form-select-sm" value={moneda} onChange={(e) => setMoneda(e.target.value)}>
                      {MONEDAS.map((m) => <option key={m.valor} value={m.valor}>{m.etiqueta}</option>)}
                    </select>
                  </div>
                </div>

                {valido && (
                  <div className="alert alert-info py-2 small mt-3 mb-0">
                    <div>
                      Contrato nuevo del <strong>{fecha(inicio)}</strong> al <strong>{fecha(finNuevo)}</strong>:
                      {' '}{nMeses} cuota(s) de <strong>{simbolo} {formatNumber(nPago)}</strong>
                      {' '}(total {simbolo} {formatNumber(nMeses * nPago)}).
                    </div>
                    <div className="mt-1">
                      El contrato nuevo queda <strong>ACTUAL</strong> y el Reg {contrato.reg ?? 'actual'} pasa a <strong>VENCIDO</strong>;
                      lo que deba se le sigue cobrando.
                    </div>
                  </div>
                )}
                {!valido && (
                  <div className="text-danger small mt-2">Indique la fecha de inicio, un plazo de 1 a 120 meses y el pago mensual.</div>
                )}
                {error && <div className="alert alert-danger py-2 small mt-3 mb-0">{error}</div>}
              </div>

              <div className="modal-footer py-2">
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onClose} disabled={guardando}>Cancelar</button>
                <button type="button" className="btn btn-sm btn-primary" onClick={handleRenovar} disabled={!valido || guardando}>
                  {guardando ? <><ButtonSpinner />Renovando…</> : <><i className="bi bi-arrow-repeat me-1" />Renovar</>}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="modal-body">
                <div className="text-center mb-3">
                  <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '2.2rem' }} />
                  <div className="fw-bold mt-1">EL REGISTRO GENERADO ES {ren?.reg ?? '—'}</div>
                </div>
                <div className="small">
                  <div>Tienda <strong>{ren?.tienda || contrato.tienda}</strong> · del {fecha(ren?.fechaInicio)} al {fecha(ren?.fechaFin)}</div>
                  <div>{ren?.numeroMeses} mes(es) de {esDolares(ren?.moneda) ? 'US$' : 'S/'} {formatNumber(ren?.pagoMensual)}</div>
                  <div className="mt-2">
                    {ren?.cuotasGeneradas > 0
                      ? <span className="text-success"><i className="bi bi-list-check me-1" />Se generaron {ren.cuotasGeneradas} cuota(s) por cobrar.</span>
                      : <span className="text-warning"><i className="bi bi-exclamation-triangle me-1" />No se generaron cuotas.</span>}
                  </div>
                  <div className="text-muted mt-1">El contrato anterior (Reg {ren?.regAnterior ?? contrato.reg}) quedó VENCIDO.</div>
                  {ren?.aviso && <div className="alert alert-warning py-2 mt-2 mb-0">{ren.aviso}</div>}
                </div>
              </div>
              <div className="modal-footer py-2">
                <button type="button" className="btn btn-sm btn-primary" onClick={onClose}>Aceptar</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
