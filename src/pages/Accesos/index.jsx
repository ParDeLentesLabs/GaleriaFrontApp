import React, { useState } from 'react';
import Breadcrumb from '../../components/Breadcrumb';
import { useAccesos } from './hooks/useAccesos';
import ModalAyuda from '../../components/ModalAyuda';
import { AYUDA } from '../../data/ayudaContent';
import { INITIAL_CREATE_USER_FORM } from './utils';
import AccesosMetrics from './components/AccesosMetrics';
import RolesTab from './components/RolesTab';
import UsuariosTab from './components/UsuariosTab';
import AuditoriaTab from './components/AuditoriaTab';
import ModalCreateUsuario from './components/Modals/ModalCreateUsuario';
import ModalModulosRol from './components/Modals/ModalModulosRol';
import ModalGalerias from './components/Modals/ModalGalerias';
import '../../styles/pages/Accesos.css';
import { SectionSpinner } from '../../components/Spinner';

const ROLE_INFO = {
  SuperAdmin:    { icon: 'bi-shield-fill-check', color: 'text-danger',  label: 'Super Administrador', desc: 'Control total del sistema. Puede gestionar todos los roles, usuarios y galerías.' },
  AdminGaleria:  { icon: 'bi-shield-fill',       color: 'text-primary', label: 'Administrador de Galería', desc: 'Puede crear usuarios, asignar roles y configurar módulos por rol.' },
  Moderador:     { icon: 'bi-shield-half',        color: 'text-warning', label: 'Moderador', desc: 'Puede asignar roles de Moderador/Analista/Lector. No puede gestionar galerías.' },
  Analista:      { icon: 'bi-shield',             color: 'text-secondary', label: 'Analista', desc: 'Solo lectura. No puede modificar usuarios ni roles.' },
  Lector:        { icon: 'bi-shield',             color: 'text-secondary', label: 'Lector', desc: 'Solo lectura. No puede modificar usuarios ni roles.' },
};

const Accesos = () => {
  const hooks = useAccesos();
  const [showAyuda, setShowAyuda] = useState(false);
  const roleInfo = ROLE_INFO[hooks.currentRole] || null;

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Accesos y Seguridad', path: '/accesos' }
  ];

  return (
    <div className="accesos-container">
      <Breadcrumb items={breadcrumbItems} />

      <div className="d-flex justify-content-end mb-2">
        <button className="btn btn-outline-info btn-sm" onClick={() => setShowAyuda(true)} title="Manual del módulo">
          <i className="bi bi-question-circle me-1" />Ayuda
        </button>
      </div>

      {roleInfo && (
        <div className="d-flex align-items-center gap-2 mb-3 p-3 rounded border bg-light" style={{ fontSize: '0.88rem' }}>
          <i className={`bi ${roleInfo.icon} fs-5 ${roleInfo.color}`} />
          <span>
            Tu nivel de acceso: <strong className={roleInfo.color}>{roleInfo.label}</strong>
            {' — '}{roleInfo.desc}
          </span>
        </div>
      )}

      <AccesosMetrics metrics={hooks.metrics} activeTab={hooks.activeTab} roles={hooks.roles} matriz={hooks.matriz} />

      {hooks.loading ? (
        <SectionSpinner message="Cargando datos de accesos..." />
      ) : (
        <>
          <ul className="nav nav-tabs accesos-tabs mb-4" role="tablist">
            <li className="nav-item" role="presentation">
              <button
                className={`nav-link ${hooks.activeTab === 'roles' ? 'active' : ''}`}
                role="tab"
                aria-selected={hooks.activeTab === 'roles'}
                aria-controls="tab-panel-roles"
                id="tab-roles"
                onClick={() => hooks.setActiveTab('roles')}
              >
                <i className="bi bi-shield-lock"></i> Roles
              </button>
            </li>
            <li className="nav-item" role="presentation">
              <button
                className={`nav-link ${hooks.activeTab === 'usuarios' ? 'active' : ''}`}
                role="tab"
                aria-selected={hooks.activeTab === 'usuarios'}
                aria-controls="tab-panel-usuarios"
                id="tab-usuarios"
                onClick={() => hooks.setActiveTab('usuarios')}
              >
                <i className="bi bi-people"></i> Usuarios
              </button>
            </li>
            <li className="nav-item" role="presentation">
              <button
                className={`nav-link ${hooks.activeTab === 'auditoria' ? 'active' : ''}`}
                role="tab"
                aria-selected={hooks.activeTab === 'auditoria'}
                aria-controls="tab-panel-auditoria"
                id="tab-auditoria"
                onClick={() => hooks.setActiveTab('auditoria')}
              >
                <i className="bi bi-journal-text"></i> Auditoría
              </button>
            </li>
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
                openModulosRolModal={async (rol) => {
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
                }}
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
                handleRevocarRol={async (usuario, roleName) => {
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
                }}
                selectedRoleByUser={hooks.selectedRoleByUser}
                canAssignRoleToUser={hooks.canAssignRoleToUser}
                setSelectedRoleByUser={hooks.setSelectedRoleByUser}
                assignableRoles={hooks.assignableRoles}
                handleReemplazarRol={async (usuarioId) => {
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
                }}
                openGaleriasModal={async (usuario) => {
                  hooks.setCurrentUsuarioGalerias(usuario);
                  hooks.setShowGaleriasModal(true);
                  hooks.setLoadingGaleriasModal(true);
                  try {
                    // Usa el catálogo ya precargado en loadData; carga galerías actuales del usuario
                    const asignadas = await hooks.accesosService?.getGaleriasUsuario(usuario.usuarioId);
                    hooks.setCatalogoGalerias(hooks.catalogoGaleriasCrear);
                    hooks.setUsuarioGalerias(asignadas || []);
                    hooks.setSelectedEmpresaIds((asignadas || []).map((g) => g.empresaId));
                  } finally {
                    hooks.setLoadingGaleriasModal(false);
                  }
                }}
                handleToggleEstado={async (usuario) => {
                  if (!hooks.canToggleEstadoUsuario(usuario)) return;
                  const nextEstado = usuario.estado === 'Activo' ? 'Inactivo' : 'Activo';
                  try {
                    await hooks.accesosService?.actualizarEstadoUsuario(usuario.usuarioId, nextEstado);
                    hooks.showSuccess(`Estado actualizado a ${nextEstado}`);
                    await hooks.loadData();
                  } catch (e) {
                    hooks.showError(e?.response?.data?.message ?? e?.message ?? 'No se pudo actualizar el estado');
                  }
                }}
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
        handleCrearUsuario={async () => {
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
        }}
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
        handleGuardarModulosRol={async () => {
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
        }}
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
        handleGuardarGalerias={async () => {
          try {
            await hooks.accesosService?.reemplazarGaleriasUsuario(hooks.currentUsuarioGalerias.usuarioId, hooks.selectedEmpresaIds);
            hooks.showSuccess('Galerías actualizadas correctamente');
            hooks.setShowGaleriasModal(false);
          } catch(e) {
            hooks.showError(e?.response?.data?.message ?? e?.message ?? 'No se pudo guardar las galerías');
          }
        }}
      />
      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['accesos']} />
    </div>
  );
};

export default Accesos;
