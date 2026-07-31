import React, { useMemo } from 'react';

const MetricCard = ({ icon, label, value, colorClass, subtitle }) => (
  <div className="col-sm-4">
    <div className="card accesos-metric-card border-0 shadow-sm">
      <div className="card-body d-flex align-items-center gap-3">
        <div className={`accesos-metric-icon ${colorClass}`}>
          <i className={`bi ${icon} fs-4`} />
        </div>
        <div>
          <div className="text-muted small text-uppercase fw-semibold" style={{ letterSpacing: '0.05em', fontSize: '0.7rem' }}>{label}</div>
          <div className="h3 mb-0 fw-bold">{value}</div>
          {subtitle && <div className="text-muted" style={{ fontSize: '0.7rem' }}>{subtitle}</div>}
        </div>
      </div>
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
    return (
      <div className="row g-3 mb-4">
        <MetricCard
          icon="bi-shield-check"
          label="Roles configurados"
          value={`${rolMetrics.configurados}/${rolMetrics.totalRoles}`}
          colorClass="text-success"
          subtitle="con al menos 1 módulo"
        />
        <MetricCard
          icon="bi-shield-exclamation"
          label="Sin configurar"
          value={rolMetrics.sinConfigurar}
          colorClass={rolMetrics.sinConfigurar > 0 ? 'text-warning' : 'text-success'}
          subtitle={rolMetrics.sinConfigurar > 0 ? 'requieren atención' : 'todos configurados'}
        />
        <MetricCard
          icon="bi-grid-3x3-gap"
          label="Módulos asignados"
          value={rolMetrics.totalAsignados}
          colorClass="text-primary"
          subtitle="en todos los roles"
        />
      </div>
    );
  }

  return (
    <div className="row g-3 mb-4">
      <MetricCard icon="bi-people-fill"      label="Total usuarios" value={metrics.totalUsuarios} colorClass="text-primary" />
      <MetricCard icon="bi-person-check-fill" label="Activos"        value={metrics.activos}       colorClass="text-success" />
      <MetricCard icon="bi-shield-fill-check" label="SuperAdmin"     value={metrics.superAdmins}   colorClass="text-warning" />
    </div>
  );
}
