import React, { useState } from 'react';
import Breadcrumb from '../../components/Breadcrumb';
import { useAccesos } from './hooks/useAccesos';
import ModalAyuda from '../../components/ModalAyuda';
import { AYUDA } from '../../data/ayudaContent';
import { INITIAL_CREATE_USER_FORM, roleStyle } from './utils';
import AccesosMetrics from './components/AccesosMetrics';
import RolesTab from './components/RolesTab';
import UsuariosTab from './components/UsuariosTab';
import AuditoriaTab from './components/AuditoriaTab';
import ModalCreateUsuario from './components/Modals/ModalCreateUsuario';
import ModalModulosRol from './components/Modals/ModalModulosRol';
import ModalGalerias from './components/Modals/ModalGalerias';
import '../../styles/pages/Accesos.css';
import { SectionSpinner } from '../../components/Spinner';

const TABS = [
  { id: 'usuarios',  label: 'Usuarios',  icon: 'bi-people' },
  { id: 'roles',     label: 'Roles',     icon: 'bi-shield-lock' },
  { id: 'auditoria', label: 'Auditoría', icon: 'bi-journal-text' },
];

const Accesos = () => {
  const hooks = useAccesos();
  const [showAyuda, setShowAyuda] = useState(false);
  const rolActual = roleStyle(hooks.currentRole);

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Accesos y Seguridad', path: '/accesos' },
  ];

  const counts = {
    usuarios: hooks.usuarios.length,
    roles: hooks.roles.length,
    auditoria: hooks.auditoria.length,
  };

  const refrescarTodo = async () => { await Promise.all([hooks.loadData(), hooks.loadMatriz()]); };

  // ── Handlers (lógica original sin cambios) ─────────────────────────────────
  const openModulosRolModal = async (rol) => {
    hooks.setCurrentRolModulos(rol);
    hooks.setShowModulosRolModal(true);
    hooks.setLoadingModulosRolModal(true);
    try {
      const [catalogo, asignados] = await Promise.all([
        hooks.accesosService?.getModulosCatalogo(),
        hooks.accesosService?.getModulosPorRol(rol.roleId),
      ]);
      const modulosOrdenados = [...(catalogo || [])]
        .filter((m) => m.habilitado)
        .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0) || (a.nombre || '').localeCompare(b.nombre || ''));
      hooks.setCatalogoModulos(modulosOrdenados);
      hooks.setSelectedModuloIds((asignados || []).map((id) => Number(id)).filter((id) => Number.isFinite(id)));
    } finally {
      hooks.setLoadingModulosRolModal(false);
    }
  };

  const handleRevocarRol = async (usuario, roleName) => {
    if (!usuario || !hooks.canRevocarRoleToUser(usuario, roleName)) return;
    const roleToRemove = hooks.roles.find((r) => r.name === roleName);
    if (!roleToRemove) return;
    try {
      await hooks.accesosService?.revocarRolUsuario(usuario.usuarioId, roleToRemove.roleId);
      hooks.showSuccess(`Rol ${roleName} revocado correctamente`);
      await hooks.loadData();
    } catch (e) {
      hooks.showError(e?.response?.data?.message ?? e?.message ?? 'No se pudo revocar el rol');
    }
  };

  const handleReemplazarRol = async (usuarioId) => {
    const usuario = hooks.usuarios.find((u) => u.usuarioId === usuarioId);
    const roleId = Number(hooks.selectedRoleByUser[usuarioId]);
    if (!usuario || !hooks.canAssignRoleToUser(usuario) || !roleId) return;
    const selectedRole = hooks.roles.find((r) => r.roleId === roleId);
    const currentRoles = usuario.roles || [];
    const rolesToRemove = currentRoles.filter((roleName) => roleName !== selectedRole.name);
    try {
      if (!currentRoles.includes(selectedRole.name)) await hooks.accesosService?.asignarRolUsuario(usuarioId, roleId);
      for (const roleName of rolesToRemove) {
        const roleToRemove = hooks.roles.find((r) => r.name === roleName);
        if (roleToRemove) await hooks.accesosService?.revocarRolUsuario(usuarioId, roleToRemove.roleId);
      }
      hooks.showSuccess(`Rol reemplazado. Ahora el usuario queda con: ${selectedRole.name}`);
      await hooks.loadData();
    } catch (e) {
      hooks.showError(e?.response?.data?.message ?? e?.message ?? 'No se pudo reemplazar el rol');
    }
  };

  const openGaleriasModal = async (usuario) => {
    hooks.setCurrentUsuarioGalerias(usuario);
    hooks.setShowGaleriasModal(true);
    hooks.setLoadingGaleriasModal(true);
    try {
      const asignadas = await hooks.accesosService?.getGaleriasUsuario(usuario.usuarioId);
      hooks.setCatalogoGalerias(hooks.catalogoGaleriasCrear);
      hooks.setUsuarioGalerias(asignadas || []);
      hooks.setSelectedEmpresaIds((asignadas || []).map((g) => g.empresaId));
    } finally {
      hooks.setLoadingGaleriasModal(false);
    }
  };

  const handleToggleEstado = async (usuario) => {
    if (!hooks.canToggleEstadoUsuario(usuario)) return;
    const nextEstado = usuario.estado === 'Activo' ? 'Inactivo' : 'Activo';
    try {
      await hooks.accesosService?.actualizarEstadoUsuario(usuario.usuarioId, nextEstado);
      hooks.showSuccess(`Estado actualizado a ${nextEstado}`);
      await hooks.loadData();
    } catch (e) {
      hooks.showError(e?.response?.data?.message ?? e?.message ?? 'No se pudo actualizar el estado');
    }
  };

  const handleCrearUsuario = async () => {
    if (!hooks.rolePermissions.manageRoles) return;
    if (hooks.createUsuarioForm.password !== hooks.createUsuarioForm.confirmPassword) {
      hooks.showError('Las contraseñas no coinciden');
      return;
    }
    try {
      hooks.setCreatingUsuario(true);
      await hooks.accesosService?.crearUsuario({
        nombre: hooks.createUsuarioForm.nombre,
        apellido: hooks.createUsuarioForm.apellido,
        email: hooks.createUsuarioForm.email,
        nombreUsuario: hooks.createUsuarioForm.nombreUsuario,
        telefono: hooks.createUsuarioForm.telefono,
        password: hooks.createUsuarioForm.password,
        rolId: hooks.createUsuarioForm.rolId,
        empresaIds: hooks.isCreateRoleSuperAdmin ? [] : hooks.createUsuarioForm.empresaIds,
      });
      hooks.showSuccess('Usuario creado correctamente');
      hooks.setShowCreateUsuarioModal(false);
      hooks.setCreateUsuarioForm(INITIAL_CREATE_USER_FORM);
      await hooks.loadData();
    } catch (e) {
      hooks.showError(e?.response?.data?.message ?? e?.message ?? 'No se pudo crear el usuario');
    } finally {
      hooks.setCreatingUsuario(false);
    }
  };

  const handleGuardarModulosRol = async () => {
    if (!hooks.currentRolModulos?.roleId) return;
    try {
      hooks.setSavingModulosRol(true);
      await hooks.accesosService?.reemplazarModulosRol(hooks.currentRolModulos.roleId, hooks.selectedModuloIds);
      hooks.showSuccess(`Módulos actualizados para ${hooks.currentRolModulos.name}`);
      hooks.setShowModulosRolModal(false);
      await hooks.loadMatriz();
    } catch (e) {
      hooks.showError(e?.response?.data?.message ?? e?.message ?? 'No se pudo guardar la visibilidad de módulos');
    } finally {
      hooks.setSavingModulosRol(false);
    }
  };

  const handleGuardarGalerias = async () => {
    try {
      await hooks.accesosService?.reemplazarGaleriasUsuario(hooks.currentUsuarioGalerias.usuarioId, hooks.selectedEmpresaIds);
      hooks.showSuccess('Galerías actualizadas correctamente');
      hooks.setShowGaleriasModal(false);
    } catch (e) {
      hooks.showError(e?.response?.data?.message ?? e?.message ?? 'No se pudo guardar las galerías');
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="accesos-container">
      <Breadcrumb items={breadcrumbItems} />

      <header className="accesos-header">
        <div>
          <h1><i className="bi bi-shield-lock-fill" />Accesos y seguridad</h1>
          <p>Usuarios del sistema, qué ve cada rol y registro de cambios.</p>
          <div className="accesos-rol-chip" title={rolActual.desc}>
            <i className={`bi ${rolActual.icon}`} style={{ color: rolActual.color }} />
            <span>Tu nivel: <strong>{rolActual.label}</strong></span>
            {rolActual.desc && <span className="d-none d-md-inline">· {rolActual.desc}</span>}
          </div>
        </div>
        <div className="accesos-header-actions">
          {hooks.rolePermissions.manageRoles && (
            <button className="btn btn-primary" onClick={() => hooks.setShowCreateUsuarioModal(true)}>
              <i className="bi bi-person-plus me-2" />Nuevo usuario
            </button>
          )}
          <button className="btn btn-outline-secondary btn-icon" onClick={refrescarTodo} title="Actualizar todo"
                  disabled={hooks.loading || hooks.refrescando}>
            <i className={`bi bi-arrow-clockwise${hooks.loading || hooks.refrescando ? ' spin' : ''}`} />
          </button>
          <button className="btn btn-outline-secondary btn-icon" onClick={() => setShowAyuda(true)} title="Manual del módulo">
            <i className="bi bi-question-lg" />
          </button>
        </div>
      </header>

      {hooks.loading ? (
        <SectionSpinner message="Cargando datos de accesos..." />
      ) : (
        <>
          <AccesosMetrics metrics={hooks.metrics} activeTab={hooks.activeTab} roles={hooks.roles} matriz={hooks.matriz} />

          <ul className="nav accesos-tabs" role="tablist">
            {TABS.map((tab) => (
              <li className="nav-item" role="presentation" key={tab.id}>
                <button
                  className={`nav-link ${hooks.activeTab === tab.id ? 'active' : ''}`}
                  role="tab"
                  aria-selected={hooks.activeTab === tab.id}
                  aria-controls={`tab-panel-${tab.id}`}
                  id={`tab-${tab.id}`}
                  onClick={() => hooks.setActiveTab(tab.id)}
                >
                  <i className={`bi ${tab.icon}`} />
                  {tab.label}
                  <span className="accesos-tab-count">{counts[tab.id]}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="accesos-tab-content">
            {hooks.activeTab === 'roles' && (
              <div role="tabpanel" id="tab-panel-roles" aria-labelledby="tab-roles">
                <RolesTab
                  loadData={hooks.loadData}
                  loadMatriz={hooks.loadMatriz}
                  roles={hooks.roles}
                  matriz={hooks.matriz}
                  loadingMatriz={hooks.loadingMatriz}
                  catalogoModulos={hooks.catalogoModulos}
                  canManageRoleModules={hooks.canManageRoleModules}
                  openModulosRolModal={openModulosRolModal}
                />
              </div>
            )}
            {hooks.activeTab === 'usuarios' && (
              <div role="tabpanel" id="tab-panel-usuarios" aria-labelledby="tab-usuarios">
                <UsuariosTab
                  rolePermissions={hooks.rolePermissions}
                  openCreateUsuarioModal={() => hooks.setShowCreateUsuarioModal(true)}
                  loadData={hooks.loadData}
                  filtroTexto={hooks.filtroTexto}
                  setFiltroTexto={hooks.setFiltroTexto}
                  setUsuariosPage={hooks.setUsuariosPage}
                  filtroRol={hooks.filtroRol}
                  setFiltroRol={hooks.setFiltroRol}
                  nombresRoles={hooks.nombresRoles}
                  filtroEstado={hooks.filtroEstado}
                  setFiltroEstado={hooks.setFiltroEstado}
                  usuariosFiltrados={hooks.usuariosFiltrados}
                  usuariosPaginados={hooks.usuariosPaginados}
                  canRevocarRoleToUser={hooks.canRevocarRoleToUser}
                  handleRevocarRol={handleRevocarRol}
                  selectedRoleByUser={hooks.selectedRoleByUser}
                  canAssignRoleToUser={hooks.canAssignRoleToUser}
                  setSelectedRoleByUser={hooks.setSelectedRoleByUser}
                  assignableRoles={hooks.assignableRoles}
                  handleReemplazarRol={handleReemplazarRol}
                  openGaleriasModal={openGaleriasModal}
                  handleToggleEstado={handleToggleEstado}
                  canToggleEstadoUsuario={hooks.canToggleEstadoUsuario}
                  usuariosPage={hooks.usuariosPage}
                  usuariosTotalPages={hooks.usuariosTotalPages}
                />
              </div>
            )}
            {hooks.activeTab === 'auditoria' && (
              <div role="tabpanel" id="tab-panel-auditoria" aria-labelledby="tab-auditoria">
                <AuditoriaTab
                  refreshAuditoria={hooks.refreshAuditoria}
                  auditoria={hooks.auditoria}
                  usuarios={hooks.usuarios}
                />
              </div>
            )}
          </div>
        </>
      )}

      <ModalCreateUsuario
        showCreateUsuarioModal={hooks.showCreateUsuarioModal}
        closeCreateUsuarioModal={() => hooks.setShowCreateUsuarioModal(false)}
        creatingUsuario={hooks.creatingUsuario}
        loadingCreateUsuarioModal={hooks.loadingCreateUsuarioModal}
        createUsuarioForm={hooks.createUsuarioForm}
        handleCreateInputChange={(field, value) => hooks.setCreateUsuarioForm((prev) => ({ ...prev, [field]: value }))}
        handleCreateRoleChange={(value) => hooks.setCreateUsuarioForm((prev) => ({ ...prev, rolId: value, empresaIds: [] }))}
        assignableRoles={hooks.assignableRoles}
        isCreateRoleSuperAdmin={hooks.isCreateRoleSuperAdmin}
        catalogoGaleriasCrear={hooks.catalogoGaleriasCrear}
        handleCreateEmpresaToggle={(empresaId, checked) => {
          hooks.setCreateUsuarioForm((prev) => {
            const empresaIds = new Set(prev.empresaIds);
            if (checked) empresaIds.add(empresaId); else empresaIds.delete(empresaId);
            return { ...prev, empresaIds: [...empresaIds] };
          });
        }}
        handleCrearUsuario={handleCrearUsuario}
      />

      <ModalModulosRol
        showModulosRolModal={hooks.showModulosRolModal}
        currentRolModulos={hooks.currentRolModulos}
        closeModulosRolModal={() => hooks.setShowModulosRolModal(false)}
        savingModulosRol={hooks.savingModulosRol}
        loadingModulosRolModal={hooks.loadingModulosRolModal}
        catalogoModulos={hooks.catalogoModulos}
        selectedModuloIds={hooks.selectedModuloIds}
        handleToggleModuloRol={(moduloId, checked) => {
          hooks.setSelectedModuloIds((prev) => {
            const next = new Set(prev);
            if (checked) next.add(moduloId); else next.delete(moduloId);
            return [...next];
          });
        }}
        handleGuardarModulosRol={handleGuardarModulosRol}
      />

      <ModalGalerias
        showGaleriasModal={hooks.showGaleriasModal}
        currentUsuarioGalerias={hooks.currentUsuarioGalerias}
        closeGaleriasModal={() => hooks.setShowGaleriasModal(false)}
        loadingGaleriasModal={hooks.loadingGaleriasModal}
        canManageGaleriasUsuario={hooks.canManageGaleriasUsuario}
        catalogoGalerias={hooks.catalogoGalerias}
        selectedEmpresaIds={hooks.selectedEmpresaIds}
        setSelectedEmpresaIds={hooks.setSelectedEmpresaIds}
        handleGuardarGalerias={handleGuardarGalerias}
      />

      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['accesos']} />
    </div>
  );
};

export default Accesos;
