import { useState } from 'react';
import { pisoLegible } from '../utils/historial';
import { Enlace, MontosPorMoneda } from './Distintivos';
import { exportarHistorialXlsx } from '../exportarHistorialXlsx';
import ImpresionHistorial from './ImpresionHistorial';
import {
  TablaCobros,
  TablaContratos,
  TablaCuotas,
  TablaDescuentos,
  TablaMemorandums,
  TablaPorAnno,
} from './TablasHistorial';

const SITUACION_TIENDA = {
  ACTUAL: { texto: 'Ocupada', clase: 'success' },
  FUTURO: { texto: 'Con contrato a futuro', clase: 'info' },
  VENCIDO: { texto: 'Contrato vencido', clase: 'warning' },
  LIBRE: { texto: 'Libre', clase: 'secondary' },
};

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// ── Encabezados ──────────────────────────────────────────────────────────────────────────────

function EncabezadoPersona({ datos }) {
  const esEmpresa = !datos.dni && !datos.ce && Boolean(datos.ruc);
  const documentos = [
    datos.dni && ['DNI', datos.dni],
    datos.ce && ['Carné', datos.ce],
    datos.ruc && ['RUC', datos.ruc],
  ].filter(Boolean);
  const contacto = [datos.telefono, datos.celular].filter(Boolean).join(' · ');
  const representante = datos.representanteLegal && datos.representanteLegal.trim().toUpperCase() !== datos.nombre.trim().toUpperCase()
    ? datos.representanteLegal : null;

  return (
    <div className="d-flex align-items-start gap-3">
      <div className="historial-icono" aria-hidden="true">
        <i className={`bi ${esEmpresa ? 'bi-building' : 'bi-person-vcard'}`} />
      </div>
      <div className="min-w-0">
        <h4 className="mb-1 text-break">{datos.nombre}</h4>
        <div className="d-flex flex-wrap gap-2 mb-1">
          {documentos.map(([etiqueta, valor]) => (
            <span key={etiqueta} className="badge text-bg-light border">{etiqueta} {valor}</span>
          ))}
          {datos.inquilinoId ? <span className="badge text-bg-light border" title="Número de su ficha en Inquilinos">Ficha {datos.inquilinoId}</span> : null}
          {documentos.length === 0 && !datos.inquilinoId ? <span className="badge text-bg-warning">Sin documento: se reconoce por su nombre</span> : null}
        </div>
        <div className="small text-muted">
          {[representante && `Representante: ${representante}`, contacto, datos.direccion].filter(Boolean).join(' · ') || 'Sin datos de contacto.'}
        </div>
        {datos.observaciones ? <div className="small fst-italic text-muted mt-1">{datos.observaciones}</div> : null}
      </div>
    </div>
  );
}

function EncabezadoTienda({ datos, onAbrirPersona }) {
  const situacion = SITUACION_TIENDA[datos.situacion] ?? SITUACION_TIENDA.LIBRE;
  const detalle = [datos.nombre, pisoLegible(datos.piso), datos.metraje ? `${datos.metraje} m²` : null].filter(Boolean).join(' · ');

  return (
    <div className="d-flex align-items-start gap-3">
      <div className="historial-icono" aria-hidden="true"><i className="bi bi-shop" /></div>
      <div className="min-w-0">
        <h4 className="mb-1 text-break">Tienda {datos.codigo}</h4>
        <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
          <span className={`badge text-bg-${situacion.clase}`}>{situacion.texto}</span>
          {datos.ocupadaPor ? (
            <span className="small">
              {datos.situacion === 'ACTUAL' ? 'La tiene ' : datos.situacion === 'FUTURO' ? 'La tendrá ' : 'Último contrato: '}
              {datos.claveOcupante
                ? <Enlace onClick={() => onAbrirPersona(datos.claveOcupante)} titulo="Abrir el historial de esta persona">{datos.ocupadaPor}</Enlace>
                : <strong>{datos.ocupadaPor}</strong>}
            </span>
          ) : null}
        </div>
        <div className="small text-muted">{detalle || 'Sin más datos en el catálogo de tiendas.'}</div>
      </div>
    </div>
  );
}

// ── Resumen ──────────────────────────────────────────────────────────────────────────────────

function Dato({ icono, titulo, children, pie, tono }) {
  return (
    <div className="col">
      <div className={`historial-dato h-100 ${tono ? `historial-dato-${tono}` : ''}`}>
        <div className="historial-dato-titulo"><i className={`bi ${icono} me-1`} />{titulo}</div>
        <div className="historial-dato-valor">{children}</div>
        {pie ? <div className="historial-dato-pie">{pie}</div> : null}
      </div>
    </div>
  );
}

function ResumenFicha({ resumen }) {
  const alDia = !resumen.vencidoSoles && !resumen.vencidoDolares;

  return (
    <div className="row row-cols-2 row-cols-md-4 g-2 mb-3">
      <Dato
        icono="bi-file-earmark-text"
        titulo="Contratos"
        pie={[
          `de ${resumen.contratos} en total`,
          resumen.anulados ? plural(resumen.anulados, 'anulado', 'anulados') : null,
        ].filter(Boolean).join(' · ')}
      >
        <span className="fs-4 fw-semibold">{resumen.vigentes}</span> <span className="text-muted small">vigente{resumen.vigentes === 1 ? '' : 's'}</span>
      </Dato>
      <Dato
        icono="bi-cash-coin"
        titulo="Cobrado"
        tono="bueno"
        pie={[
          plural(resumen.recibos, 'recibo', 'recibos'),
          resumen.recibosAnulados ? plural(resumen.recibosAnulados, 'anulado', 'anulados') : null,
        ].filter(Boolean).join(' · ')}
      >
        <MontosPorMoneda soles={resumen.cobradoSoles} dolares={resumen.cobradoDolares} className="fw-semibold" />
      </Dato>
      <Dato icono="bi-hourglass-split" titulo="Por cobrar" tono={resumen.cuotasPendientes ? 'aviso' : undefined} pie={plural(resumen.cuotasPendientes, 'cuota', 'cuotas')}>
        <MontosPorMoneda soles={resumen.pendienteSoles} dolares={resumen.pendienteDolares} className="fw-semibold" />
      </Dato>
      <Dato icono="bi-exclamation-triangle" titulo="Vencido" tono={alDia ? 'bueno' : 'malo'} pie={alDia ? 'Nada vencido' : 'Ya pasó su fecha'}>
        {alDia
          ? <span className="fw-semibold text-success"><i className="bi bi-check-circle me-1" />Al día</span>
          : <MontosPorMoneda soles={resumen.vencidoSoles} dolares={resumen.vencidoDolares} className="fw-semibold" />}
      </Dato>
    </div>
  );
}

// ── Ficha ────────────────────────────────────────────────────────────────────────────────────

export default function FichaHistorial({ tipo, datos, onAbrirPersona, onAbrirTienda, onCerrar }) {
  const [tab, setTab] = useState('contratos');
  const [imprimir, setImprimir] = useState(false);
  const { resumen } = datos;

  const pestanas = [
    { id: 'contratos', texto: 'Contratos', icono: 'bi-file-earmark-text', n: datos.contratos.length },
    { id: 'cobros', texto: 'Cobros', icono: 'bi-receipt', n: datos.recibos.length },
    { id: 'cuotas', texto: 'Cuotas', icono: 'bi-calendar-check', n: datos.cuotas.length },
    { id: 'descuentos', texto: 'Descuentos', icono: 'bi-percent', n: datos.descuentos.length },
    { id: 'memorandums', texto: 'Memorándums', icono: 'bi-envelope-paper', n: datos.memorandums.length },
    { id: 'anno', texto: 'Por año', icono: 'bi-bar-chart', n: datos.porAnno.length },
  ];

  const comunes = { vista: tipo, onAbrirPersona, onAbrirTienda };

  return (
    <div className="card historial-ficha">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
          {tipo === 'persona'
            ? <EncabezadoPersona datos={datos} />
            : <EncabezadoTienda datos={datos} onAbrirPersona={onAbrirPersona} />}
          <div className="d-flex gap-2 flex-shrink-0">
            <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => setImprimir(true)}
              title="Contratos, recibos cobrados y anulados, y deuda, con un rango de fechas">
              <i className="bi bi-printer me-1" />Imprimir / PDF
            </button>
            <button type="button" className="btn btn-outline-success btn-sm" onClick={() => exportarHistorialXlsx(tipo, datos)}
              title="Todo el historial en Excel: una hoja por pestaña (contratos, cobros, cuotas, descuentos, memorándums y por año)">
              <i className="bi bi-file-earmark-excel me-1" />Excel
            </button>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onCerrar} title="Cerrar esta ficha">
              <i className="bi bi-x-lg" /><span className="visually-hidden">Cerrar</span>
            </button>
          </div>
        </div>
        {imprimir && <ImpresionHistorial tipo={tipo} datos={datos} onCerrar={() => setImprimir(false)} />}

        <ResumenFicha resumen={resumen} />

        {resumen.cuotasHuerfanas > 0 && (
          <div className="alert alert-warning py-2 px-3 small d-flex gap-2" role="alert">
            <i className="bi bi-exclamation-triangle-fill mt-1" />
            <div>
              <strong>{plural(resumen.cuotasHuerfanas, 'cuota por cobrar', 'cuotas por cobrar')}</strong> de contratos que ya no existen o
              están anulados o dados de baja. Siguen sumando como deuda: revíselas con la administración
              {' '}(<button type="button" className="btn btn-link btn-sm p-0 align-baseline" onClick={() => setTab('cuotas')}>verlas</button>).
            </div>
          </div>
        )}
        {resumen.recibosSinContrato > 0 && (
          <div className="alert alert-info py-2 px-3 small d-flex gap-2" role="alert">
            <i className="bi bi-info-circle-fill mt-1" />
            <div>
              <strong>{plural(resumen.recibosSinContrato, 'recibo', 'recibos')}</strong> de esta tienda no dicen a qué contrato pertenecen:
              entran en lo cobrado de la tienda, pero no en el de ningún contrato.
            </div>
          </div>
        )}

        <ul className="nav nav-tabs historial-pestanas mb-3" role="tablist">
          {pestanas.map((p) => (
            <li className="nav-item" key={p.id} role="presentation">
              <button
                type="button"
                role="tab"
                aria-selected={tab === p.id}
                className={`nav-link ${tab === p.id ? 'active' : ''}`}
                onClick={() => setTab(p.id)}
              >
                <i className={`bi ${p.icono} me-1`} />{p.texto}
                <span className={`badge rounded-pill ms-1 ${tab === p.id ? 'text-bg-primary' : 'text-bg-light border'}`}>{p.n}</span>
              </button>
            </li>
          ))}
        </ul>

        <div role="tabpanel">
          {tab === 'contratos' && <TablaContratos contratos={datos.contratos} {...comunes} />}
          {tab === 'cobros' && <TablaCobros recibos={datos.recibos} contratos={datos.contratos} {...comunes} />}
          {tab === 'cuotas' && <TablaCuotas cuotas={datos.cuotas} contratos={datos.contratos} {...comunes} />}
          {tab === 'descuentos' && <TablaDescuentos descuentos={datos.descuentos} {...comunes} />}
          {tab === 'memorandums' && <TablaMemorandums memorandums={datos.memorandums} />}
          {tab === 'anno' && <TablaPorAnno porAnno={datos.porAnno} />}
        </div>
      </div>
    </div>
  );
}
