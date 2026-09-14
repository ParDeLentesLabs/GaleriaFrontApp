import React from 'react';
import ModalImpresionGenerico from '../../../../components/shared/ModalImpresionGenerico';
import { MESES_NOMBRE, lectura, soles } from '../hooks/useEnergia';

const fecha = (iso) => (iso ? iso.split('-').reverse().join('/') : '—');

/**
 * «Imprimir Lectura» (lectura.frx de FoxPro): la hoja para salir a leer los medidores. La última
 * lectura de cada tienda va como anterior y la columna actual queda en blanco para anotar a mano.
 * Si ya se hizo el paso 2, la última lectura está en L. Anterior.
 */
export function HojaLectura({ show, onClose, filas, usuario, galeria }) {
  return (
    <ModalImpresionGenerico
      show={show}
      onClose={onClose}
      modalTitle="Vista previa — Hoja de lectura de luz"
      docTitle="LECTURA DE LUZ"
      docSubtitle="Lectura de Luz: ______________"
      userName={usuario}
      galeriaName={galeria}
    >
      <thead className="text-center align-middle">
        <tr>
          <th style={{ width: 90 }}>Puesto</th>
          <th>Nombre y Apellido</th>
          <th style={{ width: 130 }}>Lectura Anterior</th>
          <th style={{ width: 150 }}>Lectura Actual</th>
        </tr>
      </thead>
      <tbody>
        {filas.length === 0 ? (
          <tr><td colSpan={4} className="text-center text-secondary py-3">No hay tiendas.</td></tr>
        ) : filas.map(f => (
          <tr key={f.padronId} style={{ height: 30 }}>
            <td className="text-center">{f.puesto}</td>
            <td>{f.socio}</td>
            <td className="text-end">{lectura(Number(f.lecturaActual) > 0 ? f.lecturaActual : f.lecturaAnterior)}</td>
            <td />
          </tr>
        ))}
      </tbody>
    </ModalImpresionGenerico>
  );
}

/**
 * «Lectura de Medidores» (lectura1.frx de FoxPro): el consumo de las tiendas marcadas, con consumo y
 * no libres, con la fecha de emisión y el mes. Se agrega el importe para revisar antes de generar.
 */
export function LecturaMedidores({ show, onClose, filas, fechaEmision, usuario, galeria }) {
  const incluidas = filas.filter(f => f.marcada && !f.libre && f.consumo > 0);
  const totalKw = incluidas.reduce((s, f) => s + Math.max(0, f.diferencia), 0);
  const totalSoles = incluidas.reduce((s, f) => s + f.consumo, 0);
  const mesEmision = fechaEmision ? MESES_NOMBRE[Number(fechaEmision.slice(5, 7)) - 1] : '';

  return (
    <ModalImpresionGenerico
      show={show}
      onClose={onClose}
      modalTitle="Vista previa — Lectura de medidores"
      docTitle="LECTURA DE MEDIDORES"
      docSubtitle={`Fecha : ${fecha(fechaEmision)}   ·   MES : ${(mesEmision ?? '').toUpperCase()}`}
      userName={usuario}
      galeriaName={galeria}
    >
      <thead className="text-center align-middle">
        <tr>
          <th>Tienda</th>
          <th style={{ width: 110 }}>Lec. Ant.</th>
          <th style={{ width: 110 }}>Lec. Act.</th>
          <th style={{ width: 110 }}>Consumo (kW)</th>
          <th style={{ width: 110 }}>Importe S/</th>
        </tr>
      </thead>
      <tbody>
        {incluidas.length === 0 ? (
          <tr><td colSpan={5} className="text-center text-secondary py-3">Ninguna tienda marcada tiene consumo.</td></tr>
        ) : incluidas.map(f => (
          <tr key={f.padronId}>
            <td>{f.puesto}{f.piso ? ` - ${f.piso}` : ''}</td>
            <td className="text-end">{lectura(f.lecturaAnterior)}</td>
            <td className="text-end">{lectura(f.lecturaActual)}</td>
            <td className="text-end">{lectura(f.diferencia)}</td>
            <td className="text-end">{soles(f.consumo)}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="fw-bold">
          <td colSpan={3} className="text-end">TOTALES ({incluidas.length})</td>
          <td className="text-end">{lectura(totalKw)}</td>
          <td className="text-end">{soles(totalSoles)}</td>
        </tr>
      </tfoot>
    </ModalImpresionGenerico>
  );
}
