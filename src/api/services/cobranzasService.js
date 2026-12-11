import { mantenimientoApi } from '../axios.config';
import { COBRANZAS_ENDPOINTS } from '../endpoints';

const cobranzasService = {
  /**
   * Registra un pago (cobro) para una tienda.
   * @param {Object} dto - { tienda, reg, grupo, monto, moneda, tipoCambio, montoSoles, obs, dni, inquilino, piso, fInicio, fFinal }
   */
  registrarPago: async (dto) => {
    const response = await mantenimientoApi.post(COBRANZAS_ENDPOINTS.REGISTRAR_PAGO, dto);
    return response.data;
  },

  /**
   * Lista movimientos de una tienda, opcionalmente filtrados por grupo.
   * @param {string} tienda
   * @param {string|null} grupo - 'ALQUILER' | 'MANTENIMIENTO' | null para todos
   */
  getMovimientos: async (tienda, grupo = null) => {
    const response = await mantenimientoApi.get(COBRANZAS_ENDPOINTS.GET_MOVIMIENTOS(tienda, grupo));
    return response.data;
  },

  /**
   * Busca un movimiento por número de recibo.
   * @param {string} recibo
   */
  getMovimientoByRecibo: async (recibo) => {
    const response = await mantenimientoApi.get(COBRANZAS_ENDPOINTS.GET_MOVIMIENTO_BY_RECIBO(recibo));
    return response.data;
  },

  /**
   * Recibos para reimprimir, con todo lo que imprime el recibo original. Acepta «CO-00014» o
   * solo «14» (entonces puede devolver uno por serie).
   * @returns {Promise<Array>} datos listos para ModalReciboCobranza
   */
  getReciboImpresion: async (numero) => {
    const response = await mantenimientoApi.get(COBRANZAS_ENDPOINTS.GET_RECIBO_IMPRESION(numero));
    return response.data;
  },
  /**
   * Estado de cuenta combinado: cargos (CtaCte) + cobros (Movimiento).
   * @param {string} tienda
   * @param {number} reg
   * @param {string} grupo - 'ALQUILER' | 'MANTENIMIENTO'
   */
  /** P-05: estados de cuenta para imprimir (uno por contrato, con la cabecera del inquilino). */
  getEstadosCuenta: async (filtro) => {
    const response = await mantenimientoApi.get(COBRANZAS_ENDPOINTS.GET_ESTADOS_CUENTA(filtro));
    return Array.isArray(response.data) ? response.data : [];
  },

  getEstadoCuenta: async (tienda, reg, grupo) => {
    const response = await mantenimientoApi.get(
      COBRANZAS_ENDPOINTS.GET_ESTADO_CUENTA(tienda, reg, grupo)
    );
    return response.data;
  },

  /**
   * Estado de cuenta filtrado por DNI (FoxPro: Ver Alquileres / Ver Deudas del Cliente).
   * @param {string} dni
   * @param {string} tienda
   * @param {string} grupo - 'ALQUILER' | 'MANTENIMIENTO'
   * @param {boolean} soloTienda - false = todas las tiendas del DNI
   * @param {boolean} incluirAnulados - true = incluir ANULADO
   */
  getEstadoCuentaPorDni: async (dni, tienda, grupo = 'ALQUILER', soloTienda = true, incluirAnulados = false) => {
    const response = await mantenimientoApi.get(
      COBRANZAS_ENDPOINTS.GET_ESTADO_CUENTA_DNI(dni, tienda, grupo, soloTienda, incluirAnulados)
    );
    return response.data;
  },

  /**
   * DNI principal (Padron) + anteriores (Movimiento) para la tienda.
   * @param {string} tienda
   * @returns {Promise<Array<{dni, nombre, esPrincipal}>>}
   */
  getDnisTienda: async (tienda) => {
    const response = await mantenimientoApi.get(
      COBRANZAS_ENDPOINTS.GET_DNIS_TIENDA(tienda)
    );
    return response.data;
  },

  /**
   * Tiendas con saldo neto de deuda vencida (FoxPro: botón DEUDORES).
   * @param {string} grupo - 'ALQUILER' | 'MANTENIMIENTO' | '' (ambos)
   * @param {boolean} [incluirPorVencer] - Sumar también lo generado que aún no vence
   * @returns {Promise<Array<{puesto, piso, nombre, soles, dolares}>>}
   */
  getDeudores: async (grupo = '', incluirPorVencer = false) => {
    const response = await mantenimientoApi.get(
      COBRANZAS_ENDPOINTS.GET_DEUDORES(grupo, incluirPorVencer)
    );
    return response.data;
  },

  /**
   * Datos para Impresión de Sobre: padron info + cobros ALQUILER para tienda+reg.
   * @param {string} tienda
   * @param {number} reg
   * @param {boolean} incluirAnulados
   */
  getSobre: async (tienda, reg, incluirAnulados = false) => {
    const response = await mantenimientoApi.get(
      COBRANZAS_ENDPOINTS.GET_SOBRE(tienda, reg, incluirAnulados)
    );
    return response.data;
  },

  /**
   * Historial de cobros registrados con filtros opcionales.
   * @param {{ tienda?, piso?, busqueda?, grupo?, fechaDesde?, fechaHasta?, usuario?,
   *           incluirAnulados?, control?: 'marcados'|'sinMarcar' }} params
   */
  getHistorial: async (params = {}) => {
    const response = await mantenimientoApi.get(
      COBRANZAS_ENDPOINTS.GET_HISTORIAL(params)
    );
    return response.data;
  },

  /**
   * Control de Cobranza: da por revisados los recibos (fecha y hora de control) o les quita la marca.
   * @param {number[]} ids - MovimientoId de los recibos
   * @param {boolean} marcar
   */
  marcarControl: async (ids, marcar = true) => {
    const response = await mantenimientoApi.post(COBRANZAS_ENDPOINTS.MARCAR_CONTROL, { ids, marcar });
    return response.data;
  },

  /**
   * Cuotas del contrato con su saldo y los pagos que las cubrieron (incluye parciales).
   * @param {string} tienda
   * @param {number|null} reg
   * @param {string} grupo - 'ALQUILER' | 'MANTENIMIENTO'
   */
  getCuotas: async (tienda, reg = null, grupo = 'ALQUILER') => {
    const response = await mantenimientoApi.get(
      COBRANZAS_ENDPOINTS.GET_CUOTAS(tienda, reg, grupo)
    );
    return response.data;
  },

  /**
   * Deudas mensuales pendientes de cobro (Movimiento sin recibo, Estado=0, Op='I').
   * Cada cuota trae monto, pagado y saldo para permitir pagos parciales.
   * @param {string} tienda
   * @param {number|null} reg
   * @param {string} grupo - 'ALQUILER' | 'MANTENIMIENTO'
   */
  getDeudasPendientes: async (tienda, reg = null, grupo = 'ALQUILER') => {
    const response = await mantenimientoApi.get(
      COBRANZAS_ENDPOINTS.GET_DEUDAS_PENDIENTES(tienda, reg, grupo)
    );
    return response.data;
  },

  /**
   * Anula un recibo: Estado=0, deshace sus pagos a cuota, revierte SituacionActual y deja quién, cuándo y por qué.
   * @param {string} recibo - número de recibo a anular
   * @param {string} [motivo] - por qué se anula (la pantalla lo exige; el API lo acepta vacío)
   * @returns {Promise<{recibo, tienda, grupo, monto, moneda, mensaje, cuotasReabiertas, motivo}>}
   */
  anularRecibo: async (recibo, motivo = '') => {
    const response = await mantenimientoApi.delete(
      COBRANZAS_ENDPOINTS.ANULAR_RECIBO(recibo, String(motivo ?? '').trim())
    );
    return response.data;
  },

  /**
   * Qué pasaría al anular el recibo, ya en palabras para quien opera.
   * @param {string} recibo
   * @returns {Promise<{recibo, op, tienda, reg, grupo, inquilino, fecha, monto, moneda, cajero, otroDia,
   *                    puedeAnular, impedimentos: string[], efectos: string[], cuotas: Array}>}
   */
  getResumenAnulacion: async (recibo) => {
    const response = await mantenimientoApi.get(COBRANZAS_ENDPOINTS.GET_RESUMEN_ANULACION(recibo));
    return response.data;
  },

  /**
   * Los recibos de cobro anulados de un contrato (alquiler y mantenimiento), con quién, cuándo y por qué.
   * @param {string} tienda
   * @param {number|null} reg
   * @returns {Promise<Array>} vacía si el contrato no tuvo anulados
   */
  getAnuladosContrato: async (tienda, reg = null) => {
    const response = await mantenimientoApi.get(COBRANZAS_ENDPOINTS.GET_ANULADOS_CONTRATO(tienda, reg));
    return response.data;
  },
};

export default cobranzasService;
