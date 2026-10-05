import { useContext, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { historialService } from '../../../api/services';
import { logError } from '../../../utils/errorLog';

// Con menos letras la búsqueda traería media galería: el servidor tampoco la hace.
export const MINIMO_DE_LETRAS = 2;
const ESPERA_MS = 350;

const SIN_RESULTADOS = { personas: [], tiendas: [] };

const cancelada = (e) => e?.code === 'ERR_CANCELED' || e?.name === 'CanceledError';
const mensajeDe = (e, porDefecto) => e?.response?.data?.message ?? e?.message ?? porDefecto;

/**
 * Historial de un cliente o de una tienda: la búsqueda (con espera para no consultar en cada tecla) y la ficha que se abre.
 * Qué ficha está abierta vive en la dirección (?persona=D:45678901 o ?tienda=101): se puede volver con «atrás», guardar y
 * mandar el enlace. Lo que se muestra se deduce de lo que llegó y de lo que se pidió: nada se «limpia» a mano.
 */
export const useHistorial = () => {
  const authContext = useContext(AuthContext);
  let selectedGaleria = authContext?.selectedGaleria;
  if (!selectedGaleria) {
    try {
      const raw = localStorage.getItem('selectedGaleria');
      if (raw) selectedGaleria = JSON.parse(raw);
    } catch {
      // un valor guardado que no se puede leer se ignora
    }
  }

  const [params, setParams] = useSearchParams();
  const clavePersona = params.get('persona');
  const codigoTienda = params.get('tienda');

  // ── Búsqueda ───────────────────────────────────────────────────────────────────────────────
  const [texto, setTexto] = useState('');
  const [textoDiferido, setTextoDiferido] = useState('');
  const [respuestaBusqueda, setRespuestaBusqueda] = useState(null); // { texto, datos } o { texto, error }

  useEffect(() => {
    const espera = setTimeout(() => setTextoDiferido(texto.trim()), ESPERA_MS);
    return () => clearTimeout(espera);
  }, [texto]);

  useEffect(() => {
    if (!selectedGaleria?.id || textoDiferido.length < MINIMO_DE_LETRAS) return undefined;

    const controlador = new AbortController();
    historialService.buscar(textoDiferido, { signal: controlador.signal })
      .then((datos) => setRespuestaBusqueda({ texto: textoDiferido, datos }))
      .catch((e) => {
        if (cancelada(e)) return;
        const message = mensajeDe(e, 'No se pudo buscar.');
        logError({ module: 'Historial', message, error: e });
        setRespuestaBusqueda({ texto: textoDiferido, error: message });
      });

    return () => controlador.abort();
  }, [selectedGaleria?.id, textoDiferido]);

  // Mientras se escribe se siguen viendo los resultados anteriores, con el indicador de «buscando», hasta que lleguen los nuevos.
  const escrito = texto.trim();
  const hayBusqueda = escrito.length >= MINIMO_DE_LETRAS;
  const respuestaActual = textoDiferido.length >= MINIMO_DE_LETRAS && respuestaBusqueda?.texto === textoDiferido ? respuestaBusqueda : null;
  const resultados = hayBusqueda ? respuestaActual?.datos ?? SIN_RESULTADOS : SIN_RESULTADOS;
  const errorBusqueda = hayBusqueda ? respuestaActual?.error ?? '' : '';
  const buscando = hayBusqueda && (escrito !== textoDiferido || !respuestaActual);

  // ── Ficha ──────────────────────────────────────────────────────────────────────────────────
  const [respuestaFicha, setRespuestaFicha] = useState(null); // { llave, tipo, datos } o { llave, tipo, error }

  const tipoFicha = clavePersona ? 'persona' : codigoTienda ? 'tienda' : null;
  const llaveFicha = clavePersona ? `persona:${clavePersona}` : codigoTienda ? `tienda:${codigoTienda}` : null;

  useEffect(() => {
    if (!selectedGaleria?.id || !llaveFicha) return undefined;

    const controlador = new AbortController();
    const pedir = tipoFicha === 'persona'
      ? historialService.persona(clavePersona, { signal: controlador.signal })
      : historialService.tienda(codigoTienda, { signal: controlador.signal });

    pedir
      .then((datos) => setRespuestaFicha({ llave: llaveFicha, tipo: tipoFicha, datos }))
      .catch((e) => {
        if (cancelada(e)) return;
        const message = mensajeDe(e, 'No se pudo abrir la ficha.');
        logError({ module: 'Historial', message, error: e });
        setRespuestaFicha({ llave: llaveFicha, tipo: tipoFicha, error: message });
      });

    return () => controlador.abort();
  }, [selectedGaleria?.id, llaveFicha, tipoFicha, clavePersona, codigoTienda]);

  const fichaActual = llaveFicha && respuestaFicha?.llave === llaveFicha ? respuestaFicha : null;
  const cargandoFicha = Boolean(llaveFicha) && !fichaActual;

  // ── Acciones ───────────────────────────────────────────────────────────────────────────────
  const abrirPersona = (clave) => setParams({ persona: clave });
  const abrirTienda = (codigo) => setParams({ tienda: codigo });
  const cerrarFicha = () => setParams({});
  const limpiarBusqueda = () => {
    setTexto('');
    setTextoDiferido('');
  };

  return {
    selectedGaleria,
    texto,
    setTexto,
    limpiarBusqueda,
    hayBusqueda,
    buscando,
    resultados,
    errorBusqueda,
    tipoFicha,
    clavePersona,
    codigoTienda,
    ficha: fichaActual?.datos ?? null,
    errorFicha: fichaActual?.error ?? '',
    cargandoFicha,
    abrirPersona,
    abrirTienda,
    cerrarFicha,
  };
};
