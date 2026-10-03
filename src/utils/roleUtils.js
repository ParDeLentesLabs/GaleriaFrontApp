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

/**
 * Rol de consulta (Lector): ve, imprime y exporta, pero no registra. La API lo frena igual
 * (403 SOLO_LECTURA); en pantalla los botones que graban se apagan con este motivo al lado.
 */
export const esSoloConsulta = (user) => user?.soloLectura === true || resolveEffectiveRole(user) === 'Lector';
export const MOTIVO_SOLO_CONSULTA = 'Tu rol es de consulta: puedes ver e imprimir, pero no registrar ni modificar.';

/** Anular egresos y eliminar gastos: solo la administración (la API devuelve 403 SOLO_ADMINISTRACION). */
export const MOTIVO_SOLO_ADMINISTRACION = 'Anular lo hace la administración: el administrador de la galería o el SuperAdmin.';

/** Módulo «Tipo de Cambio» (dbo.Modulos 19): también maneja el de SUNAT de los impuestos. */
const MODULO_TIPO_CAMBIO = 19;
/** Cobranzas (30) y Egreso de Caja (31): quien trabaja en dólares ahí necesita el valor del día. */
const MODULOS_QUE_CARGAN = [MODULO_TIPO_CAMBIO, 30, 31];

const tieneAlgunModulo = (user, ids) => {
  const buscar = (nodos) => (nodos || []).some(
    (n) => ids.includes(n?.moduloId) || buscar(n?.subModulos || n?.submenus),
  );
  return buscar(user?.menu);
};

/**
 * Si puede cargar el tipo de cambio de hoy: lo mismo que exige la API. Quien cobra o registra
 * egresos lo puede cargar una vez (sin él no puede trabajar en dólares); el rol de consulta no
 * escribe; el SuperAdmin pasa siempre, como en el servidor.
 */
export const puedeCargarTipoCambioDia = (user) => {
  if (!user) return false;
  const rol = resolveEffectiveRole(user);
  if (user.isSuperAdmin || rol === 'SuperAdmin') return true;
  if (rol === 'Lector') return false;
  return tieneAlgunModulo(user, MODULOS_QUE_CARGAN);
};

/**
 * Si puede corregirlo (o cargar el de otro día): solo con el módulo Tipo de Cambio. A Cobranzas no
 * se le da ese módulo porque le dejaría tocar el de SUNAT; si carga mal el del día, lo corrige la
 * administración.
 */
export const puedeCorregirTipoCambioDia = (user) => {
  if (!user) return false;
  const rol = resolveEffectiveRole(user);
  if (user.isSuperAdmin || rol === 'SuperAdmin') return true;
  if (rol === 'Lector') return false;
  return tieneAlgunModulo(user, [MODULO_TIPO_CAMBIO]);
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
