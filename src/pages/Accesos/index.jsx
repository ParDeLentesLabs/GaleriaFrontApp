import React, { useContext, useEffect, useMemo, useState } from 'react';
import Breadcrumb from '../../components/Breadcrumb';
import { accesosService } from '../../api/services';
import { AuthContext } from '../../context/AuthContext';
import { CANONICAL_ROLES, normalizeRoleName, resolveEffectiveRole } from '../../utils/roleUtils';
import '../../styles/pages/Accesos.css';

const PAGE_SIZE = 10;

const mapEstadoBadge = (estado) => {
  if (estado === 'Activo') return 'success';
  if (estado === 'Inactivo') return 'warning';
  if (estado === 'Eliminado') return 'secondary';
  return 'dark';
};

const formatDate = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleString('es-PE');
};

const isSuperAdminUser = (usuario) => {
  return Boolean(
    usuario?.isSuperAdmin ||
    (Array.isArray(usuario?.roles) && usuario.roles.includes('SuperAdmin'))
  );
};

const MODERATOR_ALLOWED_ROLE_NAMES = new Set([
  'Moderador',
  'Analista',
  'Lector',
]);

const CANONICAL_ROLE_SET = new Set(CANONICAL_ROLES);

const normalizeUsuarioRoles = (roles) => {
  if (!Array.isArray(roles)) {
    return [];
  }

  return [...new Set(
    roles
      .map((role) => normalizeRoleName(role))
      .filter((role) => CANONICAL_ROLE_SET.has(role))
  )];
};

const INITIAL_CREATE_USER_FORM = {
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

const normalizeGaleriaId = (galeria) => {
  const id = Number(galeria?.id ?? galeria?.empresaId ?? 0);
  return Number.isFinite(id) && id > 0 ? id : 0;
};

const Accesos = () => {
  const authContext = useContext(AuthContext);
  const currentRole = resolveEffectiveRole(authContext?.user);

  const [activeTab, setActiveTab] = useState('roles');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [roles, setRoles] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [auditoria, setAuditoria] = useState([]);
  const [rolesPage, setRolesPage] = useState(1);
  const [usuariosPage, setUsuariosPage] = useState(1);
  const [auditoriaPage, setAuditoriaPage] = useState(1);
  const [selectedRoleByUser, setSelectedRoleByUser] = useState({});
  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroRol, setFiltroRol] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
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

  const rolePermissions = useMemo(() => {
    if (currentRole === 'SuperAdmin' || currentRole === 'AdminGaleria') {
      return {
        manageRoles: true,
        manageEstado: true,
        manageGalerias: true,
        roleRestriction: 'none',
      };
    }

    if (currentRole === 'Moderador') {
      return {
        manageRoles: true,
        manageEstado: true,
        manageGalerias: false,
        roleRestriction: 'moderador',
      };
    }

    return {
      manageRoles: false,
      manageEstado: false,
      manageGalerias: false,
      roleRestriction: 'readonly',
    };
  }, [currentRole]);

  const assignableRoles = useMemo(() => {
    if (!rolePermissions.manageRoles) {
      return [];
    }

    if (rolePermissions.roleRestriction === 'moderador') {
      return roles.filter((role) => MODERATOR_ALLOWED_ROLE_NAMES.has(role.name));
    }

    return roles;
  }, [roles, rolePermissions]);

  const selectedCreateRole = useMemo(() => {
    const roleId = Number(createUsuarioForm.rolId);
    if (!roleId) {
      return null;
    }

    return assignableRoles.find((role) => role.roleId === roleId) || null;
  }, [createUsuarioForm.rolId, assignableRoles]);

  const isCreateRoleSuperAdmin = Boolean(
    selectedCreateRole && selectedCreateRole.name === 'SuperAdmin'
  );

  const metrics = useMemo(() => {
    const totalUsuarios = usuarios.length;
    const activos = usuarios.filter((u) => u.estado === 'Activo').length;
    const superAdmins = usuarios.filter((u) => isSuperAdminUser(u)).length;
    return { totalUsuarios, activos, superAdmins };
  }, [usuarios]);

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Accesos y Seguridad', path: '/accesos' }
  ];

  const nombresRoles = useMemo(() => {
    return roles.map((r) => r.name).sort((a, b) => a.localeCompare(b));
  }, [roles]);

  const usuariosFiltrados = useMemo(() => {
    const text = filtroTexto.trim().toLowerCase();

    return usuarios.filter((u) => {
      const email = (u.email || '').toLowerCase();
      const nombreCompleto = `${u.nombre || ''} ${u.apellido || ''}`.trim().toLowerCase();
      const rolesUsuario = u.roles || [];

      const matchTexto = !text || email.includes(text) || nombreCompleto.includes(text);
      const matchRol = !filtroRol || rolesUsuario.includes(filtroRol);
      const matchEstado = !filtroEstado || u.estado === filtroEstado;

      return matchTexto && matchRol && matchEstado;
    });
  }, [usuarios, filtroTexto, filtroRol, filtroEstado]);

  const rolesTotalPages = Math.max(1, Math.ceil(roles.length / PAGE_SIZE));
  const usuariosTotalPages = Math.max(1, Math.ceil(usuariosFiltrados.length / PAGE_SIZE));
  const auditoriaTotalPages = Math.max(1, Math.ceil(auditoria.length / PAGE_SIZE));

  const rolesPaginados = useMemo(() => {
    const start = (rolesPage - 1) * PAGE_SIZE;
    return roles.slice(start, start + PAGE_SIZE);
  }, [roles, rolesPage]);

  const usuariosPaginados = useMemo(() => {
    const start = (usuariosPage - 1) * PAGE_SIZE;
    return usuariosFiltrados.slice(start, start + PAGE_SIZE);
  }, [usuariosFiltrados, usuariosPage]);

  const auditoriaPaginada = useMemo(() => {
    const start = (auditoriaPage - 1) * PAGE_SIZE;
    return auditoria.slice(start, start + PAGE_SIZE);
  }, [auditoria, auditoriaPage]);

  useEffect(() => {
    setRolesPage((prev) => Math.min(prev, rolesTotalPages));
  }, [rolesTotalPages]);

  useEffect(() => {
    setUsuariosPage((prev) => Math.min(prev, usuariosTotalPages));
  }, [usuariosTotalPages]);

  useEffect(() => {
    setAuditoriaPage((prev) => Math.min(prev, auditoriaTotalPages));
  }, [auditoriaTotalPages]);

  const clearAlerts = () => {
    setError('');
    setSuccessMessage('');
  };

  const canAssignRoleToUser = (usuario) => {
    if (!rolePermissions.manageRoles) {
      return false;
    }

    if (rolePermissions.roleRestriction === 'moderador') {
      return !isSuperAdminUser(usuario) && !usuario?.isProtectedSystemUser;
    }

    return true;
  };

  const canRevocarRoleToUser = (usuario, roleName) => {
    if (!canAssignRoleToUser(usuario)) {
      return false;
    }

    if (rolePermissions.roleRestriction === 'moderador' && !MODERATOR_ALLOWED_ROLE_NAMES.has(roleName)) {
      return false;
    }

    return true;
  };

  const canToggleEstadoUsuario = (usuario) => {
    if (!rolePermissions.manageEstado) {
      return false;
    }

    if (rolePermissions.roleRestriction === 'moderador') {
      return !isSuperAdminUser(usuario) && !usuario?.isProtectedSystemUser;
    }

    return !usuario?.isProtectedSystemUser;
  };

  const canManageGaleriasUsuario = (usuario) => {
    if (!rolePermissions.manageGalerias) {
      return false;
    }

    if (!usuario) {
      return false;
    }

    return !isSuperAdminUser(usuario);
  };

  const canManageRoleModules = currentRole === 'SuperAdmin' || currentRole === 'AdminGaleria';

  const showError = (message) => {
    setSuccessMessage('');
    setError(message);
  };

  const showSuccess = (message) => {
    setError('');
    setSuccessMessage(message);
  };

  const loadData = async () => {
    try {
      clearAlerts();
      setLoading(true);

      const [rolesData, usuariosData, auditoriaData] = await Promise.all([
        accesosService.getRoles(),
        accesosService.getUsuarios(),
        accesosService.getAuditoria({ take: 100 }),
      ]);

      const rolesCanonicos = rolesData.filter((role) => CANONICAL_ROLE_SET.has(role.name));
      const usuariosNormalizados = usuariosData.map((usuario) => ({
        ...usuario,
        roles: normalizeUsuarioRoles(usuario.roles),
      }));

      setRoles(rolesCanonicos);
      setUsuarios(usuariosNormalizados);
      setAuditoria(auditoriaData);

      const nextSelection = {};
      usuariosNormalizados.forEach((usuario) => {
        const currentRoleName = usuario.roles?.[0];
        const match = rolesCanonicos.find((r) => r.name === currentRoleName);
        nextSelection[usuario.usuarioId] = match?.roleId || '';
      });
      setSelectedRoleByUser(nextSelection);
    } catch (e) {
      showError(e?.message || 'No se pudo cargar el módulo de accesos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const refreshAuditoria = async () => {
    try {
      const auditoriaData = await accesosService.getAuditoria({ take: 100 });
      setAuditoria(auditoriaData);
      setAuditoriaPage(1);
    } catch (e) {
      showError(e?.message || 'No se pudo refrescar auditoría');
    }
  };

  const handleAsignarRol = async (usuarioId) => {
    const usuario = usuarios.find((u) => u.usuarioId === usuarioId);
    if (!usuario || !canAssignRoleToUser(usuario)) {
      showError('No tiene permisos para asignar rol a este usuario');
      return;
    }

    const roleId = Number(selectedRoleByUser[usuarioId]);
    if (!roleId) {
      showError('Seleccione un rol válido antes de asignar');
      return;
    }

    if (!assignableRoles.some((r) => r.roleId === roleId)) {
      showError('No tiene permisos para asignar el rol seleccionado');
      return;
    }

    try {
      await accesosService.asignarRolUsuario(usuarioId, roleId);
      showSuccess('Rol agregado correctamente');
      await loadData();
    } catch (e) {
      showError(e?.message || 'No se pudo asignar el rol');
    }
  };

  const handleReemplazarRol = async (usuarioId) => {
    const usuario = usuarios.find((u) => u.usuarioId === usuarioId);
    if (!usuario || !canAssignRoleToUser(usuario)) {
      showError('No tiene permisos para reemplazar roles de este usuario');
      return;
    }

    const roleId = Number(selectedRoleByUser[usuarioId]);
    if (!roleId) {
      showError('Seleccione un rol válido para reemplazar');
      return;
    }

    const selectedRole = roles.find((r) => r.roleId === roleId);
    if (!selectedRole || !assignableRoles.some((r) => r.roleId === roleId)) {
      showError('No tiene permisos para usar el rol seleccionado');
      return;
    }

    const currentRoles = usuario.roles || [];
    const rolesToRemove = currentRoles.filter((roleName) => roleName !== selectedRole.name);
    const blockedRoles = rolesToRemove.filter((roleName) => !canRevocarRoleToUser(usuario, roleName));

    if (blockedRoles.length > 0) {
      showError(`No se puede reemplazar porque no tiene permisos para quitar: ${blockedRoles.join(', ')}`);
      return;
    }

    try {
      if (!currentRoles.includes(selectedRole.name)) {
        await accesosService.asignarRolUsuario(usuarioId, roleId);
      }

      for (const roleName of rolesToRemove) {
        const roleToRemove = roles.find((r) => r.name === roleName);
        if (!roleToRemove) {
          continue;
        }

        await accesosService.revocarRolUsuario(usuarioId, roleToRemove.roleId);
      }

      showSuccess(`Rol reemplazado. Ahora el usuario queda con: ${selectedRole.name}`);
      await loadData();
    } catch (e) {
      showError(e?.message || 'No se pudo reemplazar el rol');
    }
  };

  const handleToggleEstado = async (usuario) => {
    if (!canToggleEstadoUsuario(usuario)) {
      showError('No tiene permisos para cambiar el estado de este usuario');
      return;
    }

    const nextEstado = usuario.estado === 'Activo' ? 'Inactivo' : 'Activo';

    try {
      await accesosService.actualizarEstadoUsuario(usuario.usuarioId, nextEstado);
      showSuccess(`Estado actualizado a ${nextEstado}`);
      await loadData();
    } catch (e) {
      showError(e?.message || 'No se pudo actualizar el estado');
    }
  };

  const handleRevocarRol = async (usuario, roleName) => {
    if (!usuario) {
      return;
    }

    if (!canRevocarRoleToUser(usuario, roleName)) {
      showError('No tiene permisos para revocar este rol');
      return;
    }

    const roleToRemove = roles.find((r) => r.name === roleName);
    if (!roleToRemove) {
      showError('No se encontró el rol para revocar');
      return;
    }

    try {
      await accesosService.revocarRolUsuario(usuario.usuarioId, roleToRemove.roleId);
      showSuccess(`Rol ${roleName} revocado correctamente`);
      await loadData();
    } catch (e) {
      showError(e?.message || 'No se pudo revocar el rol');
    }
  };

  const openGaleriasModal = async (usuario) => {
    try {
      setLoadingGaleriasModal(true);
      setCurrentUsuarioGalerias(usuario);
      setShowGaleriasModal(true);
      setEmpresaToAssign('');

      const [catalogo, asignadas] = await Promise.all([
        accesosService.getGaleriasCatalogo(),
        accesosService.getGaleriasUsuario(usuario.usuarioId),
      ]);

      setCatalogoGalerias(catalogo);
      setUsuarioGalerias(asignadas);
      setSelectedEmpresaIds(asignadas.map((g) => g.empresaId));
    } catch (e) {
      setShowGaleriasModal(false);
      showError(e?.message || 'No se pudo cargar galerías del usuario');
    } finally {
      setLoadingGaleriasModal(false);
    }
  };

  const closeGaleriasModal = () => {
    setShowGaleriasModal(false);
    setCurrentUsuarioGalerias(null);
    setCatalogoGalerias([]);
    setUsuarioGalerias([]);
    setSelectedEmpresaIds([]);
    setEmpresaToAssign('');
  };

  const refreshUsuarioGalerias = async () => {
    if (!currentUsuarioGalerias) return;
    const asignadas = await accesosService.getGaleriasUsuario(currentUsuarioGalerias.usuarioId);
    setUsuarioGalerias(asignadas);
    setSelectedEmpresaIds(asignadas.map((g) => g.empresaId));
  };

  const handleAsignarGaleria = async () => {
    if (!currentUsuarioGalerias) return;
    if (!canManageGaleriasUsuario(currentUsuarioGalerias)) {
      showError('No tiene permisos para administrar galerías de este usuario');
      return;
    }
    if (isSuperAdminUser(currentUsuarioGalerias)) {
      showError('SuperAdmin tiene acceso global; no requiere asignación manual de galerías');
      return;
    }
    const empresaId = Number(empresaToAssign);
    if (!empresaId) {
      showError('Seleccione una galería para asignar');
      return;
    }

    try {
      await accesosService.asignarGaleriaUsuario(currentUsuarioGalerias.usuarioId, empresaId);
      showSuccess('Galería asignada correctamente');
      setEmpresaToAssign('');
      await refreshUsuarioGalerias();
      await refreshAuditoria();
    } catch (e) {
      showError(e?.message || 'No se pudo asignar la galería');
    }
  };

  const handleRevocarGaleria = async (empresaId) => {
    if (!currentUsuarioGalerias) return;
    if (!canManageGaleriasUsuario(currentUsuarioGalerias)) {
      showError('No tiene permisos para administrar galerías de este usuario');
      return;
    }
    if (isSuperAdminUser(currentUsuarioGalerias)) {
      showError('No se pueden revocar galerías manualmente a un SuperAdmin');
      return;
    }
    try {
      await accesosService.revocarGaleriaUsuario(currentUsuarioGalerias.usuarioId, empresaId);
      showSuccess('Galería revocada correctamente');
      await refreshUsuarioGalerias();
      await refreshAuditoria();
    } catch (e) {
      showError(e?.message || 'No se pudo revocar la galería');
    }
  };

  const handleGuardarGalerias = async () => {
    if (!currentUsuarioGalerias) return;
    if (!canManageGaleriasUsuario(currentUsuarioGalerias)) {
      showError('No tiene permisos para administrar galerías de este usuario');
      return;
    }
    if (isSuperAdminUser(currentUsuarioGalerias)) {
      showError('SuperAdmin mantiene acceso global; esta operación no aplica');
      return;
    }
    try {
      await accesosService.reemplazarGaleriasUsuario(currentUsuarioGalerias.usuarioId, selectedEmpresaIds);
      showSuccess('Galerías actualizadas correctamente');
      await refreshUsuarioGalerias();
      await loadData();
    } catch (e) {
      showError(e?.message || 'No se pudo guardar la configuración de galerías');
    }
  };

  const openCreateUsuarioModal = async () => {
    if (!rolePermissions.manageRoles) {
      showError('No tiene permisos para crear usuarios');
      return;
    }

    try {
      clearAlerts();
      setLoadingCreateUsuarioModal(true);
      setShowCreateUsuarioModal(true);
      setCreateUsuarioForm(INITIAL_CREATE_USER_FORM);

      const catalogo = await accesosService.getGaleriasCatalogo();
      setCatalogoGaleriasCrear(catalogo);
    } catch (e) {
      setShowCreateUsuarioModal(false);
      showError(e?.message || 'No se pudo cargar el catalogo de galerias para crear usuario');
    } finally {
      setLoadingCreateUsuarioModal(false);
    }
  };

  const closeCreateUsuarioModal = () => {
    setShowCreateUsuarioModal(false);
    setLoadingCreateUsuarioModal(false);
    setCreateUsuarioForm(INITIAL_CREATE_USER_FORM);
    setCatalogoGaleriasCrear([]);
  };

  const handleCreateInputChange = (field, value) => {
    setCreateUsuarioForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCreateRoleChange = (value) => {
    setCreateUsuarioForm((prev) => ({
      ...prev,
      rolId: value,
      empresaIds: [],
    }));
  };

  const handleCreateEmpresaToggle = (empresaId, checked) => {
    setCreateUsuarioForm((prev) => {
      const empresaIds = new Set(prev.empresaIds);
      if (checked) {
        empresaIds.add(empresaId);
      } else {
        empresaIds.delete(empresaId);
      }

      return {
        ...prev,
        empresaIds: [...empresaIds],
      };
    });
  };

  const handleCrearUsuario = async () => {
    if (!rolePermissions.manageRoles) {
      showError('No tiene permisos para crear usuarios');
      return;
    }

    const nombre = createUsuarioForm.nombre.trim();
    const email = createUsuarioForm.email.trim();
    const password = createUsuarioForm.password;
    const confirmPassword = createUsuarioForm.confirmPassword;
    const rolId = Number(createUsuarioForm.rolId);

    if (!nombre) {
      showError('El nombre es obligatorio');
      return;
    }

    if (!email) {
      showError('El email es obligatorio');
      return;
    }

    if (!password || password.length < 8) {
      showError('La contrasena debe tener al menos 8 caracteres');
      return;
    }

    if (password !== confirmPassword) {
      showError('La confirmacion de contrasena no coincide');
      return;
    }

    if (!rolId) {
      showError('Debe seleccionar un rol');
      return;
    }

    if (!assignableRoles.some((role) => role.roleId === rolId)) {
      showError('No tiene permisos para crear usuarios con el rol seleccionado');
      return;
    }

    if (!isCreateRoleSuperAdmin && createUsuarioForm.empresaIds.length === 0) {
      showError('Debe seleccionar al menos una galeria para este usuario');
      return;
    }

    try {
      setCreatingUsuario(true);

      await accesosService.crearUsuario({
        nombre,
        apellido: createUsuarioForm.apellido.trim() || null,
        email,
        nombreUsuario: createUsuarioForm.nombreUsuario.trim() || null,
        telefono: createUsuarioForm.telefono.trim() || null,
        password,
        rolId,
        empresaIds: isCreateRoleSuperAdmin ? [] : createUsuarioForm.empresaIds,
      });

      showSuccess('Usuario creado correctamente');
      closeCreateUsuarioModal();
      await loadData();
    } catch (e) {
      showError(e?.message || 'No se pudo crear el usuario');
    } finally {
      setCreatingUsuario(false);
    }
  };

  const openModulosRolModal = async (rol) => {
    if (!canManageRoleModules) {
      showError('No tiene permisos para administrar visibilidad de módulos');
      return;
    }

    if (!rol?.roleId) {
      return;
    }

    try {
      clearAlerts();
      setLoadingModulosRolModal(true);
      setShowModulosRolModal(true);
      setCurrentRolModulos(rol);

      const [catalogo, asignados] = await Promise.all([
        accesosService.getModulosCatalogo(),
        accesosService.getModulosPorRol(rol.roleId),
      ]);

      const modulosOrdenados = [...catalogo]
        .filter((m) => m.habilitado)
        .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0) || (a.nombre || '').localeCompare(b.nombre || ''));

      setCatalogoModulos(modulosOrdenados);
      setSelectedModuloIds((asignados || []).map((id) => Number(id)).filter((id) => Number.isFinite(id)));
    } catch (e) {
      setShowModulosRolModal(false);
      setCurrentRolModulos(null);
      showError(e?.message || 'No se pudo cargar la configuración de módulos por rol');
    } finally {
      setLoadingModulosRolModal(false);
    }
  };

  const closeModulosRolModal = () => {
    if (savingModulosRol) {
      return;
    }

    setShowModulosRolModal(false);
    setCurrentRolModulos(null);
    setCatalogoModulos([]);
    setSelectedModuloIds([]);
  };

  const handleToggleModuloRol = (moduloId, checked) => {
    setSelectedModuloIds((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(moduloId);
      } else {
        next.delete(moduloId);
      }

      return [...next];
    });
  };

  const handleGuardarModulosRol = async () => {
    if (!currentRolModulos?.roleId) {
      return;
    }

    try {
      setSavingModulosRol(true);
      await accesosService.reemplazarModulosRol(currentRolModulos.roleId, selectedModuloIds);
      showSuccess(`Módulos visibles actualizados para el rol ${currentRolModulos.name}`);
      closeModulosRolModal();
      await loadData();
    } catch (e) {
      showError(e?.message || 'No se pudo guardar la visibilidad de módulos para el rol');
    } finally {
      setSavingModulosRol(false);
    }
  };

  const renderRoles = () => (
    <div className="tab-content-accesos">
      <div className="d-flex justify-content-end mb-3">
        <button className="btn btn-outline-secondary btn-sm" onClick={loadData}>
          <i className="bi bi-arrow-clockwise"></i> Refrescar
        </button>
      </div>

      <div className="table-responsive accesos-table-responsive">
        <table className="table table-striped table-hover accesos-table">
          <thead className="table-dark">
            <tr>
              <th>Rol</th>
              <th>Descripción</th>
              <th>Sistema</th>
              <th className="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {rolesPaginados.map((rol) => (
              <tr key={rol.roleId}>
                <td className="fw-semibold">{rol.name}</td>
                <td>{rol.description || '-'}</td>
                <td>
                  <span className={`badge ${rol.isSystemRole ? 'bg-success' : 'bg-secondary'}`}>
                    {rol.isSystemRole ? 'Sí' : 'No'}
                  </span>
                </td>
                <td className="text-center">
                  {rol.name === 'SuperAdmin' ? (
                    <span className="badge bg-dark">Acceso global</span>
                  ) : (
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => openModulosRolModal(rol)}
                    disabled={!canManageRoleModules}
                    title={!canManageRoleModules ? 'Solo SuperAdmin/AdminGaleria pueden administrar módulos por rol' : 'Configurar módulos visibles para este rol'}
                  >
                    Módulos
                  </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="d-flex justify-content-end align-items-center mt-3">
        <nav aria-label="Paginacion Roles">
          <ul className="pagination pagination-sm mb-0">
            <li className={`page-item${rolesPage === 1 ? ' disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setRolesPage((prev) => Math.max(1, prev - 1))}
                disabled={rolesPage === 1}
              >
                &laquo;
              </button>
            </li>
            {Array.from({ length: rolesTotalPages }, (_, i) => i + 1).map((num) => (
              <li key={num} className={`page-item${rolesPage === num ? ' active' : ''}`}>
                <button className="page-link" onClick={() => setRolesPage(num)}>{num}</button>
              </li>
            ))}
            <li className={`page-item${rolesPage === rolesTotalPages ? ' disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setRolesPage((prev) => Math.min(rolesTotalPages, prev + 1))}
                disabled={rolesPage === rolesTotalPages}
              >
                &raquo;
              </button>
            </li>
          </ul>
        </nav>
        <span className="ms-3 small text-muted">Página {rolesPage} de {rolesTotalPages}</span>
      </div>
    </div>
  );

  const renderUsuarios = () => (
    <div className="tab-content-accesos">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <small className="text-muted">
          {rolePermissions.manageRoles || rolePermissions.manageEstado
            ? 'Gestión activa por API: asignación de rol y cambio de estado.'
            : 'Modo solo lectura para su rol actual.'}
        </small>
        <div className="d-flex gap-2">
          {rolePermissions.manageRoles && (
            <button className="btn btn-primary btn-sm" onClick={openCreateUsuarioModal}>
              <i className="bi bi-person-plus"></i> Nuevo usuario
            </button>
          )}
          <button className="btn btn-outline-secondary btn-sm" onClick={loadData}>
            <i className="bi bi-arrow-clockwise"></i> Refrescar
          </button>
        </div>
      </div>

      <div className="row g-2 mb-3">
        <div className="col-md-4">
          <input
            className="form-control form-control-sm"
            placeholder="Buscar por email o nombre"
            value={filtroTexto}
            onChange={(e) => {
              setFiltroTexto(e.target.value);
              setUsuariosPage(1);
            }}
          />
        </div>
        <div className="col-md-3">
          <select
            className="form-select form-select-sm"
            value={filtroRol}
            onChange={(e) => {
              setFiltroRol(e.target.value);
              setUsuariosPage(1);
            }}
          >
            <option value="">Todos los roles</option>
            {nombresRoles.map((rol) => (
              <option key={rol} value={rol}>{rol}</option>
            ))}
          </select>
        </div>
        <div className="col-md-3">
          <select
            className="form-select form-select-sm"
            value={filtroEstado}
            onChange={(e) => {
              setFiltroEstado(e.target.value);
              setUsuariosPage(1);
            }}
          >
            <option value="">Todos los estados</option>
            <option value="Activo">Activo</option>
            <option value="Inactivo">Inactivo</option>
            <option value="Eliminado">Eliminado</option>
          </select>
        </div>
        <div className="col-md-2 text-md-end">
          <small className="text-muted">{usuariosFiltrados.length} resultado(s)</small>
        </div>
      </div>

      <div className="table-responsive accesos-table-responsive">
        <table className="table table-striped table-hover accesos-table">
          <thead className="table-dark">
            <tr>
              <th>Email</th>
              <th>Nombre</th>
              <th>Roles actuales</th>
              <th>Estado</th>
              <th>Asignar rol</th>
              <th className="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuariosPaginados.map((usuario) => (
              <tr key={usuario.usuarioId}>
                <td>{usuario.email}</td>
                <td>{`${usuario.nombre || ''} ${usuario.apellido || ''}`.trim() || '-'}</td>
                <td>
                  {usuario.roles?.length ? (
                    <div className="d-flex flex-wrap gap-2">
                      {usuario.roles.map((roleName) => (
                        <span key={`${usuario.usuarioId}-${roleName}`} className="badge bg-light text-dark border">
                          {roleName}
                          <button
                            className="btn btn-sm ms-2 p-0 border-0 bg-transparent"
                            onClick={() => handleRevocarRol(usuario, roleName)}
                            title={canRevocarRoleToUser(usuario, roleName) ? `Quitar rol ${roleName}` : 'Sin permisos para revocar este rol'}
                            disabled={!canRevocarRoleToUser(usuario, roleName)}
                          >
                            <i className="bi bi-x-circle"></i>
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    '-'
                  )}
                </td>
                <td>
                  <span className={`badge bg-${mapEstadoBadge(usuario.estado)}`}>{usuario.estado}</span>
                  {isSuperAdminUser(usuario) && <span className="badge bg-dark ms-2">SuperAdmin</span>}
                </td>
                <td style={{ minWidth: 220 }}>
                  <div className="asignar-rol-cell">
                    <select
                      className="form-select form-select-sm"
                      value={selectedRoleByUser[usuario.usuarioId] || ''}
                      disabled={!canAssignRoleToUser(usuario)}
                      onChange={(e) => {
                        const roleId = e.target.value;
                        setSelectedRoleByUser((prev) => ({ ...prev, [usuario.usuarioId]: roleId }));
                      }}
                    >
                      <option value="">Seleccionar rol</option>
                      {assignableRoles.map((rol) => (
                        <option key={rol.roleId} value={rol.roleId}>
                          {rol.name}
                        </option>
                      ))}
                    </select>
                    <div className="asignar-rol-actions">
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => handleAsignarRol(usuario.usuarioId)}
                        disabled={!canAssignRoleToUser(usuario)}
                        title={!canAssignRoleToUser(usuario) ? 'Sin permisos para asignar rol' : 'Agregar un nuevo rol sin quitar los actuales'}
                      >
                        Agregar
                      </button>
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleReemplazarRol(usuario.usuarioId)}
                        disabled={!canAssignRoleToUser(usuario)}
                        title={!canAssignRoleToUser(usuario) ? 'Sin permisos para reemplazar rol' : 'Dejar un unico rol para este usuario'}
                      >
                        Reemplazar
                      </button>
                    </div>
                  </div>
                </td>
                <td className="text-center accesos-actions-cell">
                  <div className="accesos-actions-grid">
                    <button
                      className="btn btn-sm btn-outline-info"
                      onClick={() => openGaleriasModal(usuario)}
                    >
                      Galerías
                    </button>
                    <button
                      className={`btn btn-sm ${usuario.estado === 'Activo' ? 'btn-outline-warning' : 'btn-outline-success'}`}
                      onClick={() => handleToggleEstado(usuario)}
                      disabled={!canToggleEstadoUsuario(usuario)}
                      title={!canToggleEstadoUsuario(usuario) ? 'Sin permisos o usuario protegido del sistema' : ''}
                    >
                      {usuario.estado === 'Activo' ? 'Desactivar' : 'Activar'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="d-flex justify-content-end align-items-center mt-3">
        <nav aria-label="Paginacion Usuarios">
          <ul className="pagination pagination-sm mb-0">
            <li className={`page-item${usuariosPage === 1 ? ' disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setUsuariosPage((prev) => Math.max(1, prev - 1))}
                disabled={usuariosPage === 1}
              >
                &laquo;
              </button>
            </li>
            {Array.from({ length: usuariosTotalPages }, (_, i) => i + 1).map((num) => (
              <li key={num} className={`page-item${usuariosPage === num ? ' active' : ''}`}>
                <button className="page-link" onClick={() => setUsuariosPage(num)}>{num}</button>
              </li>
            ))}
            <li className={`page-item${usuariosPage === usuariosTotalPages ? ' disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setUsuariosPage((prev) => Math.min(usuariosTotalPages, prev + 1))}
                disabled={usuariosPage === usuariosTotalPages}
              >
                &raquo;
              </button>
            </li>
          </ul>
        </nav>
        <span className="ms-3 small text-muted">Página {usuariosPage} de {usuariosTotalPages}</span>
      </div>
    </div>
  );

  const renderAuditoria = () => (
    <div className="tab-content-accesos">
      <div className="d-flex justify-content-end mb-3">
        <button className="btn btn-outline-secondary btn-sm" onClick={refreshAuditoria}>
          <i className="bi bi-arrow-clockwise"></i> Refrescar
        </button>
      </div>

      <div className="table-responsive accesos-table-responsive">
        <table className="table table-striped table-hover accesos-table">
          <thead className="table-dark">
            <tr>
              <th>Fecha UTC</th>
              <th>Actor</th>
              <th>Acción</th>
              <th>Entidad</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {auditoriaPaginada.map((row) => (
              <tr key={row.auditoriaSeguridadId}>
                <td>{formatDate(row.fechaUtc)}</td>
                <td>{row.actorUsuarioId ?? '-'}</td>
                <td>{row.accion}</td>
                <td>{`${row.entidad}${row.entidadId ? ` (${row.entidadId})` : ''}`}</td>
                <td>{row.detalle || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="d-flex justify-content-end align-items-center mt-3">
        <nav aria-label="Paginacion Auditoria">
          <ul className="pagination pagination-sm mb-0">
            <li className={`page-item${auditoriaPage === 1 ? ' disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setAuditoriaPage((prev) => Math.max(1, prev - 1))}
                disabled={auditoriaPage === 1}
              >
                &laquo;
              </button>
            </li>
            {Array.from({ length: auditoriaTotalPages }, (_, i) => i + 1).map((num) => (
              <li key={num} className={`page-item${auditoriaPage === num ? ' active' : ''}`}>
                <button className="page-link" onClick={() => setAuditoriaPage(num)}>{num}</button>
              </li>
            ))}
            <li className={`page-item${auditoriaPage === auditoriaTotalPages ? ' disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setAuditoriaPage((prev) => Math.min(auditoriaTotalPages, prev + 1))}
                disabled={auditoriaPage === auditoriaTotalPages}
              >
                &raquo;
              </button>
            </li>
          </ul>
        </nav>
        <span className="ms-3 small text-muted">Página {auditoriaPage} de {auditoriaTotalPages}</span>
      </div>
    </div>
  );

  return (
    <div className="accesos-container">
      <Breadcrumb items={breadcrumbItems} />

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card accesos-metric-card">
            <div className="card-body">
              <div className="text-muted small">Usuarios</div>
              <div className="h4 mb-0">{metrics.totalUsuarios}</div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card accesos-metric-card">
            <div className="card-body">
              <div className="text-muted small">Activos</div>
              <div className="h4 mb-0">{metrics.activos}</div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card accesos-metric-card">
            <div className="card-body">
              <div className="text-muted small">SuperAdmin</div>
              <div className="h4 mb-0">{metrics.superAdmins}</div>
            </div>
          </div>
        </div>
      </div>

      {successMessage && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {successMessage}
          <button type="button" className="btn-close" onClick={() => setSuccessMessage('')}></button>
        </div>
      )}

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" role="status"></div>
          <p className="mt-3">Cargando datos de accesos...</p>
        </div>
      ) : (
        <>
          <ul className="nav nav-tabs accesos-tabs mb-4">
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'roles' ? 'active' : ''}`}
                onClick={() => setActiveTab('roles')}
              >
                <i className="bi bi-shield-lock"></i> Roles
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'usuarios' ? 'active' : ''}`}
                onClick={() => setActiveTab('usuarios')}
              >
                <i className="bi bi-people"></i> Usuarios
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'auditoria' ? 'active' : ''}`}
                onClick={() => setActiveTab('auditoria')}
              >
                <i className="bi bi-journal-text"></i> Auditoría
              </button>
            </li>
          </ul>

          <div className="accesos-tab-content">
            {activeTab === 'roles' && renderRoles()}
            {activeTab === 'usuarios' && renderUsuarios()}
            {activeTab === 'auditoria' && renderAuditoria()}
          </div>
        </>
      )}

      {showCreateUsuarioModal && (
        <div className="modal-backdrop-accesos">
          <div className="modal-dialog-accesos">
            <div className="modal-content-accesos">
              <div className="modal-header-accesos">
                <h5 className="modal-title">Crear usuario</h5>
                <button className="btn-close" onClick={closeCreateUsuarioModal} disabled={creatingUsuario}></button>
              </div>

              <div className="modal-body-accesos">
                {loadingCreateUsuarioModal ? (
                  <div className="text-center py-4">
                    <div className="spinner-border" role="status"></div>
                  </div>
                ) : (
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Nombre</label>
                      <input
                        className="form-control"
                        value={createUsuarioForm.nombre}
                        onChange={(e) => handleCreateInputChange('nombre', e.target.value)}
                        maxLength={100}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Apellido</label>
                      <input
                        className="form-control"
                        value={createUsuarioForm.apellido}
                        onChange={(e) => handleCreateInputChange('apellido', e.target.value)}
                        maxLength={100}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Email</label>
                      <input
                        type="email"
                        className="form-control"
                        value={createUsuarioForm.email}
                        onChange={(e) => handleCreateInputChange('email', e.target.value)}
                        maxLength={250}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Nombre de usuario</label>
                      <input
                        className="form-control"
                        value={createUsuarioForm.nombreUsuario}
                        onChange={(e) => handleCreateInputChange('nombreUsuario', e.target.value)}
                        maxLength={100}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Telefono</label>
                      <input
                        className="form-control"
                        value={createUsuarioForm.telefono}
                        onChange={(e) => handleCreateInputChange('telefono', e.target.value)}
                        maxLength={20}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Rol inicial</label>
                      <select
                        className="form-select"
                        value={createUsuarioForm.rolId}
                        onChange={(e) => handleCreateRoleChange(e.target.value)}
                      >
                        <option value="">Seleccione rol</option>
                        {assignableRoles.map((role) => (
                          <option key={role.roleId} value={role.roleId}>
                            {role.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Contrasena</label>
                      <input
                        type="password"
                        className="form-control"
                        value={createUsuarioForm.password}
                        onChange={(e) => handleCreateInputChange('password', e.target.value)}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Confirmar contrasena</label>
                      <input
                        type="password"
                        className="form-control"
                        value={createUsuarioForm.confirmPassword}
                        onChange={(e) => handleCreateInputChange('confirmPassword', e.target.value)}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label mb-1">Galerias</label>
                      {isCreateRoleSuperAdmin ? (
                        <div className="alert alert-info mb-0">
                          SuperAdmin tiene acceso global; no requiere asignacion manual de galerias.
                        </div>
                      ) : (
                        <div className="roles-checkbox-container">
                          {catalogoGaleriasCrear.length === 0 ? (
                            <div className="text-muted small">No hay galerias disponibles para asignar.</div>
                          ) : (
                            catalogoGaleriasCrear.map((g) => {
                              const id = normalizeGaleriaId(g);
                              if (!id) {
                                return null;
                              }

                              return (
                                <div className="form-check" key={`create-galeria-${id}`}>
                                  <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id={`create-galeria-${id}`}
                                    checked={createUsuarioForm.empresaIds.includes(id)}
                                    onChange={(e) => handleCreateEmpresaToggle(id, e.target.checked)}
                                  />
                                  <label className="form-check-label" htmlFor={`create-galeria-${id}`}>
                                    {g.nombreComercial || g.razonSocial || `Galeria ${id}`}
                                  </label>
                                </div>
                              );
                            })
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer-accesos">
                <button className="btn btn-secondary" onClick={closeCreateUsuarioModal} disabled={creatingUsuario}>
                  Cancelar
                </button>
                <button
                  className="btn btn-success"
                  onClick={handleCrearUsuario}
                  disabled={loadingCreateUsuarioModal || creatingUsuario}
                >
                  {creatingUsuario ? 'Guardando...' : 'Crear usuario'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showModulosRolModal && (
        <div className="modal-backdrop-accesos">
          <div className="modal-dialog-accesos">
            <div className="modal-content-accesos">
              <div className="modal-header-accesos">
                <h5 className="modal-title">
                  Módulos visibles por rol: {currentRolModulos?.name || '-'}
                </h5>
                <button className="btn-close" onClick={closeModulosRolModal} disabled={savingModulosRol}></button>
              </div>

              <div className="modal-body-accesos">
                {loadingModulosRolModal ? (
                  <div className="text-center py-4">
                    <div className="spinner-border" role="status"></div>
                  </div>
                ) : (
                  <>
                    <div className="alert alert-info">
                      Seleccione los módulos que estarán visibles para este rol en Sidebar y Home.
                    </div>

                    <div className="roles-checkbox-container">
                      {catalogoModulos.length === 0 ? (
                        <div className="text-muted small">No hay módulos habilitados para configurar.</div>
                      ) : (
                        catalogoModulos.map((modulo) => (
                          <div className="form-check" key={`modulo-rol-${modulo.moduloId}`}>
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id={`modulo-rol-${modulo.moduloId}`}
                              checked={selectedModuloIds.includes(modulo.moduloId)}
                              onChange={(e) => handleToggleModuloRol(modulo.moduloId, e.target.checked)}
                            />
                            <label className="form-check-label" htmlFor={`modulo-rol-${modulo.moduloId}`}>
                              {modulo.nombre}
                              {modulo.url ? ` (${modulo.url})` : ''}
                            </label>
                          </div>
                        ))
                      )}
                    </div>
                  </>
                )}
              </div>

              <div className="modal-footer-accesos">
                <button className="btn btn-secondary" onClick={closeModulosRolModal} disabled={savingModulosRol}>
                  Cancelar
                </button>
                <button
                  className="btn btn-success"
                  onClick={handleGuardarModulosRol}
                  disabled={loadingModulosRolModal || savingModulosRol}
                >
                  {savingModulosRol ? 'Guardando...' : 'Guardar módulos visibles'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showGaleriasModal && currentUsuarioGalerias && (
        <div className="modal-backdrop-accesos">
          <div className="modal-dialog-accesos">
            <div className="modal-content-accesos">
              <div className="modal-header-accesos">
                <h5 className="modal-title">
                  Galerías de {currentUsuarioGalerias.email}
                </h5>
                <button className="btn-close" onClick={closeGaleriasModal}></button>
              </div>

              <div className="modal-body-accesos">
                {loadingGaleriasModal ? (
                  <div className="text-center py-4">
                    <div className="spinner-border" role="status"></div>
                  </div>
                ) : (
                  <>
                    {isSuperAdminUser(currentUsuarioGalerias) && (
                      <div className="alert alert-info">
                        Este usuario es SuperAdmin y ya tiene acceso global a todas las galerías activas.
                      </div>
                    )}

                    {!canManageGaleriasUsuario(currentUsuarioGalerias) && (
                      <div className="alert alert-warning">
                        Modo solo lectura: su rol actual no puede administrar galerías en este módulo.
                      </div>
                    )}

                    <div className="mb-3">
                      <label className="form-label">Asignación rápida</label>
                      <div className="d-flex gap-2">
                        <select
                          className="form-select"
                          value={empresaToAssign}
                          onChange={(e) => setEmpresaToAssign(e.target.value)}
                        >
                          <option value="">Seleccione galería</option>
                          {catalogoGalerias.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.nombreComercial || `Galería ${g.id}`}
                            </option>
                          ))}
                        </select>
                        <button
                          className="btn btn-primary"
                          onClick={handleAsignarGaleria}
                          disabled={!canManageGaleriasUsuario(currentUsuarioGalerias)}
                        >
                          Asignar
                        </button>
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Asignadas actualmente</label>
                      {usuarioGalerias.length === 0 ? (
                        <div className="text-muted small">Sin galerías asignadas</div>
                      ) : (
                        <div className="d-flex flex-wrap gap-2">
                          {usuarioGalerias.map((g) => (
                            <span key={g.empresaId} className="badge bg-light text-dark border">
                              {g.nombreComercial || g.razonSocial || `Galería ${g.empresaId}`}
                              <button
                                className="btn btn-sm ms-2 p-0 border-0 bg-transparent"
                                onClick={() => handleRevocarGaleria(g.empresaId)}
                                title="Revocar"
                                disabled={!canManageGaleriasUsuario(currentUsuarioGalerias)}
                              >
                                <i className="bi bi-x-circle"></i>
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="form-label">Reemplazo completo</label>
                      <div className="roles-checkbox-container">
                        {catalogoGalerias.map((g) => {
                          const id = g.id;
                          return (
                            <div className="form-check" key={id}>
                              <input
                                className="form-check-input"
                                type="checkbox"
                                id={`galeria-${id}`}
                                checked={selectedEmpresaIds.includes(id)}
                                disabled={!canManageGaleriasUsuario(currentUsuarioGalerias)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedEmpresaIds((prev) => [...prev, id]);
                                  } else {
                                    setSelectedEmpresaIds((prev) => prev.filter((x) => x !== id));
                                  }
                                }}
                              />
                              <label className="form-check-label" htmlFor={`galeria-${id}`}>
                                {g.nombreComercial || `Galería ${id}`}
                              </label>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="modal-footer-accesos">
                <button className="btn btn-secondary" onClick={closeGaleriasModal}>
                  Cerrar
                </button>
                <button
                  className="btn btn-success"
                  onClick={handleGuardarGalerias}
                  disabled={loadingGaleriasModal || !canManageGaleriasUsuario(currentUsuarioGalerias)}
                >
                  Guardar reemplazo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Accesos;

