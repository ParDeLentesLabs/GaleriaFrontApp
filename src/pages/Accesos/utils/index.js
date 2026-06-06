export const PAGE_SIZE = 10;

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
