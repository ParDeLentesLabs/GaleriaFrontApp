import React, { useEffect, useState } from 'react';
import { authApi } from '../api/axios.config';
import { FOTO_GALERIA_GENERICA, esFotoDeLaApi } from '../utils/fotoGaleria';

/**
 * La foto de una galería. La que se subió desde Accesos → Galerías la da la API solo con sesión, así que se pide con el
 * token y se muestra desde la memoria del navegador; si no hay foto o no se puede traer, sale la genérica.
 */
export default function FotoGaleria({ logo, alt, className = '', style }) {
  // { logo, url } de la última foto traída de la API; mientras no coincide con `logo`, la foto está cargando.
  const [traida, setTraida] = useState(null);
  const deLaApi = esFotoDeLaApi(logo);

  useEffect(() => {
    if (!deLaApi) return undefined;
    let vigente = true;
    let url = null;
    authApi.get(logo, { responseType: 'blob' })
      .then((r) => {
        if (!vigente) return;
        url = URL.createObjectURL(r.data);
        setTraida({ logo, url });
      })
      .catch(() => { if (vigente) setTraida({ logo, url: FOTO_GALERIA_GENERICA }); });
    return () => {
      vigente = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [logo, deLaApi]);

  const src = !deLaApi ? (logo || FOTO_GALERIA_GENERICA) : (traida?.logo === logo ? traida.url : null);

  if (!src) {
    return <div className={`foto-galeria-cargando ${className}`} style={style} role="img" aria-label={alt} aria-busy="true" />;
  }
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      onError={(e) => { if (e.currentTarget.src !== FOTO_GALERIA_GENERICA) e.currentTarget.src = FOTO_GALERIA_GENERICA; }}
    />
  );
}
