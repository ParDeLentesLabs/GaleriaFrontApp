import { useContext, useEffect, useMemo, useState } from 'react';
import { accesosService } from '../../../api/services';
import { AuthContext } from '../../../context/AuthContext';
import { CANONICAL_ROLES, resolveEffectiveRole } from '../../../utils/roleUtils';
import { useToast } from '../../../context/ToastContext';
import { logError } from '../../../utils/errorLog';
import {
  PAGE_SIZE,
  MODERATOR_ALLOWED_ROLE_NAMES,
  CANONICAL_ROLE_SET,
  INITIAL_CREATE_USER_FORM,
  MAX_SUPERADMINS,
  isSuperAdminUser,
  normalizeUsuarioRoles
} from '../utils';

export const useAccesos = () => {
  const authContext = useContext(AuthContext);
  const currentRole = resolveEffectiveRole(authContext?.user);
  const currentUserId = authContext?.user?.usuarioId ?? null;
  // Los SuperAdmin ven y cambian todo; los administradores de galería (AdminGaleria) solo gestionan a los usuarios de sus
  // galerías: no ven roles, matriz, auditoría, sesiones ni cuentas bloqueadas (eso es del SuperAdmin).
  const esSuperAdmin = currentRole === 'SuperAdmin' || Boolean(authContext?.user?.isSuperAdmin);
  const { notify } = useToast();

  // Usuarios es el caso de uso principal del módulo; Roles y Auditoría son secundarios
  const [activeTab, setActiveTab] = useState('usuarios');
  const [loading, setLoading] = useState(true);
  // Recargas posteriores a la primera: la pantalla sigue montada. Con `loading` el contenido se
  // cambiaba por el spinner y se perdía lo abierto, como la contraseña temporal recién generada.
  const [refrescando, setRefrescando] = useState(false);

  const [roles, setRoles] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [auditoria, setAuditoria] = useState([]);
  const [avisos, setAvisos] = useState([]);
  const [sesiones, setSesiones] = useState([]);
  const [rolesPage, setRolesPage] = useState(1);
  const [usuariosPage, setUsuariosPage] = useState(1);
  const [auditoriaPage, setAuditoriaPage] = useState(1);
  const [selectedRoleByUser, setSelectedRoleByUser] = useState({});
  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroRol, setFiltroRol] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');

  // Modals state
  const [showGaleriasModal, setShowGaleriasModal] = useState(false);
  const [loadingGaleriasModal, setLoadingGaleriasModal] = useState(false);
  const [currentUsuarioGalerias, setCurrentUsuarioGalerias] = useState(null);
  const [catalogoGalerias, setCatalogoGalerias] = useState([]);
  const [usuarioGalerias, setUsuarioGalerias] = useState([]);
  const [selectedEmpresaIds, setSelectedEmpresaIds] = useState([]);
  const [empresaToAssign, setEmpresaToAssign] = useState('');

  const [showCreateUsuarioModal, setShowCreateUsuarioModal] = useState(false);
  const [loadingCreateUsuarioModal, setLoadingCreateUsuarioModal] = useState(false);
  const [creatingUsuario, setCreatingUsuario] = useState(false);
  const [createUsuarioForm, setCreateUsuarioForm] = useState(INITIAL_CREATE_USER_FORM);
  const [catalogoGaleriasCrear, setCatalogoGaleriasCrear] = useState([]);

  const [showModulosRolModal, setShowModulosRolModal] = useState(false);
  const [loadingModulosRolModal, setLoadingModulosRolModal] = useState(false);
  const [savingModulosRol, setSavingModulosRol] = useState(false);
  const [currentRolModulos, setCurrentRolModulos] = useState(null);
  const [catalogoModulos, setCatalogoModulos] = useState([]);
  const [selectedModuloIds, setSelectedModuloIds] = useState([]);

  const [matriz, setMatriz] = useState([]);
  const [loadingMatriz, setLoadingMatriz] = useState(false);

  const rolePermissions = useMemo(() => {
    if (currentRole === 'SuperAdmin' || currentRole === 'AdminGaleria') {
      return { manageRoles: true, manageEstado: true, manageGalerias: true, roleRestriction: 'none' };
    }
    if (currentRole === 'Moderador') {
      return { manageRoles: true, manageEstado: true, manageGalerias: false, roleRestriction: 'moderador' };
    }
    return { manageRoles: false, manageEstado: false, manageGalerias: false, roleRestriction: 'readonly' };
  }, [currentRole]);

  const assignableRoles = useMemo(() => {
    if (!rolePermissions.manageRoles) return [];
    if (rolePermissions.roleRestriction === 'moderador') {
      return roles.filter((role) => MODERATOR_ALLOWED_ROLE_NAMES.has(role.name));
    }
    // Un administrador de galería no puede dar el rol SuperAdmin (el servidor tampoco se lo ofrece ni se lo acepta).
    return esSuperAdmin ? roles : roles.filter((role) => role.name !== 'SuperAdmin');
  }, [roles, rolePermissions, esSuperAdmin]);

  const selectedCreateRole = useMemo(() => {
    const roleId = Number(createUsuarioForm.rolId);
    if (!roleId) return null;
    return assignableRoles.find((role) => role.roleId === roleId) || null;
  }, [createUsuarioForm.rolId, assignableRoles]);

  const isCreateRoleSuperAdmin = Boolean(selectedCreateRole && selectedCreateRole.name === 'SuperAdmin');

  const metrics = useMemo(() => {
    const totalUsuarios = usuarios.length;
    const activos = usuarios.filter((u) => u.estado === 'Activo').length;
    // Los SuperAdmin eliminados no cuentan para el máximo de tres.
    const superAdmins = usuarios.filter((u) => isSuperAdminUser(u) && u.estado !== 'Eliminado').length;
    const bloqueadas = usuarios.filter((u) => u.bloqueada).length;
    return { totalUsuarios, activos, superAdmins, bloqueadas, maxSuperAdmins: MAX_SUPERADMINS };
  }, [usuarios]);

  const nombresRoles = useMemo(() => roles.map((r) => r.name).sort((a, b) => a.localeCompare(b)), [roles]);

  const usuariosFiltrados = useMemo(() => {
    const text = filtroTexto.trim().toLowerCase();
    return usuarios.filter((u) => {
      const email = (u.email || '').toLowerCase();
      const nombreCompleto = `${u.nombre || ''} ${u.apellido || ''}`.trim().toLowerCase();
      const rolesUsuario = u.roles || [];
      const matchTexto = !text || email.includes(text) || nombreCompleto.includes(text);
      const matchRol = !filtroRol || rolesUsuario.includes(filtroRol);
      const matchEstado = !filtroEstado
        || (filtroEstado === 'Bloqueada' ? Boolean(u.bloqueada || u.bloqueadaHasta) : u.estado === filtroEstado);
      return matchTexto && matchRol && matchEstado;
    });
  }, [usuarios, filtroTexto, filtroRol, filtroEstado]);

  const rolesTotalPages = Math.max(1, Math.ceil(roles.length / PAGE_SIZE));
  const usuariosTotalPages = Math.max(1, Math.ceil(usuariosFiltrados.length / PAGE_SIZE));
  const auditoriaTotalPages = Math.max(1, Math.ceil(auditoria.length / PAGE_SIZE));

  const rolesPaginados = useMemo(() => roles.slice((rolesPage - 1) * PAGE_SIZE, rolesPage * PAGE_SIZE), [roles, rolesPage]);
  const usuariosPaginados = useMemo(() => usuariosFiltrados.slice((usuariosPage - 1) * PAGE_SIZE, usuariosPage * PAGE_SIZE), [usuariosFiltrados, usuariosPage]);
  const auditoriaPaginada = useMemo(() => auditoria.slice((auditoriaPage - 1) * PAGE_SIZE, auditoriaPage * PAGE_SIZE), [auditoria, auditoriaPage]);

  useEffect(() => setRolesPage((prev) => Math.min(prev, rolesTotalPages)), [rolesTotalPages]);
  useEffect(() => setUsuariosPage((prev) => Math.min(prev, usuariosTotalPages)), [usuariosTotalPages]);
  useEffect(() => setAuditoriaPage((prev) => Math.min(prev, auditoriaTotalPages)), [auditoriaTotalPages]);

  // Funciones de notificación usadas por child components vía props
  const clearAlerts = () => {};
  const showError = (message) => {
    notify(message, 'danger');
    logError({ module: 'Accesos', message });
  };
  const showSuccess = (message) => notify(message, 'success');

  const esUnoMismo = (usuario) => currentUserId !== null && usuario?.usuarioId === currentUserId;

  // S-29/S-30: la clave, el estado y las galerías de quien trabaja además en otra galería los cambia solo un SuperAdmin
  // (el servidor también lo exige). El rol no: es por galería y el administrador lo cambia en la suya.
  const laAdministraSuperAdmin = (usuario) => !esSuperAdmin && Boolean(usuario?.laAdministraSuperAdmin);

  const canAssignRoleToUser = (usuario) => {
    if (!rolePermissions.manageRoles) return false;
    // Nadie cambia su propio rol: lo hace un SuperAdmin (el servidor también lo exige).
    if (esUnoMismo(usuario)) return false;
    if (rolePermissions.roleRestriction === 'moderador') return !isSuperAdminUser(usuario) && !usuario?.isProtectedSystemUser;
    return true;
  };

  const canRevocarRoleToUser = (usuario, roleName) => {
    if (!canAssignRoleToUser(usuario)) return false;
    if (rolePermissions.roleRestriction === 'moderador' && !MODERATOR_ALLOWED_ROLE_NAMES.has(roleName)) return false;
    return true;
  };

  const canToggleEstadoUsuario = (usuario) => {
    if (!rolePermissions.manageEstado) return false;
    if (esUnoMismo(usuario) || laAdministraSuperAdmin(usuario)) return false;
    if (rolePermissions.roleRestriction === 'moderador') return !isSuperAdminUser(usuario) && !usuario?.isProtectedSystemUser;
    return !usuario?.isProtectedSystemUser;
  };

  const canManageGaleriasUsuario = (usuario) => {
    if (!rolePermissions.manageGalerias) return false;
    if (!usuario || laAdministraSuperAdmin(usuario)) return false;
    return !isSuperAdminUser(usuario);
  };

  // La matriz de módulos de los roles es configuración del sistema: solo la cambia un SuperAdmin.
  const canManageRoleModules = esSuperAdmin;

  const normalizarRoles = (rolesData) => rolesData
    .filter((role) => CANONICAL_ROLE_SET.has(role.name))
    .sort((a, b) => CANONICAL_ROLES.indexOf(a.name) - CANONICAL_ROLES.indexOf(b.name));

  const normalizarUsuarios = (usuariosData) => usuariosData.map((usuario) => ({
    ...usuario,
    roles: normalizeUsuarioRoles(usuario.roles),
  }));

  /** Aplica lo que devolvieron los pedidos. `vivo()` dice si la pantalla sigue montada. */
  const aplicarResultados = (resultados, vivo = () => true) => {
    const [rolesResult, usuariosResult, auditoriaResult, empresasResult, avisosResult, sesionesResult] = resultados;
    if (!vivo()) return;
    const valor = (r) => (r.status === 'fulfilled' ? r.value : []);

    const failures = resultados.filter((r) => r.status === 'rejected');
    if (failures.length > 0) showError(failures[0].reason?.message ?? 'Algunos datos no pudieron cargarse');

    const rolesCanonicos = normalizarRoles(valor(rolesResult));
    const usuariosNormalizados = normalizarUsuarios(valor(usuariosResult));
    setRoles(rolesCanonicos);
    setUsuarios(usuariosNormalizados);
    setAuditoria(valor(auditoriaResult));
    setAvisos(valor(avisosResult));
    setSesiones(valor(sesionesResult));
    // Precarga el catálogo de empresas para "Crear Usuario" y "Galerías"
    const empresasData = valor(empresasResult);
    setCatalogoGaleriasCrear(Array.isArray(empresasData) ? empresasData : []);
    const nextSelection = {};
    usuariosNormalizados.forEach((usuario) => {
      const currentRoleName = usuario.roles?.[0];
      const match = rolesCanonicos.find((r) => r.name === currentRoleName);
      nextSelection[usuario.usuarioId] = match?.roleId || '';
    });
    setSelectedRoleByUser(nextSelection);
  };

  // Un administrador de galería solo pide lo suyo: la API le niega roles, auditoría, avisos y sesiones.
  const pedirTodo = () => Promise.allSettled([
    esSuperAdmin ? accesosService.getRoles() : accesosService.getRolesAsignables(),
    accesosService.getUsuarios(),
    esSuperAdmin ? accesosService.getAuditoria({ take: 100 }) : Promise.resolve([]),
    accesosService.getEmpresasCatalogo(),
    esSuperAdmin ? accesosService.getAvisos() : Promise.resolve([]),
    esSuperAdmin ? accesosService.getSesiones() : Promise.resolve([]),
  ]);

  const loadMatriz = async () => {
    if (!esSuperAdmin) return;
    setLoadingMatriz(true);
    try {
      const [matrizData, catalogoData] = await Promise.all([
        accesosService.getMatrizModulos(),
        accesosService.getModulosCatalogo(),
      ]);
      setMatriz(Array.isArray(matrizData) ? matrizData : []);
      const modulosOrdenados = [...(Array.isArray(catalogoData) ? catalogoData : [])]
        .filter((m) => m.habilitado)
        .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0) || (a.nombre || '').localeCompare(b.nombre || ''));
      setCatalogoModulos(modulosOrdenados);
    } catch (e) {
      showError(e?.message ?? 'No se pudo cargar la matriz de módulos');
    } finally {
      setLoadingMatriz(false);
    }
  };

  const loadData = async () => {
    try {
      clearAlerts();
      setRefrescando(true);
      aplicarResultados(await pedirTodo());
    } catch (e) {
      showError(e?.response?.data?.message ?? e?.message ?? 'No se pudo cargar el módulo de accesos');
    } finally {
      setRefrescando(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const safeLoadData = async () => {
      try {
        clearAlerts();
        setLoading(true);
        aplicarResultados(await pedirTodo(), () => !cancelled);
      } catch (e) {
        if (!cancelled) showError(e?.response?.data?.message ?? e?.message ?? 'No se pudo cargar el módulo de accesos');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    const safeLoadMatriz = async () => {
      if (!esSuperAdmin) return;
      setLoadingMatriz(true);
      try {
        const [matrizResult, catalogoResult] = await Promise.allSettled([
          accesosService.getMatrizModulos(),
          accesosService.getModulosCatalogo(),
        ]);
        if (cancelled) return;
        const matrizData = matrizResult.status === 'fulfilled' ? matrizResult.value : [];
        const catalogoData = catalogoResult.status === 'fulfilled' ? catalogoResult.value : [];
        setMatriz(Array.isArray(matrizData) ? matrizData : []);
        const modulosOrdenados = [...(Array.isArray(catalogoData) ? catalogoData : [])]
          .filter((m) => m.habilitado)
          .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0) || (a.nombre || '').localeCompare(b.nombre || ''));
        setCatalogoModulos(modulosOrdenados);
      } catch (e) {
        if (!cancelled) showError(e?.message ?? 'No se pudo cargar la matriz de módulos');
      } finally {
        if (!cancelled) setLoadingMatriz(false);
      }
    };
    safeLoadData();
    safeLoadMatriz();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshAuditoria = async () => {
    try {
      const auditoriaData = await accesosService.getAuditoria({ take: 100 });
      setAuditoria(auditoriaData);
      setAuditoriaPage(1);
    } catch (e) {
      showError(e?.response?.data?.message ?? e?.message ?? 'No se pudo refrescar auditoría');
    }
  };

  return {
    activeTab, setActiveTab, loading, refrescando,
    roles, usuarios, auditoria, avisos, sesiones, rolesPage, setRolesPage, usuariosPage, setUsuariosPage,
    auditoriaPage, setAuditoriaPage, selectedRoleByUser, setSelectedRoleByUser,
    filtroTexto, setFiltroTexto, filtroRol, setFiltroRol, filtroEstado, setFiltroEstado,
    showGaleriasModal, setShowGaleriasModal, loadingGaleriasModal, setLoadingGaleriasModal,
    currentUsuarioGalerias, setCurrentUsuarioGalerias, catalogoGalerias, setCatalogoGalerias,
    usuarioGalerias, setUsuarioGalerias, selectedEmpresaIds, setSelectedEmpresaIds,
    empresaToAssign, setEmpresaToAssign, showCreateUsuarioModal, setShowCreateUsuarioModal,
    loadingCreateUsuarioModal, setLoadingCreateUsuarioModal, creatingUsuario, setCreatingUsuario,
    createUsuarioForm, setCreateUsuarioForm, catalogoGaleriasCrear, setCatalogoGaleriasCrear,
    showModulosRolModal, setShowModulosRolModal, loadingModulosRolModal, setLoadingModulosRolModal,
    savingModulosRol, setSavingModulosRol, currentRolModulos, setCurrentRolModulos,
    catalogoModulos, setCatalogoModulos, selectedModuloIds, setSelectedModuloIds,
    rolePermissions, assignableRoles, selectedCreateRole, isCreateRoleSuperAdmin,
    metrics, nombresRoles, usuariosFiltrados, rolesTotalPages, usuariosTotalPages,
    auditoriaTotalPages, rolesPaginados, usuariosPaginados, auditoriaPaginada,
    clearAlerts, showError, showSuccess, canAssignRoleToUser, canRevocarRoleToUser,
    canToggleEstadoUsuario, canManageGaleriasUsuario, canManageRoleModules,
    loadData, loadMatriz, refreshAuditoria, accesosService, currentRole,
    matriz, loadingMatriz, esSuperAdmin, esUnoMismo, laAdministraSuperAdmin,
  };
};
