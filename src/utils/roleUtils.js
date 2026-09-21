// Los cinco roles con que opera la galería (RolesSeeder del backend). Moderador y Analista, del
// diseño inicial, quedaron archivados el 06/09/2026: ya no se asignan ni se configuran.
export const CANONICAL_ROLES = [
  'SuperAdmin',
  'AdminGaleria',
  'Cobranzas',
  'Contabilidad',
  'Lector',
];

const ROLE_PRIORITY = [...CANONICAL_ROLES];

const ROLE_ALIAS = {
  Admin: 'AdminGaleria',
  AdministradorGaleria: 'AdminGaleria',
  AdministradorTiendas: 'AdminGaleria',
  Tenant: 'Lector',
};

const ROLE_COMPATIBILITY = {
  SuperAdmin: ['AdminGaleria', 'Cobranzas', 'Contabilidad', 'Lector'],
  AdminGaleria: ['Cobranzas', 'Contabilidad', 'Lector'],
  Cobranzas: ['Lector'],
  Contabilidad: ['Lector'],
  Lector: [],
};

export const normalizeRoleName = (role) => {
  if (!role) return '';
  return ROLE_ALIAS[role] || role;
};

export const resolveEffectiveRole = (user) => {
  const roleFromUser = normalizeRoleName(user?.role);
  const rolesFromUser = Array.isArray(user?.roles)
    ? user.roles.map((r) => normalizeRoleName(r)).filter(Boolean)
    : [];

  if (ROLE_PRIORITY.includes(roleFromUser)) {
    return roleFromUser;
  }

  for (const role of ROLE_PRIORITY) {
    if (rolesFromUser.includes(role)) {
      return role;
    }
  }

  return '';
};

/**
 * SuperAdmin o administrador de galería: lo que en FoxPro podía el nivel 1 y no el operador
 * (por ejemplo, registrar un cobro con otra fecha). El servidor vuelve a comprobarlo.
 */
export const esAdministrador = (user) => {
  if (user?.isSuperAdmin) return true;
  const rol = resolveEffectiveRole(user);
  return rol === 'SuperAdmin' || rol === 'AdminGaleria';
};

export const hasRoleAccess = (allowedRoles, role) => {
  if (!Array.isArray(allowedRoles) || !role) {
    return false;
  }

  const normalizedAllowedRoles = allowedRoles
    .map((allowedRole) => normalizeRoleName(allowedRole))
    .filter(Boolean);

  const normalizedRole = normalizeRoleName(role);
  const compatibleRoles = ROLE_COMPATIBILITY[normalizedRole] || [];
  const candidates = [normalizedRole, ...compatibleRoles];

  return candidates.some((candidate) => normalizedAllowedRoles.includes(candidate));
};
