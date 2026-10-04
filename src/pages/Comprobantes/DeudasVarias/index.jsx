import React, { useState, useEffect, useRef } from 'react';
import { CardHeader } from '../shared';
import deudasService from '../../../api/services/deudasService';
import ModalConfirmar from '../../../components/ModalConfirmar';
import { SectionSpinner, ButtonSpinner } from '../../../components/Spinner';
import { toLocalISODate, formatNumber } from '../../../utils/formatters';
import useAuth from '../../../hooks/useAuth';
import { esSoloConsulta, MOTIVO_SOLO_CONSULTA } from '../../../utils/roleUtils';

const MESES = ['01','02','03','04','05','06','07','08','09','10','11','12'];
const MES_NOMBRE = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                    'Julio','Agosto','Setiembre','Octubre','Noviembre','Diciembre'];

function hoy() { return toLocalISODate(); }
function mesActual() { return (new Date().getMonth() + 1).toString().padStart(2, '0'); }
function anioActual() { return new Date().getFullYear(); }
const mensajeError = (e, porDefecto) => e?.response?.data?.message ?? e?.message ?? porDefecto;

/**
 * Deudas Varias (FoxPro e_agua): un cargo del mismo concepto y monto para un rango de tiendas.
 * Como en FoxPro, primero se ve la lista de tiendas que lo recibirán y después se graba; el cargo
 * lleva el grupo del concepto y se cobra con el mantenimiento en Cobranzas.
 */
export default function DeudasVariasView({ onBack }) {
  const { user } = useAuth();
  // Consulta (Lector): puede ver la lista de tiendas del rango, pero no generar el cargo.
  const soloConsulta = esSoloConsulta(user);
  const [conceptos,   setConceptos]   = useState([]);
  const [excluidos,   setExcluidos]   = useState([]);
  const [cargando,    setCargando]    = useState(true);
  const [grabando,    setGrabando]    = useState(false);
  const [buscando,    setBuscando]    = useState(false);
  const [resultado,   setResultado]   = useState(null);
  const [error,       setError]       = useState('');
  const [tiendas,     setTiendas]     = useState(null);
  const [confirmar,   setConfirmar]   = useState(false);

  const [concepto,    setConcepto]    = useState(null);
  const [tiendaDe,    setTiendaDe]    = useState('');
  const [tiendaA,     setTiendaA]     = useState('');
  const [mes,         setMes]         = useState(mesActual());
  const [anno,        setAnno]        = useState(anioActual());
  const [monto,       setMonto]       = useState('');
  const [obs,         setObs]         = useState('');
  const [fechaEm,     setFechaEm]     = useState(hoy());
  const [fechaVen,    setFechaVen]    = useState(hoy());

  const fechaEmRef  = useRef(null);
  const fechaVenRef = useRef(null);

  useEffect(() => {
    deudasService.conceptosVarias()
      .then(data => {
        const lista = Array.isArray(data) ? data : [];
        const admitidos = lista.filter(c => c.admitido);
        setConceptos(admitidos);
        setExcluidos(lista.filter(c => !c.admitido));
        if (admitidos.length > 0) setConcepto(admitidos[0]);
      })
      .catch(e => setError(mensajeError(e, 'No se pudieron cargar los conceptos.')))
      .finally(() => setCargando(false));
  }, []);

  // Cualquier cambio en el formulario invalida la lista revisada: hay que volver a verla.
  const cambiar = (setter) => (valor) => {
    setter(valor);
    setTiendas(null);
    setResultado(null);
  };

  const validar = () => {
    if (!concepto) return 'Seleccione un concepto.';
    if (!tiendaDe.trim() || !tiendaA.trim()) return 'Ingrese la primera y la última tienda del rango.';
    if (!(parseFloat(monto) > 0)) return 'Ingrese un monto mayor que cero.';
    if (!fechaEm || !fechaVen) return 'Ingrese las fechas de emisión y de vencimiento.';
    if (fechaVen < fechaEm) return 'El vencimiento no puede ser anterior a la emisión.';
    return '';
  };

  async function verTiendas() {
    const problema = validar();
    if (problema) { setError(problema); return; }
    setError('');
    setResultado(null);
    setBuscando(true);
    try {
      const data = await deudasService.tiendasVarias({
        cconcepto: concepto.codigo,
        tiendaDe:  tiendaDe.trim().toUpperCase(),
        tiendaA:   tiendaA.trim().toUpperCase(),
        mes:       parseInt(mes, 10),
        anno:      parseInt(anno, 10),
      });
      setTiendas(Array.isArray(data) ? data : []);
    } catch (e) {
      setTiendas(null);
      setError(mensajeError(e, 'No se pudo armar la lista de tiendas.'));
    } finally {
      setBuscando(false);
    }
  }

  async function generar() {
    setConfirmar(false);
    setError('');
    setGrabando(true);
    try {
      const res = await deudasService.generarVarias({
        cConcepto:        concepto.codigo,
        concepto:         concepto.descripcion,
        tiendaDe:         tiendaDe.trim().toUpperCase(),
        tiendaA:          tiendaA.trim().toUpperCase(),
        mes:              parseInt(mes, 10),
        anno:             parseInt(anno, 10),
        monto:            parseFloat(monto),
        moneda:           'SOLES',
        fechaEmision:     fechaEm,
        fechaVencimiento: fechaVen,
        obs:              obs.trim() || null,
      });
      setResultado(res);
      setTiendas(null);
    } catch (e) {
      setError(mensajeError(e, 'Error al generar las deudas.'));
    } finally {
      setGrabando(false);
    }
  }

  if (cargando) {
    return (
      <div className="card shadow-sm">
        <div className="card-body">
          <SectionSpinner message="Cargando conceptos…" />
        </div>
      </div>
    );
  }

  const labelStyle = { fontSize: '0.82rem', fontWeight: '500', marginBottom: '0.25rem' };
  const nuevas = tiendas?.filter(t => !t.yaGenerada) ?? [];
  const yaTienen = tiendas?.filter(t => t.yaGenerada) ?? [];
  const generadas = resultado?.detalle?.filter(d => d.estado === 'GENERADA') ?? [];

  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body p-4">
        <CardHeader
          title="Deudas Varias"
          description="Genera un cargo del mismo concepto y monto a un rango de tiendas; se cobra con el mantenimiento."
        />

        {resultado && (
          <div className={`alert ${resultado.insertadas > 0 ? 'alert-success' : 'alert-warning'} mb-3`}>
            <div className="d-flex align-items-center gap-2">
              <i className={`bi ${resultado.insertadas > 0 ? 'bi-check-circle-fill' : 'bi-info-circle-fill'}`} />
              <span>{resultado.message}</span>
              <button className="btn-close ms-auto" aria-label="Cerrar" onClick={() => setResultado(null)} />
            </div>
            {generadas.length > 0 && (
              <div className="small mt-1">
                Recibos {generadas[0].recibo}{generadas.length > 1 ? ` al ${generadas[generadas.length - 1].recibo}` : ''}.
                Se cobran en Cobranzas, con el mantenimiento de cada tienda.
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 mb-3">
            <i className="bi bi-exclamation-circle-fill" />
            <span>{error}</span>
            <button className="btn-close ms-auto" aria-label="Cerrar" onClick={() => setError('')} />
          </div>
        )}

        {conceptos.length === 0 ? (
          <div className="alert alert-warning mb-3" style={{ fontSize: '0.85rem' }}>
            <p className="fw-semibold mb-2">No hay conceptos para generar como deudas varias.</p>
            {excluidos.length > 0 && (
              <>
                <p className="mb-1">Los conceptos de cobro registrados tienen su propia pantalla o no se cargan al inquilino:</p>
                <ul className="mb-2">
                  {excluidos.map(c => (
                    <li key={c.codigo}><strong>{c.codigo}</strong> {c.descripcion}: {c.motivo}</li>
                  ))}
                </ul>
              </>
            )}
            <p className="mb-0">
              Para cobrar otro cargo (por ejemplo, seguridad o publicidad), cree el concepto en
              Egreso de Caja → Conceptos con tipo <strong>COBRO</strong> y grupo <strong>MANTENIMIENTO</strong>.
            </p>
          </div>
        ) : (
          <div className="alert alert-info border-0 py-2 px-3 mb-3" style={{ fontSize: '0.82rem' }}>
            <i className="bi bi-info-circle-fill text-info me-2" />
            Ingresa la primera y la última tienda del rango (ej: <code>A-001</code> a <code>A-050</code>) y pulsa{' '}
            <strong>Ver tiendas</strong>: reciben el cargo las tiendas con contrato vigente que no están libres.
            Las que ya tienen ese concepto en el mes se omiten.
          </div>
        )}

        <div className="comprobantes-form-box p-4 border rounded bg-light mb-4 mt-3">
          <div className="row g-3">

            {/* Concepto */}
            <div className="col-12 col-md-6">
              <label className="form-label text-secondary" style={labelStyle} htmlFor="dv-concepto">Concepto</label>
              <select
                id="dv-concepto"
                className="form-select form-select-sm"
                value={concepto?.codigo ?? ''}
                disabled={conceptos.length === 0}
                onChange={e => cambiar(setConcepto)(conceptos.find(c => c.codigo === e.target.value) ?? null)}
              >
                {conceptos.length === 0 && <option value="">Sin conceptos disponibles</option>}
                {conceptos.map(c => (
                  <option key={c.codigo} value={c.codigo}>{c.descripcion}</option>
                ))}
              </select>
            </div>

            {/* Código */}
            <div className="col-12 col-md-3">
              <label htmlFor="deudas-varias-codigo" className="form-label text-secondary" style={labelStyle}>Código</label>
              <input id="deudas-varias-codigo" className="form-control form-control-sm" value={concepto?.codigo ?? ''} readOnly />
            </div>

            {/* Grupo */}
            <div className="col-12 col-md-3">
              <label htmlFor="deudas-varias-grupo" className="form-label text-secondary" style={labelStyle}>Grupo</label>
              <input id="deudas-varias-grupo" className="form-control form-control-sm" value={concepto?.grupo ?? ''} readOnly />
            </div>

            {/* Fecha Emisión */}
            <div className="col-12 col-md-3">
              <label htmlFor="deudas-varias-fecha-emision" className="form-label text-secondary" style={labelStyle}>Fecha Emisión</label>
              <div className="input-group input-group-sm">
                <input id="deudas-varias-fecha-emision" type="date" className="form-control" value={fechaEm}
                  onChange={e => cambiar(setFechaEm)(e.target.value)} ref={fechaEmRef} />
                <button className="btn btn-outline-secondary bg-white" type="button"
                  aria-label="Abrir calendario de la fecha de emisión" title="Abrir calendario"
                  onClick={() => fechaEmRef.current?.showPicker()}>
                  <i className="bi bi-calendar3 text-primary" />
                </button>
              </div>
            </div>

            {/* Tienda De */}
            <div className="col-12 col-md-2">
              <label htmlFor="deudas-varias-tienda-de" className="form-label text-secondary" style={labelStyle}>Tienda De:</label>
              <input id="deudas-varias-tienda-de" className="form-control form-control-sm text-uppercase"
                value={tiendaDe}
                onChange={e => cambiar(setTiendaDe)(e.target.value.toUpperCase())}
                placeholder="0001" maxLength={20} />
            </div>

            {/* Tienda A */}
            <div className="col-12 col-md-2">
              <label htmlFor="deudas-varias-tienda-a" className="form-label text-secondary" style={labelStyle}>Tienda A:</label>
              <input id="deudas-varias-tienda-a" className="form-control form-control-sm text-uppercase"
                value={tiendaA}
                onChange={e => cambiar(setTiendaA)(e.target.value.toUpperCase())}
                placeholder="ZZ99" maxLength={20} />
            </div>

            {/* Fecha Venc. */}
            <div className="col-12 col-md-3">
              <label htmlFor="deudas-varias-fecha-venc" className="form-label text-secondary" style={labelStyle}>Fecha Venc.</label>
              <div className="input-group input-group-sm">
                <input id="deudas-varias-fecha-venc" type="date" className="form-control" value={fechaVen}
                  onChange={e => cambiar(setFechaVen)(e.target.value)} ref={fechaVenRef} />
                <button className="btn btn-outline-secondary bg-white" type="button"
                  aria-label="Abrir calendario de la fecha de vencimiento" title="Abrir calendario"
                  onClick={() => fechaVenRef.current?.showPicker()}>
                  <i className="bi bi-calendar3 text-primary" />
                </button>
              </div>
            </div>

            {/* Mes */}
            <div className="col-12 col-md-2">
              <label htmlFor="deudas-varias-mes" className="form-label text-secondary" style={labelStyle}>Mes</label>
              <select id="deudas-varias-mes" className="form-select form-select-sm" value={mes}
                onChange={e => cambiar(setMes)(e.target.value)}>
                {MESES.map((m, i) => (
                  <option key={m} value={m}>{MES_NOMBRE[i]}</option>
                ))}
              </select>
            </div>

            {/* Año */}
            <div className="col-12 col-md-2">
              <label htmlFor="deudas-varias-ano" className="form-label text-secondary" style={labelStyle}>Año</label>
              <input id="deudas-varias-ano" type="number" className="form-control form-control-sm text-center"
                value={anno} onChange={e => cambiar(setAnno)(e.target.value)}
                min={2000} max={2100} />
            </div>

            {/* Monto */}
            <div className="col-12 col-md-2">
              <label htmlFor="deudas-varias-monto-s" className="form-label text-secondary" style={labelStyle}>Monto (S/)</label>
              <input id="deudas-varias-monto-s" type="number" step="0.01" min="0.01"
                className="form-control form-control-sm text-end"
                value={monto} onChange={e => cambiar(setMonto)(e.target.value)}
                placeholder="0.00" />
            </div>

            {/* Moneda: se cobra con el mantenimiento, en soles. */}
            <div className="col-12 col-md-2">
              <label htmlFor="deudas-varias-moneda" className="form-label text-secondary" style={labelStyle}>Moneda</label>
              <input id="deudas-varias-moneda" className="form-control form-control-sm" value="SOLES" readOnly
                title="Se cobra con el mantenimiento, que es en soles" />
            </div>

            {/* Observación */}
            <div className="col-12 col-md-4">
              <label htmlFor="deudas-varias-observacion" className="form-label text-secondary" style={labelStyle}>Observación</label>
              <input id="deudas-varias-observacion" className="form-control form-control-sm text-uppercase"
                value={obs} onChange={e => cambiar(setObs)(e.target.value.toUpperCase())}
                placeholder="Detalle de la deuda" maxLength={200} />
            </div>
          </div>
        </div>

        {/* Lista de tiendas del rango (FoxPro la mostraba antes de grabar) */}
        {tiendas && (
          <div className="border rounded mb-3">
            <div className="d-flex flex-wrap align-items-center gap-2 px-3 py-2 border-bottom bg-light" style={{ fontSize: '0.85rem' }}>
              <strong className="me-auto">Tiendas del rango</strong>
              <span className="badge bg-primary">{nuevas.length} recibirán el cargo</span>
              {yaTienen.length > 0 && <span className="badge bg-secondary">{yaTienen.length} ya lo tienen</span>}
              {nuevas.length > 0 && (
                <span className="text-secondary">Total S/ {formatNumber(nuevas.length * (parseFloat(monto) || 0))}</span>
              )}
            </div>
            {tiendas.length === 0 ? (
              <div className="text-muted small p-3">
                No hay tiendas con contrato vigente (situación ACTUAL, activas y no libres) en ese rango.
              </div>
            ) : (
              <div className="table-responsive" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                <table className="table table-sm table-hover mb-0" style={{ fontSize: '0.82rem' }}>
                  <thead className="table-light" style={{ position: 'sticky', top: 0 }}>
                    <tr>
                      <th>Tienda</th>
                      <th>Piso</th>
                      <th>Inquilino</th>
                      <th className="text-center">Reg</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tiendas.map(t => (
                      <tr key={`${t.puesto}-${t.reg}`} className={t.yaGenerada ? 'text-muted' : ''}>
                        <td className="fw-semibold">{t.puesto}</td>
                        <td>{t.piso || '—'}</td>
                        <td>{t.nombre || '—'}</td>
                        <td className="text-center">{t.reg || '—'}</td>
                        <td>
                          {t.yaGenerada
                            ? <span className="badge bg-secondary-subtle text-secondary-emphasis border">Ya tiene el cargo{t.reciboMes ? ` · ${t.reciboMes}` : ''}</span>
                            : <span className="badge bg-primary-subtle text-primary-emphasis border">Se generará</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        <div className="d-block border-top pt-3">
          <div className="row g-2 justify-content-end">
            <div className="col-12 col-md-3">
              <button
                className="btn btn-outline-primary w-100 px-4 fw-medium d-flex align-items-center justify-content-center"
                onClick={verTiendas}
                disabled={buscando || grabando || conceptos.length === 0}
              >
                {buscando
                  ? <><ButtonSpinner />Buscando…</>
                  : <><i className="bi bi-list-check me-2 fs-6" />Ver tiendas</>}
              </button>
            </div>
            <div className="col-12 col-md-3">
              <button
                className="btn btn-primary w-100 px-4 fw-medium d-flex align-items-center justify-content-center"
                onClick={() => setConfirmar(true)}
                disabled={grabando || nuevas.length === 0 || soloConsulta}
                title={soloConsulta ? MOTIVO_SOLO_CONSULTA : tiendas ? '' : 'Primero revise la lista con «Ver tiendas»'}
              >
                {grabando
                  ? <><ButtonSpinner />Generando…</>
                  : <><i className="bi bi-check2-square me-2 fs-6" />Generar{nuevas.length > 0 ? ` (${nuevas.length})` : ''}</>}
              </button>
            </div>
            <div className="col-12 col-md-2">
              <button
                className="btn btn-outline-dark w-100 px-4 fw-medium d-flex align-items-center justify-content-center"
                onClick={onBack}
              >
                <i className="bi bi-door-open me-2 fs-6" />Salir
              </button>
            </div>
          </div>
        </div>
      </div>

      <ModalConfirmar
        show={confirmar}
        titulo="Generar deudas varias"
        confirmLabel="Generar"
        onConfirm={generar}
        onCancel={() => setConfirmar(false)}
        disabled={grabando}
      >
        <p className="mb-2">
          Se cargará <strong>{concepto?.descripcion}</strong> por <strong>S/ {formatNumber(parseFloat(monto) || 0)}</strong>{' '}
          a <strong>{nuevas.length}</strong> tienda(s), mes {MES_NOMBRE[parseInt(mes, 10) - 1]?.toLowerCase()} de {anno}.
        </p>
        <p className="small text-secondary mb-0">
          Total S/ {formatNumber(nuevas.length * (parseFloat(monto) || 0))}.
          {yaTienen.length > 0 && ` Se omiten ${yaTienen.length} que ya tienen el cargo.`}
        </p>
      </ModalConfirmar>
    </div>
  );
}
