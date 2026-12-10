import React, { useState } from 'react';
import Breadcrumb from '../../components/Breadcrumb';
import { useAccesos } from './hooks/useAccesos';
import ModalAyuda from '../../components/ModalAyuda';
import { AYUDA } from '../../data/ayudaContent';
import { INITIAL_CREATE_USER_FORM, roleStyle, formatDate } from './utils';
import AccesosMetrics from './components/AccesosMetrics';
import RolesTab from './components/RolesTab';
import UsuariosTab from './components/UsuariosTab';
import AuditoriaTab from './components/AuditoriaTab';
import SesionesTab from './components/SesionesTab';
import GaleriasTab from './components/GaleriasTab';
import ModalConfirmar from '../../components/ModalConfirmar';
import ModalCreateUsuario from './components/Modals/ModalCreateUsuario';
import ModalModulosRol from './components/Modals/ModalModulosRol';
import ModalGalerias from './components/Modals/ModalGalerias';
import '../../styles/pages/Accesos.css';
import { SectionSpinner } from '../../components/Spinner';

// Un administrador de galería gestiona usuarios; roles, sesiones, galerías y auditoría son del SuperAdmin.
const TABS = [
  { id: 'usuarios',  label: 'Usuarios',  icon: 'bi-people' },
  { id: 'roles',     label: 'Roles',     icon: 'bi-shield-lock', soloSuperAdmin: true },
  { id: 'sesiones',  label: 'Sesiones',  icon: 'bi-person-badge', soloSuperAdmin: true },
  { id: 'galerias',  label: 'Galerías',  icon: 'bi-buildings', soloSuperAdmin: true },
  { id: 'auditoria', label: 'Auditoría', icon: 'bi-journal-text', soloSuperAdmin: true },
];

// El identificador de la sesión de este navegador (claim «sid» del token), para no ofrecer cerrarse a uno mismo.
const sesionDeEsteNavegador = () => {
  try {
    const carga = (localStorage.getItem('authToken') || '').split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(carga)).sid || null;
  } catch {
    return null;
  }
};

const Accesos = () => {
  const hooks = useAccesos();
  const [showAyuda, setShowAyuda] = useState(false);
  // { tipo: 'desbloquear' | 'cerrar-sesiones' | 'cerrar-sesion', usuario?, sesion? }
  const [confirmando, setConfirmando] = useState(null);
  const [trabajando, setTrabajando] = useState(false);
  const rolActual = roleStyle(hooks.currentRole);
  const tabsVisibles = TABS.filter((tab) => !tab.soloSuperAdmin || hooks.esSuperAdmin);
  const miSesion = sesionDeEsteNavegador();

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Accesos y Seguridad', path: '/accesos' },
  ];

  const counts = {
    usuarios: hooks.usuarios.length,
    roles: hooks.roles.length,
    sesiones: hooks.sesiones.length,
    galerias: hooks.catalogoGaleriasCrear.length,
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

  // ── Cuentas bloqueadas y sesiones ──────────────────────────────────────────
  const confirmarAccion = async () => {
    if (!confirmando) return;
    setTrabajando(true);
    try {
      let respuesta;
      if (confirmando.tipo === 'desbloquear') {
        respuesta = await hooks.accesosService.desbloquearUsuario(confirmando.usuario.usuarioId);
      } else if (confirmando.tipo === 'cerrar-sesiones') {
        respuesta = await hooks.accesosService.cerrarSesionesUsuario(confirmando.usuario.usuarioId);
      } else {
        respuesta = await hooks.accesosService.cerrarSesion(confirmando.sesion.sesionId);
      }
      hooks.showSuccess(respuesta?.message || 'Listo');
      setConfirmando(null);
      window.dispatchEvent(new Event('galeia:avisos-actualizados'));
      await hooks.loadData();
    } catch (e) {
      hooks.showError(e?.message ?? 'No se pudo completar la acción');
    } finally {
      setTrabajando(false);
    }
  };

  const descartarAviso = async (aviso) => {
    try {
      await hooks.accesosService.atenderAviso(aviso.avisoSeguridadId);
      window.dispatchEvent(new Event('galeia:avisos-actualizados'));
      await hooks.loadData();
    } catch (e) {
      hooks.showError(e?.message ?? 'No se pudo marcar el aviso');
    }
  };

  const textoConfirmacion = () => {
    if (!confirmando) return { titulo: '', mensaje: '', etiqueta: 'Confirmar' };
    const nombre = confirmando.usuario?.email || confirmando.sesion?.email || '';
    if (confirmando.tipo === 'desbloquear') {
      return {
        titulo: 'Desbloquear la cuenta',
        etiqueta: 'Desbloquear',
        mensaje: `${nombre} podrá ingresar de nuevo con su clave. Antes de desbloquearla, confirme con la persona que fue ella quien se equivocó; si no, cambie también su clave desde «Editar datos».`,
      };
    }
    if (confirmando.tipo === 'cerrar-sesiones') {
      return {
        titulo: 'Cerrar sesiones',
        etiqueta: 'Cerrar sesiones',
        mensaje: `Se cierran las sesiones abiertas de ${nombre}. Lo que tenga sin guardar se pierde y tendrá que volver a ingresar.`,
      };
    }
    return {
      titulo: 'Cerrar la sesión',
      etiqueta: 'Cerrar sesión',
      mensaje: `Se cierra la sesión de ${nombre}. Tendrá que volver a ingresar.`,
    };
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
          <p>{hooks.esSuperAdmin
            ? 'Usuarios del sistema, qué ve cada rol, sesiones abiertas y registro de cambios.'
            : 'Los usuarios de sus galerías: alta, rol, galerías, estado y clave.'}</p>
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
          {hooks.esSuperAdmin && hooks.avisos.length > 0 && (
            <div className="alert alert-danger d-flex flex-column gap-2 mb-3" role="alert" id="avisos-seguridad">
              <div className="fw-semibold">
                <i className="bi bi-shield-exclamation me-2" />
                {hooks.avisos.length === 1 ? 'Una cuenta quedó bloqueada' : `${hooks.avisos.length} cuentas quedaron bloqueadas`} por intentos fallidos
              </div>
              {hooks.avisos.map((aviso) => {
                const usuario = hooks.usuarios.find((u) => u.usuarioId === aviso.usuarioId);
                return (
                  <div key={aviso.avisoSeguridadId} className="d-flex flex-wrap align-items-center justify-content-between gap-2 bg-white bg-opacity-50 rounded px-3 py-2">
                    <div className="small">
                      <strong>{aviso.titulo}</strong>
                      <span className="text-muted"> · {formatDate(aviso.fechaUtc)}</span>
                      <div>{aviso.detalle}</div>
                    </div>
                    <div className="d-flex gap-2">
                      {usuario && (
                        <button className="btn btn-danger btn-sm" onClick={() => setConfirmando({ tipo: 'desbloquear', usuario })}>
                          <i className="bi bi-unlock me-1" />Desbloquear
                        </button>
                      )}
                      <button className="btn btn-outline-secondary btn-sm" onClick={() => descartarAviso(aviso)}
                              title="Quita el aviso sin desbloquear la cuenta">
                        Ya lo revisé
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <AccesosMetrics metrics={hooks.metrics} activeTab={hooks.activeTab} roles={hooks.roles} matriz={hooks.matriz} esSuperAdmin={hooks.esSuperAdmin} />

          <ul className="nav accesos-tabs" role="tablist">
            {tabsVisibles.map((tab) => (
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
                  esSuperAdmin={hooks.esSuperAdmin}
                  esUnoMismo={hooks.esUnoMismo}
                  laAdministraSuperAdmin={hooks.laAdministraSuperAdmin}
                  handleDesbloquear={(usuario) => setConfirmando({ tipo: 'desbloquear', usuario })}
                  handleCerrarSesiones={(usuario) => setConfirmando({ tipo: 'cerrar-sesiones', usuario })}
                />
              </div>
            )}
            {hooks.activeTab === 'sesiones' && hooks.esSuperAdmin && (
              <div role="tabpanel" id="tab-panel-sesiones" aria-labelledby="tab-sesiones">
                <SesionesTab
                  sesiones={hooks.sesiones}
                  loadData={hooks.loadData}
                  miSesion={miSesion}
                  onCerrar={(sesion) => setConfirmando({ tipo: 'cerrar-sesion', sesion })}
                />
              </div>
            )}
            {hooks.activeTab === 'galerias' && hooks.esSuperAdmin && (
              <div role="tabpanel" id="tab-panel-galerias" aria-labelledby="tab-galerias">
                <GaleriasTab
                  showSuccess={hooks.showSuccess}
                  showError={hooks.showError}
                  onCambio={hooks.refreshAuditoria}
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
        usuarioGalerias={hooks.usuarioGalerias}
        selectedEmpresaIds={hooks.selectedEmpresaIds}
        setSelectedEmpresaIds={hooks.setSelectedEmpresaIds}
        handleGuardarGalerias={handleGuardarGalerias}
      />

      <ModalConfirmar
        show={Boolean(confirmando)}
        titulo={textoConfirmacion().titulo}
        mensaje={textoConfirmacion().mensaje}
        confirmLabel={trabajando ? 'Un momento…' : textoConfirmacion().etiqueta}
        disabled={trabajando}
        danger={confirmando?.tipo !== 'desbloquear'}
        onConfirm={confirmarAccion}
        onCancel={() => { if (!trabajando) setConfirmando(null); }}
      />

      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['accesos']} />
    </div>
  );
};

export default Accesos;
