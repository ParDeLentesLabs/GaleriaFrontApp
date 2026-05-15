import React from 'react';

export default function AccesosMetrics({ metrics }) {
  return (
    <div className="row g-3 mb-4">
      <div className="col-md-4">
        <div className="card accesos-metric-card">
          <div className="card-body">
            <div className="text-muted small">Usuarios</div>
            <div className="h4 mb-0">{metrics.totalUsuarios}</div>
          </div>
        </div>
      </div>
      <div className="col-md-4">
        <div className="card accesos-metric-card">
          <div className="card-body">
            <div className="text-muted small">Activos</div>
            <div className="h4 mb-0">{metrics.activos}</div>
          </div>
        </div>
      </div>
      <div className="col-md-4">
        <div className="card accesos-metric-card">
          <div className="card-body">
            <div className="text-muted small">SuperAdmin</div>
            <div className="h4 mb-0">{metrics.superAdmins}</div>
          </div>
        </div>
      </div>
    </div>
  );
}