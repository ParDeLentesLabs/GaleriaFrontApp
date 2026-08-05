import React, { useState, useCallback } from 'react';
import descuentoService from '../../../api/services/descuentoService';
import { exportXlsx } from '../../../utils/exportXlsx';
import { formatNumber } from '../../../utils/formatters';
import { ButtonSpinner } from '../../../components/Spinner';

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const fmt2 = (n) => formatNumber(n, 2);

export default function DescuentosView() {
  const now = new Date();
  const [mes,       setMes]       = useState(now.getMonth() + 1);
  const [anno,      setAnno]      = useState(now.getFullYear());
  const [filas,     setFilas]     = useState([]);
  const [cargando,  setCargando]  = useState(false);
  const [grabando,  setGrabando]  = useState(false);
  const [mostrado,  setMostrado]  = useState(false);
  const [toast,     setToast]     = useState(null);
  const [error,     setError]     = useState('');

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4500);
  };

  const handleMostrar = useCallback(async () => {
    setError('');
    setFilas([]);
    setMostrado(false);
    setCargando(true);
    try {
      const data = await descuentoService.calcular(mes, anno);
      setFilas(data);
      setMostrado(true);
      if (data.length === 0) {
        setError(`No hay inquilinos que hayan iniciado a mediados de ${MESES[mes - 1]} ${anno}.`);
      }
    } catch (e) {
      setError(e?.response?.data?.message ?? 'Error al calcular descuentos.');
    } finally {
      setCargando(false);
    }
  }, [mes, anno]);

  const handleGrabar = useCallback(async () => {
    if (filas.length === 0) return;
    setGrabando(true);
    try {
      const result = await descuentoService.grabar(filas);
      showToast(`Se grabaron ${result.afectados} descuento(s) en la tabla de descuentos.`);
    } catch (e) {
      setError(e?.response?.data?.message ?? 'Error al grabar los descuentos.');
    } finally {
      setGrabando(false);
    }
  }, [filas]);

  const totalDescuento = filas.reduce((s, f) => s + Number(f.totalDescuento ?? 0), 0);
  const totalMensual   = filas.reduce((s, f) => s + Number(f.totalMensual  ?? 0), 0);
  const totalPagoNeto  = filas.reduce((s, f) => s + Number(f.pagoNeto      ?? 0), 0);

  return (
    <div className="container-fluid">
      {toast && (
        <div
          className={`alert alert-${toast.type} alert-dismissible position-fixed top-0 end-0 m-3`}
          style={{ zIndex: 1090 }}
          role="alert"
        >
          {toast.msg}
          <button type="button" className="btn-close" onClick={() => setToast(null)} />
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-body p-4">
          <div className="mb-4">
            <h1 className="h4 mb-1">Descuentos por Inicio a Mediados de Mes</h1>
            <p className="text-muted mb-0 small">
              Calcula el descuento pro-rata para inquilinos que comenzaron a mediados del mes seleccionado.
            </p>
          </div>

          {/* Selector mes/año */}
          <div className="row g-3 mb-3">
            <div className="col-md-3">
              <label className="form-label fw-semibold">Mes</label>
              <select
                className="form-select"
                value={mes}
                onChange={(e) => { setMes(Number(e.target.value)); setMostrado(false); setFilas([]); }}
              >
                {MESES.map((m, i) => (
                  <option key={i + 1} value={i + 1}>{m}</option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label fw-semibold">Año</label>
              <input
                type="number"
                className="form-control"
                value={anno}
                min={2000}
                max={2100}
                onChange={(e) => { setAnno(Number(e.target.value)); setMostrado(false); setFilas([]); }}
              />
            </div>
            <div className="col-md-3 d-flex align-items-end gap-2 flex-wrap">
              <button
                className="btn btn-primary px-4"
                onClick={handleMostrar}
                disabled={cargando || grabando}
              >
                {cargando
                  ? <><ButtonSpinner />Calculando...</>
                  : <><i className="bi bi-calculator me-1" />Mostrar</>
                }
              </button>
              {filas.length > 0 && (
                <>
                  <button
                    className="btn btn-success px-4"
                    onClick={handleGrabar}
                    disabled={grabando || cargando}
                  >
                    {grabando
                      ? <><ButtonSpinner />Grabando...</>
                      : <><i className="bi bi-floppy me-1" />Grabar</>
                    }
                  </button>
                  <button
                    className="btn btn-outline-success"
                    onClick={() => exportXlsx([
                      { label: 'Tienda',       value: f => f.tienda },
                      { label: 'Inquilino',    value: f => f.inquilino ?? '' },
                      { label: 'F. Inicio',    value: f => f.fechaInicio ?? '' },
                      { label: 'Días ant.',    value: f => f.diasAnticipados },
                      { label: 'Días mes',     value: f => f.diasMes },
                      { label: 'Mant. S/',     value: f => f.montoMant },
                      { label: 'Arb. S/',      value: f => f.montoArb },
                      { label: 'Total mes S/', value: f => f.totalMensual },
                      { label: 'Dscto. S/',    value: f => f.totalDescuento },
                      { label: 'Pago neto S/', value: f => f.pagoNeto },
                    ], filas, `Descuentos_${MESES[mes-1]}_${anno}.xlsx`, {
                      title: `Descuentos — ${MESES[mes-1]} ${anno}`,
                    })}
                    title="Exportar a Excel"
                  >
                    <i className="bi bi-file-earmark-excel me-1" />Excel
                  </button>
                </>
              )}
            </div>
          </div>

          {error && (
            <div className="alert alert-warning py-2 mb-3">{error}</div>
          )}

          {/* Tabla de resultados */}
          {mostrado && filas.length > 0 && (
            <>
              <div className="alert alert-info py-2 mb-3 small">
                <i className="bi bi-info-circle me-1" />
                Se encontraron <strong>{filas.length}</strong> inquilino(s) que iniciaron a mediados de{' '}
                <strong>{MESES[mes - 1]} {anno}</strong>. Revise los montos y presione <strong>Grabar</strong> para
                guardarlos en la tabla de descuentos.
              </div>

              <div className="table-responsive">
                <table className="table table-sm table-bordered table-hover align-middle mb-0" style={{ fontSize: '0.84rem' }}>
                  <thead className="table-dark">
                    <tr>
                      <th>Tienda</th>
                      <th>Inquilino</th>
                      <th>F. Inicio</th>
                      <th className="text-center">Días ant.</th>
                      <th className="text-center">Días mes</th>
                      <th className="text-end">Mant. S/</th>
                      <th className="text-end">Arb. S/</th>
                      <th className="text-end">Total mes S/</th>
                      <th className="text-end text-danger">Dscto. S/</th>
                      <th className="text-end text-success">Pago neto S/</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filas.map((f, i) => (
                      <tr key={i}>
                        <td className="fw-semibold">{f.tienda}</td>
                        <td>{f.inquilino ?? '—'}</td>
                        <td>{f.fechaInicio ?? '—'}</td>
                        <td className="text-center">{f.diasAnticipados}</td>
                        <td className="text-center">{f.diasMes}</td>
                        <td className="text-end">{fmt2(f.montoMant)}</td>
                        <td className="text-end">{fmt2(f.montoArb)}</td>
                        <td className="text-end fw-semibold">{fmt2(f.totalMensual)}</td>
                        <td className="text-end text-danger fw-semibold">{fmt2(f.totalDescuento)}</td>
                        <td className="text-end text-success fw-bold">{fmt2(f.pagoNeto)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="table-light fw-bold">
                    <tr>
                      <td colSpan={7} className="text-end text-muted">TOTALES</td>
                      <td className="text-end">{fmt2(totalMensual)}</td>
                      <td className="text-end text-danger">{fmt2(totalDescuento)}</td>
                      <td className="text-end text-success">{fmt2(totalPagoNeto)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <p className="text-muted small mt-2">
                <i className="bi bi-info-circle me-1" />
                Fórmula: Descuento = (Días antes de inicio × Total mensual) ÷ Días del mes
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
