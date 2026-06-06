import React from 'react';
import Breadcrumb from '../../components/Breadcrumb';
import { useAccesos } from './hooks/useAccesos';
import AccesosMetrics from './components/AccesosMetrics';
import RolesTab from './components/RolesTab';
import UsuariosTab from './components/UsuariosTab';
import AuditoriaTab from './components/AuditoriaTab';
import ModalCreateUsuario from './components/Modals/ModalCreateUsuario';
import ModalModulosRol from './components/Modals/ModalModulosRol';
import ModalGalerias from './components/Modals/ModalGalerias';
import '../../styles/pages/Accesos.css';

const Accesos = () => {
  const hooks = useAccesos();

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Accesos y Seguridad', path: '/accesos' }
  ];

  return (
    <div className="accesos-container">
      <Breadcrumb items={breadcrumbItems} />

      <AccesosMetrics metrics={hooks.metrics} />

      {hooks.successMessage && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {hooks.successMessage}
          <button type="button" className="btn-close" onClick={() => hooks.setSuccessMessage('')}></button>
        </div>
      )}

      {hooks.error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {hooks.error}
          <button type="button" className="btn-close" onClick={() => hooks.setError('')}></button>
        </div>
      )}

      {hooks.loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" role="status"></div>
          <p className="mt-3">Cargando datos de accesos...</p>
        </div>
      ) : (
        <>
          <ul className="nav nav-tabs accesos-tabs mb-4">
            <li className="nav-item">
              <button className={`nav-link ${hooks.activeTab === 'roles' ? 'active' : ''}`} onClick={() => hooks.setActiveTab('roles')}>
                <i className="bi bi-shield-lock"></i> Roles
              </button>
            </li>
            <li className="nav-item">
              <button className={`nav-link ${hooks.activeTab === 'usuarios' ? 'active' : ''}`} onClick={() => hooks.setActiveTab('usuarios')}>
                <i className="bi bi-people"></i> Usuarios
              </button>
            </li>
            <li className="nav-item">
              <button className={`nav-link ${hooks.activeTab === 'auditoria' ? 'active' : ''}`} onClick={() => hooks.setActiveTab('auditoria')}>
                <i className="bi bi-journal-text"></i> Auditoría
              </button>
            </li>
          </ul>

          <div className="accesos-tab-content">
            {hooks.activeTab === 'roles' && (
              <RolesTab 
                loadData={hooks.loadData}
                rolesPaginados={hooks.rolesPaginados}
                canManageRoleModules={hooks.canManageRoleModules}
                rolesPage={hooks.rolesPage}
                rolesTotalPages={hooks.rolesTotalPages}
                setRolesPage={hooks.setRolesPage}
                openModulosRolModal={(rol) => {
                  hooks.setCurrentRolModulos(rol);
                  hooks.setShowModulosRolModal(true);
                  hooks.accesosService?.getModulosCatalogo().then((catalogo) => {
                    hooks.accesosService?.getModulosPorRol(rol.roleId).then((asignados) => {
                      const modulosOrdenados = [...catalogo].filter((m) => m.habilitado).sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0) || (a.nombre || '').localeCompare(b.nombre || ''));
                      hooks.setCatalogoModulos(modulosOrdenados);
                      hooks.setSelectedModuloIds((asignados || []).map((id) => Number(id)).filter((id) => Number.isFinite(id)));
                    });
                  });
                }} 
              />
            )}
            {hooks.activeTab === 'usuarios' && (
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
                    hooks.showError(e?.message || 'No se pudo revocar el rol');
                  }
                }}
                selectedRoleByUser={hooks.selectedRoleByUser}
                canAssignRoleToUser={hooks.canAssignRoleToUser}
                setSelectedRoleByUser={hooks.setSelectedRoleByUser}
                assignableRoles={hooks.assignableRoles}
                handleAsignarRol={async (usuarioId) => {
                  const usuario = hooks.usuarios.find((u) => u.usuarioId === usuarioId);
                  const roleId = Number(hooks.selectedRoleByUser[usuarioId]);
                  if (!usuario || !hooks.canAssignRoleToUser(usuario) || !roleId) return;
                  try {
                    await hooks.accesosService?.asignarRolUsuario(usuarioId, roleId);
                    hooks.showSuccess('Rol agregado correctamente');
                    await hooks.loadData();
                  } catch (e) {
                    hooks.showError(e?.message || 'No se pudo asignar el rol');
                  }
                }}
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
                    hooks.showError(e?.message || 'No se pudo reemplazar el rol');
                  }
                }}
                openGaleriasModal={(usuario) => {
                  hooks.setCurrentUsuarioGalerias(usuario);
                  hooks.setShowGaleriasModal(true);
                  hooks.setLoadingGaleriasModal(true);
                  hooks.accesosService?.getGaleriasCatalogo().then((catalogo) => {
                    hooks.accesosService?.getGaleriasUsuario(usuario.usuarioId).then((asignadas) => {
                      hooks.setCatalogoGalerias(catalogo);
                      hooks.setUsuarioGalerias(asignadas);
                      hooks.setSelectedEmpresaIds(asignadas.map((g) => g.empresaId));
                      hooks.setLoadingGaleriasModal(false);
                    });
                  });
                }}
                handleToggleEstado={async (usuario) => {
                  if (!hooks.canToggleEstadoUsuario(usuario)) return;
                  const nextEstado = usuario.estado === 'Activo' ? 'Inactivo' : 'Activo';
                  try {
                    await hooks.accesosService?.actualizarEstadoUsuario(usuario.usuarioId, nextEstado);
                    hooks.showSuccess(`Estado actualizado a ${nextEstado}`);
                    await hooks.loadData();
                  } catch (e) {
                    hooks.showError(e?.message || 'No se pudo actualizar el estado');
                  }
                }}
                canToggleEstadoUsuario={hooks.canToggleEstadoUsuario}
                usuariosPage={hooks.usuariosPage}
                usuariosTotalPages={hooks.usuariosTotalPages}
              />
            )}
            {hooks.activeTab === 'auditoria' && (
              <AuditoriaTab 
                refreshAuditoria={hooks.refreshAuditoria}
                auditoriaPaginada={hooks.auditoriaPaginada}
                auditoriaPage={hooks.auditoriaPage}
                setAuditoriaPage={hooks.setAuditoriaPage}
                auditoriaTotalPages={hooks.auditoriaTotalPages}
              />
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
            await hooks.loadData();
          } catch (e) {
            hooks.showError(e?.message || 'No se pudo crear el usuario');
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
            hooks.showSuccess(`Módulos visibles actualizados para el rol ${hooks.currentRolModulos.name}`);
            hooks.setShowModulosRolModal(false);
            await hooks.loadData();
          } catch (e) {
            hooks.showError(e?.message || 'No se pudo guardar la visibilidad de módulos');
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
        empresaToAssign={hooks.empresaToAssign}
        setEmpresaToAssign={hooks.setEmpresaToAssign}
        catalogoGalerias={hooks.catalogoGalerias}
        handleAsignarGaleria={async () => {
          const empresaId = Number(hooks.empresaToAssign);
          if (!empresaId) return;
          try {
            await hooks.accesosService?.asignarGaleriaUsuario(hooks.currentUsuarioGalerias.usuarioId, empresaId);
            hooks.showSuccess('Galería asignada correctamente');
            const asignadas = await hooks.accesosService?.getGaleriasUsuario(hooks.currentUsuarioGalerias.usuarioId);
            hooks.setUsuarioGalerias(asignadas);
            hooks.setSelectedEmpresaIds(asignadas.map((g) => g.empresaId));
            hooks.setEmpresaToAssign('');
          } catch(e) {}
        }}
        usuarioGalerias={hooks.usuarioGalerias}
        handleRevocarGaleria={async (empresaId) => {
          try {
            await hooks.accesosService?.revocarGaleriaUsuario(hooks.currentUsuarioGalerias.usuarioId, empresaId);
            hooks.showSuccess('Galería revocada correctamente');
            const asignadas = await hooks.accesosService?.getGaleriasUsuario(hooks.currentUsuarioGalerias.usuarioId);
            hooks.setUsuarioGalerias(asignadas);
            hooks.setSelectedEmpresaIds(asignadas.map((g) => g.empresaId));
          } catch(e) {}
        }}
        selectedEmpresaIds={hooks.selectedEmpresaIds}
        setSelectedEmpresaIds={hooks.setSelectedEmpresaIds}
        handleGuardarGalerias={async () => {
          try {
            await hooks.accesosService?.reemplazarGaleriasUsuario(hooks.currentUsuarioGalerias.usuarioId, hooks.selectedEmpresaIds);
            hooks.showSuccess('Galerías actualizadas correctamente');
            hooks.setShowGaleriasModal(false);
          } catch(e) {}
        }}
      />
    </div>
  );
};

export default Accesos;
