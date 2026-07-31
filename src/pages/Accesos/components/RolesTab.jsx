import React, { useMemo } from 'react';
import { SectionSpinner } from '../../../components/Spinner';

const ROLE_COLORS = {
  SuperAdmin:   { bg: '#dc3545', text: 'white' },
  AdminGaleria: { bg: '#0d6efd', text: 'white' },
  Moderador:    { bg: '#fd7e14', text: 'white' },
  Analista:     { bg: '#6c757d', text: 'white' },
  Lector:       { bg: '#adb5bd', text: 'white' },
};

const ROLE_ICONS = {
  SuperAdmin:   'bi-shield-fill-check',
  AdminGaleria: 'bi-shield-fill',
  Moderador:    'bi-shield-half',
  Analista:     'bi-shield',
  Lector:       'bi-eye',
};

const MAX_PREVIEW = 3;

function CellBadge({ count, total, isSuperAdmin }) {
  if (isSuperAdmin) {
    return (
      <span className="badge rounded-pill" style={{ background: '#198754', color: 'white', fontSize: '0.7rem' }}>
        <i className="bi bi-check-all me-1" />Todos
      </span>
    );
  }
  if (total === 0) return <span className="text-muted" style={{ fontSize: '0.75rem' }}>—</span>;
  if (count === 0) return <span className="badge bg-light text-secondary border" style={{ fontSize: '0.7rem' }}>Ninguno</span>;
  if (count === total) {
    return (
      <span className="badge rounded-pill bg-success" style={{ fontSize: '0.7rem' }}>
        <i className="bi bi-check-all me-1" />Todos
      </span>
    );
  }
  return (
    <span className="badge rounded-pill bg-warning text-dark" style={{ fontSize: '0.7rem' }}>
      {count}/{total}
    </span>
  );
}

export default function RolesTab({
  loadData, loadMatriz, roles, matriz, loadingMatriz,
  catalogoModulos, canManageRoleModules, openModulosRolModal,
}) {
  const tree = useMemo(() => {
    const roots = catalogoModulos.filter((m) => !m.parentModuloId);
    const byParent = {};
    catalogoModulos.forEach((m) => {
      if (m.parentModuloId) {
        if (!byParent[m.parentModuloId]) byParent[m.parentModuloId] = [];
        byParent[m.parentModuloId].push(m);
      }
    });
    return roots.map((r) => ({ ...r, hijos: byParent[r.moduloId] || [] }));
  }, [catalogoModulos]);

  const matrizByRolId = useMemo(() => {
    const map = {};
    matriz.forEach((entry) => { map[entry.rolId] = entry; });
    return map;
  }, [matriz]);

  const rolesVacios = useMemo(() => {
    const set = new Set();
    roles.forEach((rol) => {
      const entry = matrizByRolId[rol.roleId];
      if (entry && !entry.isSuperAdmin && entry.moduloIds.length === 0) set.add(rol.roleId);
    });
    return set;
  }, [roles, matrizByRolId]);

  const handleRefresh = async () => { await Promise.all([loadData(), loadMatriz()]); };

  if (loadingMatriz && catalogoModulos.length === 0) {
    return <SectionSpinner message="Cargando matriz de accesos..." />;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h6 className="mb-0 fw-semibold">
            <i className="bi bi-grid-3x3-gap me-2 text-primary" />
            Matriz de Módulos por Rol
          </h6>
          <small className="text-muted">
            {canManageRoleModules
              ? 'Haz clic en "Editar" bajo cualquier rol para cambiar los módulos visibles.'
              : 'Vista de solo lectura — qué módulos puede ver cada rol.'}
          </small>
        </div>
        <div className="d-flex gap-2 align-items-center">
          {!canManageRoleModules && (
            <span className="badge bg-light text-secondary border small">
              <i className="bi bi-lock me-1" />Solo lectura
            </span>
          )}
          <button className="btn btn-outline-secondary btn-sm" onClick={handleRefresh}>
            <i className="bi bi-arrow-clockwise" /> Refrescar
          </button>
        </div>
      </div>

      {rolesVacios.size > 0 && (
        <div className="alert alert-warning d-flex align-items-start gap-2 py-2 mb-3" style={{ fontSize: '0.82rem' }}>
          <i className="bi bi-exclamation-triangle-fill flex-shrink-0 mt-1" />
          <span>
            <strong>
              {rolesVacios.size === 1 ? '1 rol sin acceso configurado' : `${rolesVacios.size} roles sin acceso configurado`}
            </strong>
            {' — '}los usuarios con ese rol no verán ninguna sección del sistema.
            {canManageRoleModules && ' Usa "Editar" para asignarles módulos.'}
          </span>
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-bordered align-middle" style={{ fontSize: '0.82rem', minWidth: 600 }}>
          <thead>
            <tr className="table-light">
              <th style={{ minWidth: 160 }}>Módulo / Grupo</th>
              {roles.map((rol) => {
                const color = ROLE_COLORS[rol.name] || { bg: '#6c757d', text: 'white' };
                const icon  = ROLE_ICONS[rol.name]  || 'bi-shield';
                const isEmpty = rolesVacios.has(rol.roleId);
                return (
                  <th key={rol.roleId} className="text-center" style={{ minWidth: 110 }}>
                    <div
                      className="d-flex flex-column align-items-center gap-1 py-1 px-1 rounded position-relative"
                      style={{ background: color.bg, color: color.text }}
                    >
                      {isEmpty && (
                        <span
                          className="badge bg-warning text-dark border border-white"
                          style={{ fontSize: '0.6rem', position: 'absolute', top: -7, right: -7, lineHeight: 1 }}
                          title="Sin módulos asignados"
                        >!</span>
                      )}
                      <i className={`bi ${icon}`} style={{ fontSize: '1rem' }} />
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, lineHeight: 1.2 }}>{rol.name}</span>
                    </div>
                    {rol.name === 'SuperAdmin' && (
                      <span className="badge bg-dark mt-1 d-block" style={{ fontSize: '0.65rem' }}>Acceso global</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {canManageRoleModules && (
              <tr style={{ background: '#f0f4f8' }}>
                <td className="text-muted py-2" style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.06em', verticalAlign: 'middle' }}>
                  ACCIONES
                </td>
                {roles.map((rol) => (
                  <td key={rol.roleId} className="text-center py-2">
                    {rol.name !== 'SuperAdmin' ? (
                      <button
                        className="btn btn-outline-primary btn-sm py-0 px-2"
                        style={{ fontSize: '0.72rem' }}
                        onClick={() => openModulosRolModal(rol)}
                        title={`Editar módulos visibles para ${rol.name}`}
                      >
                        <i className="bi bi-pencil me-1" />Editar
                      </button>
                    ) : (
                      <span className="text-muted" style={{ fontSize: '0.65rem' }}>—</span>
                    )}
                  </td>
                ))}
              </tr>
            )}

            {tree.map((grupo) => (
              <tr key={grupo.moduloId}>
                <td>
                  <div className="d-flex align-items-center gap-2">
                    <i className={`bi ${grupo.icono || 'bi-folder'} text-primary`} />
                    <span className="fw-semibold">{grupo.nombre}</span>
                    {grupo.hijos.length > 0 && (
                      <span className="badge bg-light text-secondary border" style={{ fontSize: '0.65rem' }}>
                        {grupo.hijos.length}
                      </span>
                    )}
                  </div>
                  {grupo.hijos.length > 0 && (
                    <div className="text-muted ps-4" style={{ fontSize: '0.7rem', lineHeight: 1.6 }}>
                      {(() => {
                        const nombres = grupo.hijos.map((h) => h.nombre);
                        const preview = nombres.slice(0, MAX_PREVIEW).join(', ');
                        const extra = nombres.length - MAX_PREVIEW;
                        return extra > 0 ? `${preview} +${extra} más` : preview;
                      })()}
                    </div>
                  )}
                </td>
                {roles.map((rol) => {
                  const entry = matrizByRolId[rol.roleId];
                  if (!entry) return (
                    <td key={rol.roleId} className="text-center">
                      <span className="spinner-border spinner-border-sm text-muted" style={{ width: 12, height: 12 }} />
                    </td>
                  );
                  const hijoIds = grupo.hijos.map((h) => h.moduloId);
                  const count = hijoIds.filter((id) => entry.moduloIds.includes(id)).length;
                  return (
                    <td key={rol.roleId} className="text-center">
                      <CellBadge count={count} total={hijoIds.length} isSuperAdmin={entry.isSuperAdmin} />
                    </td>
                  );
                })}
              </tr>
            ))}

            {tree.length === 0 && (
              <tr>
                <td colSpan={roles.length + 1} className="text-center text-muted py-4">
                  {loadingMatriz ? <SectionSpinner /> : 'No hay módulos configurados.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 p-3 bg-light rounded border small text-muted">
        <strong>Leyenda: </strong>
        <span className="badge bg-success me-2">Todos</span> acceso completo al grupo ·
        <span className="badge bg-warning text-dark mx-2">n/N</span> acceso parcial ·
        <span className="badge bg-light text-secondary border mx-2">Ninguno</span> sin acceso ·
        <span className="badge bg-dark mx-2">Acceso global</span> SuperAdmin — no configurable
      </div>
    </div>
  );
}
