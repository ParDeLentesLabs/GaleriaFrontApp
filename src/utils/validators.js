/**
 * Funciones de validación
 */

/**
 * Validar email
 * @param {string} email - Email a validar
 * @returns {boolean} True si es válido
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validar teléfono (formato: 10 dígitos)
 * @param {string} phone - Teléfono a validar
 * @returns {boolean} True si es válido
 */
export const isValidPhone = (phone) => {
  const phoneRegex = /^\d{10}$/;
  return phoneRegex.test(phone.replace(/\D/g, ''));
};

/**
 * Validar RUC (Perú: 11 dígitos)
 * @param {string} ruc - RUC a validar
 * @returns {boolean} True si es válido
 */
export const isValidRUC = (ruc) => {
  const rucRegex = /^\d{11}$/;
  return rucRegex.test(ruc);
};

/**
 * Validar el documento de identidad del inquilino: DNI de 8 dígitos, carné de extranjería de
 * hasta 12 o los documentos más cortos que vienen de FoxPro (hay un centenar de fichas con 6,
 * 7, 9 o 10 dígitos que hay que poder editar).
 * @param {string} dni - documento a validar
 * @returns {boolean} True si es válido
 */
export const isValidDNI = (dni) => /^\d{6,12}$/.test(String(dni ?? '').trim());

/** Largo máximo del documento de identidad (DNI 8, carné de extranjería hasta 12). */
export const LARGO_DOCUMENTO = 12;

/**
 * Validar que un campo no esté vacío
 * @param {string} value - Valor a validar
 * @returns {boolean} True si no está vacío
 */
export const isNotEmpty = (value) => {
  return value !== null && value !== undefined && value.toString().trim() !== '';
};

/**
 * Validar longitud mínima
 * @param {string} value - Valor a validar
 * @param {number} minLength - Longitud mínima
 * @returns {boolean} True si cumple la longitud mínima
 */
export const hasMinLength = (value, minLength) => {
  return value && value.length >= minLength;
};

/**
 * Validar longitud máxima
 * @param {string} value - Valor a validar
 * @param {number} maxLength - Longitud máxima
 * @returns {boolean} True si cumple la longitud máxima
 */
export const hasMaxLength = (value, maxLength) => {
  return value && value.length <= maxLength;
};

/**
 * Validar que un número esté en un rango
 * @param {number} value - Valor a validar
 * @param {number} min - Valor mínimo
 * @param {number} max - Valor máximo
 * @returns {boolean} True si está en el rango
 */
export const isInRange = (value, min, max) => {
  const num = parseFloat(value);
  return !isNaN(num) && num >= min && num <= max;
};

/**
 * Validar que sea un número positivo
 * @param {number} value - Valor a validar
 * @returns {boolean} True si es positivo
 */
export const isPositiveNumber = (value) => {
  const num = parseFloat(value);
  return !isNaN(num) && num > 0;
};

/**
 * Validar formato de fecha (DD/MM/YYYY)
 * @param {string} date - Fecha a validar
 * @returns {boolean} True si es válida
 */
export const isValidDate = (date) => {
  const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
  if (!dateRegex.test(date)) return false;

  const [day, month, year] = date.split('/').map(Number);
  const dateObj = new Date(year, month - 1, day);

  return (
    dateObj.getFullYear() === year &&
    dateObj.getMonth() === month - 1 &&
    dateObj.getDate() === day
  );
};

export default {
  isValidEmail,
  isValidPhone,
  isValidRUC,
  isValidDNI,
  isNotEmpty,
  hasMinLength,
  hasMaxLength,
  isInRange,
  isPositiveNumber,
  isValidDate,
};
