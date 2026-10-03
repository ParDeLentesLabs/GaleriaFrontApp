import React, { useCallback, useEffect, useState } from 'react';
import { tipoCambioDiaService } from '../../../../api/services';
import { toLocalISODate } from '../../../../utils/formatters';
import { ButtonSpinner } from '../../../../components/Spinner';
import { MOTIVO_SOLO_CONSULTA } from '../../../../utils/roleUtils';

/**
 * El tipo de cambio del día: lo escribe la oficina y es el que usa Cobranza para convertir los
 * cobros en dólares. Vale hasta que alguien lo corrija aquí mismo; cada valor guardado queda en
 * el histórico con su número, y el recibo se queda con ese número.
 */
const fechaHora = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' });
};

const fechaCorta = (iso) => {
  const [y, m, d] = String(iso || '').slice(0, 10).split('-');
  return y && m && d ? `${d}/${m}/${y}` : '';
};

/** soloConsulta: rol Lector; ve el valor del día pero no lo carga ni lo corrige. */
export default function TipoCambioDiaCard({ soloConsulta = false }) {
  const hoy = toLocalISODate(new Date());
  const [vigente, setVigente] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [valor, setValor] = useState('');
  const [fecha, setFecha] = useState(hoy);
  const [observacion, setObservacion] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const [delDia, lista] = await Promise.all([
        tipoCambioDiaService.obtenerVigente(hoy),
        tipoCambioDiaService.listar({ take: 30 }),
      ]);
      setVigente(delDia);
      setHistorial(lista);
    } catch (e) {
      setAviso({ tipo: 'danger', texto: e?.response?.data?.message || 'No se pudo leer el tipo de cambio del día.' });
    } finally {
      setCargando(false);
    }
  }, [hoy]);

  useEffect(() => { cargar(); }, [cargar]);

  const guardar = async () => {
    const num = parseFloat(String(valor).replace(',', '.'));
    if (!Number.isFinite(num) || num <= 0) {
      setAviso({ tipo: 'warning', texto: 'Escribe el tipo de cambio: soles por dólar, por ejemplo 3.7850.' });
      return;
    }
    setGuardando(true);
    setAviso(null);
    try {
      const guardado = await tipoCambioDiaService.guardar({ fecha, valor: num, observacion: observacion || null });
      setValor('');
      setObservacion('');
      setAviso({
        tipo: 'success',
        texto: `Tipo de cambio del ${fechaCorta(guardado.fecha)} guardado: S/ ${Number(guardado.valor).toFixed(4)} (N° ${guardado.tipoCambioDiaId}).`,
      });
      // La cabecera muestra el mismo valor: que se entere sin recargar la página.
      window.dispatchEvent(new CustomEvent('galeia:tipo-cambio-dia'));
      await cargar();
    } catch (e) {
      // El motivo lo pone el servidor; e.message es el genérico de la conexión y no dice nada.
      setAviso({ tipo: 'danger', texto: e?.response?.data?.message || 'No se pudo guardar el tipo de cambio del día.' });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="card tc-filters-card mb-4">
      <div className="card-body p-3">
        <h6 className="fw-bold mb-2">
          <i className="bi bi-cash-coin me-2" />Tipo de cambio del día — el que usan los cobros en dólares
        </h6>

        <div className="alert alert-light border py-2 px-2 mb-3" style={{ fontSize: '0.8rem' }}>
          <i className="bi bi-info-circle text-primary me-1" />
          Se escribe una vez al día y vale todo el día. Cobranza lo toma para convertir los cobros en
          dólares y guarda en el recibo con qué valor se convirtió. El de SUNAT de abajo es para los
          impuestos, y el de la cabecera del sistema es solo referencial.
        </div>

        <div className="row g-3 align-items-end">
          <div className="col-12 col-md-auto">
            <div className="border rounded-3 px-3 py-2 h-100">
              <div className="text-muted small">Vigente hoy</div>
              {cargando ? (
                <span className="text-muted small"><ButtonSpinner /> Consultando…</span>
              ) : vigente ? (
                <>
                  <div className="fs-4 fw-bold text-success">S/ {Number(vigente.valor).toFixed(4)}</div>
                  <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                    N° {vigente.tipoCambioDiaId} · {vigente.usuario || 'sin usuario'} · {fechaHora(vigente.fechaRegistro)}
                  </div>
                </>
              ) : (
                <div className="text-danger fw-semibold">
                  <i className="bi bi-exclamation-triangle me-1" />Sin cargar: hoy no se puede cobrar en dólares
                </div>
              )}
            </div>
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label form-label-sm" htmlFor="tcd-fecha">Fecha</label>
            <input id="tcd-fecha" type="date" className="form-control form-control-sm"
                   value={fecha} max={hoy} onChange={(e) => setFecha(e.target.value)} />
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label form-label-sm" htmlFor="tcd-valor">Soles por dólar</label>
            {/* El ejemplo va con «Ej.»: un número suelto en una casilla numérica alineada a la
                derecha se lee como un valor ya escrito, y hace dudar de lo que se acaba de guardar. */}
            <input id="tcd-valor" type="number" step="0.0001" min="0" inputMode="decimal"
                   className="form-control form-control-sm text-end"
                   placeholder="Ej. 3.7420" value={valor}
                   onChange={(e) => setValor(e.target.value)}
                   onKeyDown={(e) => { if (e.key === 'Enter' && !soloConsulta) guardar(); }} />
          </div>

          <div className="col-12 col-md-3">
            <label className="form-label form-label-sm" htmlFor="tcd-obs">Observación (opcional)</label>
            <input id="tcd-obs" type="text" className="form-control form-control-sm" maxLength={200}
                   placeholder="Ej.: corrección, valor de la mañana"
                   value={observacion} onChange={(e) => setObservacion(e.target.value)} />
          </div>

          <div className="col-12 col-md-auto">
            <button className="btn btn-primary btn-sm w-100" type="button" onClick={guardar} disabled={guardando || soloConsulta}
                    title={soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined}>
              {guardando ? <><ButtonSpinner />Guardando…</> : <><i className="bi bi-save me-1" />Guardar</>}
            </button>
          </div>
        </div>

        {aviso && (
          <div className={`alert alert-${aviso.tipo} py-2 px-3 mt-3 mb-0`} style={{ fontSize: '0.82rem' }}>
            {aviso.texto}
          </div>
        )}

        {historial.length > 0 && (
          <div className="table-responsive mt-3">
            <table className="table table-sm table-hover align-middle mb-0" style={{ fontSize: '0.82rem' }}>
              <thead className="table-light">
                <tr>
                  <th>N°</th>
                  <th>Fecha</th>
                  <th className="text-end">Valor</th>
                  <th>Estado</th>
                  <th>Usuario</th>
                  <th>Registrado</th>
                  <th>Observación</th>
                </tr>
              </thead>
              <tbody>
                {historial.map((t) => (
                  <tr key={t.tipoCambioDiaId} className={t.vigente ? '' : 'text-muted'}>
                    <td>{t.tipoCambioDiaId}</td>
                    <td>{fechaCorta(t.fecha)}</td>
                    <td className="text-end fw-semibold">S/ {Number(t.valor).toFixed(4)}</td>
                    <td>
                      {/* «Vigente» es por día, así que el valor de un día pasado también lo está y
                          verlo marcado igual que el de hoy hace creer que hay dos rigiendo a la vez. */}
                      {!t.vigente
                        ? <span className="badge bg-secondary-subtle text-secondary border border-secondary-subtle">corregido</span>
                        : String(t.fecha || '').slice(0, 10) === hoy
                          ? <span className="badge bg-success-subtle text-success border border-success-subtle">vigente hoy</span>
                          : <span className="badge bg-light text-secondary border">el de ese día</span>}
                    </td>
                    <td>{t.usuario || '—'}</td>
                    <td>{fechaHora(t.fechaRegistro)}</td>
                    <td>{t.observacion || ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="form-text">
              Cada corrección queda aquí: el recibo guarda el número que usó, así que su conversión no cambia.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
