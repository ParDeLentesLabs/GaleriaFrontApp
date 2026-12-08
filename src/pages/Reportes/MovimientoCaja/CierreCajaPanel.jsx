import React, { useCallback, useEffect, useState } from 'react';
import cajaService from '../../../api/services/cajaService';
import useModulos from '../../../hooks/useModulos';
import { ButtonSpinner } from '../../../components/Spinner';

const soles = (n) => Number(n || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fechaCorta = (d) => (d ? String(d).slice(0, 10).split('-').reverse().join('/') : '—');
const hora = (d) => (d ? String(d).slice(11, 16) : '');

const ACCIONES = {
  COBRO: 'Cobro',
  ANULACION: 'Anulación de recibo',
  EGRESO: 'Egreso',
  ANULACION_EGRESO: 'Anulación de egreso',
};

/**
 * La caja de hoy: abierta o cerrada (por quién y a qué hora), sus totales, el botón para cerrarla (solo la
 * administración) y los cambios hechos en días ya cerrados («caja reabierta») de los últimos 30 días.
 * Si nadie la cierra, se cierra sola a las 00:00 de Lima.
 */
export default function CierreCajaPanel() {
  const { esAdministrador } = useModulos();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [cerrando, setCerrando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setError('');
      setDatos(await cajaService.cierres());
    } catch (err) {
      setError(err?.response?.data?.message ?? 'No se pudo consultar el cierre de caja.');
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const cerrar = async () => {
    const hoy = datos?.cajaDeHoy;
    if (!window.confirm(`¿Cerrar la caja de hoy (${fechaCorta(hoy?.fecha)})?\n\n`
      + `Ingresos: S/ ${soles(hoy?.ingresoSoles)} · US$ ${soles(hoy?.ingresoDolares)}\n`
      + `Salidas: S/ ${soles(hoy?.salidaSoles)} · US$ ${soles(hoy?.salidaDolares)}\n\n`
      + 'Después, cobrar o anular en el día lo hace solo la administración y con motivo.')) return;
    setCerrando(true);
    try {
      await cajaService.cerrarHoy();
      await cargar();
    } catch (err) {
      setError(err?.response?.data?.message ?? 'No se pudo cerrar la caja.');
    } finally {
      setCerrando(false);
    }
  };

  if (error) {
    return (
      <div className="nm-alert-bar nm-alert-bar--danger mb-3" role="alert" style={{ padding: '.625rem 1rem' }}>
        <span className="nm-alert-bar__icon"><i className="bi bi-exclamation-triangle" /></span>
        <p className="nm-alert-bar__sub mb-0">{error}</p>
      </div>
    );
  }
  if (!datos) return null;

  const hoy = datos.cajaDeHoy;
  const reaperturas = datos.reaperturas ?? [];

  return (
    <section className="card shadow-sm mb-3" aria-label="Caja del día">
      <div className="card-body py-2">
        <div className="d-flex flex-wrap align-items-center gap-2 gap-md-3">
          <strong><i className="bi bi-safe me-1" />Caja de hoy · {fechaCorta(hoy.fecha)}</strong>
          {hoy.cerrada ? (
            <span className="badge text-bg-secondary">
              <i className="bi bi-lock-fill me-1" />Cerrada por {hoy.cerradaPor || '—'} a las {hora(hoy.cerradaEn)}
            </span>
          ) : (
            <span className="badge text-bg-success"><i className="bi bi-unlock me-1" />Abierta</span>
          )}
          <span className="small text-muted">
            Ingresos S/ {soles(hoy.ingresoSoles)} · US$ {soles(hoy.ingresoDolares)} — Salidas S/ {soles(hoy.salidaSoles)} · US$ {soles(hoy.salidaDolares)}
            {' '}· {hoy.recibos} movimiento(s)
          </span>
          {!hoy.cerrada && esAdministrador && (
            <button type="button" className="btn btn-sm btn-outline-dark ms-md-auto" onClick={cerrar} disabled={cerrando}>
              {cerrando ? <ButtonSpinner /> : <i className="bi bi-lock me-1" />}Cerrar caja del día
            </button>
          )}
        </div>
        <p className="small text-muted mb-0 mt-1">
          {hoy.cerrada
            ? 'Cobrar o anular en un día cerrado lo hace solo la administración y con motivo; queda anotado abajo.'
            : 'Si nadie la cierra, se cierra sola a las 00:00. Los días anteriores ya están cerrados.'}
        </p>
        {reaperturas.length > 0 && (
          <details className="mt-2">
            <summary className="small fw-semibold">
              Cambios en días cerrados (últimos 30 días): {reaperturas.length}
            </summary>
            <div className="table-responsive mt-1">
              <table className="table table-sm small mb-0">
                <thead>
                  <tr><th>Día de caja</th><th>Qué</th><th>Recibo</th><th>Motivo</th><th>Quién</th><th>Cuándo</th></tr>
                </thead>
                <tbody>
                  {reaperturas.map((r, i) => (
                    <tr key={`${r.fechaRegistro}-${i}`}>
                      <td>{fechaCorta(r.fecha)}</td>
                      <td>{ACCIONES[r.accion] ?? r.accion}</td>
                      <td>{r.recibo || '—'}</td>
                      <td>{r.motivo}</td>
                      <td>{r.usuario || '—'}</td>
                      <td>{fechaCorta(r.fechaRegistro)} {hora(r.fechaRegistro)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        )}
      </div>
    </section>
  );
}
