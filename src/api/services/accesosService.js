import { accesosApi } from '../axios.config';
import { ACCESOS_ENDPOINTS } from '../endpoints';

const getApiData = (response) => response?.data?.data ?? [];

const parseApiError = (error) => {
  const message = error?.response?.data?.message;
  const firstDetail = error?.response?.data?.errors?.[0];
  return firstDetail || message || 'Error inesperado en módulo de accesos';
};

const accesosService = {
  // Devuelve todas las empresas/galerías activas para usarlas como catálogo
  // en creación/edición de usuarios.
  getEmpresasCatalogo: async () => {
    try {
      const response = await accesosApi.get(ACCESOS_ENDPOINTS.GET_EMPRESAS_CATALOGO);
      return getApiData(response);
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  /** @deprecated Usa getEmpresasCatalogo — este alias se mantiene por compatibilidad transitoria */
  getGaleriasCatalogo: async () => {
    try {
      const response = await accesosApi.get(ACCESOS_ENDPOINTS.GET_EMPRESAS_CATALOGO);
      return getApiData(response);
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  // ── Galerías (solo SuperAdmin): dirección, teléfono y foto ─────────────────
  getGalerias: async () => {
    try {
      const response = await accesosApi.get(ACCESOS_ENDPOINTS.GET_GALERIAS);
      return getApiData(response);
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  actualizarGaleria: async (empresaId, { direccion, telefono }) => {
    try {
      const response = await accesosApi.put(ACCESOS_ENDPOINTS.ACTUALIZAR_GALERIA(empresaId), { direccion, telefono });
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  subirFotoGaleria: async (empresaId, blob) => {
    try {
      const fd = new FormData();
      fd.append('archivo', blob, 'galeria.jpg');
      // Sin Content-Type: el navegador pone multipart con su separador.
      const response = await accesosApi.post(ACCESOS_ENDPOINTS.FOTO_GALERIA(empresaId), fd, {
        headers: { 'Content-Type': undefined },
      });
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  /** El orden en que salen las galerías en todas las listas: todas las activas, la primera arriba. */
  guardarOrdenGalerias: async (empresaIds) => {
    try {
      const response = await accesosApi.put(ACCESOS_ENDPOINTS.ORDEN_GALERIAS, { empresaIds });
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  quitarFotoGaleria: async (empresaId) => {
    try {
      const response = await accesosApi.delete(ACCESOS_ENDPOINTS.FOTO_GALERIA(empresaId));
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  getRoles: async () => {
    try {
      const response = await accesosApi.get(ACCESOS_ENDPOINTS.GET_ROLES);
      return getApiData(response);
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  getMatrizModulos: async () => {
    try {
      const response = await accesosApi.get(ACCESOS_ENDPOINTS.GET_MATRIZ_MODULOS);
      return getApiData(response);
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  getModulosCatalogo: async () => {
    try {
      const response = await accesosApi.get(ACCESOS_ENDPOINTS.GET_MODULOS_CATALOGO);
      return getApiData(response);
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  getModulosPorRol: async (rolId) => {
    try {
      const response = await accesosApi.get(ACCESOS_ENDPOINTS.GET_MODULOS_ROL(rolId));
      return getApiData(response);
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  reemplazarModulosRol: async (rolId, moduloIds) => {
    try {
      const response = await accesosApi.put(ACCESOS_ENDPOINTS.REEMPLAZAR_MODULOS_ROL(rolId), { moduloIds });
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  getUsuarios: async () => {
    try {
      const response = await accesosApi.get(ACCESOS_ENDPOINTS.GET_USUARIOS);
      return getApiData(response);
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  crearUsuario: async (payload) => {
    try {
      const response = await accesosApi.post(ACCESOS_ENDPOINTS.CREATE_USUARIO, payload);
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  actualizarUsuario: async (usuarioId, payload) => {
    try {
      const response = await accesosApi.put(ACCESOS_ENDPOINTS.ACTUALIZAR_USUARIO(usuarioId), payload);
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  /** Sin clave, el backend genera una temporal y la devuelve una sola vez. */
  restablecerPassword: async (usuarioId, password = null) => {
    try {
      const response = await accesosApi.post(ACCESOS_ENDPOINTS.RESTABLECER_PASSWORD(usuarioId),
        password ? { password } : {});
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  asignarRolUsuario: async (usuarioId, roleId) => {
    try {
      const response = await accesosApi.post(ACCESOS_ENDPOINTS.ASIGNAR_ROL_USUARIO(usuarioId, roleId));
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  revocarRolUsuario: async (usuarioId, roleId) => {
    try {
      const response = await accesosApi.delete(ACCESOS_ENDPOINTS.REVOCAR_ROL_USUARIO(usuarioId, roleId));
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  actualizarEstadoUsuario: async (usuarioId, estado) => {
    try {
      const response = await accesosApi.put(ACCESOS_ENDPOINTS.ACTUALIZAR_ESTADO_USUARIO(usuarioId), { estado });
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  /** Los cambios de accesos de una persona, con quién y cuándo (S-33). */
  getHistorialUsuario: async (usuarioId) => {
    try {
      const response = await accesosApi.get(ACCESOS_ENDPOINTS.GET_HISTORIAL_USUARIO(usuarioId));
      return getApiData(response);
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  getGaleriasUsuario: async (usuarioId) => {
    try {
      const response = await accesosApi.get(ACCESOS_ENDPOINTS.GET_GALERIAS_USUARIO(usuarioId));
      return getApiData(response);
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  reemplazarGaleriasUsuario: async (usuarioId, empresaIds) => {
    try {
      const response = await accesosApi.put(ACCESOS_ENDPOINTS.REEMPLAZAR_GALERIAS_USUARIO(usuarioId), { empresaIds });
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  asignarGaleriaUsuario: async (usuarioId, empresaId) => {
    try {
      const response = await accesosApi.post(ACCESOS_ENDPOINTS.ASIGNAR_GALERIA_USUARIO(usuarioId, empresaId));
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  revocarGaleriaUsuario: async (usuarioId, empresaId) => {
    try {
      const response = await accesosApi.delete(ACCESOS_ENDPOINTS.REVOCAR_GALERIA_USUARIO(usuarioId, empresaId));
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  /** Los roles que se pueden dar. Un administrador de galería no recibe el de SuperAdmin. */
  getRolesAsignables: async () => {
    try {
      const response = await accesosApi.get(ACCESOS_ENDPOINTS.GET_ROLES_ASIGNABLES);
      return getApiData(response);
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  /** Deja la cuenta sin fallos ni bloqueos (solo SuperAdmin). */
  desbloquearUsuario: async (usuarioId) => {
    try {
      const response = await accesosApi.post(ACCESOS_ENDPOINTS.DESBLOQUEAR_USUARIO(usuarioId));
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  /** La persona tiene que volver a ingresar. */
  cerrarSesionesUsuario: async (usuarioId) => {
    try {
      const response = await accesosApi.post(ACCESOS_ENDPOINTS.CERRAR_SESIONES_USUARIO(usuarioId));
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  getAvisos: async () => {
    try {
      const response = await accesosApi.get(ACCESOS_ENDPOINTS.GET_AVISOS);
      return getApiData(response);
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  atenderAviso: async (avisoId) => {
    try {
      const response = await accesosApi.post(ACCESOS_ENDPOINTS.ATENDER_AVISO(avisoId));
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  getSesiones: async () => {
    try {
      const response = await accesosApi.get(ACCESOS_ENDPOINTS.GET_SESIONES);
      return getApiData(response);
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  cerrarSesion: async (sesionId) => {
    try {
      const response = await accesosApi.post(ACCESOS_ENDPOINTS.CERRAR_SESION(sesionId));
      return response.data;
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },

  getAuditoria: async (filters = {}) => {
    try {
      const response = await accesosApi.get(ACCESOS_ENDPOINTS.GET_AUDITORIA, { params: filters });
      return getApiData(response);
    } catch (error) {
      throw new Error(parseApiError(error));
    }
  },
};

export default accesosService;
