import { mantenimientoApi } from '../axios.config';
import { cabecerasEquipo } from '../../utils/equipo';

const contratoDocumentoService = {
  descargarWord: (padronId) =>
    mantenimientoApi.get(`/api/padron/${padronId}/contrato/word`, { responseType: 'blob' }),

  descargarPdf: (padronId) =>
    mantenimientoApi.get(`/api/padron/${padronId}/contrato/pdf`, { responseType: 'blob' }),

  // Adenda de ampliación de plazo del contrato.
  descargarAdendaWord: (padronId, ampliacionId) =>
    mantenimientoApi.get(`/api/padron/${padronId}/contrato/adenda/${ampliacionId}/word`, { responseType: 'blob' }),

  descargarAdendaPdf: (padronId, ampliacionId) =>
    mantenimientoApi.get(`/api/padron/${padronId}/contrato/adenda/${ampliacionId}/pdf`, { responseType: 'blob' }),

  listarDescargas: (padronId) =>
    mantenimientoApi.get(`/api/padron/${padronId}/contrato/descargas`).then(r => r.data),

  obtenerPlantilla: () =>
    mantenimientoApi.get('/api/configuracion/plantilla-contrato').then(r => r.data),

  // Devuelve { version, nueva }: nueva = false si el texto era el mismo de la última versión.
  // Lleva el equipo (nombre e identificador): la versión guarda quién la hizo y desde dónde.
  guardarPlantilla: (clausulas) =>
    mantenimientoApi.put('/api/configuracion/plantilla-contrato', { clausulas }, { headers: cabecerasEquipo() }).then(r => r.data),

  // El contrato en PDF con las cláusulas que se están editando (sin guardarlas) y datos de ejemplo.
  vistaPreviaPlantilla: (clausulas) =>
    mantenimientoApi.post('/api/configuracion/plantilla-contrato/vista-previa', { clausulas }, { responseType: 'blob' }),

  // Versiones de la plantilla: la más nueva primero, con cuántos contratos se imprimen con cada una.
  listarVersiones: () =>
    mantenimientoApi.get('/api/configuracion/plantilla-contrato/versiones').then(r => r.data),

  obtenerVersion: (version) =>
    mantenimientoApi.get(`/api/configuracion/plantilla-contrato/versiones/${version}`).then(r => r.data),

  // Documentos del contrato: versión de la plantilla con que se imprime y contrato firmado (escaneado).
  documentos: (padronId) =>
    mantenimientoApi.get(`/api/padron/${padronId}/contrato/documentos`).then(r => r.data),

  subirFirmado: (padronId, archivo, { ampliacionId, observacion } = {}, onProgreso) => {
    const fd = new FormData();
    fd.append('archivo', archivo);
    if (ampliacionId) fd.append('ampliacionId', String(ampliacionId));
    if (observacion) fd.append('observacion', observacion);
    return mantenimientoApi.post(`/api/padron/${padronId}/contrato/firmados`, fd, {
      headers: { 'Content-Type': undefined },
      onUploadProgress: onProgreso ? (e) => e.total && onProgreso(Math.round((e.loaded * 100) / e.total)) : undefined,
    }).then(r => r.data);
  },

  archivoFirmado: (padronId, archivoId) =>
    mantenimientoApi.get(`/api/padron/${padronId}/contrato/firmados/${archivoId}/archivo`, { responseType: 'blob' }),

  quitarFirmado: (padronId, archivoId, motivo) =>
    mantenimientoApi.post(`/api/padron/${padronId}/contrato/firmados/${archivoId}/quitar`, { motivo }),
};

/** El mensaje de un error de la API, también cuando la respuesta era un archivo (blob). */
export async function mensajeDeError(e, porDefecto) {
  const data = e?.response?.data;
  if (data instanceof Blob) {
    try {
      const json = JSON.parse(await data.text());
      if (json?.message) return json.message;
    } catch { /* no era JSON */ }
    return porDefecto;
  }
  return data?.message ?? porDefecto;
}

// Helper: dispara descarga del blob en el navegador
export function descargarBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a   = document.createElement('a');
  a.href     = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default contratoDocumentoService;
