import React from 'react';

const MetricCard = ({ icon, label, value, colorClass }) => (
  <div className="col-sm-4">
    <div className={`card accesos-metric-card border-0 shadow-sm`}>
      <div className="card-body d-flex align-items-center gap-3">
        <div className={`accesos-metric-icon ${colorClass}`}>
          <i className={`bi ${icon} fs-4`}></i>
        </div>
        <div>
          <div className="text-muted small text-uppercase fw-semibold" style={{ letterSpacing: '0.05em', fontSize: '0.7rem' }}>{label}</div>
          <div className="h3 mb-0 fw-bold">{value}</div>
        </div>
      </div>
    </div>
  </div>
);

export default function AccesosMetrics({ metrics }) {
  return (
    <div className="row g-3 mb-4">
      <MetricCard icon="bi-people-fill" label="Total usuarios" value={metrics.totalUsuarios} colorClass="text-primary" />
      <MetricCard icon="bi-person-check-fill" label="Activos" value={metrics.activos} colorClass="text-success" />
      <MetricCard icon="bi-shield-fill-check" label="SuperAdmin" value={metrics.superAdmins} colorClass="text-warning" />
    </div>
  );
}
