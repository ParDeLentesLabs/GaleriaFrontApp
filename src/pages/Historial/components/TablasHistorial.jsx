import { useMemo, useState } from 'react';
import { esDolares, formatDate, formatNumber } from '../../../utils/formatters';
import { fechaHora } from '../../../utils/anulaciones';
import {
  annosDe,
  grupoLegible,
  llaveContrato,
  llavesConocidas,
  llavesVivas,
  monto,
  periodo,
  pisoLegible,
  sumarPorMoneda,
} from '../utils/historial';
import { Enlace, EstadoContrato, EstadoCuota, Monto, MontosPorMoneda, VerMas, Vacio } from './Distintivos';

const PASO = 50;
const TABLA = { fontSize: '0.82rem' };

// Todas las tablas reciben `vista`: 'persona' (la ficha de una persona: muestra la tienda de cada fila) o 'tienda' (la
// ficha de una tienda: muestra el contrato y de quién es).

// ── Contratos ────────────────────────────────────────────────────────────────────────────────

export function TablaContratos({ contratos, vista, onAbrirPersona, onAbrirTienda }) {
  if (contratos.length === 0) return <Vacio icono="bi-file-earmark-text">Sin contratos.</Vacio>;

  return (
    <div className="table-responsive">
      <table className="table table-sm table-hover table-bordered align-middle mb-0" style={TABLA}>
        <thead className="table-light">
          <tr>
            <th>{vista === 'persona' ? 'Tienda' : 'Inquilino'}</th>
            <th className="text-end">Contrato</th>
            <th>Estado</th>
            <th>Desde</th>
            <th>Hasta</th>
            <th className="text-end">Meses</th>
            <th className="text-end">Alquiler mensual</th>
            <th className="text-end">Cobrado</th>
            <th className="text-end">Pendiente</th>
            <th>Notas</th>
          </tr>
        </thead>
        <tbody>
          {contratos.map((c) => {
            const notas = [];
            if (c.renovadoDe) notas.push(`Renueva al contrato ${c.renovadoDe}.`);
            if (c.renovadoPor) notas.push(`Se renovó en el contrato ${c.renovadoPor}.`);
            if (c.adendas > 0) notas.push(`${c.adendas} adenda${c.adendas > 1 ? 's' : ''}.`);
            if (c.anuladoEl) {
              notas.push(`Anulado el ${formatDate(c.anuladoEl)} por ${c.anuladoPor || '—'}: «${c.motivoAnulacion || 'sin motivo'}».`);
            }

            return (
              <tr key={c.padronId} className={c.estado === 'ANULADO' || c.estado === 'DADO DE BAJA' ? 'historial-fila-baja' : undefined}>
                <td>
                  {vista === 'persona' ? (
                    <Enlace onClick={() => onAbrirTienda(c.tienda)} titulo="Abrir el historial de la tienda">{c.tienda}</Enlace>
                  ) : c.clavePersona ? (
                    <Enlace onClick={() => onAbrirPersona(c.clavePersona)} titulo="Abrir el historial de esta persona">{c.inquilino || '—'}</Enlace>
                  ) : (c.inquilino || '—')}
                  {vista === 'persona' && pisoLegible(c.piso) ? <span className="d-block text-muted small">{pisoLegible(c.piso)}</span> : null}
                  {vista === 'tienda' && c.documento ? <span className="d-block text-muted small">{c.documento}</span> : null}
                </td>
                <td className="text-end text-muted">{c.reg ?? '—'}</td>
                <td><EstadoContrato estado={c.estado} /></td>
                <td className="text-nowrap">{formatDate(c.inicio) || '—'}</td>
                <td className="text-nowrap">{formatDate(c.fin) || '—'}</td>
                <td className="text-end">{c.meses ?? '—'}</td>
                <td className="text-end text-nowrap"><Monto valor={c.pagoMensual} moneda={c.moneda} /></td>
                <td className="text-end text-nowrap"><MontosPorMoneda soles={c.cobradoSoles} dolares={c.cobradoDolares} className="text-success" /></td>
                <td className="text-end text-nowrap"><MontosPorMoneda soles={c.pendienteSoles} dolares={c.pendienteDolares} className="text-danger" /></td>
                <td className="small">{notas.length ? notas.join(' ') : <span className="text-muted">—</span>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ── Cobros (recibos) ─────────────────────────────────────────────────────────────────────────

export function TablaCobros({ recibos, contratos, vista, onAbrirTienda }) {
  const [anno, setAnno] = useState('');
  const [ocultarAnulados, setOcultarAnulados] = useState(false);
  const [limite, setLimite] = useState(PASO);

  const annos = useMemo(() => annosDe(recibos.map((r) => r.fecha)), [recibos]);
  const conocidas = useMemo(() => llavesConocidas(contratos), [contratos]);

  const filtrados = useMemo(
    () => recibos.filter((r) => (!anno || String(r.fecha).startsWith(anno)) && !(ocultarAnulados && r.anulado)),
    [recibos, anno, ocultarAnulados],
  );
  const total = useMemo(
    () => filtrados.filter((r) => !r.anulado).reduce(
      (acc, r) => ({ soles: acc.soles + (r.ingresoSoles || 0), dolares: acc.dolares + (r.ingresoDolares || 0) }),
      { soles: 0, dolares: 0 },
    ),
    [filtrados],
  );

  if (recibos.length === 0) return <Vacio icono="bi-receipt">Todavía no se cobró nada.</Vacio>;

  return (
    <>
      <div className="d-flex flex-wrap align-items-center gap-3 mb-2">
        <div className="d-flex align-items-center gap-2">
          <label htmlFor="historial-cobros-anno" className="small fw-semibold mb-0">Año</label>
          <select id="historial-cobros-anno" className="form-select form-select-sm" style={{ width: 110 }} value={anno}
            onChange={(e) => { setAnno(e.target.value); setLimite(PASO); }}>
            <option value="">Todos</option>
            {annos.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <div className="form-check form-switch mb-0 small">
          <input className="form-check-input" type="checkbox" id="historial-cobros-anulados" checked={ocultarAnulados}
            onChange={(e) => { setOcultarAnulados(e.target.checked); setLimite(PASO); }} />
          <label className="form-check-label" htmlFor="historial-cobros-anulados">Ocultar los anulados</label>
        </div>
        <span className="ms-auto small text-muted">{filtrados.length} recibo{filtrados.length === 1 ? '' : 's'}</span>
      </div>

      <div className="table-responsive">
        <table className="table table-sm table-hover table-bordered align-middle mb-0" style={TABLA}>
          <thead className="table-light">
            <tr>
              <th>Fecha</th>
              <th>Recibo</th>
              <th>{vista === 'persona' ? 'Tienda' : 'Contrato'}</th>
              <th>Concepto</th>
              <th className="text-end">Importe</th>
              <th>Cobrado por</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.length === 0 ? (
              <tr><td colSpan={7} className="text-center text-muted py-3">Ningún recibo con ese filtro.</td></tr>
            ) : filtrados.slice(0, limite).map((r) => {
              // Un recibo en dólares que el inquilino pagó en soles entró a la caja en soles.
              const enSoles = esDolares(r.moneda) && r.ingresoSoles > 0;
              return (
                <tr key={r.movimientoId} className={r.anulado ? 'historial-fila-baja' : undefined}>
                  <td className="text-nowrap">{formatDate(r.fecha)}</td>
                  <td className="text-nowrap fw-semibold">{r.numero || '—'}</td>
                  <td>
                    {vista === 'persona'
                      ? <Enlace onClick={() => onAbrirTienda(r.tienda)} titulo="Abrir el historial de la tienda">{r.tienda}</Enlace>
                      : r.reg === null || r.reg === undefined || !conocidas.has(llaveContrato(r.tienda, r.reg))
                        ? <span className="badge text-bg-warning" title="El recibo no dice a qué contrato pertenece">Sin contrato</span>
                        : <span className="text-muted">{r.reg}</span>}
                  </td>
                  <td>
                    {grupoLegible(r.grupo)}
                    {r.concepto && r.concepto.toUpperCase() !== String(r.grupo ?? '').toUpperCase()
                      ? <span className="d-block text-muted small">{r.concepto}</span> : null}
                  </td>
                  <td className="text-end text-nowrap">
                    {monto(r.monto, r.moneda)}
                    {enSoles ? <span className="d-block text-muted small">pagó S/ {formatNumber(r.ingresoSoles)}</span> : null}
                  </td>
                  <td>{r.cajero || <span className="text-muted">—</span>}</td>
                  <td>
                    {r.anulado
                      ? (
                        <>
                          <span className="badge text-bg-danger" title={`Anulado el ${fechaHora(r.anuladoEl) || formatDate(r.fechaAnulacion)}`}>Anulado</span>
                          {(r.anuladoPor || r.motivoAnulacion) && (
                            <span className="d-block text-muted small" title={r.motivoAnulacion ? `Motivo: ${r.motivoAnulacion}` : undefined}>
                              {[r.anuladoPor ? `por ${r.anuladoPor}` : null, r.motivoAnulacion ? `«${r.motivoAnulacion.length > 40 ? `${r.motivoAnulacion.slice(0, 40)}…` : r.motivoAnulacion}»` : null].filter(Boolean).join(' · ')}
                            </span>
                          )}
                        </>
                      )
                      : <span className="badge text-bg-success">Vigente</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
          {filtrados.length > 0 && (
            <tfoot className="table-secondary fw-semibold">
              <tr>
                <td colSpan={4} className="text-end small">Cobrado en la lista (sin los anulados)</td>
                <td colSpan={3}>
                  <MontosPorMoneda soles={total.soles} dolares={total.dolares} />
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      <VerMas restantes={filtrados.length - limite} paso={PASO} onClick={() => setLimite((l) => l + PASO)} />
    </>
  );
}

// ── Cuotas ───────────────────────────────────────────────────────────────────────────────────

const FILTROS_CUOTAS = [
  { valor: 'todas', texto: 'Todas' },
  { valor: 'pendientes', texto: 'Por cobrar' },
  { valor: 'pagadas', texto: 'Pagadas' },
];

export function TablaCuotas({ cuotas, contratos, vista, onAbrirTienda }) {
  const [filtro, setFiltro] = useState('todas');
  const [grupo, setGrupo] = useState('');
  const [limite, setLimite] = useState(PASO);

  const vivas = useMemo(() => llavesVivas(contratos), [contratos]);
  const grupos = useMemo(() => [...new Set(cuotas.map((c) => c.grupo).filter(Boolean))].sort(), [cuotas]);

  const filtradas = useMemo(
    () => cuotas.filter((c) => {
      if (grupo && c.grupo !== grupo) return false;
      if (filtro === 'pendientes') return c.saldo > 0;
      if (filtro === 'pagadas') return c.estado === 'PAGADA';
      return true;
    }),
    [cuotas, filtro, grupo],
  );
  const saldo = useMemo(
    () => sumarPorMoneda(filtradas.filter((c) => c.saldo > 0), (c) => c.saldo, (c) => c.moneda, esDolares),
    [filtradas],
  );

  if (cuotas.length === 0) return <Vacio icono="bi-calendar-check">No se generó ninguna cuota.</Vacio>;

  return (
    <>
      <div className="d-flex flex-wrap align-items-center gap-3 mb-2">
        <div className="btn-group btn-group-sm" role="group" aria-label="Qué cuotas ver">
          {FILTROS_CUOTAS.map((f) => (
            <button key={f.valor} type="button" className={`btn ${filtro === f.valor ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => { setFiltro(f.valor); setLimite(PASO); }}>
              {f.texto}
            </button>
          ))}
        </div>
        {grupos.length > 1 && (
          <div className="d-flex align-items-center gap-2">
            <label htmlFor="historial-cuotas-grupo" className="small fw-semibold mb-0">Concepto</label>
            <select id="historial-cuotas-grupo" className="form-select form-select-sm" style={{ width: 160 }} value={grupo}
              onChange={(e) => { setGrupo(e.target.value); setLimite(PASO); }}>
              <option value="">Todos</option>
              {grupos.map((g) => <option key={g} value={g}>{grupoLegible(g)}</option>)}
            </select>
          </div>
        )}
        <span className="ms-auto small text-muted">{filtradas.length} cuota{filtradas.length === 1 ? '' : 's'}</span>
      </div>

      <div className="table-responsive">
        <table className="table table-sm table-hover table-bordered align-middle mb-0" style={TABLA}>
          <thead className="table-light">
            <tr>
              <th>Período</th>
              <th>{vista === 'persona' ? 'Tienda' : 'Contrato'}</th>
              <th>Concepto</th>
              <th>Vence</th>
              <th className="text-end">Importe</th>
              <th className="text-end">A cuenta</th>
              <th className="text-end">Descuento</th>
              <th className="text-end">Saldo</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {filtradas.length === 0 ? (
              <tr><td colSpan={9} className="text-center text-muted py-3">Ninguna cuota con ese filtro.</td></tr>
            ) : filtradas.slice(0, limite).map((c) => {
              const llave = llaveContrato(c.tienda, c.reg);
              const huerfana = c.saldo > 0 && (!llave || !vivas.has(llave));
              return (
                <tr key={c.cuotaId} className={huerfana ? 'table-warning' : undefined}>
                  <td className="text-nowrap fw-semibold">{periodo(c.mes, c.anno)}</td>
                  <td>
                    {vista === 'persona'
                      ? <Enlace onClick={() => onAbrirTienda(c.tienda)} titulo="Abrir el historial de la tienda">{c.tienda}</Enlace>
                      : <span className="text-muted">{c.reg ?? '—'}</span>}
                  </td>
                  <td>{grupoLegible(c.grupo)}</td>
                  <td className="text-nowrap">{formatDate(c.vence) || '—'}</td>
                  <td className="text-end text-nowrap">{monto(c.importe, c.moneda)}</td>
                  <td className="text-end text-nowrap"><Monto valor={c.pagado} moneda={c.moneda} /></td>
                  <td className="text-end text-nowrap"><Monto valor={c.descontado} moneda={c.moneda} /></td>
                  <td className="text-end text-nowrap fw-semibold"><Monto valor={c.saldo} moneda={c.moneda} className={c.vencida ? 'text-danger' : undefined} /></td>
                  <td>
                    <EstadoCuota estado={c.estado} />
                    {huerfana ? (
                      <span className="badge text-bg-warning ms-1" title="Su contrato ya no existe o está anulado o dado de baja: la cuota sigue sumando como deuda">
                        Sin contrato vigente
                      </span>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
          {filtradas.length > 0 && (saldo.soles > 0 || saldo.dolares > 0) && (
            <tfoot className="table-secondary fw-semibold">
              <tr>
                <td colSpan={7} className="text-end small">Por cobrar en la lista</td>
                <td colSpan={2}><MontosPorMoneda soles={saldo.soles} dolares={saldo.dolares} className="text-danger" /></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      <VerMas restantes={filtradas.length - limite} paso={PASO} onClick={() => setLimite((l) => l + PASO)} />
    </>
  );
}

// ── Descuentos ───────────────────────────────────────────────────────────────────────────────

export function TablaDescuentos({ descuentos, vista, onAbrirTienda }) {
  if (descuentos.length === 0) return <Vacio icono="bi-percent">Sin descuentos por inicio de contrato.</Vacio>;

  return (
    <div className="table-responsive">
      <table className="table table-sm table-hover table-bordered align-middle mb-0" style={TABLA}>
        <thead className="table-light">
          <tr>
            <th>{vista === 'persona' ? 'Tienda' : 'Contrato'}</th>
            <th>Inicio del contrato</th>
            <th className="text-end">Mantenimiento</th>
            <th className="text-end">Arbitrios</th>
            <th className="text-end">Total</th>
            <th>Estado</th>
            <th>Aplicado</th>
          </tr>
        </thead>
        <tbody>
          {descuentos.map((d) => (
            <tr key={d.descuentoId} className={d.vigente ? undefined : 'historial-fila-baja'}>
              <td>
                {vista === 'persona'
                  ? <Enlace onClick={() => onAbrirTienda(d.tienda)} titulo="Abrir el historial de la tienda">{d.tienda}</Enlace>
                  : <span className="text-muted">{d.reg ?? '—'}</span>}
              </td>
              <td className="text-nowrap">{formatDate(d.fechaInicio) || '—'}</td>
              <td className="text-end text-nowrap">{monto(d.descuentoMantenimiento, 'SOLES')}</td>
              <td className="text-end text-nowrap">{monto(d.descuentoArbitrios, 'SOLES')}</td>
              <td className="text-end text-nowrap fw-semibold">{monto(d.total, 'SOLES')}</td>
              <td>
                {!d.vigente
                  ? <span className="badge text-bg-secondary">Quitado</span>
                  : d.aplicado ? <span className="badge text-bg-success">Aplicado</span> : <span className="badge text-bg-warning">Sin aplicar</span>}
              </td>
              <td className="small">
                {d.aplicado
                  ? <>{periodo(d.mes, d.anno)}{d.fechaAplicacion ? <span className="d-block text-muted">{formatDate(d.fechaAplicacion)}{d.usuario ? ` · ${d.usuario}` : ''}</span> : null}</>
                  : <span className="text-muted">—</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Memorándums ──────────────────────────────────────────────────────────────────────────────

export function TablaMemorandums({ memorandums }) {
  if (memorandums.length === 0) return <Vacio icono="bi-envelope-paper">No se le envió ningún memorándum.</Vacio>;

  return (
    <div className="table-responsive">
      <table className="table table-sm table-hover table-bordered align-middle mb-0" style={TABLA}>
        <thead className="table-light">
          <tr>
            <th>Memorándum</th>
            <th>Tipo</th>
            <th>Fecha</th>
            <th>Período</th>
            <th>Tiendas</th>
            <th className="text-end">Reclamó</th>
          </tr>
        </thead>
        <tbody>
          {memorandums.map((m) => (
            <tr key={m.memorandumEmisionId}>
              <td className="fw-semibold text-nowrap">{m.numero}</td>
              <td>{grupoLegible(m.tipo)}</td>
              <td className="text-nowrap">{formatDate(m.fecha)}</td>
              <td>{m.periodo || <span className="text-muted">—</span>}</td>
              <td>{m.tiendas || <span className="text-muted">—</span>}</td>
              <td className="text-end text-nowrap"><MontosPorMoneda soles={m.totalSoles} dolares={m.totalDolares} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Por año ──────────────────────────────────────────────────────────────────────────────────

export function TablaPorAnno({ porAnno }) {
  if (porAnno.length === 0) return <Vacio icono="bi-bar-chart">Todavía no se cobró nada.</Vacio>;

  const mayor = Math.max(...porAnno.map((a) => a.soles), 1);

  return (
    <div className="table-responsive">
      <table className="table table-sm table-bordered align-middle mb-0" style={{ ...TABLA, maxWidth: 640 }}>
        <thead className="table-light">
          <tr>
            <th style={{ width: 70 }}>Año</th>
            <th className="text-end" style={{ width: 80 }}>Recibos</th>
            <th>Cobrado en soles</th>
            <th className="text-end" style={{ width: 130 }}>Cobrado en dólares</th>
          </tr>
        </thead>
        <tbody>
          {porAnno.map((a) => (
            <tr key={a.anno}>
              <td className="fw-semibold">{a.anno}</td>
              <td className="text-end">{a.recibos}</td>
              <td>
                <div className="d-flex align-items-center gap-2">
                  <div className="historial-barra flex-grow-1" aria-hidden="true">
                    <span style={{ width: `${Math.max(2, (a.soles / mayor) * 100)}%` }} />
                  </div>
                  <span className="text-nowrap" style={{ minWidth: 100, textAlign: 'right' }}>{monto(a.soles, 'SOLES')}</span>
                </div>
              </td>
              <td className="text-end text-nowrap">{a.dolares ? monto(a.dolares, 'DOLARES') : <span className="text-muted">—</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
