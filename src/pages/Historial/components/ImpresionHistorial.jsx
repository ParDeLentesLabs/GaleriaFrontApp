import { useContext, useState } from 'react';
import { AuthContext } from '../../../context/AuthContext';
import VisorImpresion from '../../../components/impresion/VisorImpresion';
import { documentoHistorial } from '../../../components/impresion/reportes/historialCliente';
import { toLocalISODate } from '../../../utils/formatters';

const SECCIONES = [
  { id: 'contratos', texto: 'Contratos', ayuda: 'los que estuvieron vigentes en el período' },
  { id: 'cobros', texto: 'Recibos cobrados', ayuda: 'cada uno debajo de su contrato' },
  { id: 'anulados', texto: 'Recibos anulados', ayuda: 'con quién, cuándo y por qué' },
  { id: 'deuda', texto: 'Deuda pendiente', ayuda: 'lo que debe hoy, por contrato' },
];

const iso = (anno, mes, dia) => toLocalISODate(new Date(anno, mes, dia));

/** Los botones de rango rápido, calculados con la fecha de hoy al abrir la ventana. */
function rangosRapidos() {
  const hoy = new Date();
  const a = hoy.getFullYear();
  return [
    { texto: 'Todo', desde: '', hasta: '' },
    { texto: `Este año (${a})`, desde: iso(a, 0, 1), hasta: iso(a, 11, 31) },
    { texto: `Año ${a - 1}`, desde: iso(a - 1, 0, 1), hasta: iso(a - 1, 11, 31) },
    { texto: 'Este mes', desde: iso(a, hoy.getMonth(), 1), hasta: iso(a, hoy.getMonth() + 1, 0) },
    { texto: 'Últimos 12 meses', desde: iso(a - 1, hoy.getMonth(), hoy.getDate() + 1), hasta: toLocalISODate(hoy) },
  ];
}

/**
 * El historial de la ficha (persona o tienda) para imprimir o bajar en PDF: se elige el rango de fechas y qué
 * secciones lleva, y se abre en el visor de impresión (ver la hoja, imprimir, Descargar PDF).
 */
export default function ImpresionHistorial({ tipo, datos, onCerrar }) {
  const authCtx = useContext(AuthContext);
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [secciones, setSecciones] = useState({ contratos: true, cobros: true, anulados: true, deuda: true });
  const [visor, setVisor] = useState(null);
  const [rangos] = useState(rangosRapidos);

  const alReves = desde && hasta && desde > hasta;
  const ninguna = !Object.values(secciones).some(Boolean);

  const abrir = () => {
    if (alReves || ninguna) return;
    setVisor(documentoHistorial(datos, {
      tipo,
      desde,
      hasta,
      secciones,
      galeria: authCtx?.selectedGaleria?.nombreComercial || authCtx?.selectedGaleria?.razonSocial,
      usuario: authCtx?.user?.nombre || authCtx?.user?.username || '',
    }));
  };

  if (visor) {
    const periodo = desde || hasta ? `del ${desde || 'inicio'} al ${hasta || 'hoy'}` : 'toda la historia';
    return (
      <VisorImpresion
        documento={visor}
        onCerrar={() => setVisor(null)}
        subtitulo={`${tipo === 'tienda' ? `Tienda ${datos.codigo}` : datos.nombre} · ${periodo}`}
      />
    );
  }

  return (
    <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true" aria-labelledby="historial-imprimir-titulo"
      style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header py-2">
            <h5 className="modal-title fs-6" id="historial-imprimir-titulo">
              <i className="bi bi-printer me-2" />Imprimir o bajar en PDF
            </h5>
            <button type="button" className="btn-close" onClick={onCerrar} aria-label="Cerrar" />
          </div>
          <div className="modal-body">
            <p className="small text-muted mb-3">
              {tipo === 'tienda' ? `Tienda ${datos.codigo}` : datos.nombre}: sus contratos y todos sus recibos (alquiler, mantenimiento,
              energía y los demás), cada recibo debajo del contrato al que pertenece.
            </p>

            <div className="fw-semibold small mb-1">Fechas</div>
            <div className="d-flex flex-wrap gap-1 mb-2">
              {rangos.map((r) => (
                <button key={r.texto} type="button"
                  className={`btn btn-sm ${desde === r.desde && hasta === r.hasta ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => { setDesde(r.desde); setHasta(r.hasta); }}>
                  {r.texto}
                </button>
              ))}
            </div>
            <div className="row g-2 mb-1">
              <div className="col-6">
                <label htmlFor="historial-imprimir-desde" className="form-label small mb-1">Desde</label>
                <input id="historial-imprimir-desde" type="date" className="form-control form-control-sm" value={desde} onChange={(e) => setDesde(e.target.value)} />
              </div>
              <div className="col-6">
                <label htmlFor="historial-imprimir-hasta" className="form-label small mb-1">Hasta</label>
                <input id="historial-imprimir-hasta" type="date" className="form-control form-control-sm" value={hasta} onChange={(e) => setHasta(e.target.value)} />
              </div>
            </div>
            <div className="small text-muted mb-3">
              Sin fechas sale toda la historia. Los cobros van por la fecha del recibo y los anulados por la fecha en que se anularon;
              la deuda pendiente es siempre la de hoy.
            </div>
            {alReves && <div className="alert alert-warning py-1 px-2 small">«Desde» es posterior a «Hasta».</div>}

            <div className="fw-semibold small mb-1">Qué lleva</div>
            {SECCIONES.map((s) => (
              <div className="form-check" key={s.id}>
                <input className="form-check-input" type="checkbox" id={`historial-imprimir-${s.id}`} checked={secciones[s.id]}
                  onChange={(e) => setSecciones((v) => ({ ...v, [s.id]: e.target.checked }))} />
                <label className="form-check-label small" htmlFor={`historial-imprimir-${s.id}`}>
                  {s.texto} <span className="text-muted">— {s.ayuda}</span>
                </label>
              </div>
            ))}
            {ninguna && <div className="alert alert-warning py-1 px-2 small mt-2">Marca al menos una sección.</div>}
          </div>
          <div className="modal-footer py-2">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onCerrar}>Cancelar</button>
            <button type="button" className="btn btn-primary btn-sm" onClick={abrir} disabled={alReves || ninguna}>
              <i className="bi bi-eye me-1" />Ver la hoja
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
