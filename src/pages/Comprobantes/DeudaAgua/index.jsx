import React, { useState, useEffect, useCallback } from 'react';
import gastosMantenimientoService from '../../../api/services/gastosMantenimientoService';
import ModalGenerarDeudaAgua from './components/ModalGenerarDeudaAgua';
import ModalImpresionGenerico from '../../../components/shared/ModalImpresionGenerico';
import Spinner, { ButtonSpinner } from '../../../components/Spinner';
import { formatNumber } from '../../../utils/formatters';
import QuickReportLink from '../../../components/QuickReportLink';

const fmt2 = (n) => formatNumber(n, 2);

export default function DeudaAguaView({ onBack }) {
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
      const data = await gastosMantenimientoService.getPadronAgua();
      setRows(data.map(r => ({
        ...r,
        lecturaManualEdit: '',
        consumoCalc:       r.consumoAgua,
        aguaCalc:          r.agua,
        marcado:           true,
      })));
      setDirty(false);
    } catch (e) {
      setLoadError(e?.response?.data?.message ?? e?.message ?? 'Error al cargar el padrón de lecturas de agua.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargarPadron(); }, [cargarPadron]);

  const handleLecturaManualChange = (idx, value) => {
    setRows(prev => prev.map((r, i) => {
      if (i !== idx) return r;
      const manual  = parseFloat(value) || 0;
      const consumo = Math.max(0, manual - Number(r.lecturaAguaActual));
      return { ...r, lecturaManualEdit: value, consumoCalc: consumo, aguaCalc: consumo };
    }));
    setDirty(true);
  };

  const handleToggleMarca = (marcar) => {
    setRows(prev => prev.map(r => ({ ...r, marcado: marcar })));
  };

  const handleGuardarLecturas = async (factor = 1) => {
    const conLectura = rows.filter(r => r.lecturaManualEdit !== '' && r.lecturaManualEdit !== '0');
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
      await gastosMantenimientoService.actualizarLecturasAgua({ factor, lineas });
      showToast('success', `${lineas.length} lectura(s) de agua guardadas. L.Anterior actualizada.`);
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
      const conLectura = rows.filter(r => r.lecturaManualEdit !== '' && r.lecturaManualEdit !== '0');
      if (conLectura.length > 0) {
        const lineas = conLectura.map(r => ({
          puesto:        r.puesto,
          lecturaActual: parseFloat(r.lecturaManualEdit) || 0,
        }));
        await gastosMantenimientoService.actualizarLecturasAgua({ factor, lineas });
      }

      const padronActualizado = await gastosMantenimientoService.getPadronAgua();

      const lineasGenerar = padronActualizado
        .filter(r => Number(r.agua) > 0)
        .map(r => ({ puesto: r.puesto, reg: r.reg, piso: r.pisoNombre, monto: Number(r.agua) }));

      if (lineasGenerar.length === 0) {
        showToast('warning', 'No hay tiendas con consumo de agua. Ingrese lecturas manuales primero.');
        setLoadingGenerar(false);
        return;
      }

      const recibo = await gastosMantenimientoService.getProximoRecibo();
      const result = await gastosMantenimientoService.generar({
        cconcepto:        'AGUA',
        concepto:         'SERVICIO DE AGUA',
        mes,
        anno,
        fechaEmision,
        fechaVencimiento,
        lecturaHasta:     fechaEmision,
        numeroInicial:    recibo.numero ?? 1,
        lineas:           lineasGenerar,
      });

      showToast('success', result.message || 'Deuda de agua generada correctamente.');
      setShowModalGenerar(false);
      await cargarPadron();
    } catch (err) {
      showToast('danger', err?.response?.data?.message ?? err?.message ?? 'Error al generar deuda de agua.');
    } finally {
      setLoadingGenerar(false);
    }
  };

  const totalConsumo = rows.reduce((s, r) => s + Number(r.consumoCalc ?? 0), 0);
  const totalAgua    = rows.reduce((s, r) => s + Number(r.aguaCalc    ?? 0), 0);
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
           style={{ background: '#0a5c8c', fontSize: '0.9rem', letterSpacing: '0.5px' }}>
        <i className="bi bi-droplet-fill me-2"></i>
        CÁLCULO DE CONSUMO DE AGUA — INGRESE DATOS EN LA COLUMNA LECT. MANUAL
      </div>

      {/* Instrucciones */}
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
              to="/reportes/deudas-mantenimiento"
              label="Ver deudas agua"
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
                <i className="bi bi-speedometer2 text-primary fs-5"></i>
                <div>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>Total Consumo</div>
                  <div className="fw-bold">{fmt2(totalConsumo)} m³</div>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="rounded border bg-light px-3 py-2 d-flex align-items-center gap-2">
                <i className="bi bi-droplet-fill fs-5" style={{ color: '#0a5c8c' }}></i>
                <div>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>Total Agua</div>
                  <div className="fw-bold" style={{ color: '#0a5c8c' }}>S/ {fmt2(totalAgua)}</div>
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
          <thead className="text-center sticky-top" style={{ background: '#0a5c8c', color: '#fff' }}>
            <tr>
              <th style={{ width: 70 }}>Tienda</th>
              <th style={{ width: 120 }}>Piso</th>
              <th>Socio</th>
              <th style={{ width: 90 }}>L. Anterior</th>
              <th style={{ width: 90 }}>L. Actual</th>
              <th style={{ width: 80 }}>Diferencia</th>
              <th style={{ width: 105 }} className="table-warning text-dark"
                  title="Ingrese la lectura actual del medidor. El sistema calcula el consumo (Lect.Manual − Lect.Actual).">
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
              const diferencia = Math.max(0, Number(row.lecturaAguaActual) - Number(row.lecturaAguaAnterior));
              return (
                <tr key={idx} style={{ background: row.marcado ? '#fff' : '#f8f9fa' }}>
                  <td className="text-center fw-medium">{row.puesto}</td>
                  <td>{row.pisoNombre}</td>
                  <td>{row.nombre}</td>
                  <td className="text-end text-muted">{fmt2(row.lecturaAguaAnterior)}</td>
                  <td className="text-end">{fmt2(row.lecturaAguaActual)}</td>
                  <td className="text-end text-secondary">{fmt2(diferencia)}</td>
                  <td className="p-0" style={{ background: '#fffbe6' }}>
                    <input
                      type="number" step="0.01" min="0"
                      className="form-control form-control-sm text-end border-0 fw-semibold h-100"
                      style={{ fontSize: '0.83rem', background: 'transparent', width: '100%', color: '#0a5c8c' }}
                      value={row.lecturaManualEdit}
                      placeholder="0.00"
                      onChange={e => handleLecturaManualChange(idx, e.target.value)}
                    />
                  </td>
                  <td className="text-end fw-medium">{fmt2(row.consumoCalc)}</td>
                  <td className="text-center fw-bold" style={{ fontSize: '1rem', color: '#0a5c8c' }}>
                    {row.marcaAgua || ''}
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

      <ModalGenerarDeudaAgua
        show={showModalGenerar}
        onClose={() => setShowModalGenerar(false)}
        onGenerate={handleGenerarDeuda}
        loading={loadingGenerar}
      />

      <ModalImpresionGenerico
        show={showModalImprimir}
        onClose={() => setShowModalImprimir(false)}
        modalTitle="Vista Previa — Lectura de Medidores de Agua"
        docTitle="LECTURA DE MEDIDORES — AGUA"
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
            const dif = Math.max(0, Number(r.lecturaAguaActual) - Number(r.lecturaAguaAnterior));
            return (
              <tr key={i}>
                <td className="text-center">{r.puesto}</td>
                <td>{r.nombre}</td>
                <td className="text-end">{fmt2(r.lecturaAguaAnterior)}</td>
                <td className="text-end">{fmt2(r.lecturaAguaActual)}</td>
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
