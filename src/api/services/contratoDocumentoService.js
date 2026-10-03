import { mantenimientoApi } from '../axios.config';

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

  guardarPlantilla: (clausulas) =>
    mantenimientoApi.put('/api/configuracion/plantilla-contrato', { clausulas }),
};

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
