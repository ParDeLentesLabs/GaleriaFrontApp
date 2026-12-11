import React, { useState } from 'react';
import ModalImpresionGenerico from './ModalImpresionGenerico';

/**
 * P-08 (10/12/2026): «Imprimir» para los reportes que solo tenían Excel. Usa las mismas columnas que el Excel
 * ({ label, value }) y las mismas filas, y abre la vista de impresión común (imprimir o bajar en PDF, con la galería,
 * el usuario, la fecha y la hora). Los números salen con dos decimales y alineados a la derecha.
 *
 * @param {{ titulo: string, subtitulo?: string, lineas?: string[], columnas: {label:string, value:(r:any)=>any, entero?:boolean}[],
 *           filas: any[], total?: any[], horizontal?: boolean, etiqueta?: string, className?: string }} props
 *   total: una fila de pie con un valor por columna (vacío donde no va nada).
 */
export default function BotonImprimirTabla({
  titulo, subtitulo = '', lineas = [], columnas, filas, total = null, horizontal = false, etiqueta = 'Imprimir', className = 'btn btn-outline-primary btn-sm',
}) {
  const [abierto, setAbierto] = useState(false);
  const celda = (v, entero) => {
    if (typeof v === 'number') {
      return v.toLocaleString('es-PE', entero ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return v ?? '';
  };
  const esNumero = (v) => typeof v === 'number';

  return (
    <>
      <button type="button" className={className} onClick={() => setAbierto(true)} disabled={!filas?.length}
        title="Ver la hoja para imprimir o bajar en PDF">
        <i className="bi bi-printer me-1" />{etiqueta}
      </button>
      {abierto && (
        <ModalImpresionGenerico
          show={abierto}
          onClose={() => setAbierto(false)}
          modalTitle={`Vista previa — ${titulo}`}
          docTitle={titulo.toUpperCase()}
          docSubtitle={subtitulo}
          extraHeaderLines={lineas}
          landscape={horizontal}
        >
          <thead className="table-light text-center align-middle">
            <tr>{columnas.map((c) => <th key={c.label}>{c.label}</th>)}</tr>
          </thead>
          <tbody>
            {filas.map((f, i) => (
              <tr key={i}>
                {columnas.map((c) => {
                  const v = c.value(f);
                  return <td key={c.label} className={esNumero(v) ? 'text-end' : ''}>{celda(v, c.entero)}</td>;
                })}
              </tr>
            ))}
            {total && (
              <tr className="fw-bold">
                {columnas.map((c, i) => (
                  <td key={c.label} className={esNumero(total[i]) ? 'text-end' : ''}>{celda(total[i], c.entero)}</td>
                ))}
              </tr>
            )}
          </tbody>
        </ModalImpresionGenerico>
      )}
    </>
  );
}
