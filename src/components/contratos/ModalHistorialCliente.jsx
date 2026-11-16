import { useEffect, useState } from 'react';
import { mantenimientoService } from '../../api/services';
import { formatNumber, esDolares } from '../../utils/formatters';
import { ButtonSpinner } from '../Spinner';

/** 'AAAA-MM-DD…' → 'DD/MM/AAAA' sin pasar por la zona horaria del navegador. */
const fecha = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '—';
};

const fmt = (v) => formatNumber(v, 2);
const simbolo = (moneda) => (esDolares(moneda) ? 'US$' : 'S/');

function BadgeSituacion({ situacion, activo }) {
  if (String(activo ?? '').toUpperCase() === 'N') return <span className="badge bg-secondary">DE BAJA</span>;
  const s = String(situacion ?? '').toUpperCase();
  if (s === 'ACTUAL') return <span className="badge bg-success">ACTUAL</span>;
  if (s === 'FUTURO') return <span className="badge bg-warning text-dark">A FUTURO</span>;
  if (s === 'VENCIDO') return <span className="badge bg-danger">VENCIDO</span>;
  return <span className="badge bg-light text-dark border">{s || 'SIN SITUACIÓN'}</span>;
}

function TablaContratos({ contratos, resaltarPadronId }) {
  if (contratos.length === 0) {
    return <div className="text-muted small fst-italic px-2 py-3">No hay contratos.</div>;
  }

  return (
    <div className="table-responsive">
      <table className="table table-sm table-bordered align-middle mb-0" style={{ fontSize: '0.78rem' }}>
        <thead className="table-light">
          <tr>
            <th>Tienda</th>
            <th className="text-center">Reg</th>
            <th>Inquilino</th>
            <th className="text-center">Período</th>
            <th className="text-center">Meses</th>
            <th className="text-end">Mensual</th>
            <th className="text-end">Total</th>
            <th className="text-end">Pagado</th>
            <th className="text-end">Saldo</th>
            <th className="text-end" title="Meses vencidos sin pagar">R3</th>
            <th className="text-end">Vencido</th>
            <th className="text-center">Situación</th>
            <th>Renovación</th>
          </tr>
        </thead>
        <tbody>
          {contratos.map(({ situacion: s, ...c }) => {
            const sim = simbolo(s.moneda);
            const total = (s.totalSoles || 0) + (s.totalDolares || 0);
            const saldo = (s.saldoSoles || 0) + (s.saldoDolares || 0);
            const vencido = (s.r3Soles || 0) + (s.r3Dolares || 0);
            const esElConsultado = s.padronId === resaltarPadronId;
            return (
              <tr key={s.padronId} className={esElConsultado ? 'table-primary' : undefined}>
                <td className="fw-semibold">{s.tienda}</td>
                <td className="text-center">{s.reg}</td>
                <td>{s.nombre}</td>
                <td className="text-center text-nowrap">{fecha(s.fechaInicio)} – {fecha(s.fechaFin)}</td>
                <td className="text-center">{s.meses}</td>
                <td className="text-end text-nowrap">{sim} {fmt(s.mensual)}</td>
                <td className="text-end text-nowrap">{fmt(total)}</td>
                <td className="text-end text-nowrap">{fmt(s.aCuenta)}</td>
                <td className={`text-end text-nowrap fw-semibold ${saldo > 0.005 ? 'text-danger' : 'text-success'}`}>
                  {saldo > 0.005 ? fmt(saldo) : 'CANCELADO'}
                </td>
                <td className="text-end">{fmt(s.r3)}</td>
                <td className={`text-end text-nowrap ${vencido > 0.005 ? 'text-danger fw-semibold' : 'text-muted'}`}>{fmt(vencido)}</td>
                <td className="text-center"><BadgeSituacion situacion={s.situacion} activo={s.activo} /></td>
                <td className="small">
                  {c.renovadoDesdeReg != null && (
                    <div>
                      <i className="bi bi-arrow-return-right me-1" />Renueva el Reg {c.renovadoDesdeReg}
                      {c.fechaRenovacion ? ` (${fecha(c.fechaRenovacion)}${c.usuarioRenovacion ? `, ${c.usuarioRenovacion}` : ''})` : ''}
                    </div>
                  )}
                  {c.renovadoEnReg != null && (
                    <div className="text-muted"><i className="bi bi-arrow-repeat me-1" />Renovado en el Reg {c.renovadoEnReg}</div>
                  )}
                  {s.origen === 'CONTRATO' && (
                    <div className="text-muted" title="Contrato sin cuotas: se calcula como FoxPro, meses × mensual menos pagos">
                      <i className="bi bi-info-circle me-1" />Sin cuotas
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Historial del cliente: todos sus contratos (por DNI, RUC o ficha) con su situación calculada,
 * de qué contrato viene cada renovación, los contratos anteriores de su tienda y los memorándums
 * que se le enviaron.
 */
export default function ModalHistorialCliente({ show, padronId, onClose }) {
  // Lo cargado queda asociado al contrato pedido: mientras llega el de otro contrato se ve «cargando».
  const [estado, setEstado] = useState({ id: null, datos: null, error: '' });

  useEffect(() => {
    if (!show || !padronId) return;
    let activo = true;
    mantenimientoService.getHistorialContratos(padronId)
      .then((d) => { if (activo) setEstado({ id: padronId, datos: d, error: '' }); })
      .catch((e) => {
        if (activo) setEstado({ id: padronId, datos: null, error: e?.response?.data?.message || 'No se pudo cargar el historial.' });
      });
    return () => { activo = false; };
  }, [show, padronId]);

  if (!show) return null;

  const cargando = !!padronId && estado.id !== padronId;
  const datos = estado.id === padronId ? estado.datos : null;
  const error = estado.id === padronId ? estado.error : '';

  const contratos = datos?.contratos ?? [];
  const delCliente = contratos.filter((c) => c.mismoCliente);
  const deLaTienda = contratos.filter((c) => !c.mismoCliente && c.mismaTienda);
  const memorandums = datos?.memorandums ?? [];

  const saldoCliente = delCliente.reduce(
    (acc, { situacion: s }) => {
      if (s.estado === 'SALDO') {
        acc.soles += s.saldoSoles || 0;
        acc.dolares += s.saldoDolares || 0;
        acc.vencidoSoles += s.r3Soles || 0;
        acc.vencidoDolares += s.r3Dolares || 0;
      }
      return acc;
    },
    { soles: 0, dolares: 0, vencidoSoles: 0, vencidoDolares: 0 },
  );

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header bg-primary text-white py-2">
            <h5 className="modal-title fw-bold" style={{ fontSize: '0.95rem' }}>
              <i className="bi bi-clock-history me-2" />HISTORIAL DEL CLIENTE
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} aria-label="Cerrar" />
          </div>

          <div className="modal-body">
            {cargando && <div className="text-center text-muted py-5"><ButtonSpinner />Cargando historial…</div>}
            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            {datos && (
              <>
                <div className="d-flex flex-wrap gap-4 mb-3 align-items-start">
                  <div>
                    <div className="fw-bold fs-6">{datos.nombre}</div>
                    <div className="small text-muted">
                      {datos.dni ? `DNI ${datos.dni}` : ''}{datos.dni && datos.ruc ? ' · ' : ''}{datos.ruc ? `RUC ${datos.ruc}` : ''}
                      {!datos.dni && !datos.ruc ? 'Sin DNI ni RUC: se agrupa por el nombre' : ''}
                    </div>
                  </div>
                  <div className="ms-auto d-flex gap-3 text-end small">
                    <div>
                      <div className="text-muted">Saldo del cliente</div>
                      <div className="fw-bold">
                        {saldoCliente.soles > 0.005 && <span className="me-2">S/ {fmt(saldoCliente.soles)}</span>}
                        {saldoCliente.dolares > 0.005 && <span>US$ {fmt(saldoCliente.dolares)}</span>}
                        {saldoCliente.soles <= 0.005 && saldoCliente.dolares <= 0.005 && <span className="text-success">Sin deuda</span>}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted">Vencido sin pagar</div>
                      <div className="fw-bold text-danger">
                        {saldoCliente.vencidoSoles > 0.005 && <span className="me-2">S/ {fmt(saldoCliente.vencidoSoles)}</span>}
                        {saldoCliente.vencidoDolares > 0.005 && <span>US$ {fmt(saldoCliente.vencidoDolares)}</span>}
                        {saldoCliente.vencidoSoles <= 0.005 && saldoCliente.vencidoDolares <= 0.005 && <span className="text-success">Al día</span>}
                      </div>
                    </div>
                  </div>
                </div>

                <h6 className="fw-bold text-primary border-bottom pb-1">
                  Contratos del cliente <span className="badge bg-primary-subtle text-primary-emphasis ms-1">{delCliente.length}</span>
                </h6>
                <TablaContratos contratos={delCliente} resaltarPadronId={datos.padronId} />

                {deLaTienda.length > 0 && (
                  <>
                    <h6 className="fw-bold text-secondary border-bottom pb-1 mt-4">
                      Otros contratos de la tienda {datos.tienda}
                      <span className="badge bg-secondary-subtle text-secondary-emphasis ms-1">{deLaTienda.length}</span>
                    </h6>
                    <TablaContratos contratos={deLaTienda} resaltarPadronId={datos.padronId} />
                  </>
                )}

                <h6 className="fw-bold text-secondary border-bottom pb-1 mt-4">
                  Memorándums enviados <span className="badge bg-secondary-subtle text-secondary-emphasis ms-1">{memorandums.length}</span>
                </h6>
                {memorandums.length === 0 ? (
                  <div className="text-muted small fst-italic px-2 py-2">No se le ha enviado ningún memorándum desde la web.</div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-sm table-bordered mb-0" style={{ fontSize: '0.78rem' }}>
                      <thead className="table-light">
                        <tr>
                          <th>N°</th>
                          <th>Tipo</th>
                          <th className="text-center">Fecha</th>
                          <th>Período</th>
                          <th>Tiendas</th>
                          <th className="text-end">Reclamado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {memorandums.map((m) => (
                          <tr key={`${m.memorandumEmisionId}-${m.tiendas}`}>
                            <td className="fw-semibold">{m.numero}</td>
                            <td>{m.tipo === 'MANTENIMIENTO' ? 'Mantenimiento' : 'Alquiler'}</td>
                            <td className="text-center">{fecha(m.fecha)}</td>
                            <td>{m.periodo || '—'}</td>
                            <td>{m.tiendas || '—'}</td>
                            <td className="text-end text-nowrap">
                              {m.totalSoles > 0 && <span className="me-2">S/ {fmt(m.totalSoles)}</span>}
                              {m.totalDolares > 0 && <span>US$ {fmt(m.totalDolares)}</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="modal-footer py-2">
            <small className="text-muted me-auto">
              Saldos calculados hoy desde las cuotas y los pagos de cada contrato.
            </small>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onClose}>Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
