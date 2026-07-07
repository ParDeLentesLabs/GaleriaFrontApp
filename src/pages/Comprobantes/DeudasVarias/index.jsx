import React, { useState, useEffect, useRef } from 'react';
import { CardHeader } from '../shared';
import conceptoEgresoService from '../../../api/services/conceptoEgresoService';
import deudasService from '../../../api/services/deudasService';

const MESES = ['01','02','03','04','05','06','07','08','09','10','11','12'];
const MES_NOMBRE = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                    'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

function hoy() { return new Date().toISOString().slice(0, 10); }
function mesActual() { return (new Date().getMonth() + 1).toString().padStart(2, '0'); }
function anioActual() { return new Date().getFullYear(); }

export default function DeudasVariasView({ onBack }) {
  const [conceptos,   setConceptos]   = useState([]);
  const [cargando,    setCargando]    = useState(true);
  const [grabando,    setGrabando]    = useState(false);
  const [resultado,   setResultado]   = useState(null);
  const [error,       setError]       = useState('');

  const [concepto,    setConcepto]    = useState(null);
  const [tiendaDe,    setTiendaDe]    = useState('');
  const [tiendaA,     setTiendaA]     = useState('');
  const [mes,         setMes]         = useState(mesActual());
  const [anno,        setAnno]        = useState(anioActual());
  const [monto,       setMonto]       = useState('');
  const [moneda,      setMoneda]      = useState('SOLES');
  const [obs,         setObs]         = useState('');
  const [fechaEm,     setFechaEm]     = useState(hoy());
  const [fechaVen,    setFechaVen]    = useState(hoy());

  const fechaEmRef  = useRef(null);
  const fechaVenRef = useRef(null);

  useEffect(() => {
    conceptoEgresoService.getAll()
      .then(data => {
        const cobranza = data.filter(c => c.tc === 'E' && c.activo !== false);
        setConceptos(cobranza);
        if (cobranza.length > 0) setConcepto(cobranza[0]);
      })
      .catch(e => setError(e?.response?.data?.message ?? e?.message ?? 'No se pudieron cargar los conceptos.'))
      .finally(() => setCargando(false));
  }, []);

  async function handleAceptar() {
    if (!concepto) return setError('Seleccione un concepto.');
    if (!tiendaDe.trim() || !tiendaA.trim()) return setError('Ingrese el rango de tiendas.');
    if (!monto || parseFloat(monto) <= 0) return setError('Ingrese un monto válido.');

    setError('');
    setResultado(null);
    setGrabando(true);
    try {
      const dto = {
        cConcepto:        concepto.codigo,
        concepto:         concepto.cuenta,
        tiendaDe:         tiendaDe.trim().toUpperCase(),
        tiendaA:          tiendaA.trim().toUpperCase(),
        mes:              parseInt(mes, 10),
        anno:             parseInt(anno, 10),
        monto:            parseFloat(monto),
        moneda:           moneda,
        fechaEmision:     fechaEm,
        fechaVencimiento: fechaVen,
        obs:              obs.trim() || null,
      };
      const res = await deudasService.generarVarias(dto);
      setResultado(res);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error al generar las deudas.');
    } finally {
      setGrabando(false);
    }
  }

  if (cargando) {
    return (
      <div className="card shadow-sm">
        <div className="card-body text-center py-5">
          <div className="spinner-border text-primary" />
          <p className="mt-2 text-muted">Cargando conceptos…</p>
        </div>
      </div>
    );
  }

  const labelStyle = { fontSize: '0.82rem', fontWeight: '500', marginBottom: '0.25rem' };

  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body p-4">
        <CardHeader
          title="Deudas Varias"
          description="Genera deudas (agua, limpieza, etc.) para un rango de tiendas activas."
        />

        {resultado && (
          <div className="alert alert-success d-flex align-items-center gap-2 mb-3">
            <i className="bi bi-check-circle-fill" />
            <span>Se generaron <strong>{resultado.insertadas}</strong> deuda(s) correctamente.</span>
            <button className="btn-close ms-auto" onClick={() => setResultado(null)} />
          </div>
        )}

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 mb-3">
            <i className="bi bi-exclamation-circle-fill" />
            <span>{error}</span>
            <button className="btn-close ms-auto" onClick={() => setError('')} />
          </div>
        )}

        <div className="alert alert-info border-0 py-2 px-3 mb-3" style={{ fontSize: '0.82rem' }}>
          <i className="bi bi-info-circle-fill text-info me-2" />
          Genera una deuda del mismo concepto y monto a un <strong>rango de tiendas</strong>.
          Ingresa el código de la primera y última tienda del rango (ej: <code>A-001</code> a <code>A-050</code>).
          Solo se afectarán las tiendas <em>activas</em> dentro del rango.
        </div>

        <div className="comprobantes-form-box p-4 border rounded bg-light mb-4 mt-3">
          <div className="row g-3">

            {/* Concepto */}
            <div className="col-12 col-md-6">
              <label className="form-label text-secondary" style={labelStyle}>Concepto</label>
              {conceptos.length === 0 ? (
                <div className="alert alert-warning py-1 px-2 small mb-0">
                  No hay conceptos de cobranza (Tc=E) registrados.
                </div>
              ) : (
                <select
                  className="form-select form-select-sm"
                  value={concepto?.codigo ?? ''}
                  onChange={e => setConcepto(conceptos.find(c => c.codigo === e.target.value) ?? null)}
                >
                  {conceptos.map(c => (
                    <option key={c.id} value={c.codigo}>{c.cuenta}</option>
                  ))}
                </select>
              )}
            </div>

            {/* Código */}
            <div className="col-12 col-md-3">
              <label className="form-label text-secondary" style={labelStyle}>Código</label>
              <input className="form-control form-control-sm" value={concepto?.codigo ?? ''} readOnly />
            </div>

            {/* Grupo */}
            <div className="col-12 col-md-3">
              <label className="form-label text-secondary" style={labelStyle}>Grupo</label>
              <input className="form-control form-control-sm" value={concepto?.grupo ?? ''} readOnly />
            </div>

            {/* Fecha Emisión */}
            <div className="col-12 col-md-3">
              <label className="form-label text-secondary" style={labelStyle}>Fecha Emisión</label>
              <div className="input-group input-group-sm">
                <input type="date" className="form-control" value={fechaEm}
                  onChange={e => setFechaEm(e.target.value)} ref={fechaEmRef} />
                <button className="btn btn-outline-secondary bg-white" type="button"
                  onClick={() => fechaEmRef.current?.showPicker()}>
                  <i className="bi bi-calendar3 text-primary" />
                </button>
              </div>
            </div>

            {/* Tienda De */}
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary" style={labelStyle}>Tienda De:</label>
              <input className="form-control form-control-sm text-uppercase"
                value={tiendaDe}
                onChange={e => setTiendaDe(e.target.value.toUpperCase())}
                placeholder="0001" maxLength={10} />
            </div>

            {/* Tienda A */}
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary" style={labelStyle}>Tienda A:</label>
              <input className="form-control form-control-sm text-uppercase"
                value={tiendaA}
                onChange={e => setTiendaA(e.target.value.toUpperCase())}
                placeholder="ZZ99" maxLength={10} />
            </div>

            {/* Fecha Venc. */}
            <div className="col-12 col-md-3">
              <label className="form-label text-secondary" style={labelStyle}>Fecha Venc.</label>
              <div className="input-group input-group-sm">
                <input type="date" className="form-control" value={fechaVen}
                  onChange={e => setFechaVen(e.target.value)} ref={fechaVenRef} />
                <button className="btn btn-outline-secondary bg-white" type="button"
                  onClick={() => fechaVenRef.current?.showPicker()}>
                  <i className="bi bi-calendar3 text-primary" />
                </button>
              </div>
            </div>

            {/* Mes */}
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary" style={labelStyle}>Mes</label>
              <select className="form-select form-select-sm" value={mes}
                onChange={e => setMes(e.target.value)}>
                {MESES.map((m, i) => (
                  <option key={m} value={m}>{MES_NOMBRE[i]}</option>
                ))}
              </select>
            </div>

            {/* Año */}
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary" style={labelStyle}>Año</label>
              <input type="number" className="form-control form-control-sm text-center"
                value={anno} onChange={e => setAnno(e.target.value)}
                min={2000} max={2100} />
            </div>

            {/* Monto */}
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary" style={labelStyle}>Monto</label>
              <input type="number" step="0.01" min="0.01"
                className="form-control form-control-sm text-end"
                value={monto} onChange={e => setMonto(e.target.value)}
                placeholder="0.00" />
            </div>

            {/* Moneda */}
            <div className="col-12 col-md-2">
              <label className="form-label text-secondary" style={labelStyle}>Moneda</label>
              <select className="form-select form-select-sm"
                value={moneda} onChange={e => setMoneda(e.target.value)}>
                <option value="SOLES">SOLES</option>
                <option value="DOLARES">DOLARES</option>
              </select>
            </div>

            {/* Observación */}
            <div className="col-12 col-md-4">
              <label className="form-label text-secondary" style={labelStyle}>Observación</label>
              <input className="form-control form-control-sm text-uppercase"
                value={obs} onChange={e => setObs(e.target.value.toUpperCase())}
                placeholder="Detalle de la deuda" maxLength={200} />
            </div>
          </div>
        </div>

        <div className="d-block border-top pt-3">
          <div className="row g-2 justify-content-end">
            <div className="col-12 col-md-2">
              <button
                className="btn btn-primary w-100 px-4 fw-medium d-flex align-items-center justify-content-center"
                onClick={handleAceptar}
                disabled={grabando}
              >
                {grabando
                  ? <><span className="spinner-border spinner-border-sm me-2" />Generando…</>
                  : <><i className="bi bi-check2-square me-2 fs-6" />Aceptar</>
                }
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
    </div>
  );
}
