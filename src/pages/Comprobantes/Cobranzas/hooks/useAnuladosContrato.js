import { useEffect, useState } from 'react';
import cobranzasService from '../../../../api/services/cobranzasService';

const SIN_ANULADOS = [];

/**
 * Los recibos anulados del contrato que se está cobrando (tienda + Reg). La Cobranza muestra «Ver anulados» solo si hay alguno:
 * un contrato que nunca tuvo una anulación no necesita el botón.
 *
 * Si la consulta falla, el botón simplemente no aparece: nunca estorba el cobro. Mientras llega la lista de un contrato nuevo no se
 * muestra la del anterior: lo traído se guarda con la clave del contrato que lo pidió y solo vale para ese.
 */
export function useAnuladosContrato(tienda, reg) {
  const t = String(tienda ?? '').trim();
  const regNum = Number(reg) > 0 ? Number(reg) : null;
  const clave = t ? `${t}|${regNum ?? ''}` : '';
  const [traido, setTraido] = useState({ clave: '', lista: SIN_ANULADOS });

  useEffect(() => {
    if (!clave) return undefined;
    let vivo = true;
    cobranzasService.getAnuladosContrato(t, regNum)
      .then((lista) => { if (vivo) setTraido({ clave, lista: Array.isArray(lista) && lista.length ? lista : SIN_ANULADOS }); })
      .catch(() => { if (vivo) setTraido({ clave, lista: SIN_ANULADOS }); });
    return () => { vivo = false; };
  }, [clave, t, regNum]);

  const vigente = clave !== '' && traido.clave === clave;
  return { anulados: vigente ? traido.lista : SIN_ANULADOS, cargando: clave !== '' && !vigente };
}
