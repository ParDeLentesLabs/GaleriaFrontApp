import React, { useEffect, useRef, useState } from 'react';
import { isSuperAdminUser, roleStyle, initialsOf } from '../utils';
import ModalEditarUsuario from './Modals/ModalEditarUsuario';
import ModalHistorialUsuario from './Modals/ModalHistorialUsuario';

// ── Modal: cambiar rol (lógica intacta, solo presentación) ───────────────────
// S-30: el rol es de la persona en cada galería; se cambia en la galería en la que se está trabajando.
const galeriaDeTrabajo = () => {
  try {
    const g = JSON.parse(localStorage.getItem('selectedGaleria') || 'null');
    return g?.nombre || g?.nombreComercial || g?.razonSocial || null;
  } catch {
    return null;
  }
};

function ModalCambiarRol({ usuario, assignableRoles, selectedRoleId, onChangeRole, onConfirm, onClose, saving }) {
  if (!usuario) return null;
  const galeria = galeriaDeTrabajo();
  const rolElegido = assignableRoles.find((r) => String(r.roleId) === String(selectedRoleId));
  const esSuperAdminElegido = rolElegido?.name === 'SuperAdmin';
  const nombreCompleto = `${usuario.nombre || ''} ${usuario.apellido || ''}`.trim() || usuario.email;
  const currentRole = usuario.roles?.[0] || 'Sin rol';
  const rs = roleStyle(currentRole);

  return (
    <div
      className="modal show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(15,23,42,0.45)' }}
      onClick={(e) => { if (e.target === e.currentTarget && !saving) onClose(); }}
    >
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 440 }}>
        <div className="modal-content" style={{ borderRadius: 16, border: 'none' }}>
          <div className="modal-header py-3 px-4" style={{ background: '#1f3b57', color: '#fff' }}>
            <h6 className="modal-title mb-0 fw-semibold">
              <i className="bi bi-shield-lock me-2" />Cambiar rol
            </h6>
            <button className="btn-close btn-close-white" onClick={onClose} disabled={saving} />
          </div>
          <div className="modal-body p-4">
            <div className="accesos-user mb-3">
              <div className="accesos-avatar" style={{ background: rs.bg, color: rs.color }}>{initialsOf(usuario.nombre, usuario.apellido, usuario.email)}</div>
              <div className="min-w-0">
                <div className="accesos-user-name">{nombreCompleto}</div>
                <div className="accesos-user-email">{usuario.email}</div>
              </div>
            </div>
            <div className="mb-3 small text-muted">
              Rol actual: <span className="accesos-role-chip" style={{ background: rs.bg, color: rs.color }}><i className={`bi ${rs.icon}`} />{currentRole}</span>
            </div>
            <label htmlFor="usuarios-tab-nuevo-rol" className="form-label">Nuevo rol</label>
            <select id="usuarios-tab-nuevo-rol"
              className="form-select"
              value={selectedRoleId}
              onChange={(e) => onChangeRole(e.target.value)}
              disabled={saving}
            >
              <option value="">— Seleccionar rol —</option>
              {assignableRoles.map((rol) => (
                <option key={rol.roleId} value={rol.roleId}>{rol.name}</option>
              ))}
            </select>
            {selectedRoleId && usuario.roles?.length > 0 && (
              <p className="small text-muted mt-2 mb-0">
                <i className="bi bi-info-circle me-1" />
                Reemplazará el rol actual por el seleccionado.
              </p>
            )}
            <p className="small text-muted mt-2 mb-0">
              <i className="bi bi-buildings me-1" />
              {esSuperAdminElegido
                ? 'El rol SuperAdmin vale en todas las galerías.'
                : `El rol es por galería: se cambia en ${galeria ? `«${galeria}»` : 'la galería en la que usted está trabajando'}. En sus otras galerías la persona conserva el rol que tiene.`}
            </p>
          </div>
          <div className="modal-footer py-3 px-4" style={{ background: '#f8fafc' }}>
            <button className="btn btn-outline-secondary" onClick={onClose} disabled={saving}>Cancelar</button>
            <button className="btn btn-primary" onClick={onConfirm} disabled={!selectedRoleId || saving}>
              {saving
                ? <><span className="spinner-border spinner-border-sm me-1" />Guardando...</>
                : <><i className="bi bi-check2 me-1" />Confirmar</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Menú de acciones por fila (reemplaza tres botones sueltos) ───────────────
function RowActions({ items }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const visibles = items.filter((it) => !it.hidden);
  if (visibles.length === 0) return <span className="text-muted small">—</span>;

  return (
    <div className="accesos-row-actions" ref={ref}>
      <button
        type="button"
        className="accesos-row-actions-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        Acciones <i className={`bi ${open ? 'bi-chevron-up' : 'bi-chevron-down'}`} style={{ fontSize: '0.7rem' }} />
      </button>
      {open && (
        <div className="accesos-row-actions-menu" role="menu">
          {visibles.map((it, i) => (
            <React.Fragment key={it.label}>
              {it.separator && i > 0 && <hr />}
              <button
                type="button"
                role="menuitem"
                className={it.className || ''}
                disabled={it.disabled}
                title={it.title || ''}
                onClick={() => { setOpen(false); it.onClick(); }}
              >
                <i className={`bi ${it.icon}`} />{it.label}
              </button>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
}

const estadoClase = (estado) =>
  estado === 'Activo' ? 'accesos-estado-activo' : estado === 'Inactivo' ? 'accesos-estado-inactivo' : 'accesos-estado-eliminado';

const horaCorta = (valor) => new Date(valor).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
const bloqueadaPorTiempo = (usuario) => Boolean(usuario.bloqueadaHasta) && new Date(usuario.bloqueadaHasta) > new Date();

export default function UsuariosTab({
  rolePermissions, openCreateUsuarioModal, loadData,
  filtroTexto, setFiltroTexto, setUsuariosPage,
  filtroRol, setFiltroRol, nombresRoles,
  filtroEstado, setFiltroEstado, usuariosFiltrados,
  usuariosPaginados, canRevocarRoleToUser, handleRevocarRol,
  selectedRoleByUser, canAssignRoleToUser, setSelectedRoleByUser,
  assignableRoles, handleReemplazarRol,
  openGaleriasModal, handleToggleEstado, canToggleEstadoUsuario,
  usuariosPage, usuariosTotalPages,
  esSuperAdmin, esUnoMismo, laAdministraSuperAdmin, handleDesbloquear, handleCerrarSesiones,
}) {
  const [cambiarRolUsuario, setCambiarRolUsuario] = useState(null);
  const [savingRol, setSavingRol] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [usuarioHistorial, setUsuarioHistorial] = useState(null); // S-33

  const hasActiveFilters = Boolean(filtroTexto || filtroRol || filtroEstado);
  const soloLectura = !rolePermissions.manageRoles && !rolePermissions.manageEstado;

  const clearFilters = () => {
    setFiltroTexto('');
    setFiltroRol('');
    setFiltroEstado('');
    setUsuariosPage(1);
  };

  const openCambiarRol = (usuario) => {
    const currentRoleId = assignableRoles.find((r) => usuario.roles?.includes(r.name))?.roleId ?? '';
    setSelectedRoleByUser((prev) => ({ ...prev, [usuario.usuarioId]: String(currentRoleId) }));
    setCambiarRolUsuario(usuario);
  };

  const closeCambiarRol = () => { if (!savingRol) setCambiarRolUsuario(null); };

  const confirmCambiarRol = async () => {
    if (!cambiarRolUsuario) return;
    setSavingRol(true);
    try {
      await handleReemplazarRol(cambiarRolUsuario.usuarioId);
      setCambiarRolUsuario(null);
    } finally {
      setSavingRol(false);
    }
  };

  const PAGE = 10;
  const desde = usuariosFiltrados.length === 0 ? 0 : (usuariosPage - 1) * PAGE + 1;
  const hasta = Math.min(usuariosPage * PAGE, usuariosFiltrados.length);

  return (
    <div className="tab-content-accesos">
      <div className="accesos-section-title">
        <div>
          <h2>Usuarios</h2>
          <p>{soloLectura ? 'Tu rol solo permite consultar.' : 'Rol, galerías y estado de cada usuario desde el menú Acciones.'}</p>
        </div>
        <button className="btn btn-outline-secondary btn-sm" onClick={loadData} title="Actualizar lista">
          <i className="bi bi-arrow-clockwise me-1" />Actualizar
        </button>
      </div>

      <div className="accesos-toolbar">
        <div className="accesos-search">
          <i className="bi bi-search" />
          <input
            className="form-control"
            placeholder="Buscar por nombre o email"
            value={filtroTexto}
            onChange={(e) => { setFiltroTexto(e.target.value); setUsuariosPage(1); }}
          />
        </div>
        <select className="form-select" value={filtroRol} onChange={(e) => { setFiltroRol(e.target.value); setUsuariosPage(1); }}>
          <option value="">Todos los roles</option>
          {nombresRoles.map((rol) => <option key={rol} value={rol}>{rol}</option>)}
        </select>
        <select className="form-select" value={filtroEstado} onChange={(e) => { setFiltroEstado(e.target.value); setUsuariosPage(1); }}>
          <option value="">Todos los estados</option>
          <option value="Activo">Activo</option>
          <option value="Inactivo">Inactivo</option>
          <option value="Eliminado">Eliminado</option>
          {esSuperAdmin && <option value="Bloqueada">Bloqueada por intentos</option>}
        </select>
        <div className="accesos-toolbar-meta">
          <span><strong>{usuariosFiltrados.length}</strong> usuario{usuariosFiltrados.length !== 1 ? 's' : ''}</span>
          {hasActiveFilters && (
            <button className="btn btn-link btn-sm p-0" onClick={clearFilters}>
              <i className="bi bi-x-circle me-1" />Limpiar filtros
            </button>
          )}
        </div>
      </div>

      <div className="table-responsive">
        <table className="table accesos-table mb-0">
          <thead>
            <tr>
              <th style={{ width: '38%' }}>Usuario</th>
              <th>Rol</th>
              <th>Estado</th>
              <th className="d-none d-lg-table-cell">Último ingreso</th>
              <th className="col-acciones text-end" style={{ width: 140 }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuariosPaginados.map((usuario) => {
              const nombre = `${usuario.nombre || ''} ${usuario.apellido || ''}`.trim() || usuario.email;
              const rolPrincipal = usuario.roles?.[0];
              const rs = roleStyle(rolPrincipal);
              const esSA = isSuperAdminUser(usuario);
              const puedeEstado = canToggleEstadoUsuario(usuario);
              const activo = usuario.estado === 'Activo';
              const rolesExtra = (usuario.roles || []).slice(1);
              const bloqueada = Boolean(usuario.bloqueada);
              const bloqueoTemporal = !bloqueada && bloqueadaPorTiempo(usuario);
              const soyYo = esUnoMismo?.(usuario);
              const deSuperAdmin = Boolean(laAdministraSuperAdmin?.(usuario));

              return (
                <tr key={usuario.usuarioId}>
                  <td>
                    <div className="accesos-user">
                      <div className="accesos-avatar" style={{ background: rs.bg, color: rs.color }}>
                        {initialsOf(usuario.nombre, usuario.apellido, usuario.email)}
                      </div>
                      <div className="min-w-0">
                        <div className="accesos-user-name">
                          {nombre}
                          {usuario.isProtectedSystemUser && (
                            <i className="bi bi-lock-fill ms-2 text-muted" style={{ fontSize: '0.75rem' }} title="Usuario protegido del sistema" />
                          )}
                          {soyYo && <span className="badge text-bg-light border ms-2" style={{ fontSize: '0.65rem' }}>Usted</span>}
                          {deSuperAdmin && (
                            <span
                              className="badge text-bg-light border ms-2"
                              style={{ fontSize: '0.65rem' }}
                              title="También trabaja en otra galería: su rol en esta galería lo puede cambiar usted; su clave, estado y galerías los cambia un SuperAdmin."
                            >
                              <i className="bi bi-buildings me-1" />También en otra galería
                            </span>
                          )}
                        </div>
                        <div className="accesos-user-email" title={usuario.email}>{usuario.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    {rolPrincipal ? (
                      <div className="d-flex flex-wrap align-items-center gap-1">
                        <span className="accesos-role-chip" style={{ background: rs.bg, color: rs.color }}>
                          <i className={`bi ${rs.icon}`} />{rolPrincipal}
                        </span>
                        {rolesExtra.map((roleName) => {
                          const s = roleStyle(roleName);
                          return (
                            <span key={roleName} className="accesos-role-chip" style={{ background: s.bg, color: s.color }} title="Rol adicional">
                              {roleName}
                              {canRevocarRoleToUser(usuario, roleName) && (
                                <button
                                  className="btn btn-sm p-0 border-0 bg-transparent ms-1"
                                  style={{ color: 'inherit', lineHeight: 1 }}
                                  onClick={() => handleRevocarRol(usuario, roleName)}
                                  title={`Quitar ${roleName}`}
                                >
                                  <i className="bi bi-x" />
                                </button>
                              )}
                            </span>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="text-muted small">Sin rol</span>
                    )}
                  </td>
                  <td>
                    <span className={`accesos-estado ${estadoClase(usuario.estado)}`}>{usuario.estado}</span>
                    {bloqueada && (
                      <div className="mt-1">
                        <span className="badge text-bg-danger" title="Cinco claves incorrectas, dos veces seguidas. Solo un SuperAdmin la desbloquea.">
                          <i className="bi bi-lock-fill me-1" />Bloqueada
                        </span>
                      </div>
                    )}
                    {bloqueoTemporal && (
                      <div className="mt-1">
                        <span className="badge text-bg-warning" title="Cinco claves incorrectas seguidas: se desbloquea sola a la hora indicada.">
                          <i className="bi bi-clock me-1" />Bloqueada hasta las {horaCorta(usuario.bloqueadaHasta)}
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="d-none d-lg-table-cell small text-muted">
                    {usuario.ultimoIngresoUtc ? new Date(usuario.ultimoIngresoUtc).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' }) : 'Nunca'}
                  </td>
                  <td className="text-end">
                    <RowActions
                      items={[
                        {
                          label: 'Cambiar rol',
                          icon: 'bi-shield-lock',
                          hidden: !canAssignRoleToUser(usuario),
                          onClick: () => openCambiarRol(usuario),
                        },
                        {
                          label: 'Editar datos',
                          icon: 'bi-pencil-square',
                          hidden: deSuperAdmin,
                          onClick: () => setUsuarioEditando(usuario),
                        },
                        {
                          label: esSA ? 'Ver galerías' : 'Galerías asignadas',
                          icon: 'bi-building',
                          onClick: () => openGaleriasModal(usuario),
                        },
                        {
                          label: 'Historial de accesos',
                          icon: 'bi-clock-history',
                          title: 'Quién cambió su clave, rol, estado o galerías, y cuándo',
                          onClick: () => setUsuarioHistorial(usuario),
                        },
                        {
                          label: 'Desbloquear cuenta',
                          icon: 'bi-unlock',
                          hidden: !esSuperAdmin || !(bloqueada || bloqueoTemporal),
                          onClick: () => handleDesbloquear(usuario),
                        },
                        {
                          label: 'Cerrar sesiones',
                          icon: 'bi-box-arrow-right',
                          hidden: (soyYo && !esSuperAdmin) || deSuperAdmin,
                          title: 'La persona tiene que volver a ingresar',
                          onClick: () => handleCerrarSesiones(usuario),
                        },
                        {
                          label: activo ? 'Desactivar usuario' : 'Activar usuario',
                          icon: activo ? 'bi-person-dash' : 'bi-person-check',
                          className: activo ? 'accesos-menu-danger' : 'accesos-menu-success',
                          separator: true,
                          disabled: !puedeEstado,
                          hidden: deSuperAdmin,
                          title: !puedeEstado ? 'Sin permisos o usuario protegido' : '',
                          onClick: () => handleToggleEstado(usuario),
                        },
                      ]}
                    />
                  </td>
                </tr>
              );
            })}
            {usuariosPaginados.length === 0 && (
              <tr>
                <td colSpan={5}>
                  <div className="accesos-empty">
                    <i className="bi bi-people" />
                    {hasActiveFilters ? 'Ningún usuario coincide con los filtros.' : 'Todavía no hay usuarios registrados.'}
                    {!hasActiveFilters && rolePermissions.manageRoles && (
                      <div className="mt-3">
                        <button className="btn btn-primary btn-sm" onClick={openCreateUsuarioModal}>
                          <i className="bi bi-person-plus me-1" />Crear el primer usuario
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="accesos-pagination">
        <span>{usuariosFiltrados.length > 0 ? `Mostrando ${desde}–${hasta} de ${usuariosFiltrados.length}` : ''}</span>
        {usuariosTotalPages > 1 && (
          <nav aria-label="Paginación usuarios">
            <ul className="pagination pagination-sm mb-0">
              <li className={`page-item${usuariosPage === 1 ? ' disabled' : ''}`}>
                <button className="page-link" onClick={() => setUsuariosPage((p) => Math.max(1, p - 1))} disabled={usuariosPage === 1}>‹</button>
              </li>
              {Array.from({ length: Math.min(5, usuariosTotalPages) }, (_, i) => {
                const start = Math.max(1, Math.min(usuariosPage - 2, usuariosTotalPages - 4));
                const num = start + i;
                return num <= usuariosTotalPages ? (
                  <li key={num} className={`page-item${usuariosPage === num ? ' active' : ''}`}>
                    <button className="page-link" onClick={() => setUsuariosPage(num)}>{num}</button>
                  </li>
                ) : null;
              })}
              <li className={`page-item${usuariosPage === usuariosTotalPages ? ' disabled' : ''}`}>
                <button className="page-link" onClick={() => setUsuariosPage((p) => Math.min(usuariosTotalPages, p + 1))} disabled={usuariosPage === usuariosTotalPages}>›</button>
              </li>
            </ul>
          </nav>
        )}
      </div>

      <ModalHistorialUsuario
        key={`historial-${usuarioHistorial?.usuarioId ?? 'cerrado'}`}
        usuario={usuarioHistorial}
        onClose={() => setUsuarioHistorial(null)}
      />

      {/* La key reinicia el modal al cambiar de usuario; recargar la lista no lo toca. */}
      <ModalEditarUsuario
        key={usuarioEditando?.usuarioId ?? 'cerrado'}
        usuario={usuarioEditando}
        onClose={() => setUsuarioEditando(null)}
        onGuardado={loadData}
      />

      <ModalCambiarRol
        usuario={cambiarRolUsuario}
        assignableRoles={assignableRoles}
        selectedRoleId={cambiarRolUsuario ? (selectedRoleByUser[cambiarRolUsuario.usuarioId] ?? '') : ''}
        onChangeRole={(roleId) => {
          if (cambiarRolUsuario) {
            setSelectedRoleByUser((prev) => ({ ...prev, [cambiarRolUsuario.usuarioId]: roleId }));
          }
        }}
        onConfirm={confirmCambiarRol}
        onClose={closeCambiarRol}
        saving={savingRol}
      />
    </div>
  );
}
