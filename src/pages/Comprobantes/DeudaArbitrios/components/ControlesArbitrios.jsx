import React, { useEffect, useState } from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import { MOTIVO_SOLO_CONSULTA } from '../../../../utils/roleUtils';
import {
  ANNO_MAX, ANNO_MIN, MESES_NOMBRE, factorTexto, fechaCorta, metros, nombrePeriodo, plural, soles,
} from '../hooks/useArbitrios';

function Dato({ etiqueta, valor, detalle, destacado = false }) {
  return (
    <div className="lh-sm">
      <div className="text-secondary" style={{ fontSize: '0.72rem' }}>{etiqueta}</div>
      <div className={`fw-bold text-nowrap ${destacado ? 'text-primary' : ''}`}
           style={{ fontVariantNumeric: 'tabular-nums' }}>
        {valor}
      </div>
      {detalle && <div className="text-muted text-nowrap" style={{ fontSize: '0.7rem' }}>{detalle}</div>}
    </div>
  );
}

/**
 * Cabecera en una franja: el período, el factor vigente (lo que manda el cálculo) y los totales:
 * lo que da el cálculo y lo que la administración pagará por las tiendas marcadas.
 */
export default function ControlesArbitrios({
  factor, resumen, mes, anno, cambiarPeriodo,
  onCambiarFactor, redondear, onCambiarRedondeo, refrescar, loadingGrilla, children,
  soloConsulta = false,
}) {
  // El año se escribe libre y solo cambia el período con cuatro cifras válidas: con cada
  // tecla se pedirían los años 2, 20 y 202.
  const [annoTexto, setAnnoTexto] = useState(String(anno));
  useEffect(() => { setAnnoTexto(String(anno)); }, [anno]);

  const mover = (paso) => {
    const indice = anno * 12 + (mes - 1) + paso;
    cambiarPeriodo((indice % 12) + 1, Math.floor(indice / 12));
  };

  const escribirAnno = (texto) => {
    const limpio = texto.replace(/\D/g, '').slice(0, 4);
    setAnnoTexto(limpio);
    const n = Number(limpio);
    if (limpio.length === 4 && n >= ANNO_MIN && n <= ANNO_MAX) cambiarPeriodo(mes, n);
  };

  return (
    <div className="card border-0 shadow-sm mb-2">
      <div className="card-body py-2 px-3 d-flex flex-wrap align-items-center column-gap-4 row-gap-2">
        <div className="d-flex align-items-center gap-1" role="group" aria-label="Período">
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => mover(-1)}
                  disabled={loadingGrilla} title="Mes anterior" aria-label="Mes anterior">
            <i className="bi bi-chevron-left" />
          </button>
          <select className="form-select form-select-sm fw-semibold" style={{ width: 124 }} aria-label="Mes"
                  value={mes} onChange={e => cambiarPeriodo(Number(e.target.value), anno)}>
            {MESES_NOMBRE.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
          </select>
          <input type="text" inputMode="numeric" className="form-control form-control-sm text-center fw-semibold"
                 style={{ width: 62 }} aria-label="Año" value={annoTexto}
                 onChange={e => escribirAnno(e.target.value)}
                 onBlur={() => setAnnoTexto(String(anno))} />
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => mover(1)}
                  disabled={loadingGrilla} title="Mes siguiente" aria-label="Mes siguiente">
            <i className="bi bi-chevron-right" />
          </button>
        </div>

        <div className="d-flex align-items-center gap-2">
          <Dato
            etiqueta="Factor vigente"
            valor={factor
              ? <span className="text-primary">S/ {factorTexto(factor.valor)} <span className="fw-normal text-secondary small">por m²</span></span>
              : <span className="text-warning-emphasis">Sin definir</span>}
            detalle={factor
              ? `desde el ${fechaCorta(factor.vigenteDesde)}${factor.usuario ? ` · ${factor.usuario}` : ''}`
              : 'sin él no se puede calcular'}
          />
          {/* El factor se graba: el rol de consulta lo ve apagado, con el motivo. */}
          <button type="button" className={`btn btn-sm ${factor ? 'btn-outline-primary' : 'btn-primary'}`}
                  onClick={onCambiarFactor} disabled={soloConsulta}
                  title={soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined}>
            <i className="bi bi-sliders me-1" />{factor ? 'Cambiar' : 'Definir factor'}
          </button>
          <button type="button" aria-pressed={redondear}
                  className={`btn btn-sm ${redondear ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => onCambiarRedondeo(!redondear)} disabled={loadingGrilla}
                  title={redondear
                    ? 'Activo: al guardar, los importes suben al sol entero siguiente. Pulse para usar céntimos.'
                    : 'Inactivo: al guardar, los importes quedan con céntimos. Pulse para redondear hacia arriba a soles enteros.'}>
            <i className={`bi ${redondear ? 'bi-check2-square' : 'bi-square'} me-1`} />Redondear
          </button>
        </div>

        <Dato etiqueta="Tiendas" valor={resumen.total} detalle={`${resumen.conContrato} con contrato`} />
        <Dato etiqueta="Metros" valor={`${metros(resumen.totalMetros)} m²`} detalle="del catálogo de tiendas" />
        <Dato etiqueta="Monto calculado" valor={`S/ ${soles(resumen.totalCalculado)}`}
              detalle={redondear ? 'metraje × factor, hacia arriba a soles enteros' : 'metraje × factor'} />
        <Dato etiqueta="A pagar" valor={`S/ ${soles(resumen.importeARegistrar)}`} destacado
              detalle={plural(resumen.aRegistrar, 'tienda marcada', 'tiendas marcadas')} />

        <div className="ms-auto d-flex flex-wrap align-items-center gap-2">
          {children}
          <button type="button" className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1"
                  onClick={refrescar} disabled={loadingGrilla}
                  title={`Vuelve a leer las tiendas de ${nombrePeriodo(mes, anno)} sin perder lo marcado ni lo escrito`}>
            {loadingGrilla ? <ButtonSpinner /> : <i className="bi bi-arrow-clockwise" />}
            Actualizar
          </button>
        </div>
      </div>
    </div>
  );
}
