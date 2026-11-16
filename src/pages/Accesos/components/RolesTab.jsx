import React, { useMemo } from 'react';
import { SectionSpinner } from '../../../components/Spinner';
import { roleStyle } from '../utils';

const MAX_PREVIEW = 3;

function CellPill({ count, total, isSuperAdmin }) {
  if (isSuperAdmin) {
    return <span className="accesos-cell-pill" style={{ background: '#dcfce7', color: '#15803d' }}><i className="bi bi-check-all" />Todos</span>;
  }
  if (total === 0) return <span className="text-muted" style={{ fontSize: '0.78rem' }}>—</span>;
  if (count === 0) return <span className="accesos-cell-pill" style={{ background: '#f1f5f9', color: '#94a3b8' }}>Ninguno</span>;
  if (count === total) {
    return <span className="accesos-cell-pill" style={{ background: '#dcfce7', color: '#15803d' }}><i className="bi bi-check-all" />Todos</span>;
  }
  return <span className="accesos-cell-pill" style={{ background: '#fff7ed', color: '#b45309' }}>{count}/{total}</span>;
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
    <div className="tab-content-accesos">
      <div className="accesos-section-title">
        <div>
          <h2>Módulos visibles por rol</h2>
          <p>
            {canManageRoleModules
              ? 'Cada columna es un rol. Usa "Configurar" para elegir qué secciones ve.'
              : 'Vista de solo lectura: qué secciones del sistema ve cada rol.'}
          </p>
        </div>
        <div className="d-flex gap-2 align-items-center">
          {!canManageRoleModules && (
            <span className="accesos-cell-pill" style={{ background: '#f1f5f9', color: '#475569' }}>
              <i className="bi bi-lock" />Solo lectura
            </span>
          )}
          <button className="btn btn-outline-secondary btn-sm" onClick={handleRefresh}>
            <i className="bi bi-arrow-clockwise me-1" />Actualizar
          </button>
        </div>
      </div>

      {rolesVacios.size > 0 && (
        <div className="alert alert-warning d-flex align-items-start gap-2 mb-3">
          <i className="bi bi-exclamation-triangle-fill flex-shrink-0 mt-1" />
          <span>
            <strong>{rolesVacios.size === 1 ? '1 rol sin módulos' : `${rolesVacios.size} roles sin módulos`}</strong>
            {' — '}quien tenga ese rol no verá ninguna sección del sistema.
            {canManageRoleModules && ' Usa "Configurar" para asignarle módulos.'}
          </span>
        </div>
      )}

      <div className="table-responsive">
        <table className="table accesos-table accesos-matrix mb-0" style={{ minWidth: 640 }}>
          <thead>
            <tr>
              <th style={{ minWidth: 200 }}>Sección</th>
              {roles.map((rol) => {
                const rs = roleStyle(rol.name);
                const isEmpty = rolesVacios.has(rol.roleId);
                const esSA = rol.name === 'SuperAdmin';
                return (
                  <th key={rol.roleId} className="text-center" style={{ minWidth: 130 }}>
                    <div className="accesos-role-head">
                      <span className="accesos-role-chip" style={{ background: rs.bg, color: rs.color }} title={rs.desc}>
                        <i className={`bi ${rs.icon}`} />{rol.name}
                        {isEmpty && <i className="bi bi-exclamation-circle-fill ms-1" style={{ color: '#b45309' }} title="Sin módulos asignados" />}
                      </span>
                      {esSA ? (
                        <span className="text-muted text-lowercase" style={{ fontSize: '0.7rem', fontWeight: 500, letterSpacing: 0 }}>acceso global</span>
                      ) : canManageRoleModules ? (
                        <button className="btn btn-link btn-sm" onClick={() => openModulosRolModal(rol)} title={`Configurar módulos visibles para ${rol.name}`}>
                          <i className="bi bi-sliders me-1" />Configurar
                        </button>
                      ) : null}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {tree.map((grupo) => (
              <tr key={grupo.moduloId}>
                <td>
                  <div className="accesos-matrix-group">
                    <i className={`bi ${grupo.icono || 'bi-folder'} text-primary`} />
                    <span>{grupo.nombre}</span>
                    {grupo.hijos.length > 0 && (
                      <span className="accesos-cell-pill" style={{ background: '#f1f5f9', color: '#64748b', fontWeight: 600 }}>{grupo.hijos.length}</span>
                    )}
                  </div>
                  {grupo.hijos.length > 0 && (
                    <div className="accesos-matrix-children">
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
                  if (!entry) {
                    return (
                      <td key={rol.roleId} className="text-center">
                        <span className="spinner-border spinner-border-sm text-muted" style={{ width: 12, height: 12 }} />
                      </td>
                    );
                  }
                  const hijoIds = grupo.hijos.map((h) => h.moduloId);
                  const count = hijoIds.filter((id) => entry.moduloIds.includes(id)).length;
                  return (
                    <td key={rol.roleId} className="text-center">
                      <CellPill count={count} total={hijoIds.length} isSuperAdmin={entry.isSuperAdmin} />
                    </td>
                  );
                })}
              </tr>
            ))}

            {tree.length === 0 && (
              <tr>
                <td colSpan={roles.length + 1}>
                  <div className="accesos-empty">
                    {loadingMatriz ? <SectionSpinner /> : <><i className="bi bi-grid" />No hay módulos configurados.</>}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="accesos-legend">
        <span><span className="accesos-cell-pill me-1" style={{ background: '#dcfce7', color: '#15803d' }}>Todos</span> acceso completo</span>
        <span><span className="accesos-cell-pill me-1" style={{ background: '#fff7ed', color: '#b45309' }}>n/N</span> acceso parcial</span>
        <span><span className="accesos-cell-pill me-1" style={{ background: '#f1f5f9', color: '#94a3b8' }}>Ninguno</span> sin acceso</span>
        <span><i className="bi bi-shield-fill-check me-1" style={{ color: '#991b1b' }} />SuperAdmin ve todo y no se configura</span>
      </div>
    </div>
  );
}
