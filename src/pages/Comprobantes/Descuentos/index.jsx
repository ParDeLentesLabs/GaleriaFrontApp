import React, { useState } from 'react';
import { exportXlsx } from '../../../utils/exportXlsx';
import { useToast } from '../../../context/ToastContext';
import ModalConfirmar from '../../../components/ModalConfirmar';
import { SectionSpinner } from '../../../components/Spinner';
import useDescuentos, { ESTADOS, MESES, fechaCorta, periodoCorto, soles } from './hooks/useDescuentos';
import TablaDescuentos from './components/TablaDescuentos';
import ModalAplicarDescuentos from './components/ModalAplicarDescuentos';
import '../../../styles/pages/Descuentos.css';
import BotonQueGraba from '../../../components/BotonQueGraba';

const FILTROS = [
  { id: 'todos',      texto: 'Todos',       cuenta: r => r.contratos },
  { id: 'porAplicar', texto: 'Por aplicar', cuenta: r => r.porAplicar },
  { id: 'aplicados',  texto: 'Aplicados',   cuenta: r => r.aplicados },
  { id: 'otros',      texto: 'Sin cuota',   cuenta: r => r.sinMantenimiento + r.mesCobrado },
];

export default function DescuentosView() {
  const d = useDescuentos();
  const { notify } = useToast();
  const [confirmarAplicar, setConfirmarAplicar] = useState(false);
  const [aQuitar, setAQuitar] = useState(null);
  const [quitando, setQuitando] = useState(false);
  const { resumen } = d;
  const periodo = `${MESES[d.mes - 1]} ${d.anno}`;

  const exportar = () => exportXlsx([
    { label: 'Tienda',            value: f => f.tienda },
    { label: 'Contrato',          value: f => f.reg },
    { label: 'Inquilino',         value: f => f.inquilino ?? '' },
    { label: 'Inicio',            value: f => fechaCorta(f.fechaInicio) },
    { label: 'Días libres',       value: f => f.diasSinOcupar },
    { label: 'Días del mes',      value: f => f.diasMes },
    { label: 'Mantenimiento S/',  value: f => f.mantenimiento },
    { label: 'Descuento S/',      value: f => (f.estado === 'APLICADO' ? f.descuentoAplicado : Number(d.importes[f.reg] ?? f.sugerido)) },
    { label: 'Cuota',             value: f => (f.mesDestino ? periodoCorto(f.mesDestino, f.annoDestino) : '') },
    { label: 'Estado',            value: f => ESTADOS[f.estado]?.texto ?? f.estado },
    { label: 'Renovación',        value: f => (f.esRenovacion ? 'Sí' : '') },
  ], d.visibles, `Descuentos_${MESES[d.mes - 1]}_${d.anno}.xlsx`, {
    title: `Descuentos por inicio de contrato — ${periodo}`,
  });

  const quitar = async () => {
    const fila = aQuitar;
    setQuitando(true);
    try {
      const r = await d.quitar(fila);
      notify(r?.message ?? `Se quitó el descuento de la tienda ${fila.tienda}.`, 'success', 6000);
      setAQuitar(null);
    } catch (e) {
      notify(e?.response?.data?.message ?? 'No se pudo quitar el descuento.', 'danger', 8000);
    } finally {
      setQuitando(false);
    }
  };

  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body p-4">
        <div className="d-flex flex-wrap align-items-end gap-3 mb-3">
          <div>
            <label className="form-label fw-semibold mb-1" htmlFor="desc-mes">Mes de inicio</label>
            <select id="desc-mes" className="form-select" value={d.mes}
                    onChange={e => d.setMes(Number(e.target.value))} disabled={quitando}>
              {MESES.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </div>
          <div style={{ width: 110 }}>
            <label className="form-label fw-semibold mb-1" htmlFor="desc-anno">Año</label>
            <input id="desc-anno" type="number" className="form-control" min={2000} max={2100}
                   value={d.anno} onChange={e => d.setAnno(Number(e.target.value))} disabled={quitando} />
          </div>
          <button type="button" className="btn btn-outline-secondary" onClick={d.refrescar}
                  disabled={d.cargando || quitando} title="Volver a leer los contratos y las cuotas">
            <i className="bi bi-arrow-clockwise me-1" />Actualizar
          </button>
          <div className="ms-auto d-flex flex-wrap gap-2">
            <button type="button" className="btn btn-outline-success" onClick={exportar}
                    disabled={d.visibles.length === 0}>
              <i className="bi bi-file-earmark-excel me-1" />Excel
            </button>
            <BotonQueGraba className="btn btn-primary" onClick={() => setConfirmarAplicar(true)}
                    disabled={!d.seleccionValida || d.cargando || quitando}>
              <i className="bi bi-check2-circle me-1" />
              Aplicar {d.seleccion.length > 0 ? `${d.seleccion.length} · S/ ${soles(resumen.totalSeleccion)}` : 'descuentos'}
            </BotonQueGraba>
          </div>
        </div>

        <p className="desc-explicacion">
          Contratos que empiezan después del día 1 de {periodo}. Al inquilino se le descuentan los días que no ocupó la
          tienda: días libres × mantenimiento del mes ÷ días del mes. El descuento
          rebaja la cuota de mantenimiento que cobra Cobranza.
        </p>

        {d.error && <div className="alert alert-danger py-2" role="alert">{d.error}</div>}

        {d.calculado && d.filas.length > 0 && (
          <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
            <div className="btn-group btn-group-sm" role="group" aria-label="Filtrar contratos">
              {FILTROS.map(f => (
                <button key={f.id} type="button"
                        className={`btn ${d.filtro === f.id ? 'btn-secondary' : 'btn-outline-secondary'}`}
                        onClick={() => d.setFiltro(f.id)} aria-pressed={d.filtro === f.id}>
                  {f.texto} <span className="badge text-bg-light ms-1">{f.cuenta(resumen)}</span>
                </button>
              ))}
            </div>
            <span className="small text-muted ms-auto">
              {resumen.aplicados > 0 && <>Aplicado: <strong className="text-body">S/ {soles(resumen.totalAplicado)}</strong></>}
              {resumen.renovaciones > 0 && <> · {resumen.renovaciones} renovación(es) sin marcar</>}
            </span>
          </div>
        )}

        {d.cargando && d.filas.length === 0 ? (
          <SectionSpinner message="Calculando descuentos…" />
        ) : d.calculado && d.filas.length === 0 ? (
          <div className="alert alert-light border mb-0">
            Ningún contrato empieza a mitad de {periodo}: no hay descuentos que aplicar.
          </div>
        ) : d.visibles.length === 0 && d.filas.length > 0 ? (
          <div className="alert alert-light border mb-0">No hay contratos en este filtro.</div>
        ) : d.filas.length > 0 ? (
          <div className={d.cargando ? 'opacity-50' : ''} aria-busy={d.cargando}>
            <TablaDescuentos d={d} onQuitar={setAQuitar} deshabilitado={d.cargando || quitando} />
          </div>
        ) : null}

        {(resumen.sinMantenimiento > 0 || resumen.mesCobrado > 0) && (
          <p className="small text-muted mt-2 mb-0">
            <i className="bi bi-info-circle me-1" />
            {resumen.sinMantenimiento > 0 && <>«Sin mantenimiento»: genere primero el mantenimiento de {periodo} en Gastos de Mantenimiento. </>}
            {resumen.mesCobrado > 0 && <>«Mes ya cobrado»: el descuento se aplicará a la siguiente cuota de mantenimiento cuando se genere.</>}
          </p>
        )}
      </div>

      {confirmarAplicar && (
        <ModalAplicarDescuentos
          d={d}
          onClose={() => setConfirmarAplicar(false)}
          onAplicado={(r) => {
            setConfirmarAplicar(false);
            notify(r?.message ?? 'Descuentos aplicados.', 'success', 6000);
          }}
        />
      )}

      <ModalConfirmar
        show={!!aQuitar}
        titulo="Quitar descuento"
        danger
        confirmLabel={quitando ? 'Quitando…' : 'Quitar descuento'}
        disabled={quitando}
        onCancel={() => !quitando && setAQuitar(null)}
        onConfirm={quitar}
      >
        {aQuitar && (
          <p className="mb-0">
            La cuota de mantenimiento {periodoCorto(aQuitar.mesDestino, aQuitar.annoDestino)} de la tienda{' '}
            <strong>{aQuitar.tienda}</strong> vuelve a subir <strong>S/ {soles(aQuitar.descuentoAplicado)}</strong> y
            Cobranza cobrará el importe completo.
          </p>
        )}
      </ModalConfirmar>
    </div>
  );
}
