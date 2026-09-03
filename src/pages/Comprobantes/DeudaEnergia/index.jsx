import React, { useState, useEffect, useCallback } from 'react';
import gastosMantenimientoService from '../../../api/services/gastosMantenimientoService';
import ModalGenerarDeudaEnergia from './components/ModalGenerarDeudaEnergia';
import ModalImpresionGenerico from '../../../components/shared/ModalImpresionGenerico';
import Spinner, { ButtonSpinner } from '../../../components/Spinner';
import QuickReportLink from '../../../components/QuickReportLink';
import { formatNumber } from '../../../utils/formatters';

const fmt2 = (n) => formatNumber(n, 2);

export default function DeudaEnergiaView({ onBack }) {
  const [rows,             setRows]             = useState([]);
  const [loading,          setLoading]          = useState(true);
  const [loadingGuardar,   setLoadingGuardar]   = useState(false);
  const [loadingGenerar,   setLoadingGenerar]   = useState(false);
  const [showModalGenerar, setShowModalGenerar] = useState(false);
  const [showModalImprimir,setShowModalImprimir]= useState(false);
  const [toast,            setToast]            = useState(null);
  const [dirty,            setDirty]            = useState(false);
  const [loadError,        setLoadError]        = useState(null);

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 5000);
  };

  const cargarPadron = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await gastosMantenimientoService.getPadronLuz();
      setRows(data.map(r => ({
        ...r,
        lecturaManualEdit: '',           // nueva lectura ingresada por el usuario
        consumoCalc:       r.consumo,    // consumo almacenado (L.Actual - L.Anterior)
        luzCalc:           r.luz,
        marcado:           true,
      })));
      setDirty(false);
    } catch (e) {
      setLoadError(e?.response?.data?.message ?? e?.message ?? 'Error al cargar el padrón de lecturas.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargarPadron(); }, [cargarPadron]);

  // Cuando el usuario escribe en Lect. Manual:
  // Consumo estimado = Lect.Manual - L.Actual (no L.Anterior — la conversión ocurre al guardar)
  const handleLecturaManualChange = (idx, value) => {
    setRows(prev => prev.map((r, i) => {
      if (i !== idx) return r;
      const manual  = parseFloat(value) || 0;
      const consumo = Math.max(0, manual - Number(r.lecturaActual));
      return { ...r, lecturaManualEdit: value, consumoCalc: consumo, luzCalc: consumo };
    }));
    setDirty(true);
  };

  const handleToggleMarca = (marcar) => {
    setRows(prev => prev.map(r => ({ ...r, marcado: marcar })));
  };

  // Guardar: el backend hace shift L.Anterior←L.Actual, luego L.Actual←Lect.Manual
  const handleGuardarLecturas = async (factor = 1) => {
    const conLectura = rows.filter(r => r.lecturaManualEdit !== '');
    if (conLectura.length === 0) {
      showToast('warning', 'Ingrese al menos una lectura manual antes de guardar.');
      return;
    }
    setLoadingGuardar(true);
    try {
      const lineas = conLectura.map(r => ({
        puesto:        r.puesto,
        lecturaActual: parseFloat(r.lecturaManualEdit) || 0,
      }));
      await gastosMantenimientoService.actualizarLecturas({ factor, lineas });
      showToast('success', `${lineas.length} lectura(s) guardadas. L.Anterior actualizada.`);
      await cargarPadron();
    } catch (err) {
      showToast('danger', err?.response?.data?.message ?? err?.message ?? 'Error al guardar lecturas.');
    } finally {
      setLoadingGuardar(false);
    }
  };

  const handleGenerarDeuda = async ({ factor, mes, anno, fechaEmision, fechaVencimiento }) => {
    setLoadingGenerar(true);
    try {
      // Si hay lecturas manuales pendientes, guardarlas primero
      const conLectura = rows.filter(r => r.lecturaManualEdit !== '');
      if (conLectura.length > 0) {
        const lineas = conLectura.map(r => ({
          puesto:        r.puesto,
          lecturaActual: parseFloat(r.lecturaManualEdit) || 0,
        }));
        await gastosMantenimientoService.actualizarLecturas({ factor, lineas });
      }

      // Recargar para obtener Luz actualizada
      const padronActualizado = await gastosMantenimientoService.getPadronLuz();

      const lineasGenerar = padronActualizado
        .filter(r => Number(r.luz) > 0)
        .map(r => ({ puesto: r.puesto, reg: r.reg, piso: r.pisoNombre, monto: Number(r.luz) }));

      if (lineasGenerar.length === 0) {
        showToast('warning', 'No hay tiendas con consumo de energía. Ingrese lecturas manuales primero.');
        setLoadingGenerar(false);
        return;
      }

      const recibo = await gastosMantenimientoService.getProximoRecibo();
      const result = await gastosMantenimientoService.generar({
        cconcepto:        'LUZ',
        concepto:         'ENERGIA ELECTRICA',
        mes,
        anno,
        fechaEmision,
        fechaVencimiento,
        lecturaHasta:     fechaEmision,
        numeroInicial:    recibo.numero ?? 1,
        lineas:           lineasGenerar,
      });

      showToast('success', result.message || 'Deuda de energía generada correctamente.');
      setShowModalGenerar(false);
      await cargarPadron();
    } catch (err) {
      showToast('danger', err?.response?.data?.message ?? err?.message ?? 'Error al generar deuda de energía.');
    } finally {
      setLoadingGenerar(false);
    }
  };

  const totalConsumo = rows.reduce((s, r) => s + Number(r.consumoCalc ?? 0), 0);
  const totalLuz     = rows.reduce((s, r) => s + Number(r.luzCalc     ?? 0), 0);
  const marcados     = rows.filter(r => r.marcado).length;

  if (loading) return <div className="p-4"><Spinner /></div>;

  if (loadError && rows.length === 0) return (
    <div className="p-4">
      <div className="alert alert-danger d-flex align-items-center gap-3 mb-0">
        <i className="bi bi-exclamation-triangle-fill fs-5" />
        <span className="flex-grow-1">{loadError}</span>
        <button className="btn btn-sm btn-outline-danger" onClick={cargarPadron}>
          <i className="bi bi-arrow-clockwise me-1" />Reintentar
        </button>
      </div>
    </div>
  );

  return (
    <div className="container-fluid px-0">
      {toast && (
        <div className={`alert alert-${toast.type} alert-dismissible position-fixed top-0 end-0 m-3`}
             style={{ zIndex: 9999, minWidth: 320 }}>
          {toast.msg}
          <button type="button" className="btn-close" onClick={() => setToast(null)} />
        </div>
      )}

      {/* Banner */}
      <div className="text-white text-center fw-bold py-2 mb-3"
           style={{ background: '#5c0a0a', fontSize: '0.9rem', letterSpacing: '0.5px' }}>
        <i className="bi bi-lightning-charge-fill me-2"></i>
        CALCULO DE CONSUMO DE ENERGÍA ELÉCTRICA — INGRESE DATOS EN LA COLUMNA LECT. MANUAL
      </div>

      {/* Instrucciones FoxPro-style */}
      <div className="alert alert-info py-2 mb-3 d-flex gap-4 flex-wrap" style={{ fontSize: '0.8rem' }}>
        <span><strong>1.</strong> Ingrese datos en la columna <strong>Lect. Manual</strong></span>
        <span><strong>2.</strong> Haga clic en <strong>Guardar Lecturas</strong> (convierte L.Actual → L.Anterior)</span>
        <span><strong>3.</strong> Haga clic en <strong>Generar Deuda</strong></span>
      </div>

      {/* Toolbar */}
      <div className="card shadow-sm mb-3 border-0">
        <div className="card-body p-3">
          <div className="d-flex flex-wrap gap-2 align-items-center mb-2">
            <button className="btn btn-primary btn-sm d-flex align-items-center fw-medium"
                    onClick={() => setShowModalGenerar(true)} disabled={loadingGenerar}>
              <i className="bi bi-gear-fill me-2 fs-6"></i>Generar Deuda
            </button>
            <button className="btn btn-success btn-sm d-flex align-items-center fw-medium"
                    onClick={() => handleGuardarLecturas(1)} disabled={loadingGuardar}>
              {loadingGuardar
                ? <ButtonSpinner />
                : <i className="bi bi-floppy me-2 fs-6"></i>}
              Guardar Lecturas
            </button>
            <button className="btn btn-outline-dark btn-sm d-flex align-items-center fw-medium"
                    onClick={cargarPadron}>
              <i className="bi bi-arrow-clockwise me-2 fs-6"></i>Actualizar
            </button>
            <button className="btn btn-outline-dark btn-sm d-flex align-items-center fw-medium"
                    onClick={() => handleToggleMarca(false)}>
              <i className="bi bi-square me-2 fs-6"></i>Desmarcar Todo
            </button>
            <button className="btn btn-outline-dark btn-sm d-flex align-items-center fw-medium"
                    onClick={() => handleToggleMarca(true)}>
              <i className="bi bi-check2-square me-2 fs-6"></i>Marcar Todo
            </button>
            <button className="btn btn-outline-secondary btn-sm d-flex align-items-center fw-medium"
                    onClick={() => setShowModalImprimir(true)}>
              <i className="bi bi-printer me-2 fs-6"></i>Imprimir Lectura
            </button>
            <QuickReportLink
              to="/reportes/detalle-gastos"
              label="Ver detalle gastos"
              icon="bi-journal-text"
            />
          </div>

          {/* KPIs */}
          <div className="row g-2 mt-2">
            <div className="col-6 col-md-3">
              <div className="rounded border bg-light px-3 py-2 d-flex align-items-center gap-2">
                <i className="bi bi-people-fill text-primary fs-5"></i>
                <div>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>Tiendas</div>
                  <div className="fw-bold">{rows.length} / {marcados} marcadas</div>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="rounded border bg-light px-3 py-2 d-flex align-items-center gap-2">
                <i className="bi bi-speedometer2 text-warning fs-5"></i>
                <div>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>Total Consumo</div>
                  <div className="fw-bold">{fmt2(totalConsumo)} kW</div>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="rounded border bg-light px-3 py-2 d-flex align-items-center gap-2">
                <i className="bi bi-lightning-charge-fill text-danger fs-5"></i>
                <div>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>Total Energía</div>
                  <div className="fw-bold text-danger">S/ {fmt2(totalLuz)}</div>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className={`rounded border px-3 py-2 d-flex align-items-center gap-2 ${dirty ? 'bg-warning bg-opacity-25 border-warning' : 'bg-light'}`}>
                <i className={`bi fs-5 ${dirty ? 'bi-exclamation-triangle-fill text-warning' : 'bi-check-circle-fill text-success'}`}></i>
                <div>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>Estado</div>
                  <div className="fw-bold" style={{ fontSize: '0.82rem' }}>{dirty ? 'Lecturas sin guardar' : 'Sincronizado'}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="table-responsive bg-white rounded shadow-sm border"
           style={{ maxHeight: '55vh', overflowY: 'auto' }}>
        <table className="table table-bordered table-hover table-sm align-middle mb-0"
               style={{ fontSize: '0.83rem' }}>
          <thead className="table-dark text-center sticky-top">
            <tr>
              <th style={{ width: 70 }}>Tienda</th>
              <th style={{ width: 120 }}>Piso</th>
              <th>Socio</th>
              <th style={{ width: 90 }}>L. Anterior</th>
              <th style={{ width: 90 }}>L. Actual</th>
              <th style={{ width: 80 }}>Diferencia</th>
              <th style={{ width: 105 }} className="table-warning text-dark"
                  title="Ingrese la lectura actual del medidor. El sistema calcula automáticamente el consumo (Lect.Manual − Lect.Actual).">
                Lect. Manual <i className="bi bi-question-circle-fill" style={{ fontSize: '0.7rem' }} />
              </th>
              <th style={{ width: 80 }}>Consumo</th>
              <th style={{ width: 80 }}>Marca</th>
              <th style={{ width: 90 }}>Situación</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={10} className="text-center text-secondary py-3">No hay registros en el padrón.</td></tr>
            ) : rows.map((row, idx) => {
              const diferencia = Math.max(0, Number(row.lecturaActual) - Number(row.lecturaAnterior));
              return (
                <tr key={idx} style={{ background: row.marcado ? '#fff' : '#f8f9fa' }}>
                  <td className="text-center fw-medium">{row.puesto}</td>
                  <td>{row.pisoNombre}</td>
                  <td>{row.nombre}</td>
                  <td className="text-end text-muted">{fmt2(row.lecturaAnterior)}</td>
                  <td className="text-end">{fmt2(row.lecturaActual)}</td>
                  <td className="text-end text-secondary">{fmt2(diferencia)}</td>
                  <td className="p-0" style={{ background: '#fffbe6' }}>
                    <input
                      type="number" step="0.01" min="0"
                      className="form-control form-control-sm text-end border-0 fw-semibold text-primary h-100"
                      style={{ fontSize: '0.83rem', background: 'transparent', width: '100%' }}
                      value={row.lecturaManualEdit}
                      placeholder="0.00"
                      onChange={e => handleLecturaManualChange(idx, e.target.value)}
                    />
                  </td>
                  <td className="text-end fw-medium">{fmt2(row.consumoCalc)}</td>
                  <td className="text-center fw-bold text-danger" style={{ fontSize: '1rem' }}>
                    {row.marcaLuz || ''}
                  </td>
                  <td className="text-center">
                    <span className={`badge ${row.situacion === 'ACTUAL' ? 'bg-success' : 'bg-secondary'}`}
                          style={{ fontSize: '0.7rem' }}>
                      {row.situacion}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="table-light fw-bold text-end">
            <tr>
              <td colSpan={7} className="text-end fw-bold text-muted" style={{ fontSize: '0.8rem' }}>TOTALES</td>
              <td>{fmt2(totalConsumo)}</td>
              <td colSpan={2}></td>
            </tr>
          </tfoot>
        </table>
      </div>

      <ModalGenerarDeudaEnergia
        show={showModalGenerar}
        onClose={() => setShowModalGenerar(false)}
        onGenerate={handleGenerarDeuda}
        loading={loadingGenerar}
      />

      <ModalImpresionGenerico
        show={showModalImprimir}
        onClose={() => setShowModalImprimir(false)}
        modalTitle="Vista Previa — Lectura de Medidores"
        docTitle="LECTURA DE MEDIDORES"
      >
        <thead className="bg-light text-center align-middle" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
          <tr>
            <th rowSpan="2" style={{ width: '80px' }}>Tda.</th>
            <th rowSpan="2">Socio</th>
            <th colSpan="2">Lectura</th>
            <th rowSpan="2" style={{ width: '90px' }}>Diferencia</th>
            <th rowSpan="2" style={{ width: '90px' }}>Consumo</th>
            <th rowSpan="2" style={{ width: '90px' }}>Lect. Manual</th>
          </tr>
          <tr>
            <th style={{ width: '90px' }}>Anterior</th>
            <th style={{ width: '90px' }}>Actual</th>
          </tr>
        </thead>
        <tbody>
          {rows.length > 0 ? rows.map((r, i) => {
            const dif = Math.max(0, Number(r.lecturaActual) - Number(r.lecturaAnterior));
            return (
              <tr key={i}>
                <td className="text-center">{r.puesto}</td>
                <td>{r.nombre}</td>
                <td className="text-end">{fmt2(r.lecturaAnterior)}</td>
                <td className="text-end">{fmt2(r.lecturaActual)}</td>
                <td className="text-end">{fmt2(dif)}</td>
                <td className="text-end">{fmt2(r.consumoCalc)}</td>
                <td className="text-end fw-semibold">{r.lecturaManualEdit || '—'}</td>
              </tr>
            );
          }) : (
            <tr><td colSpan="7" className="text-center text-secondary py-3">No hay lecturas.</td></tr>
          )}
        </tbody>
        <tfoot>
          <tr className="fw-bold">
            <td colSpan="5" className="text-end">TOTALES</td>
            <td className="text-end">{fmt2(totalConsumo)}</td>
            <td></td>
          </tr>
        </tfoot>
      </ModalImpresionGenerico>
    </div>
  );
}
