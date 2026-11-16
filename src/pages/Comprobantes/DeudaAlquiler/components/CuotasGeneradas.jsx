import { useMemo, useState } from 'react';
import deudasService from '../../../../api/services/deudasService';
import ModalConfirmar from '../../../../components/ModalConfirmar';
import { formatNumber, esDolares, simboloMoneda } from '../../../../utils/formatters';
import BotonQueGraba from '../../../../components/BotonQueGraba';

/**
 * Cuotas de alquiler ya generadas del contrato elegido, como las cargaba la grilla de FoxPro
 * (alquiler.scx) al elegir el contrato. Las pendientes (sin cobros ni descuento) se corrigen
 * —importe, moneda, vencimiento— o se eliminan: baja anticipada, mes de gracia, cambio de renta.
 */

const ESTADOS = {
  PENDIENTE:     { texto: 'Pendiente',     clase: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle' },
  A_CUENTA:      { texto: 'Pago a cuenta', clase: 'bg-info-subtle text-info-emphasis border border-info-subtle' },
  CON_DESCUENTO: { texto: 'Con descuento', clase: 'bg-info-subtle text-info-emphasis border border-info-subtle' },
  COBRADA:       { texto: 'Cobrada',       clase: 'bg-success-subtle text-success-emphasis border border-success-subtle' },
};

const IMPORTE_MAXIMO = 999999.99;

// Las fechas llegan sin zona: new Date('AAAA-MM-DD') las correría un día en Lima.
const iso = (v) => String(v ?? '').slice(0, 10);
const fecha = (v) => {
  const [y, m, d] = iso(v).split('-');
  return y && m && d ? `${d}/${m}/${y}` : '—';
};
const periodo = (c) => (c.mes && c.anno ? `${String(c.mes).padStart(2, '0')}/${c.anno}` : '—');
const monedaDe = (m) => (esDolares(m) ? 'DOLARES' : 'SOLES');
const mensajeError = (e, porDefecto) => e?.response?.data?.message ?? e?.message ?? porDefecto;

export default function CuotasGeneradas({ padron, cuotas, cargando, error, onCambio }) {
  const [cambios, setCambios]         = useState({});
  const [seleccion, setSeleccion]     = useState([]);
  const [confirmar, setConfirmar]     = useState(null);
  const [procesando, setProcesando]   = useState(false);
  const [aviso, setAviso]             = useState('');

  const valor = (c) => ({
    importe: Number(c.importe ?? 0).toFixed(2),
    moneda: monedaDe(c.moneda),
    fechaVencimiento: iso(c.fechaVencimiento),
    ...cambios[c.id],
  });

  const esCambiada = (c) => {
    const v = valor(c);
    return Number(v.importe) !== Number(c.importe)
      || v.moneda !== monedaDe(c.moneda)
      || v.fechaVencimiento !== iso(c.fechaVencimiento);
  };

  const modificadas = cuotas.filter((c) => c.modificable && cambios[c.id] && esCambiada(c));
  const pendientes  = cuotas.filter((c) => c.modificable);
  const aEliminar   = cuotas.filter((c) => seleccion.includes(c.id));

  const resumen = useMemo(() => {
    const porCobrar = { soles: 0, dolares: 0 };
    let cobradas = 0;
    for (const c of cuotas) {
      if (c.estadoCobro === 'COBRADA') { cobradas++; continue; }
      const saldo = Math.max(0, Number(c.importe) - Number(c.pagado) - Number(c.descontado));
      if (esDolares(c.moneda)) porCobrar.dolares += saldo; else porCobrar.soles += saldo;
    }
    return { cobradas, porCobrar };
  }, [cuotas]);

  const cambiar = (c, campo, v) => {
    setAviso('');
    setCambios((prev) => ({ ...prev, [c.id]: { ...valor(c), ...prev[c.id], [campo]: v } }));
  };

  const alternar = (id) => {
    setAviso('');
    setSeleccion((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const pedirGuardar = () => {
    const invalida = modificadas.find((c) => {
      const v = valor(c);
      const importe = Number(v.importe);
      return !(importe > 0 && importe <= IMPORTE_MAXIMO) || !/^\d{4}-\d{2}-\d{2}$/.test(v.fechaVencimiento);
    });
    if (invalida) {
      setAviso(`Revise la cuota ${periodo(invalida)}: el importe debe estar entre 0.01 y 999,999.99 y el vencimiento debe ser una fecha.`);
      return;
    }
    setConfirmar('guardar');
  };

  const ejecutar = async () => {
    const accion = confirmar;
    setConfirmar(null);
    setProcesando(true);
    setAviso('');
    try {
      const r = accion === 'guardar'
        ? await deudasService.modificarCuotasAlquiler(modificadas.map((c) => {
            const v = valor(c);
            return { id: c.id, importe: Number(v.importe), moneda: v.moneda, fechaVencimiento: v.fechaVencimiento };
          }))
        : await deudasService.eliminarCuotasAlquiler(aEliminar.map((c) => c.id));
      setCambios({});
      setSeleccion([]);
      onCambio?.(r?.message ?? 'Listo.');
    } catch (e) {
      setAviso(mensajeError(e, 'No se pudieron guardar los cambios.'));
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
      <div className="d-flex flex-wrap align-items-center gap-2 mb-2 pb-2 border-bottom">
        <h6 className="fw-bold text-primary mb-0 me-auto">
          CUOTAS YA GENERADAS <span className="text-secondary fw-semibold">· Reg {padron?.reg}</span>
        </h6>
        {!cargando && cuotas.length > 0 && (
          <span className="small text-secondary">
            {cuotas.length} cuota(s) · {resumen.cobradas} cobrada(s) · por cobrar{' '}
            <strong>S/ {formatNumber(resumen.porCobrar.soles)}</strong>
            {resumen.porCobrar.dolares > 0 && <> y <strong>US$ {formatNumber(resumen.porCobrar.dolares)}</strong></>}
          </span>
        )}
      </div>

      {cargando && <div className="text-muted small py-2">Cargando cuotas del contrato…</div>}
      {!cargando && error && <div className="alert alert-danger py-2 mb-0 small">{error}</div>}
      {!cargando && !error && cuotas.length === 0 && (
        <div className="text-muted small py-2">
          <i className="bi bi-info-circle me-1" />Este contrato todavía no tiene cuotas de alquiler.
        </div>
      )}

      {!cargando && !error && cuotas.length > 0 && (
        <>
          <div className="table-responsive border" style={{ maxHeight: '260px', overflowY: 'auto' }}>
            <table className="table table-sm table-bordered align-middle mb-0" style={{ fontVariantNumeric: 'tabular-nums' }}>
              <thead className="table-light text-center" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                <tr>
                  <th style={{ width: 34 }} title="Elegir para eliminar">
                    <i className="bi bi-trash3" />
                  </th>
                  <th>Mes</th>
                  <th>Vence</th>
                  <th>Período</th>
                  <th>Moneda</th>
                  <th>Importe</th>
                  <th>Cobrado</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {cuotas.map((c) => {
                  const v = valor(c);
                  const estado = ESTADOS[c.estadoCobro] ?? ESTADOS.PENDIENTE;
                  const editada = c.modificable && esCambiada(c);
                  return (
                    <tr key={c.id} className={seleccion.includes(c.id) ? 'table-danger' : editada ? 'table-warning' : ''}>
                      <td className="text-center">
                        {c.modificable ? (
                          <input type="checkbox" className="form-check-input m-0" aria-label={`Elegir la cuota ${periodo(c)}`}
                            checked={seleccion.includes(c.id)} onChange={() => alternar(c.id)} disabled={procesando} />
                        ) : (
                          <i className="bi bi-lock text-secondary" title="Tiene cobros o descuento: no se modifica" />
                        )}
                      </td>
                      <td className="text-center fw-semibold">{periodo(c)}</td>
                      <td className="p-0" style={{ minWidth: 130 }}>
                        {c.modificable ? (
                          <input type="date" className="form-control form-control-sm border-0 rounded-0" value={v.fechaVencimiento}
                            aria-label={`Vencimiento de ${periodo(c)}`}
                            onChange={(e) => cambiar(c, 'fechaVencimiento', e.target.value)} disabled={procesando} />
                        ) : <span className="px-2">{fecha(c.fechaVencimiento)}</span>}
                      </td>
                      <td className="text-center small text-secondary text-nowrap">{fecha(c.desde)} – {fecha(c.hasta)}</td>
                      <td className="p-0" style={{ minWidth: 92 }}>
                        {c.modificable ? (
                          <select className="form-select form-select-sm border-0 rounded-0" value={v.moneda}
                            aria-label={`Moneda de ${periodo(c)}`}
                            onChange={(e) => cambiar(c, 'moneda', e.target.value)} disabled={procesando}>
                            <option value="SOLES">S/</option>
                            <option value="DOLARES">US$</option>
                          </select>
                        ) : <span className="px-2">{simboloMoneda(c.moneda)}</span>}
                      </td>
                      <td className="p-0" style={{ minWidth: 110 }}>
                        {c.modificable ? (
                          <input type="number" step="0.01" min="0.01" className="form-control form-control-sm border-0 rounded-0 text-end"
                            aria-label={`Importe de ${periodo(c)}`}
                            value={v.importe} onChange={(e) => cambiar(c, 'importe', e.target.value)} disabled={procesando} />
                        ) : <span className="d-block text-end px-2">{formatNumber(c.importe)}</span>}
                      </td>
                      <td className="text-end">{Number(c.pagado) > 0 ? formatNumber(c.pagado) : '—'}</td>
                      <td className="text-center">
                        <span className={`badge ${estado.clase}`}>{estado.texto}</span>
                        {c.recibo && <div className="small text-secondary">{c.recibo}</div>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {aviso && <div className="alert alert-danger py-2 mt-2 mb-0 small">{aviso}</div>}

          <div className="d-flex flex-wrap gap-2 mt-2 align-items-center">
            <span className="small text-secondary me-auto">
              {pendientes.length > 0
                ? 'Las cuotas pendientes se corrigen en la tabla o se eligen para eliminarlas. Las cobradas o con descuento no se tocan.'
                : 'Todas las cuotas tienen cobros o descuento: no hay nada que corregir.'}
            </span>
            {pendientes.length > 0 && (
              <button type="button" className="btn btn-sm btn-outline-secondary" disabled={procesando}
                onClick={() => setSeleccion(seleccion.length === pendientes.length ? [] : pendientes.map((c) => c.id))}>
                {seleccion.length === pendientes.length ? 'Quitar selección' : 'Elegir todas las pendientes'}
              </button>
            )}
            {Object.keys(cambios).length > 0 && (
              <button type="button" className="btn btn-sm btn-outline-secondary" disabled={procesando}
                onClick={() => { setCambios({}); setAviso(''); }}>
                Deshacer cambios
              </button>
            )}
            <BotonQueGraba className="btn btn-sm btn-primary" disabled={procesando || modificadas.length === 0}
              onClick={pedirGuardar}>
              <i className="bi bi-floppy me-1" />Guardar cambios{modificadas.length > 0 ? ` (${modificadas.length})` : ''}
            </BotonQueGraba>
            <BotonQueGraba className="btn btn-sm btn-outline-danger" disabled={procesando || aEliminar.length === 0}
              onClick={() => { setAviso(''); setConfirmar('eliminar'); }}>
              <i className="bi bi-trash3 me-1" />Eliminar{aEliminar.length > 0 ? ` (${aEliminar.length})` : ''}
            </BotonQueGraba>
          </div>
        </>
      )}

      <ModalConfirmar
        show={confirmar === 'guardar'}
        titulo="Corregir cuotas de alquiler"
        confirmLabel="Guardar cambios"
        onConfirm={ejecutar}
        onCancel={() => setConfirmar(null)}
        disabled={procesando}
      >
        <p className="mb-2">Se corregirán <strong>{modificadas.length}</strong> cuota(s) de la tienda <strong>{padron?.puesto}</strong>:</p>
        <ul className="small mb-0">
          {modificadas.slice(0, 12).map((c) => {
            const v = valor(c);
            return (
              <li key={c.id}>
                {periodo(c)}: {simboloMoneda(c.moneda)} {formatNumber(c.importe)} → {simboloMoneda(v.moneda)} {formatNumber(v.importe)}, vence {fecha(v.fechaVencimiento)}
              </li>
            );
          })}
          {modificadas.length > 12 && <li>y {modificadas.length - 12} más…</li>}
        </ul>
      </ModalConfirmar>

      <ModalConfirmar
        show={confirmar === 'eliminar'}
        titulo="Eliminar cuotas de alquiler"
        confirmLabel="Eliminar"
        danger
        onConfirm={ejecutar}
        onCancel={() => setConfirmar(null)}
        disabled={procesando}
      >
        <p className="mb-2">
          Se eliminarán <strong>{aEliminar.length}</strong> cuota(s) pendiente(s) de la tienda <strong>{padron?.puesto}</strong>:{' '}
          {aEliminar.map(periodo).join(', ')}.
        </p>
        <p className="small text-secondary mb-0">
          Dejan de aparecer en Cobranza, Deudores e Impuestos. Si se eliminan por error, se vuelven a generar con «Generar Deuda».
        </p>
      </ModalConfirmar>
    </div>
  );
}
