import React, { useCallback, useContext, useState } from 'react';
import cobranzasService from '../../api/services/cobranzasService';
import { AuthContext } from '../../context/AuthContext';
import VisorImpresion from '../impresion/VisorImpresion';
import { documentoConstanciaAnulacion } from '../impresion/reportes/constanciaAnulacion';

/**
 * La constancia de anulación de un recibo de cobro: busca la anulación (quién, cuándo, por qué, meses) y el detalle del
 * recibo (inquilino y cuotas), y la abre en el visor (imprimir o PDF). Sirve al anular y para volver a sacarla después.
 * @returns {{ abrir: (o:{recibo:string, tienda:string, reg?:number, anulado?:object})=>Promise<boolean>, cargando:boolean, error:string, visor:JSX.Element|null }}
 */
export function useConstanciaAnulacion() {
  const authCtx = useContext(AuthContext);
  const [doc, setDoc] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const abrir = useCallback(async ({ recibo, tienda, reg, anulado }) => {
    setCargando(true);
    setError('');
    try {
      let a = anulado;
      if (!a) {
        const lista = await cobranzasService.getAnuladosContrato(String(tienda ?? '').trim(), reg || null);
        a = (Array.isArray(lista) ? lista : []).find((x) => String(x.recibo).trim() === String(recibo).trim());
      }
      if (!a) {
        setError(`No se encontró la anulación del recibo ${recibo}.`);
        return false;
      }
      let resumen = null;
      try { resumen = await cobranzasService.getResumenAnulacion(a.recibo); } catch { resumen = null; }
      setDoc(documentoConstanciaAnulacion({ ...a, tienda: a.tienda || tienda }, resumen, {
        galeria: authCtx?.selectedGaleria?.nombreComercial || authCtx?.selectedGaleria?.nombre
          || authCtx?.selectedGaleria?.razonSocial || '',
        usuario: authCtx?.user?.nombre || authCtx?.user?.username || '',
      }));
      return true;
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'No se pudo armar la constancia.');
      return false;
    } finally {
      setCargando(false);
    }
  }, [authCtx]);

  const visor = doc
    ? <VisorImpresion documento={doc} subtitulo={doc.titulo} onCerrar={() => setDoc(null)} />
    : null;

  return { abrir, cargando, error, visor };
}
