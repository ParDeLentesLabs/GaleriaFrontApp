// La foto de una galería: la que se ve en su tarjeta al elegir galería y en Accesos → Galerías.

/** La foto genérica, para la galería que todavía no tiene la suya. */
export const FOTO_GALERIA_GENERICA =
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80';

/** La foto subida se pide a la API con la sesión (`/api/auth/galerias/{id}/foto?v=…`); otra dirección se usa tal cual. */
export const esFotoDeLaApi = (logo) => typeof logo === 'string' && logo.startsWith('/api/');

/** Lo que acepta la API: hasta 2 MB. La foto se achica antes de subirla, así que casi nunca se llega. */
export const FOTO_GALERIA_MAX_BYTES = 2 * 1024 * 1024;
const LADO_MAYOR = 1600;
const TIPOS_ACEPTADOS = ['image/jpeg', 'image/png', 'image/webp'];

const cargarImagen = (archivo) => new Promise((resolve, reject) => {
  const url = URL.createObjectURL(archivo);
  const img = new Image();
  img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
  img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('No se pudo leer la foto. Use una foto JPG, PNG o WEBP.')); };
  img.src = url;
});

/**
 * Deja la foto lista para subir: como JPG de 1600 px de lado mayor como mucho. Así pesa poco y además pierde los datos
 * que traen las fotos del celular (lugar, modelo del equipo…).
 */
export const prepararFotoGaleria = async (archivo) => {
  if (!archivo) throw new Error('Elija la foto de la galería.');
  if (!TIPOS_ACEPTADOS.includes(archivo.type)) throw new Error('Solo se aceptan fotos JPG, PNG o WEBP.');

  const img = await cargarImagen(archivo);
  const escala = Math.min(1, LADO_MAYOR / Math.max(img.naturalWidth, img.naturalHeight));
  const ancho = Math.max(1, Math.round(img.naturalWidth * escala));
  const alto = Math.max(1, Math.round(img.naturalHeight * escala));

  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext('2d');
  ctx.fillStyle = '#ffffff'; // un PNG con transparencia no queda con fondo negro
  ctx.fillRect(0, 0, ancho, alto);
  ctx.drawImage(img, 0, 0, ancho, alto);

  const blob = await new Promise((resolve) => lienzo.toBlob(resolve, 'image/jpeg', 0.85));
  if (!blob) throw new Error('No se pudo preparar la foto.');
  if (blob.size > FOTO_GALERIA_MAX_BYTES) throw new Error('La foto pesa más de 2 MB aun achicada. Use otra foto.');
  return { blob, ancho, alto };
};
