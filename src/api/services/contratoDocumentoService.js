import api from '../axios.config';

const contratoDocumentoService = {
  descargarWord: (padronId) =>
    api.get(`/padron/${padronId}/contrato/word`, { responseType: 'blob' }),

  descargarPdf: (padronId) =>
    api.get(`/padron/${padronId}/contrato/pdf`, { responseType: 'blob' }),

  listarDescargas: (padronId) =>
    api.get(`/padron/${padronId}/contrato/descargas`).then(r => r.data),

  obtenerPlantilla: () =>
    api.get('/configuracion/plantilla-contrato').then(r => r.data),

  guardarPlantilla: (clausulas) =>
    api.put('/configuracion/plantilla-contrato', { clausulas }),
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
