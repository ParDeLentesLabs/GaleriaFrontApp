export const PAGE_SIZE = 10;

// F-03: como máximo tres cuentas SuperAdmin (el servidor también lo exige).
export const MAX_SUPERADMINS = 3;

export const mapEstadoBadge = (estado) => {
  if (estado === 'Activo') return 'success';
  if (estado === 'Inactivo') return 'warning';
  if (estado === 'Eliminado') return 'secondary';
  return 'dark';
};

export const formatDate = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleString('es-PE');
};

export const isSuperAdminUser = (usuario) => {
  return Boolean(
    usuario?.isSuperAdmin ||
    (Array.isArray(usuario?.roles) && usuario.roles.includes('SuperAdmin'))
  );
};

export const MODERATOR_ALLOWED_ROLE_NAMES = new Set([
  'Moderador',
  'Analista',
  'Lector',
]);

import { CANONICAL_ROLES, normalizeRoleName } from '../../../utils/roleUtils';
export const CANONICAL_ROLE_SET = new Set(CANONICAL_ROLES);

export const normalizeUsuarioRoles = (roles) => {
  if (!Array.isArray(roles)) {
    return [];
  }
  return [...new Set(
    roles
      .map((role) => normalizeRoleName(role))
      .filter((role) => CANONICAL_ROLE_SET.has(role))
  )];
};

export const INITIAL_CREATE_USER_FORM = {
  nombre: '',
  apellido: '',
  email: '',
  nombreUsuario: '',
  telefono: '',
  password: '',
  confirmPassword: '',
  rolId: '',
  empresaIds: [],
};

export const normalizeGaleriaId = (galeria) => {
  const id = Number(galeria?.id ?? galeria?.empresaId ?? 0);
  return Number.isFinite(id) && id > 0 ? id : 0;
};

// ── Presentación de roles (chips de color, iconos y etiquetas) ───────────────
export const ROLE_STYLE = {
  SuperAdmin:   { bg: '#fee2e2', color: '#991b1b', icon: 'bi-shield-fill-check', label: 'Super Administrador',       desc: 'Control total del sistema: roles, usuarios y galerías.' },
  AdminGaleria: { bg: '#dbeafe', color: '#1e40af', icon: 'bi-shield-fill',       label: 'Administrador de Galería', desc: 'Toda la operación de sus galerías, sin la configuración del sistema. Como el nivel 1 de FoxPro.' },
  Cobranzas:    { bg: '#dcfce7', color: '#166534', icon: 'bi-cash-coin',         label: 'Cobranzas (operador)',     desc: 'Como el nivel 2 de FoxPro: cobros, egresos y gastos de caja, padrón, cta. cte. y lecturas de luz. No anula recibos.' },
  Contabilidad: { bg: '#fef9c3', color: '#854d0e', icon: 'bi-calculator',        label: 'Contabilidad',             desc: 'Impuestos, gastos, egreso de caja, tipo de cambio y reportes.' },
  Moderador:    { bg: '#ffedd5', color: '#9a3412', icon: 'bi-shield-half',       label: 'Moderador',                desc: 'Asigna roles de Moderador, Analista y Lector. No gestiona galerías.' },
  Analista:     { bg: '#e2e8f0', color: '#334155', icon: 'bi-shield',            label: 'Analista',                 desc: 'Solo lectura.' },
  Lector:       { bg: '#f1f5f9', color: '#475569', icon: 'bi-eye',               label: 'Lector',                   desc: 'Consulta y exporta; no cambia nada.' },
};

export const roleStyle = (name) =>
  ROLE_STYLE[name] || { bg: '#f1f5f9', color: '#475569', icon: 'bi-shield', label: name || 'Sin rol', desc: '' };

export const initialsOf = (nombre, apellido, email) => {
  const a = (nombre || '').trim().charAt(0);
  const b = (apellido || '').trim().charAt(0);
  const s = `${a}${b}`.toUpperCase();
  return s || (email || '?').charAt(0).toUpperCase();
};
