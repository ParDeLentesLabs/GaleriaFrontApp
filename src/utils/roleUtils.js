export const CANONICAL_ROLES = [
  'SuperAdmin',
  'AdminGaleria',
  'Moderador',
  'Analista',
  'Lector',
];

const ROLE_PRIORITY = [...CANONICAL_ROLES];

const ROLE_ALIAS = {
  Admin: 'AdminGaleria',
  AdministradorGaleria: 'AdminGaleria',
  AdministradorTiendas: 'AdminGaleria',
  Manager: 'Moderador',
  EncargadoAlquiler: 'Moderador',
  Support: 'Analista',
  Owner: 'Analista',
  Tenant: 'Lector',
};

const ROLE_COMPATIBILITY = {
  SuperAdmin: ['AdminGaleria', 'Moderador', 'Analista', 'Lector'],
  AdminGaleria: ['Moderador', 'Analista', 'Lector'],
  Moderador: ['Analista', 'Lector'],
  Analista: ['Lector'],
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
