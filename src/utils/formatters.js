/**
 * Funciones de formateo
 */

/**
 * Formatear número como moneda (S/.)
 * @param {number} value - Valor a formatear
 * @returns {string} Valor formateado
 */
export const formatCurrency = (value) => {
  if (value === null || value === undefined) return 'S/. 0.00';
  
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
  }).format(value);
};

/**
 * Formatear número con separadores de miles
 * @param {number} value - Valor a formatear
 * @param {number} decimals - Cantidad de decimales
 * @returns {string} Valor formateado
 */
export const formatNumber = (value, decimals = 2) => {
  if (value === null || value === undefined) return decimals > 0 ? '0.00' : '0';
  const n = Number(value);
  if (isNaN(n)) return decimals > 0 ? '0.00' : '0';
  return new Intl.NumberFormat('es-PE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
};

/**
 * Formatear fecha (DD/MM/YYYY)
 * @param {Date|string} date - Fecha a formatear
 * @returns {string} Fecha formateada
 */
export const formatDate = (date) => {
  if (!date) return '';
  
  // «2026-09-10» sola es medianoche UTC para Date: en Perú se mostraba el día anterior.
  const soloFecha = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date);
  const dateObj = soloFecha
    ? new Date(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10)))
    : typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) return '';
  
  const day = String(dateObj.getDate()).padStart(2, '0');
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const year = dateObj.getFullYear();
  
  return `${day}/${month}/${year}`;
};

/**
 * Formatear fecha y hora (DD/MM/YYYY HH:mm:ss)
 * @param {Date|string} date - Fecha a formatear
 * @returns {string} Fecha y hora formateadas
 */
export const formatDateTime = (date) => {
  if (!date) return '';
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) return '';
  
  const day = String(dateObj.getDate()).padStart(2, '0');
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const year = dateObj.getFullYear();
  const hours = String(dateObj.getHours()).padStart(2, '0');
  const minutes = String(dateObj.getMinutes()).padStart(2, '0');
  const seconds = String(dateObj.getSeconds()).padStart(2, '0');
  
  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
};

/**
 * Formatear teléfono (agregando separadores)
 * @param {string} phone - Teléfono a formatear
 * @returns {string} Teléfono formateado
 */
export const formatPhone = (phone) => {
  if (!phone) return '';
  
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.length === 9) {
    return cleaned.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3');
  }
  
  return phone;
};

/**
 * Formatear RUC (agregando separadores)
 * @param {string} ruc - RUC a formatear
 * @returns {string} RUC formateado
 */
export const formatRUC = (ruc) => {
  if (!ruc) return '';
  
  const cleaned = ruc.replace(/\D/g, '');
  
  if (cleaned.length === 11) {
    return cleaned.replace(/(\d{2})(\d{3})(\d{3})(\d{3})/, '$1-$2-$3-$4');
  }
  
  return ruc;
};

/**
 * Capitalizar primera letra de cada palabra
 * @param {string} text - Texto a capitalizar
 * @returns {string} Texto capitalizado
 */
export const capitalize = (text) => {
  if (!text) return '';
  
  return text
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

/**
 * Truncar texto
 * @param {string} text - Texto a truncar
 * @param {number} maxLength - Longitud máxima
 * @returns {string} Texto truncado
 */
export const truncate = (text, maxLength = 50) => {
  if (!text) return '';
  
  if (text.length <= maxLength) return text;
  
  return text.substring(0, maxLength) + '...';
};

/**
 * Formatear porcentaje
 * @param {number} value - Valor a formatear (0-100)
 * @param {number} decimals - Cantidad de decimales
 * @returns {string} Porcentaje formateado
 */
export const formatPercentage = (value, decimals = 2) => {
  if (value === null || value === undefined) return '0%';
  
  return `${formatNumber(value, decimals)}%`;
};

/**
 * Decide si un importe va en dolares. La moneda llega escrita de varias formas
 * segun de donde salga el dato: el padron guarda 'Dolares' o 'Dolares' con tilde,
 * FoxPro dejo 'ME' y 'MN', y la API devuelve 'DOLARES'. Comparar el texto tal cual
 * hacia que un contrato en "Dolares" con tilde se mostrara en soles.
 * @param {string} moneda
 * @returns {boolean}
 */
export const esDolares = (moneda) => {
  const v = String(moneda ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toUpperCase();
  if (!v) return false;
  return v[0] === 'D' || v === 'ME' || v === '$' || v.startsWith('US');
};

/** 'US$' o 'S/' segun la moneda, tolerando tildes y codigos heredados. */
export const simboloMoneda = (moneda) => (esDolares(moneda) ? 'US$' : 'S/');

/**
 * Fecha local en formato AAAA-MM-DD, el que usan los <input type="date">.
 * toISOString() da la fecha en UTC: en Perú, desde las 19:00 ya es el día siguiente.
 * @param {Date|string|number} [date] - Fecha a convertir (por defecto, ahora)
 * @returns {string} Fecha local o '' si no es válida
 */
export const toLocalISODate = (date = new Date()) => {
  // Un 'AAAA-MM-DD' ya es la fecha: new Date() lo leería como medianoche UTC, el día anterior en Perú.
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(date)) return date.slice(0, 10);

  const dateObj = date instanceof Date ? date : new Date(date);

  if (isNaN(dateObj.getTime())) return '';

  const day = String(dateObj.getDate()).padStart(2, '0');
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const year = dateObj.getFullYear();

  return `${year}-${month}-${day}`;
};

/**
 * Suma meses a una fecha 'AAAA-MM-DD' como AddMonths de .NET (el que usa el servidor al generar
 * el cronograma): si el día no existe en el mes de destino, queda en el último día del mes.
 * Con setMonth, 31/01 + 1 mes daba 03/03 y al contrato le faltaba la cuota de febrero.
 * @param {string} iso - Fecha 'AAAA-MM-DD'
 * @param {number} meses - Meses a sumar (entero; puede ser negativo)
 * @returns {string} Fecha 'AAAA-MM-DD' o '' si la entrada no es válida
 */
export const sumarMeses = (iso, meses) => {
  const partes = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''));
  const n = Number(meses);
  if (!partes || !Number.isInteger(n)) return '';
  const total = Number(partes[1]) * 12 + (Number(partes[2]) - 1) + n;
  const anno = Math.floor(total / 12);
  const mes = total - anno * 12 + 1;
  const ultimoDia = new Date(anno, mes, 0).getDate();
  const dia = Math.min(Number(partes[3]), ultimoDia);
  return `${String(anno).padStart(4, '0')}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
};

export default {
  formatCurrency,
  formatNumber,
  formatDate,
  formatDateTime,
  toLocalISODate,
  sumarMeses,
  formatPhone,
  formatRUC,
  capitalize,
  truncate,
  formatPercentage,
  esDolares,
  simboloMoneda,
};
