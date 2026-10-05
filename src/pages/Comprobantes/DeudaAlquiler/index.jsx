import React, { useState, useEffect, useCallback, useMemo } from 'react';
import deudasService from '../../../api/services/deudasService';
import ModalBuscarTienda from './components/ModalBuscarTienda';
import CuotasGeneradas from './components/CuotasGeneradas';
import QuickReportLink from '../../../components/QuickReportLink';
import ModalConfirmar from '../../../components/ModalConfirmar';
import { toLocalISODate, sumarMeses } from '../../../utils/formatters';
import BotonQueGraba from '../../../components/BotonQueGraba';

const getCurrentMonthStart = () => {
  const d = new Date();
  d.setDate(1);
  return toLocalISODate(d);
};

const claveMes = (mes, anno) => `${Number(anno)}-${Number(mes)}`;

function DeudaAlquilerView() {
  const [showBuscar, setShowBuscar] = useState(false);
  const [padron, setPadron]         = useState(null);
  const [lineas, setLineas]         = useState([]);
  const [meses, setMeses]           = useState('3');
  const [desde, setDesde]           = useState(getCurrentMonthStart());
  const [hasta, setHasta]           = useState('');
  const [saving, setSaving]               = useState(false);
  const [saveResult, setSaveResult]       = useState(null);
  const [showConfirmGuardar, setShowConfirmGuardar] = useState(false);
  const [lineaSel, setLineaSel]           = useState(null);
  const [cuotas, setCuotas]               = useState([]);
  const [cargandoCuotas, setCargandoCuotas] = useState(false);
  const [errorCuotas, setErrorCuotas]     = useState('');
  const [versionCuotas, setVersionCuotas] = useState(0);
  const [avisoCuotas, setAvisoCuotas]     = useState('');

  // Cuotas ya generadas del contrato: FoxPro las cargaba en la grilla al elegir el contrato; la
  // web solo avisaba al guardar que se "omitían" los meses repetidos.
  const cargarCuotas = useCallback(async (p) => {
    setErrorCuotas('');
    if (!p?.puesto || !p?.reg) {
      setCuotas([]);
      return;
    }
    setCargandoCuotas(true);
    try {
      const data = await deudasService.cuotasAlquiler(p.puesto, p.reg);
      setCuotas(Array.isArray(data) ? data : []);
    } catch (err) {
      setCuotas([]);
      setErrorCuotas(err?.response?.data?.message ?? err?.message ?? 'No se pudieron cargar las cuotas del contrato.');
    } finally {
      setCargandoCuotas(false);
      setVersionCuotas((v) => v + 1);
    }
  }, []);

  const mesesConCuota = useMemo(
    () => new Set(cuotas.map((c) => claveMes(c.mes, c.anno))),
    [cuotas],
  );

  // ── Seleccionar tienda desde modal ───────────────────────────────────────
  // Los valores por defecto salen del contrato de la tienda (fecha de inicio y N° de meses),
  // para que las cuotas generadas coincidan con lo pactado; el usuario puede ajustarlos.
  const handleSeleccionar = (item) => {
    const mesesContrato = parseInt(item?.numeroMeses, 10);
    const inicioContrato = item?.fechaInicio ? String(item.fechaInicio).slice(0, 10) : '';
    setPadron(item);
    setLineas([]);
    setLineaSel(null);
    setAvisoCuotas('');
    setMeses(mesesContrato > 0 ? String(mesesContrato) : '3');
    setSaveResult(null);
    setDesde(/^\d{4}-\d{2}-\d{2}$/.test(inicioContrato) ? inicioContrato : getCurrentMonthStart());
    setHasta('');
    cargarCuotas(item);
  };

  // ── Controles N° Meses / Desde / Hasta ───────────────────────────────────
  // «Hasta» sale de Desde + N° de meses (efecto de abajo), sumando meses como el servidor.
  const handleMesesChange = (e) => setMeses(e.target.value);

  const deriveMonthYear = (dateStr) => {
    if (!dateStr) return { mes: '', año: '' };
    const date = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(date.getTime())) return { mes: '', año: '' };
    return {
      mes: String(date.getMonth() + 1).padStart(2, '0'),
      año: String(date.getFullYear()),
    };
  };

  const handleDesdeChange = (e) => setDesde(e.target.value);

  const handleHastaChange = (e) => {
    const val = e.target.value;
    setHasta(val);
    if (desde && val) {
      const d1 = new Date(`${desde}T00:00:00`);
      const d2 = new Date(`${val}T00:00:00`);
      let m = (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
      if (d2.getDate() < d1.getDate()) m--;
      setMeses(m > 0 ? String(m) : '0');
    }
  };

  useEffect(() => {
    if (!desde || !meses || isNaN(meses)) return;
    const fin = sumarMeses(desde, parseInt(meses, 10));
    if (fin) setHasta(fin);
  }, [desde, meses]);

  // ── Líneas ───────────────────────────────────────────────────────────────
  const generarDeuda = () => {
    if (!padron) {
      setSaveResult({ success: false, message: 'Debe seleccionar primero una tienda.' });
      return;
    }
    if (!desde || !meses || isNaN(meses) || parseInt(meses, 10) <= 0) {
      setSaveResult({ success: false, message: 'Debe ingresar la fecha DESDE y una cantidad de MESES válida.' });
      return;
    }
    // Cada cuota se cuenta desde el inicio (inicio + i meses), como el alta y la renovación del
    // contrato. Con setMonth, un inicio el 29, 30 o 31 saltaba febrero: el 31/01 con 12 meses
    // armaba 01, 03, 03, 05, 05… y se grababan 7 cuotas de 12.
    const numMeses = parseInt(meses, 10);
    const nuevasLineas = [];
    const yaGeneradas = [];
    for (let i = 0; i < numMeses; i++) {
      const inicio = sumarMeses(desde, i);
      const fin = sumarMeses(desde, i + 1);
      const [anno, mes] = inicio.split('-');
      if (mesesConCuota.has(claveMes(mes, anno))) {
        yaGeneradas.push(`${mes}/${anno}`);
        continue;
      }
      nuevasLineas.push({
        id: Date.now() + i,
        tienda:           padron?.puesto || '',
        fechaVencimiento: inicio,
        desde:            inicio,
        hasta:            fin,
        importe:          padron?.pagoMensual ?? '0.00',
        mes,
        año:              anno,
      });
    }
    setLineas(nuevasLineas);
    setLineaSel(null);
    setSaveResult(yaGeneradas.length > 0
      ? {
          success: nuevasLineas.length > 0,
          aviso: true,
          message: `${yaGeneradas.length} mes(es) ya tienen cuota en este contrato y no se agregaron: ${yaGeneradas.slice(0, 6).join(', ')}${yaGeneradas.length > 6 ? '…' : ''}.`
            + (nuevasLineas.length === 0 ? ' No queda ningún mes por generar.' : ''),
        }
      : null);
  };

  const agregarLinea = () => {
    const { mes: lineaMes, año: lineaAño } = deriveMonthYear(desde || '');
    setLineas([...lineas, {
      id:               Date.now(),
      tienda:           padron?.puesto || '',
      fechaVencimiento: '',
      desde:            '',
      hasta:            '',
      importe:          padron?.pagoMensual ?? '0.00',
      mes:              lineaMes,
      año:              lineaAño || String(new Date().getFullYear()),
    }]);
  };

  // Borra la línea elegida (clic en la fila), como FoxPro; antes borraba siempre la última.
  const eliminarLinea = () => {
    if (lineaSel == null || !lineas.some((l) => l.id === lineaSel)) {
      setSaveResult({ success: false, message: 'Elija primero la línea a eliminar: haga clic en la fila.' });
      return;
    }
    setLineas(lineas.filter((l) => l.id !== lineaSel));
    setLineaSel(null);
  };

  const actualizarLinea = (id, campo, valor) => {
    setLineas(lineas.map(l => {
      if (l.id !== id) return l;
      const updated = { ...l, [campo]: valor };
      if (campo === 'desde' || campo === 'fechaVencimiento') {
        const { mes: lineaMes, año: lineaAño } = deriveMonthYear(updated.desde || updated.fechaVencimiento || '');
        updated.mes = lineaMes;
        updated.año = lineaAño || updated.año;
      }
      return updated;
    }));
  };

  // ── Guardar ──────────────────────────────────────────────────────────────
  const handleGuardar = async () => {
    if (lineas.length === 0) {
      setSaveResult({ success: false, message: 'No hay líneas para guardar.' });
      return;
    }
    setSaving(true);
    setSaveResult(null);
    try {
      const payload = lineas.map(l => ({
        tienda:           l.tienda,
        reg:              padron?.reg ?? null,
        piso:             padron?.piso ?? null,
        fechaVencimiento: l.fechaVencimiento,
        desde:            l.desde,
        hasta:            l.hasta,
        importe:          parseFloat(l.importe) || 0,
        mes:              String(l.mes),
        anno:             parseInt(l.año, 10),
        moneda:           padron?.moneda || 'SOLES',
      }));
      const result = await deudasService.generarAlquiler(payload);
      setSaveResult({ success: true, message: result?.message || `${lineas.length} deuda(s) guardadas correctamente.` });
      setLineas([]);
      setLineaSel(null);
      setAvisoCuotas('');
      cargarCuotas(padron);
    } catch (err) {
      setSaveResult({ success: false, message: err?.response?.data?.message ?? err?.message ?? 'Error al guardar las deudas.' });
    } finally {
      setSaving(false);
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <>
      <style>{`
        .deuda-alquiler-page {
          font-size: 0.82rem;
        }
        .deuda-alquiler-page .form-control,
        .deuda-alquiler-page .form-select,
        .deuda-alquiler-page .input-group-text {
          height: 36.06px;
          font-size: 0.82rem;
        }
        .deuda-alquiler-page .form-label {
          margin-bottom: 0.2rem;
        }
        .btn-side-action {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 0.5rem;
          background-color: white;
          color: #880000;
          font-weight: bold;
          font-size: 0.82rem;
          border: 1px solid #dee2e6;
          border-radius: 0.375rem;
          box-shadow: 0 0.125rem 0.25rem rgba(0,0,0,0.075);
          transition: all 0.2s;
        }
        .btn-side-action:hover {
          background-color: #f8f9fa;
          border-color: #c82333;
          color: #c82333;
        }
        .btn-side-action i {
          font-size: 1.5rem;
          margin-bottom: 0.25rem;
        }
        .btn-side-action:disabled {
          opacity: 0.55;
          pointer-events: none;
        }
        .deuda-alquiler-page tr.linea-elegida > td {
          box-shadow: inset 0 2px 0 #0d6efd, inset 0 -2px 0 #0d6efd;
        }
        .deuda-alquiler-page tr.linea-elegida .form-control {
          background-color: #e7f1ff;
          font-weight: 600;
        }
      `}</style>

      <div className="deuda-alquiler-page" style={{ backgroundColor: '#f5f5f5', padding: '0.5rem' }}>

        {/* ── Buscar Tienda ── */}
        <div className="mb-3 d-flex align-items-center gap-3 flex-wrap">
          <button
            className="btn btn-primary btn-sm fw-semibold px-4"
            style={{ height: '34px' }}
            onClick={() => setShowBuscar(true)}
          >
            <i className="bi bi-search me-2" />Buscar Tienda
          </button>
          {padron && (
            <span className="fw-semibold text-primary" style={{ fontSize: '0.85rem' }}>
              <i className="bi bi-shop me-2" />{padron.puesto} — {padron.nombre}
            </span>
          )}
          <QuickReportLink
            to="/reportes/deudores"
            label="Ver deudores alquiler"
            icon="bi-people"
          />
        </div>

        {/* ── Sin tienda seleccionada ── */}
        {!padron && (
          <div className="alert alert-warning py-2 text-center mb-3">
            <i className="bi bi-search me-1" />
            Primero elige la tienda con <strong>Buscar Tienda</strong>: después se ve su deuda de alquiler y se puede generar.
          </div>
        )}

        {padron && (
          <>
            <div className="alert alert-primary py-2 px-3 mb-3" style={{ fontSize: '0.82rem' }}>
              <div className="d-flex flex-wrap gap-2 align-items-center">
                <span className="fw-semibold"><i className="bi bi-list-ol me-1" />Pasos:</span>
                <span><span className="badge bg-primary me-1">1</span>Buscar tienda</span>
                <i className="bi bi-chevron-right text-muted" />
                <span><span className="badge bg-primary me-1">2</span>Ajustar <strong>Fecha DESDE</strong> (primer mes a cobrar)</span>
                <i className="bi bi-chevron-right text-muted" />
                <span><span className="badge bg-primary me-1">3</span>Ajustar <strong>N° Meses</strong> (cuántos meses generar)</span>
                <i className="bi bi-chevron-right text-muted" />
                <span><span className="badge bg-primary me-1">4</span>Presionar <strong>Generar Líneas</strong></span>
                <i className="bi bi-chevron-right text-muted" />
                <span><span className="badge bg-primary me-1">5</span>Revisar importes</span>
                <i className="bi bi-chevron-right text-muted" />
                <span><span className="badge bg-success me-1">6</span><strong>Guardar</strong></span>
              </div>
              <div className="mt-1 text-muted" style={{ fontSize: '0.76rem' }}>
                El importe de cada línea se toma del <strong>Pago Mensual</strong> definido en el contrato. Puedes editarlo antes de guardar.
                Los meses que ya tienen cuota no se vuelven a generar: se corrigen o se eliminan en <strong>Cuotas ya generadas</strong>.
              </div>
            </div>
            {/* ── Sección 1: DATOS DE LA TIENDA ── */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">DATOS DE LA TIENDA</h6>

              <div className="row g-3 mb-3">
                <div className="col-md-2">
                  <label htmlFor="deuda-alquiler-tienda" className="form-label fw-semibold small text-secondary">TIENDA:</label>
                  <input id="deuda-alquiler-tienda" type="text" className="form-control fw-bold" value={padron.puesto || ''} readOnly />
                </div>
                <div className="col-md-5">
                  <label htmlFor="deuda-alquiler-inquilino" className="form-label fw-semibold small text-secondary">INQUILINO:</label>
                  <input id="deuda-alquiler-inquilino" type="text" className="form-control text-primary fw-bold" value={padron.nombre || ''} readOnly />
                </div>
                <div className="col-md-2">
                  <label htmlFor="deuda-alquiler-reg" className="form-label fw-semibold small text-secondary">REG:</label>
                  <input id="deuda-alquiler-reg" type="text" className="form-control text-primary fw-bold text-center" value={padron.reg || ''} readOnly />
                </div>
                <div className="col-md-3">
                  <label htmlFor="deuda-alquiler-ruc-dni" className="form-label fw-semibold small text-secondary">RUC / DNI:</label>
                  <input id="deuda-alquiler-ruc-dni" type="text" className="form-control text-primary fw-bold text-center" value={padron.ruc || padron.dni || ''} readOnly />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-3">
                  <label htmlFor="deuda-alquiler-piso" className="form-label fw-semibold small text-secondary">PISO:</label>
                  <input id="deuda-alquiler-piso" type="text" className="form-control text-primary fw-bold" value={padron.piso || ''} readOnly />
                </div>
                <div className="col-md-3">
                  <label htmlFor="deuda-alquiler-metraje" className="form-label fw-semibold small text-secondary">METRAJE:</label>
                  <input id="deuda-alquiler-metraje" type="text" className="form-control text-primary fw-bold text-end" value={padron.metraje || '0.00'} readOnly />
                </div>
                <div className="col-md-3">
                  <label htmlFor="deuda-alquiler-pago-mensual" className="form-label fw-semibold small text-secondary">PAGO MENSUAL:</label>
                  <input id="deuda-alquiler-pago-mensual" type="text" className="form-control text-primary fw-bold text-end" value={padron.pagoMensual ?? '0.00'} readOnly />
                </div>
                <div className="col-md-3">
                  <label htmlFor="deuda-alquiler-moneda" className="form-label fw-semibold small text-secondary">MONEDA:</label>
                  <input id="deuda-alquiler-moneda" type="text" className="form-control text-primary fw-bold text-center" value={padron.moneda || 'SOLES'} readOnly />
                </div>
              </div>

              <div className="row g-3">
                <div className="col-md-3">
                  <label htmlFor="deuda-alquiler-n-de-meses" className="form-label fw-semibold small text-secondary">N° DE MESES:</label>
                  <div className="input-group shadow-sm">
                    <input id="deuda-alquiler-n-de-meses"
                      type="number"
                      className="form-control text-primary fw-bold text-center border-end-0"
                      value={meses}
                      onChange={handleMesesChange}
                      min="0"
                    />
                    <span className="input-group-text bg-light text-secondary fw-semibold border-start-0" style={{ fontSize: '0.75rem' }}>
                      Meses
                    </span>
                  </div>
                  <div className="form-text text-muted small">Desde define el inicio; Meses crea las líneas automáticas.</div>
                </div>
                <div className="col-md-3">
                  <label htmlFor="deuda-desde-input" className="form-label fw-semibold small text-secondary">DESDE:</label>
                  <div
                    className="input-group shadow-sm"
                    onClick={() => document.getElementById('deuda-desde-input')?.showPicker()}
                    style={{ cursor: 'pointer' }}
                  >
                    <span className="input-group-text bg-white border-end-0 pe-1">
                      <i className="bi bi-calendar-check text-primary" />
                    </span>
                    <input
                      id="deuda-desde-input"
                      type="date"
                      className="form-control text-primary fw-bold border-start-0 ps-1"
                      value={desde}
                      onChange={handleDesdeChange}
                      style={{ cursor: 'pointer' }}
                    />
                  </div>
                </div>
                <div className="col-md-3">
                  <label htmlFor="deuda-hasta-input" className="form-label fw-semibold small text-secondary">HASTA:</label>
                  <div
                    className="input-group shadow-sm"
                    onClick={() => document.getElementById('deuda-hasta-input')?.showPicker()}
                    style={{ cursor: 'pointer' }}
                  >
                    <span className="input-group-text bg-white border-end-0 pe-1">
                      <i className="bi bi-calendar-x text-danger" />
                    </span>
                    <input
                      id="deuda-hasta-input"
                      type="date"
                      className="form-control text-primary fw-bold border-start-0 ps-1"
                      value={hasta}
                      onChange={handleHastaChange}
                      style={{ cursor: 'pointer' }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ── Cuotas ya generadas del contrato ── */}
            {avisoCuotas && (
              <div className="alert alert-success py-2 mb-2 d-flex align-items-center gap-2">
                <i className="bi bi-check-circle-fill" />
                <span>{avisoCuotas}</span>
                <button type="button" className="btn-close ms-auto" aria-label="Cerrar" onClick={() => setAvisoCuotas('')} />
              </div>
            )}
            <CuotasGeneradas
              key={versionCuotas}
              padron={padron}
              cuotas={cuotas}
              cargando={cargandoCuotas}
              error={errorCuotas}
              onCambio={(message) => {
                setAvisoCuotas(message);
                cargarCuotas(padron);
              }}
            />

            {/* ── Sección 2: DETALLE DE DEUDA ── */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm border border-light">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">DETALLE DE DEUDA <span className="text-secondary fw-normal small">· cuotas nuevas</span></h6>
              <div className="row">
                <div className="col-md-10">
                  <div className="table-responsive border" style={{ height: '280px', overflowY: 'auto' }}>
                    <table className="table table-bordered table-sm mb-0">
                      <thead className="table-light text-center align-middle" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                        <tr>
                          <th style={{ width: '10%' }}>Tienda</th>
                          <th style={{ width: '15%' }}>Fecha Vencmto.</th>
                          <th style={{ width: '15%' }}>Desde</th>
                          <th style={{ width: '15%' }}>Hasta</th>
                          <th style={{ width: '15%' }}>Importe</th>
                          <th style={{ width: '15%' }}>Mes</th>
                          <th style={{ width: '15%' }}>Año</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lineas.map((linea) => (
                          <tr
                            key={linea.id}
                            onClick={() => setLineaSel(linea.id)}
                            className={lineaSel === linea.id ? 'linea-elegida' : ''}
                            style={{ cursor: 'pointer' }}
                            title="Clic para elegir la línea"
                          >
                            <td className="p-0">
                              <input type="text" className="form-control form-control-sm border-0 rounded-0" value={linea.tienda} readOnly />
                            </td>
                            <td className="p-0">
                              <input type="date" className="form-control form-control-sm border-0 rounded-0" value={linea.fechaVencimiento} onChange={(e) => actualizarLinea(linea.id, 'fechaVencimiento', e.target.value)} />
                            </td>
                            <td className="p-0">
                              <input type="date" className="form-control form-control-sm border-0 rounded-0" value={linea.desde} onChange={(e) => actualizarLinea(linea.id, 'desde', e.target.value)} />
                            </td>
                            <td className="p-0">
                              <input type="date" className="form-control form-control-sm border-0 rounded-0" value={linea.hasta} onChange={(e) => actualizarLinea(linea.id, 'hasta', e.target.value)} />
                            </td>
                            <td className="p-0">
                              <input type="number" className="form-control form-control-sm border-0 rounded-0 text-end" value={linea.importe} onChange={(e) => actualizarLinea(linea.id, 'importe', e.target.value)} />
                            </td>
                            <td className="p-0">
                              <input type="text" className="form-control form-control-sm border-0 rounded-0" value={linea.mes} readOnly />
                            </td>
                            <td className="p-0">
                              <input type="text" className="form-control form-control-sm border-0 rounded-0" value={linea.año} readOnly />
                            </td>
                          </tr>
                        ))}
                        {Array.from({ length: Math.max(0, 8 - lineas.length) }).map((_, i) => (
                          <tr key={`empty-${i}`}>
                            <td style={{ height: '30px' }}>&nbsp;</td>
                            <td /><td /><td /><td /><td /><td />
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* ── Botones laterales ── */}
                <div className="col-md-2 d-flex flex-column gap-3 justify-content-start px-3">
                  <button className="btn btn-side-action" onClick={generarDeuda}>
                    <i className="bi bi-check-square-fill text-success" />
                    <span>Generar Deuda</span>
                  </button>
                  <button className="btn btn-side-action" onClick={agregarLinea}>
                    <i className="bi bi-file-earmark-plus text-dark" />
                    <span>Agregar Linea</span>
                  </button>
                  <button className="btn btn-side-action" onClick={eliminarLinea} disabled={lineas.length === 0}
                    title={lineaSel == null ? 'Haga clic en una fila para elegirla' : 'Eliminar la línea elegida'}>
                    <i className="bi bi-file-earmark-x text-danger" />
                    <span>Eliminar Linea</span>
                  </button>
                  <BotonQueGraba
                    className="btn btn-side-action"
                    onClick={() => setShowConfirmGuardar(true)}
                    disabled={saving || lineas.length === 0}
                  >
                    <i className={`bi ${saving ? 'bi-hourglass-split text-secondary' : 'bi-floppy-fill text-primary'}`} />
                    <span>{saving ? 'Guardando...' : 'Guardar Deudas'}</span>
                  </BotonQueGraba>
                </div>
              </div>
            </div>

            {/* ── Resultado ── */}
            {saveResult && (
              <div className={`alert ${saveResult.aviso ? 'alert-warning' : saveResult.success ? 'alert-success' : 'alert-danger'} py-2 mb-3`}>
                {saveResult.message}
              </div>
            )}
          </>
        )}
      </div>

      <ModalBuscarTienda
        show={showBuscar}
        onClose={() => setShowBuscar(false)}
        onSelect={handleSeleccionar}
      />

      <ModalConfirmar
        show={showConfirmGuardar}
        titulo="Guardar Deudas de Alquiler"
        confirmLabel="Guardar"
        onConfirm={() => { setShowConfirmGuardar(false); handleGuardar(); }}
        onCancel={() => setShowConfirmGuardar(false)}
        disabled={saving}
      >
        <p className="mb-2">
          ¿Confirmar el guardado de <strong>{lineas.length}</strong> línea(s) de deuda?
        </p>
        {padron && (
          <p className="mb-0 small text-muted">
            Tienda: <strong>{padron.nombre ?? padron.tienda}</strong>
          </p>
        )}
      </ModalConfirmar>
    </>
  );
}

export default DeudaAlquilerView;
