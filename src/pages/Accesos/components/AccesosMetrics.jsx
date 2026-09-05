import React, { useMemo } from 'react';

const Stat = ({ icon, label, value, tone = '#0d6efd', bg = '#e8f1ff', hint }) => (
  <div className="accesos-stat">
    <div className="accesos-stat-icon" style={{ background: bg, color: tone }}>
      <i className={`bi ${icon}`} />
    </div>
    <div className="min-w-0">
      <div className="accesos-stat-value">{value}</div>
      <div className="accesos-stat-label">{label}{hint && <span className="text-lowercase"> · {hint}</span>}</div>
    </div>
  </div>
);

export default function AccesosMetrics({ metrics, activeTab, roles, matriz }) {
  const rolMetrics = useMemo(() => {
    if (!roles?.length || !matriz?.length) return null;
    const nonSuperAdmin = roles.filter((r) => r.name !== 'SuperAdmin');
    const matrizMap = {};
    matriz.forEach((e) => { matrizMap[e.rolId] = e; });
    const configurados = nonSuperAdmin.filter((r) => {
      const e = matrizMap[r.roleId];
      return e && !e.isSuperAdmin && e.moduloIds.length > 0;
    }).length;
    const sinConfigurar = nonSuperAdmin.length - configurados;
    const totalAsignados = matriz.reduce((sum, e) => sum + (e.isSuperAdmin ? 0 : e.moduloIds.length), 0);
    return { configurados, sinConfigurar, totalRoles: nonSuperAdmin.length, totalAsignados };
  }, [roles, matriz]);

  if (activeTab === 'roles' && rolMetrics) {
    const pendientes = rolMetrics.sinConfigurar > 0;
    return (
      <div className="accesos-stats">
        <Stat icon="bi-shield-check" label="Roles configurados" value={`${rolMetrics.configurados}/${rolMetrics.totalRoles}`} tone="#15803d" bg="#dcfce7" hint="con al menos un módulo" />
        <Stat icon="bi-shield-exclamation" label="Sin configurar" value={rolMetrics.sinConfigurar} tone={pendientes ? '#b45309' : '#15803d'} bg={pendientes ? '#fff7ed' : '#dcfce7'} hint={pendientes ? 'requieren atención' : 'todo en orden'} />
        <Stat icon="bi-grid-3x3-gap" label="Módulos asignados" value={rolMetrics.totalAsignados} hint="en todos los roles" />
      </div>
    );
  }

  if (activeTab === 'auditoria') return null;

  return (
    <div className="accesos-stats">
      <Stat icon="bi-people-fill" label="Usuarios" value={metrics.totalUsuarios} />
      <Stat icon="bi-person-check-fill" label="Activos" value={metrics.activos} tone="#15803d" bg="#dcfce7" />
      <Stat icon="bi-shield-fill-check" label="Super administradores" value={metrics.superAdmins} tone="#991b1b" bg="#fee2e2" />
    </div>
  );
}
